const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const net = require('net');
const { spawn } = require('child_process');
const QRCode = require('qrcode');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

const PORT = process.env.PORT || 3000;

// Load question bank
const QUESTIONS_PATH = path.join(__dirname, 'data', 'questions.json');
const KIDS_QUESTIONS_PATH = path.join(__dirname, 'data', 'kids_questions.json');
function loadQuestionBank() {
  const raw = fs.readFileSync(QUESTIONS_PATH, 'utf8');
  return JSON.parse(raw);
}
function loadKidsQuestionBank() {
  const raw = fs.readFileSync(KIDS_QUESTIONS_PATH, 'utf8');
  return JSON.parse(raw);
}
let questionBank = loadQuestionBank();
let kidsQuestionBank = loadKidsQuestionBank();

// Classic KVIZBOX 11-step ladder (in points, no money) + endless bonus levels
const BASE_LADDER = [50, 100, 200, 400, 600, 800, 1200, 1600, 2400, 3600, 6000];
function getLadderValue(step) {
  if (step <= 0) return 0;
  if (step <= BASE_LADDER.length) return BASE_LADDER[step - 1];
  const extra = step - BASE_LADDER.length;
  if (extra === 1) return 8000;
  if (extra === 2) return 10000;
  if (extra === 3) return 13000;
  if (extra === 4) return 16000;
  return 16000 + (extra - 4) * 5000;
}

function getLanIp() {
  const nets = os.networkInterfaces();
  const candidates = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        candidates.push({ name, address: net.address });
      }
    }
  }
  // Prefer typical private Wi-Fi/LAN ranges (192.168.x.x, 10.x.x.x)
  const preferred = candidates.find(c => c.address.startsWith('192.168.') || c.address.startsWith('10.'));
  return (preferred || candidates[0])?.address || 'localhost';
}

app.get('/szilveszter', (req, res) => res.sendFile(path.join(__dirname, 'public', 'szilveszter.html')));
app.get('/szilveszter/tv', (req, res) => res.sendFile(path.join(__dirname, 'public', 'szilveszter-tv.html')));
app.get('/szilveszter/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'szilveszter-admin.html')));

// ==================== LAZY ON-DEMAND SUB-SERVER MANAGER (RAM OPTIMIZED FOR RENDER) ====================
const lazySubServers = [];

function waitForPortReady(port, timeoutMs = 12000) {
  const deadline = Date.now() + timeoutMs;
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const s = net.connect(port, '127.0.0.1');
      s.once('connect', () => { s.destroy(); resolve(); });
      s.once('error', () => {
        s.destroy();
        if (Date.now() >= deadline) reject(new Error(`Port ${port} startup timeout`));
        else setTimeout(attempt, 150);
      });
    };
    attempt();
  });
}

function registerLazySubServer(cfg) {
  const state = {
    ...cfg,
    proc: null,
    startPromise: null,
    lastActivityAt: Date.now()
  };

  function ensureRunning() {
    state.lastActivityAt = Date.now();
    if (!fs.existsSync(state.entry)) {
      return Promise.reject(new Error(`${state.name} runtime hiányzik`));
    }
    if (state.proc && !state.proc.killed) {
      return state.startPromise || Promise.resolve();
    }
    if (state.startPromise) return state.startPromise;

    const envVars = typeof state.extraEnv === 'function' ? state.extraEnv() : (state.extraEnv || {});
    const proc = spawn(process.execPath, ['--max-old-space-size=160', state.entry], {
      cwd: state.cwd,
      env: {
        ...process.env,
        NODE_ENV: 'production',
        HOST: '127.0.0.1',
        PORT: String(state.port),
        ...envVars
      },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    state.proc = proc;
    proc.stdout?.on('data', d => process.stdout.write(`[${state.name}] ${d}`));
    proc.stderr?.on('data', d => process.stderr.write(`[${state.name}:err] ${d}`));
    proc.on('exit', () => {
      if (state.proc === proc) state.proc = null;
      state.startPromise = null;
    });

    state.startPromise = waitForPortReady(state.port, 12000).catch((err) => {
      try { proc.kill(); } catch {}
      state.proc = null;
      state.startPromise = null;
      throw err;
    });
    return state.startPromise;
  }

  state.ensureRunning = ensureRunning;
  lazySubServers.push(state);

  app.use(state.prefix, async (req, res) => {
    const orig = req.originalUrl || req.url || `${state.prefix}/`;
    if (orig === state.prefix || orig.startsWith(`${state.prefix}?`)) {
      return res.redirect(302, orig.replace(state.prefix, `${state.prefix}/`));
    }
    try {
      await ensureRunning();
    } catch {
      return res.status(503).send(`${state.name} éppen indul, kérlek frissíts pár másodperc múlva!`);
    }
    state.lastActivityAt = Date.now();
    const targetPath = (state.socketPrefix && orig.startsWith(state.socketPrefix))
      ? orig
      : (orig.slice(state.prefix.length) || '/');
    const headers = { ...req.headers, host: `127.0.0.1:${state.port}` };
    const proxyReq = http.request({
      hostname: '127.0.0.1',
      port: state.port,
      path: targetPath,
      method: req.method,
      headers
    }, (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res);
    });
    proxyReq.on('error', () => {
      if (!res.headersSent) res.status(502).send(`${state.name} átmenetileg nem elérhető.`);
    });
    req.pipe(proxyReq);
  });
}

setInterval(() => {
  const nowMs = Date.now();
  for (const s of lazySubServers) {
    if (s.proc && nowMs - s.lastActivityAt > (s.idleMs || 15 * 60 * 1000)) {
      console.log(`[RAM-Manager] ${s.name} tétlen -> alvó mód (RAM felszabadítva)`);
      try { s.proc.kill(); } catch {}
      s.proc = null;
      s.startPromise = null;
    }
  }
}, 60_000).unref();

const cleanupLazyServers = () => {
  for (const s of lazySubServers) {
    try { s.proc?.kill(); } catch {}
  }
};
process.on('SIGINT', cleanupLazyServers);
process.on('SIGTERM', cleanupLazyServers);

server.on('upgrade', async (req, socket, head) => {
  const url = req.url || '';
  const match = lazySubServers.find(s =>
    (s.socketPrefix && url.startsWith(s.socketPrefix)) ||
    (s.wsPrefix && url.startsWith(s.wsPrefix))
  );
  if (!match) return;
  try {
    await match.ensureRunning();
  } catch {
    socket.destroy();
    return;
  }
  match.lastActivityAt = Date.now();
  const targetUrl = match.stripWsPrefix ? (url.slice(match.prefix.length) || '/') : url;
  const upstream = net.connect(match.port, '127.0.0.1', () => {
    let raw = `${req.method} ${targetUrl} HTTP/${req.httpVersion}\r\n`;
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      const k = req.rawHeaders[i];
      const v = k.toLowerCase() === 'host' ? `127.0.0.1:${match.port}` : req.rawHeaders[i + 1];
      raw += `${k}: ${v}\r\n`;
    }
    raw += '\r\n';
    upstream.write(raw);
    if (head?.length) upstream.write(head);
    socket.pipe(upstream).pipe(socket);
  });
  upstream.on('error', () => socket.destroy());
  socket.on('error', () => upstream.destroy());
});

const OPL_ASSET_DIRS = [
  'arena-survivor', 'card-table', 'chaos-kommando', 'drift-racer',
  'dungeon-guild', 'magic-arena', 'magic-duell', 'minions-td', 'schattenjagd'
];
for (const dir of OPL_ASSET_DIRS) {
  app.use(`/${dir}`, express.static(path.join(__dirname, 'opl-runtime', 'web', 'controller', dir)));
  app.use(`/${dir}`, express.static(path.join(__dirname, 'opl-runtime', 'web', 'host', dir)));
}

registerLazySubServer({
  name: 'OPL',
  prefix: '/opl',
  socketPrefix: '/opl/socket.io',
  port: Number(process.env.OPL_INTERNAL_PORT || 3101),
  entry: path.join(__dirname, 'opl-runtime', 'server.mjs'),
  cwd: path.join(__dirname, 'opl-runtime'),
  extraEnv: () => {
    const publicBase = (process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/$/, '')
      || `http://${getLanIp()}:${PORT}`;
    return {
      OPEN_PARTY_LAB_WEB_ROOT: path.join(__dirname, 'opl-runtime', 'web'),
      PUBLIC_CONTROLLER_ORIGIN: `${publicBase}/opl/controller`
    };
  }
});

registerLazySubServer({
  name: 'GameNight',
  prefix: '/gamenight',
  socketPrefix: '/gamenight/socket.io',
  port: Number(process.env.GAMENIGHT_INTERNAL_PORT || 3102),
  entry: path.join(__dirname, 'gamenight-runtime', 'server.js'),
  cwd: path.join(__dirname, 'gamenight-runtime')
});

registerLazySubServer({
  name: 'LAN-Games',
  prefix: '/lan',
  socketPrefix: '/lan/socket.io',
  port: Number(process.env.LAN_INTERNAL_PORT || 3103),
  entry: path.join(__dirname, 'lan-games-runtime', 'server', 'src', 'index.js'),
  cwd: path.join(__dirname, 'lan-games-runtime', 'server')
});

registerLazySubServer({
  name: '3D-Tanks',
  prefix: '/tanks',
  wsPrefix: '/tanks/',
  stripWsPrefix: true,
  port: Number(process.env.TANKS_INTERNAL_PORT || 3104),
  entry: path.join(__dirname, 'tanks-runtime', 'server.mjs'),
  cwd: path.join(__dirname, 'tanks-runtime'),
  extraEnv: { TANKS_WEB_ROOT: path.join(__dirname, 'tanks-runtime', 'web') }
});

registerLazySubServer({
  name: 'Catan',
  prefix: '/catan',
  socketPrefix: '/catan/socket.io',
  port: Number(process.env.CATAN_INTERNAL_PORT || 3105),
  entry: path.join(__dirname, 'catan-runtime', 'server', 'index.js'),
  cwd: path.join(__dirname, 'catan-runtime', 'server')
});

registerLazySubServer({
  name: 'SpyFall',
  prefix: '/spyfall',
  socketPrefix: '/spyfall/socket.io',
  port: Number(process.env.SPYFALL_INTERNAL_PORT || 3106),
  entry: path.join(__dirname, 'spyfall-runtime', 'server.js'),
  cwd: path.join(__dirname, 'spyfall-runtime')
});

registerLazySubServer({
  name: 'Ludo',
  prefix: '/ludo',
  socketPrefix: '/ludo/socket.io',
  port: Number(process.env.LUDO_INTERNAL_PORT || 3107),
  entry: path.join(__dirname, 'ludo-runtime', 'app', 'server.js'),
  cwd: path.join(__dirname, 'ludo-runtime', 'app')
});

registerLazySubServer({
  name: 'TankHunt',
  prefix: '/tankhunt',
  socketPrefix: '/tankhunt/socket.io',
  port: Number(process.env.TANKHUNT_INTERNAL_PORT || 3108),
  entry: path.join(__dirname, 'tankhunt-runtime', 'dist', 'server', 'app.js'),
  cwd: path.join(__dirname, 'tankhunt-runtime', 'dist', 'server')
});

registerLazySubServer({
  name: 'WSTanks',
  prefix: '/wstanks',
  wsPrefix: '/wstanks/ws',
  stripWsPrefix: true,
  port: Number(process.env.WSTANKS_INTERNAL_PORT || 3109),
  entry: path.join(__dirname, 'wstanks-runtime', 'server.js'),
  cwd: path.join(__dirname, 'wstanks-runtime')
});

registerLazySubServer({
  name: 'Battleship',
  prefix: '/battleship',
  socketPrefix: '/battleship/socket.io',
  port: Number(process.env.BATTLESHIP_INTERNAL_PORT || 3110),
  entry: path.join(__dirname, 'battleship-runtime', 'server.js'),
  cwd: path.join(__dirname, 'battleship-runtime')
});

registerLazySubServer({
  name: 'Connect4',
  prefix: '/connect4',
  socketPrefix: '/connect4/socket.io',
  port: Number(process.env.CONNECT4_INTERNAL_PORT || 3112),
  entry: path.join(__dirname, 'connect4-runtime', 'index.js'),
  cwd: path.join(__dirname, 'connect4-runtime')
});

const { attachExtraGames } = require('./partybox-extra-games');
attachExtraGames(io);

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

app.get('/api/network-info', (req, res) => {
  const lanIp = getLanIp();
  res.json({
    lanIp,
    port: PORT,
    lanUrl: `http://${lanIp}:${PORT}`
  });
});

app.get('/api/opl-config', (req, res) => {
  res.json({ url: (process.env.OPL_URL || '/opl').trim() });
});

app.get('/api/qr', async (req, res) => {
  try {
    const text = String(req.query.text || '');
    if (!text) return res.status(400).json({ error: 'Missing text' });
    const dataUrl = await QRCode.toDataURL(text, {
      width: 260,
      margin: 2,
      color: { dark: '#1a0a05', light: '#ffffff' }
    });
    res.json({ dataUrl });
  } catch (err) {
    res.status(500).json({ error: 'QR generation failed' });
  }
});

app.get('/api/questions', (req, res) => {
  // Reload from disk so edits to questions.json take effect without restart
  try {
    questionBank = loadQuestionBank();
  } catch (e) {
    // fallback to cached
  }
  res.json({
    categories: questionBank.categories,
    questions: questionBank.questions,
    baseLadder: BASE_LADDER
  });
});

app.get('/api/kids-questions', (req, res) => {
  try {
    kidsQuestionBank = loadKidsQuestionBank();
  } catch (e) {
    // fallback to cached
  }
  res.json({
    categories: kidsQuestionBank.categories,
    questions: kidsQuestionBank.questions,
    baseLadder: BASE_LADDER
  });
});

// ==================== GOOGLE AUTH & LEADERBOARD ====================
const GOOGLE_CLIENT_ID = (process.env.GOOGLE_CLIENT_ID || '').trim();
const SESSION_SECRET = (process.env.SESSION_SECRET || (GOOGLE_CLIENT_ID ? `kvizbox_${GOOGLE_CLIENT_ID}` : 'kvizbox_local_dev_secret_key')).trim();
const DATABASE_URL = (process.env.DATABASE_URL || '').trim();
const LEADERBOARD_PATH = path.join(__dirname, 'data', 'leaderboard.json');

let pgPool = null;
if (DATABASE_URL) {
  try {
    const { Pool } = require('pg');
    pgPool = new Pool({
      connectionString: DATABASE_URL,
      ssl: DATABASE_URL.includes('localhost') || DATABASE_URL.includes('127.0.0.1')
        ? false
        : { rejectUnauthorized: false }
    });
    console.log('PostgreSQL pool configured for persistent leaderboard.');
  } catch (e) {
    console.error('Failed to init pg Pool:', e.message);
  }
}

function loadLeaderboardStore() {
  try {
    if (fs.existsSync(LEADERBOARD_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(LEADERBOARD_PATH, 'utf8'));
      if (parsed && typeof parsed.users === 'object') return parsed;
    }
  } catch (e) {
    console.warn('Could not read leaderboard.json, starting fresh:', e.message);
  }
  return { users: {} };
}

let leaderboardStore = loadLeaderboardStore();

async function initPostgresLeaderboard() {
  if (!pgPool) return;
  try {
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS leaderboard_users (
        sub TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        picture TEXT,
        best_score INTEGER NOT NULL DEFAULT 0,
        best_round INTEGER NOT NULL DEFAULT 0,
        games_played INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    const res = await pgPool.query('SELECT * FROM leaderboard_users');
    for (const row of res.rows) {
      leaderboardStore.users[row.sub] = {
        sub: row.sub,
        name: row.name,
        picture: row.picture || null,
        bestScore: Number(row.best_score) || 0,
        bestRound: Number(row.best_round) || 0,
        gamesPlayed: Number(row.games_played) || 0,
        createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
        updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString()
      };
    }
    console.log(`Loaded ${res.rows.length} persistent leaderboard users from PostgreSQL.`);
  } catch (e) {
    console.error('PostgreSQL leaderboard init error:', e.message);
  }
}
initPostgresLeaderboard();

function saveLeaderboardStore() {
  try {
    const tmp = LEADERBOARD_PATH + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(leaderboardStore, null, 2), 'utf8');
    fs.renameSync(tmp, LEADERBOARD_PATH);
  } catch (e) {
    console.error('Failed to save leaderboard.json:', e.message);
  }
}

async function persistUser(user) {
  saveLeaderboardStore();
  if (!pgPool || !user) return;
  try {
    await pgPool.query(`
      INSERT INTO leaderboard_users (sub, name, picture, best_score, best_round, games_played, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (sub) DO UPDATE SET
        name = EXCLUDED.name,
        picture = COALESCE(EXCLUDED.picture, leaderboard_users.picture),
        best_score = GREATEST(leaderboard_users.best_score, EXCLUDED.best_score),
        best_round = GREATEST(leaderboard_users.best_round, EXCLUDED.best_round),
        games_played = GREATEST(leaderboard_users.games_played, EXCLUDED.games_played),
        updated_at = EXCLUDED.updated_at
    `, [
      user.sub,
      user.name,
      user.picture || null,
      user.bestScore || 0,
      user.bestRound || 0,
      user.gamesPlayed || 0,
      user.createdAt || new Date().toISOString(),
      user.updatedAt || new Date().toISOString()
    ]);
  } catch (e) {
    console.error('PostgreSQL persistUser error:', e.message);
  }
}

function signSessionToken(payload) {
  const data = {
    sub: payload.sub,
    name: payload.name || 'Játékos',
    picture: payload.picture || null,
    exp: Date.now() + 90 * 24 * 60 * 60 * 1000
  };
  const b64 = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(b64).digest('base64url');
  return `${b64}.${sig}`;
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [b64, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(b64).digest('base64url');
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const data = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
    if (!data.sub || (data.exp && Date.now() > data.exp)) return null;
    return data;
  } catch {
    return null;
  }
}

function getAuthUserFromReq(req) {
  const hdr = req.headers.authorization || '';
  if (!hdr.startsWith('Bearer ')) return null;
  const payload = verifySessionToken(hdr.slice(7).trim());
  if (!payload) return null;

  let user = leaderboardStore.users[payload.sub];
  const localBest = Math.max(0, Math.min(500000, Math.floor(Number(req.headers['x-local-best']) || 0)));
  const localRound = Math.max(0, Math.min(500, Math.floor(Number(req.headers['x-local-round']) || 0)));

  // Self-heal user record from signed session token if server restarted on ephemeral storage
  if (!user) {
    user = {
      sub: payload.sub,
      name: String(payload.name || 'Játékos').slice(0, 28),
      picture: payload.picture || null,
      bestScore: localBest,
      bestRound: localRound,
      gamesPlayed: localBest > 0 ? 1 : 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    leaderboardStore.users[payload.sub] = user;
    persistUser(user);
  } else {
    let changed = false;
    if (localBest > (user.bestScore || 0)) {
      user.bestScore = localBest;
      changed = true;
    }
    if (localRound > (user.bestRound || 0)) {
      user.bestRound = localRound;
      changed = true;
    }
    if (changed) {
      user.updatedAt = new Date().toISOString();
      persistUser(user);
    }
  }
  return user;
}

function getSortedLeaderboard() {
  return Object.values(leaderboardStore.users)
    .sort((a, b) => {
      if ((b.bestScore || 0) !== (a.bestScore || 0)) return (b.bestScore || 0) - (a.bestScore || 0);
      if ((b.bestRound || 0) !== (a.bestRound || 0)) return (b.bestRound || 0) - (a.bestRound || 0);
      return (b.gamesPlayed || 0) - (a.gamesPlayed || 0);
    });
}

function getUserRank(sub) {
  const sorted = getSortedLeaderboard();
  const idx = sorted.findIndex(u => u.sub === sub);
  return { rank: idx >= 0 ? idx + 1 : null, totalPlayers: sorted.length };
}

function publicUser(u) {
  return {
    sub: u.sub,
    name: u.name,
    picture: u.picture || null,
    bestScore: u.bestScore || 0,
    bestRound: u.bestRound || 0,
    gamesPlayed: u.gamesPlayed || 0,
    updatedAt: u.updatedAt || null
  };
}

app.get('/api/auth/config', (req, res) => {
  res.json({
    enabled: Boolean(GOOGLE_CLIENT_ID),
    googleClientId: GOOGLE_CLIENT_ID || null
  });
});

app.post('/api/auth/google', async (req, res) => {
  try {
    if (!GOOGLE_CLIENT_ID) {
      return res.status(503).json({ ok: false, error: 'A Google bejelentkezés még nincs konfigurálva a szerveren (GOOGLE_CLIENT_ID).' });
    }
    const credential = String(req.body?.credential || '').trim();
    if (!credential) {
      return res.status(400).json({ ok: false, error: 'Hiányzó Google hitelesítő adat.' });
    }

    // Verify ID token directly with Google's tokeninfo endpoint
    const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    if (!verifyRes.ok) {
      return res.status(401).json({ ok: false, error: 'Érvénytelen vagy lejárt Google token.' });
    }
    const info = await verifyRes.json();
    if (info.aud !== GOOGLE_CLIENT_ID || !info.sub) {
      return res.status(401).json({ ok: false, error: 'A Google token nem ehhez az alkalmazáshoz tartozik.' });
    }

    const sub = String(info.sub);
    const displayName = String(info.name || info.given_name || 'Játékos').trim().slice(0, 28);
    const picture = info.picture ? String(info.picture) : null;
    const localBest = Number(req.body?.localBestScore) || 0;

    let user = leaderboardStore.users[sub];
    if (!user) {
      const safeLocalBest = (Number.isInteger(localBest) && localBest > 0 && localBest <= 500000) ? localBest : 0;
      user = {
        sub,
        name: displayName,
        picture,
        bestScore: safeLocalBest,
        bestRound: 0,
        gamesPlayed: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      leaderboardStore.users[sub] = user;
    } else {
      user.name = displayName;
      if (picture) user.picture = picture;
      if (Number.isInteger(localBest) && localBest > (user.bestScore || 0) && localBest <= 500000) {
        user.bestScore = localBest;
      }
      user.updatedAt = new Date().toISOString();
    }
    await persistUser(user);

    const token = signSessionToken({ sub, name: user.name, picture: user.picture });
    const { rank, totalPlayers } = getUserRank(sub);
    res.json({ ok: true, token, user: publicUser(user), rank, totalPlayers });
  } catch (err) {
    console.error('Google auth error:', err);
    res.status(500).json({ ok: false, error: 'Szerverhiba a Google bejelentkezés során.' });
  }
});

app.get('/api/auth/me', (req, res) => {
  const user = getAuthUserFromReq(req);
  if (!user) return res.status(401).json({ ok: false, error: 'Nincs érvényes bejelentkezés.' });
  const { rank, totalPlayers } = getUserRank(user.sub);
  res.json({ ok: true, user: publicUser(user), rank, totalPlayers });
});

app.post('/api/scores', async (req, res) => {
  const user = getAuthUserFromReq(req);
  if (!user) return res.status(401).json({ ok: false, error: 'A rekord mentéséhez jelentkezz be Google fiókkal.' });

  const score = Math.max(0, Math.min(500000, Math.floor(Number(req.body?.score) || 0)));
  const round = Math.max(0, Math.min(500, Math.floor(Number(req.body?.round) || 0)));

  user.gamesPlayed = (user.gamesPlayed || 0) + 1;
  let isNewRecord = false;
  if (score > (user.bestScore || 0)) {
    user.bestScore = score;
    isNewRecord = true;
  }
  if (round > (user.bestRound || 0)) {
    user.bestRound = round;
  }
  user.updatedAt = new Date().toISOString();
  await persistUser(user);

  const { rank, totalPlayers } = getUserRank(user.sub);
  res.json({ ok: true, isNewRecord, user: publicUser(user), rank, totalPlayers });
});

app.get('/api/leaderboard', (req, res) => {
  const sorted = getSortedLeaderboard();
  const top = sorted.slice(0, 50).map((u, idx) => ({
    rank: idx + 1,
    ...publicUser(u)
  }));
  const meUser = getAuthUserFromReq(req);
  let me = null;
  if (meUser) {
    const idx = sorted.findIndex(u => u.sub === meUser.sub);
    me = { rank: idx >= 0 ? idx + 1 : null, ...publicUser(meUser) };
  }
  res.json({
    ok: true,
    totalPlayers: sorted.length,
    leaderboard: top,
    me
  });
});

// ==================== ADMIN LEADERBOARD MANAGEMENT ====================
const ADMIN_USER_HASH = process.env.ADMIN_USER
  ? crypto.createHash('sha256').update('kvizbox_adm_u_v1:' + process.env.ADMIN_USER.trim()).digest('hex')
  : 'bb0f254de01abc4694c387924814888edaa58f578f8556347e75811c37191b9d';
const ADMIN_PASS_HASH = process.env.ADMIN_PASS
  ? crypto.createHash('sha256').update('kvizbox_adm_p_v1:' + process.env.ADMIN_PASS).digest('hex')
  : 'cdcdd4e16d1b8fe5e07837190e63234a4a92775f398f37db9ab5ca38db189140';

function safeHexEqual(a, b) {
  try {
    const ba = Buffer.from(String(a), 'hex');
    const bb = Buffer.from(String(b), 'hex');
    return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

function signAdminToken() {
  const data = { role: 'admin', exp: Date.now() + 24 * 60 * 60 * 1000 };
  const b64 = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET + '_adm').update(b64).digest('base64url');
  return `${b64}.${sig}`;
}

function verifyAdminToken(tok) {
  const clean = String(tok || '').trim();
  if (!clean || !clean.includes('.')) return false;
  const [b64, sig] = clean.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET + '_adm').update(b64).digest('base64url');
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
    const data = JSON.parse(Buffer.from(b64, 'base64url').toString('utf8'));
    return data.role === 'admin' && (!data.exp || Date.now() <= data.exp);
  } catch {
    return false;
  }
}

function verifyAdminReq(req) {
  return verifyAdminToken(req.headers['x-admin-token']);
}

app.get('/api/admin/verify', (req, res) => {
  res.json({ ok: verifyAdminReq(req) });
});

app.post('/api/admin/login', (req, res) => {
  const u = String(req.body?.username || '').trim();
  const p = String(req.body?.password || '');
  const uHash = crypto.createHash('sha256').update('kvizbox_adm_u_v1:' + u).digest('hex');
  const pHash = crypto.createHash('sha256').update('kvizbox_adm_p_v1:' + p).digest('hex');
  if (!safeHexEqual(uHash, ADMIN_USER_HASH) || !safeHexEqual(pHash, ADMIN_PASS_HASH)) {
    return res.status(401).json({ ok: false, error: 'Hibás felhasználónév vagy jelszó!' });
  }
  res.json({ ok: true, adminToken: signAdminToken() });
});

app.put('/api/admin/leaderboard/:sub', async (req, res) => {
  if (!verifyAdminReq(req)) return res.status(403).json({ ok: false, error: 'Nincs admin jogosultság!' });
  const sub = String(req.params.sub || '').trim();
  const user = leaderboardStore.users[sub];
  if (!user) return res.status(404).json({ ok: false, error: 'Nem található ilyen játékos!' });

  const newName = String(req.body?.name ?? user.name).trim().slice(0, 28) || user.name;
  const newScore = Math.max(0, Math.min(999999, Math.floor(Number(req.body?.bestScore ?? user.bestScore) || 0)));
  const newRound = Math.max(0, Math.min(999, Math.floor(Number(req.body?.bestRound ?? user.bestRound) || 0)));
  const newGames = Math.max(0, Math.min(99999, Math.floor(Number(req.body?.gamesPlayed ?? user.gamesPlayed) || 0)));

  user.name = newName;
  user.bestScore = newScore;
  user.bestRound = newRound;
  user.gamesPlayed = newGames;
  user.updatedAt = new Date().toISOString();
  saveLeaderboardStore();

  if (pgPool) {
    try {
      await pgPool.query(
        `UPDATE leaderboard_users SET name = $2, best_score = $3, best_round = $4, games_played = $5, updated_at = $6 WHERE sub = $1`,
        [sub, user.name, user.bestScore, user.bestRound, user.gamesPlayed, user.updatedAt]
      );
    } catch (e) {
      console.error('Admin PG update error:', e.message);
    }
  }
  res.json({ ok: true, user: publicUser(user) });
});

app.delete('/api/admin/leaderboard/:sub', async (req, res) => {
  if (!verifyAdminReq(req)) return res.status(403).json({ ok: false, error: 'Nincs admin jogosultság!' });
  const sub = String(req.params.sub || '').trim();
  if (!leaderboardStore.users[sub]) return res.status(404).json({ ok: false, error: 'Nem található ilyen játékos!' });

  delete leaderboardStore.users[sub];
  saveLeaderboardStore();

  if (pgPool) {
    try {
      await pgPool.query('DELETE FROM leaderboard_users WHERE sub = $1', [sub]);
    } catch (e) {
      console.error('Admin PG delete error:', e.message);
    }
  }
  res.json({ ok: true });
});

// ==================== MULTIPLAYER ENGINE (PARTY & SZILVESZTER EDITION) ====================
const rooms = new Map();

const PARTY_DRINK_CHALLENGES = [
  (info) => info.wrongNames.length
    ? `🍻 THINK & DRINK: ${info.wrongNames.slice(0, 3).join(', ')} – 1 korty a hibás válaszért!`
    : `🥂 MINDENKI ELTALÁLTA! Közös koccintás – 1 korty mindenkinek!`,
  (info) => info.fastestWinner
    ? `👑 ${info.fastestWinner} volt a leggyorsabb! Kijelölhet valakit 1 kortyra!`
    : `🍻 Senki nem találta el! Közös vigasz-korty mindenkinek!`,
  (info) => info.slowestName
    ? `🐢 ${info.slowestName} volt a leglassabb ebben a körben – 1 korty!`
    : `🥂 Koccintás a következő körre!`,
  (info) => info.wrongNames.length
    ? `🥂 A hibázók (${info.wrongNames.slice(0, 3).join(', ')}) koccintsanak a jobb oldali szomszédjukkal!`
    : `🔥 Hibátlan társaság! Mindenki emelje a poharát!`
];

const PARTY_FUN_CHALLENGES = [
  (info) => info.wrongNames.length
    ? `🎤 BULI-KIHÍVÁS: ${info.wrongNames[0]}, mondj egy 1 mondatos szilveszteri fogadalmat!`
    : `🎉 HIBÁTLAN KÖR! Mindenki pacsizzon a mellette ülővel!`,
  (info) => info.fastestWinner
    ? `⚡ VILLÁMKÉZ: ${info.fastestWinner} volt a leggyorsabb! Jár neki egy nagy taps! 👏`
    : `😅 Senki nem találta el – közös nevetés és irány a következő kérdés!`,
  (info) => info.slowestName
    ? `🐢 ${info.slowestName} volt a legmegfontoltabb! Mondj egy vicces jókívánságot az új évre!`
    : `🎉 Mindenki csúcsformában van!`,
  (info) => info.wrongNames.length
    ? `🕺 ${info.wrongNames[0]}, mutass egy 3 másodperces győzelmi (vagy vigasz-) táncot!`
    : `🌟 Zseniális csapat! Jöhet a következő kör!`
];

function buildPartyMessage(room, wrongNames, fastestWinner, slowestName) {
  const twist = room.settings.partyTwist || 'off';
  if (twist === 'off') return null;
  const list = twist === 'drinks' ? PARTY_DRINK_CHALLENGES : PARTY_FUN_CHALLENGES;
  const fn = list[(room.roundNumber - 1) % list.length];
  return fn({ wrongNames, fastestWinner, slowestName });
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function clearRoomTimers(room) {
  if (room.timer) {
    clearInterval(room.timer);
    room.timer = null;
  }
  if (room.timeout) {
    clearTimeout(room.timeout);
    room.timeout = null;
  }
}

function getCategoryMap() {
  const m = new Map();
  for (const c of questionBank.categories) m.set(c.id, c);
  return m;
}

function computeTeamScores(room) {
  const scores = { red: 0, blue: 0 };
  for (const p of room.players.values()) {
    if (p.status === 'tv_host') continue;
    if (p.team === 'blue') scores.blue += (p.score || 0);
    else scores.red += (p.score || 0);
  }
  return scores;
}

function sanitizeRoomForClient(room) {
  const catMap = getCategoryMap();
  const players = [...room.players.values()].map(p => ({
    id: p.id,
    name: p.name,
    isHost: p.isHost,
    status: p.status,
    team: p.team || 'red',
    lives: p.lives ?? 3,
    streak: p.streak || 0,
    jokers: p.jokers || { shield: 0, double: 0 },
    activeJoker: p.activeJoker || null,
    score: p.score,
    lastPointsDelta: p.lastPointsDelta || 0,
    currentStep: p.currentStep,
    hasAnswered: p.answered !== null,
    hasDecided: p.decision !== null,
    decision: room.phase === 'decision' ? null : p.decision,
    lastResult: p.lastResult,
    eliminatedAt: p.eliminatedAt || null
  }));

  let publicQuestion = null;
  if (room.currentQuestion && (room.phase === 'question' || room.phase === 'reveal')) {
    const q = room.currentQuestion;
    const cat = catMap.get(q.category);
    publicQuestion = {
      id: q.id,
      category: q.category,
      categoryName: cat ? `${cat.icon} ${cat.name}` : q.category,
      type: q.type,
      question: q.question,
      image: q.image || null,
      redImage: q.redImage || null,
      blueImage: q.blueImage || null,
      redText: q.redText || null,
      blueText: q.blueText || null,
      correct: room.phase === 'reveal' ? q.correct : null
    };
  }

  return {
    code: room.code,
    phase: room.phase,
    roundNumber: room.roundNumber,
    totalRounds: (room.settings.gameMode === 'points' || room.settings.gameMode === 'teams') ? (room.settings.totalRounds || 15) : null,
    bonusType: room.bonusType || null,
    timeLeft: room.timeLeft,
    maxTime: room.maxTime,
    settings: room.settings,
    players,
    teamScores: room.settings.gameMode === 'teams' ? computeTeamScores(room) : null,
    activeCount: players.filter(p => p.status === 'active').length,
    stoppedCount: players.filter(p => p.status === 'stopped').length,
    eliminatedCount: players.filter(p => p.status === 'eliminated').length,
    picker: room.picker,
    categoryOptions: room.categoryOptions,
    question: publicQuestion,
    revealData: room.phase === 'reveal' ? room.revealData : null,
    ladderCurrent: getLadderValue(room.roundNumber),
    ladderNext: getLadderValue(room.roundNumber + 1),
    baseLadder: BASE_LADDER,
    leaderboard: room.phase === 'gameover' ? computeLeaderboard(room) : null
  };
}

function emitRoomState(room) {
  const state = sanitizeRoomForClient(room);
  io.to(room.code).emit('room:state', state);
}

function computeLeaderboard(room) {
  const list = [...room.players.values()]
    .filter(p => p.status !== 'tv_host')
    .map(p => ({
      id: p.id,
      name: p.name,
      status: p.status,
      team: p.team || 'red',
      lives: p.lives ?? 3,
      streak: p.streak || 0,
      score: p.score,
      currentStep: p.currentStep,
      totalAnswerTimeMs: p.totalAnswerTimeMs,
      eliminatedAt: p.eliminatedAt || null
    }));
  list.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.currentStep !== a.currentStep) return b.currentStep - a.currentStep;
    return a.totalAnswerTimeMs - b.totalAnswerTimeMs;
  });
  return list;
}

function getActivePlayers(room) {
  return [...room.players.values()].filter(p => p.status === 'active');
}

function getAvailableCategories(room) {
  const counts = new Map();
  for (const q of questionBank.questions) {
    if (!room.usedQuestionIds.has(q.id)) {
      counts.set(q.category, (counts.get(q.category) || 0) + 1);
    }
  }
  return questionBank.categories.filter(c => (counts.get(c.id) || 0) > 0);
}

function pickRandomQuestion(room, categoryId = null) {
  let pool = questionBank.questions.filter(q => !room.usedQuestionIds.has(q.id));
  if (pool.length === 0) {
    room.usedQuestionIds.clear();
    pool = [...questionBank.questions];
  }
  if (categoryId) {
    const catPool = pool.filter(q => q.category === categoryId);
    if (catPool.length > 0) pool = catPool;
  }

  // Progressive difficulty based on roundNumber (1-2: easy/med, 3-4: med/hard, 5+: hard)
  const rn = room.roundNumber || 1;
  let diffPool = pool;
  if (rn <= 2) {
    const p = pool.filter(q => (q.difficulty || 1) <= 2);
    if (p.length > 0) diffPool = p;
  } else if (rn <= 4) {
    const p = pool.filter(q => (q.difficulty || 1) >= 2);
    if (p.length > 0) diffPool = p;
  } else {
    const p3 = pool.filter(q => (q.difficulty || 1) >= 3);
    const p2 = pool.filter(q => (q.difficulty || 1) >= 2);
    if (p3.length > 0) diffPool = p3;
    else if (p2.length > 0) diffPool = p2;
  }

  // Balanced ~50/50 selection between photo questions and text_only questions
  const photoPool = diffPool.filter(q => q.type === 'two_images' || (q.type === 'one_image' && q.image));
  const textPool = diffPool.filter(q => q.type === 'text_only' || (q.type !== 'two_images' && !q.image));

  let targetPool = diffPool;
  if (photoPool.length > 0 && textPool.length > 0) {
    const pCnt = room.photoCount || 0;
    const tCnt = room.textCount || 0;
    const wantPhoto = pCnt === 0 && tCnt === 0
      ? Math.random() < 0.7
      : (pCnt <= tCnt ? Math.random() < 0.68 : Math.random() < 0.32);
    targetPool = wantPhoto ? photoPool : textPool;
  } else if (photoPool.length > 0) {
    targetPool = photoPool;
  } else if (textPool.length > 0) {
    targetPool = textPool;
  }

  const rawChosen = targetPool[Math.floor(Math.random() * targetPool.length)];
  room.usedQuestionIds.add(rawChosen.id);
  const isPhoto = rawChosen.type === 'two_images' || (rawChosen.type === 'one_image' && rawChosen.image);
  if (isPhoto) room.photoCount = (room.photoCount || 0) + 1;
  else room.textCount = (room.textCount || 0) + 1;

  // Dynamic bluff/decoy image (55% chance to show the WRONG answer's verified photo when available)
  if (rawChosen.type === 'one_image' && rawChosen.decoyImage && Math.random() < 0.55) {
    return { ...rawChosen, image: rawChosen.decoyImage, isDecoyShown: true };
  }
  return rawChosen;
}

function startReadyPhase(room) {
  clearRoomTimers(room);
  room.phase = 'ready';
  room.roundNumber = 0;
  room.usedQuestionIds.clear();
  room.photoCount = 0;
  room.textCount = 0;
  room.lastPickerId = null;
  room.currentCategoryId = null;
  room.currentQuestion = null;
  room.revealData = null;
  room.bonusType = null;

  for (const p of room.players.values()) {
    const isTvHost = Boolean(p.isHost && room.settings.tvHostMode && room.players.size > 1);
    p.status = isTvHost ? 'tv_host' : 'active';
    p.score = 0;
    p.lives = 3;
    p.streak = 0;
    p.jokers = room.settings.jokersEnabled ? { shield: 1, double: 1 } : { shield: 0, double: 0 };
    p.activeJoker = null;
    p.lastPointsDelta = 0;
    p.lastAnswerMs = null;
    p.currentStep = 0;
    p.answered = null;
    p.decision = null;
    p.lastResult = null;
    p.totalAnswerTimeMs = 0;
    p.eliminatedAt = null;
  }

  room.timeLeft = 3;
  room.maxTime = 3;
  emitRoomState(room);

  room.timer = setInterval(() => {
    room.timeLeft--;
    if (room.timeLeft <= 0) {
      clearRoomTimers(room);
      startNextRound(room);
    } else {
      emitRoomState(room);
    }
  }, 1000);
}

function startNextRound(room) {
  clearRoomTimers(room);
  const active = getActivePlayers(room);
  if (active.length === 0) {
    finishGame(room);
    return;
  }

  const gMode = room.settings.gameMode || 'classic';
  if ((gMode === 'points' || gMode === 'teams') && room.roundNumber >= (room.settings.totalRounds || 15)) {
    finishGame(room);
    return;
  }

  room.roundNumber++;
  room.revealData = null;
  room.bonusType = null;

  // Random Bonus Round every 3rd round if enabled
  if (room.settings.bonusRounds && room.roundNumber >= 3 && room.roundNumber % 3 === 0) {
    const types = ['double', 'blitz', 'swap'];
    room.bonusType = types[Math.floor(Math.random() * types.length)];
  }

  for (const p of room.players.values()) {
    p.answered = null;
    p.decision = null;
    p.lastResult = null;
    p.activeJoker = null;
    p.lastPointsDelta = 0;
    p.lastAnswerMs = null;
  }

  const pickEvery = Number(room.settings.categoryPickEvery ?? 1);
  const shouldPickNow = pickEvery > 0 && ((room.roundNumber - 1) % pickEvery === 0);

  if (shouldPickNow) {
    startCategoryPickPhase(room, active);
  } else {
    const catId = pickEvery > 0 ? room.currentCategoryId : null;
    const q = pickRandomQuestion(room, catId);
    startQuestionPhase(room, q);
  }
}

function startCategoryPickPhase(room, activePlayers) {
  clearRoomTimers(room);
  let availCats = getAvailableCategories(room);
  if (availCats.length === 0) {
    room.usedQuestionIds.clear();
    availCats = getAvailableCategories(room);
  }

  // Pick a random active player (avoid repeating same picker if >= 2 active)
  let candidates = activePlayers;
  if (activePlayers.length > 1 && room.lastPickerId) {
    candidates = activePlayers.filter(p => p.id !== room.lastPickerId);
  }
  const picker = candidates[Math.floor(Math.random() * candidates.length)];
  room.lastPickerId = picker.id;
  room.picker = { id: picker.id, name: picker.name };

  // Shuffle and pick up to 4 categories for fast, fun choosing
  const shuffled = [...availCats].sort(() => Math.random() - 0.5);
  room.categoryOptions = shuffled.slice(0, Math.min(4, shuffled.length));

  room.phase = 'category_pick';
  room.timeLeft = room.settings.categoryPickTime;
  room.maxTime = room.settings.categoryPickTime;
  emitRoomState(room);

  room.timer = setInterval(() => {
    room.timeLeft--;
    if (room.timeLeft <= 0) {
      clearRoomTimers(room);
      const randCat = room.categoryOptions[Math.floor(Math.random() * room.categoryOptions.length)];
      room.currentCategoryId = randCat?.id || null;
      const q = pickRandomQuestion(room, room.currentCategoryId);
      startQuestionPhase(room, q);
    } else {
      emitRoomState(room);
    }
  }, 1000);
}

function startQuestionPhase(room, question) {
  clearRoomTimers(room);
  room.currentQuestion = question;
  room.picker = null;
  room.categoryOptions = null;
  room.phase = 'question';
  room.questionStartedAt = Date.now();
  const baseTime = room.settings.answerTime || 10;
  const roundTime = room.bonusType === 'blitz' ? 5 : baseTime;
  room.timeLeft = roundTime;
  room.maxTime = roundTime;
  emitRoomState(room);

  room.timer = setInterval(() => {
    room.timeLeft--;
    if (room.timeLeft <= 0) {
      clearRoomTimers(room);
      revealRound(room);
    } else {
      emitRoomState(room);
    }
  }, 1000);
}

function revealRound(room) {
  clearRoomTimers(room);
  room.phase = 'reveal';
  const correct = room.currentQuestion.correct;
  const gMode = room.settings.gameMode || 'classic';
  const maxMs = Math.max(1000, (room.maxTime || 10) * 1000);

  let redCount = 0;
  let blueCount = 0;
  const wrongNames = [];
  let fastestWinner = null;
  let fastestMs = Infinity;
  let slowestName = null;
  let slowestMs = -1;

  for (const p of room.players.values()) {
    if (p.status !== 'active') continue;
    if (p.answered === 'red') redCount++;
    if (p.answered === 'blue') blueCount++;

    const ansMs = p.lastAnswerMs !== null ? p.lastAnswerMs : maxMs;
    if (ansMs > slowestMs) {
      slowestMs = ansMs;
      slowestName = p.name;
    }

    const isDoubleRound = room.bonusType === 'double';
    const hasDoubleJoker = p.activeJoker === 'double';
    const hasShieldJoker = p.activeJoker === 'shield';
    const multiplier = (isDoubleRound ? 2 : 1) * (hasDoubleJoker ? 2 : 1);

    if (p.answered === correct) {
      p.currentStep++;
      p.streak = (p.streak || 0) + 1;
      p.lastResult = 'correct';

      if (ansMs < fastestMs) {
        fastestMs = ansMs;
        fastestWinner = p.name;
      }

      if (gMode === 'classic') {
        const ladderVal = getLadderValue(p.currentStep);
        const prevVal = p.score || 0;
        const gain = Math.max(50, ladderVal - prevVal) * multiplier;
        p.score = prevVal + gain;
        p.lastPointsDelta = gain;
      } else {
        // Points / Lives / Teams: base 100 + speed bonus (0..100) + streak bonus (25 per streak >= 2)
        const speedRatio = Math.max(0, Math.min(1, 1 - (ansMs / maxMs)));
        const speedBonus = Math.round(speedRatio * 100);
        const streakBonus = p.streak >= 2 ? Math.min(100, (p.streak - 1) * 25) : 0;
        const gained = (100 + speedBonus + streakBonus) * multiplier;
        p.score = (p.score || 0) + gained;
        p.lastPointsDelta = gained;
      }
    } else {
      p.streak = 0;
      if (hasShieldJoker) {
        // Shield protects from elimination / life loss!
        p.lastResult = 'shielded';
        p.lastPointsDelta = 0;
      } else {
        wrongNames.push(p.name);
        p.lastResult = p.answered === null ? 'timeout' : 'wrong';
        p.lastPointsDelta = 0;

        if (gMode === 'classic') {
          p.status = 'eliminated';
          p.score = 0;
          p.eliminatedAt = room.roundNumber;
        } else if (gMode === 'lives') {
          p.lives = Math.max(0, (p.lives ?? 3) - 1);
          if (p.lives <= 0) {
            p.status = 'eliminated';
            p.eliminatedAt = room.roundNumber;
          }
        }
        // In 'points' and 'teams' modes, nobody is eliminated!
      }
    }
  }

  const partyMessage = buildPartyMessage(room, wrongNames, fastestWinner, slowestName);
  room.revealData = {
    correct,
    redCount,
    blueCount,
    fastestWinner,
    partyMessage,
    bonusType: room.bonusType
  };
  emitRoomState(room);

  const revealDelay = partyMessage ? 4500 : 3000;
  room.timeout = setTimeout(() => {
    const remaining = getActivePlayers(room);
    if (remaining.length === 0) {
      finishGame(room);
    } else if ((gMode === 'points' || gMode === 'teams') && room.roundNumber >= (room.settings.totalRounds || 15)) {
      finishGame(room);
    } else if (gMode === 'classic' && room.settings.allowStop && room.roundNumber >= room.settings.allowStopFrom) {
      startDecisionPhase(room);
    } else {
      startNextRound(room);
    }
  }, revealDelay);
}

function startDecisionPhase(room) {
  clearRoomTimers(room);
  room.phase = 'decision';
  room.timeLeft = room.settings.decisionTime;
  room.maxTime = room.settings.decisionTime;
  for (const p of room.players.values()) {
    p.decision = null;
  }
  emitRoomState(room);

  room.timer = setInterval(() => {
    room.timeLeft--;
    if (room.timeLeft <= 0) {
      clearRoomTimers(room);
      finalizeDecisions(room);
    } else {
      emitRoomState(room);
    }
  }, 1000);
}

function finalizeDecisions(room) {
  clearRoomTimers(room);
  for (const p of room.players.values()) {
    if (p.status !== 'active') continue;
    if (p.decision === 'stop') {
      p.status = 'stopped';
      // p.score stays locked in!
    }
    // If 'continue' or null (timed out), stays active and proceeds
  }

  const remaining = getActivePlayers(room);
  if (remaining.length === 0) {
    finishGame(room);
  } else {
    startNextRound(room);
  }
}

function finishGame(room) {
  clearRoomTimers(room);
  room.phase = 'gameover';
  room.timeLeft = 0;
  emitRoomState(room);
}

// ==================== SOCKET HANDLERS ====================
io.on('connection', (socket) => {
  let currentRoomCode = null;

  socket.on('room:create', ({ name } = {}, cb) => {
    const cleanName = String(name || 'Játékvezető').trim().slice(0, 18) || 'Játékvezető';
    const code = generateRoomCode();
    const room = {
      code,
      phase: 'lobby',
      roundNumber: 0,
      timeLeft: 0,
      maxTime: 0,
      settings: {
        gameMode: 'points', // 'classic' | 'points' | 'lives' | 'teams'
        totalRounds: 15,
        answerTime: 10,
        decisionTime: 7,
        categoryPickTime: 10,
        allowStop: true,
        allowStopFrom: 3,
        categoryPickEvery: 1,
        partyTwist: 'off', // 'off' | 'drinks' | 'party'
        bonusRounds: true,
        jokersEnabled: true,
        tvHostMode: false
      },
      players: new Map(),
      usedQuestionIds: new Set(),
      lastPickerId: null,
      picker: null,
      categoryOptions: null,
      currentQuestion: null,
      revealData: null,
      bonusType: null,
      timer: null,
      timeout: null
    };

    room.players.set(socket.id, {
      id: socket.id,
      name: cleanName,
      isHost: true,
      status: 'active',
      team: 'red',
      lives: 3,
      streak: 0,
      jokers: { shield: 1, double: 1 },
      activeJoker: null,
      score: 0,
      lastPointsDelta: 0,
      lastAnswerMs: null,
      currentStep: 0,
      answered: null,
      decision: null,
      lastResult: null,
      totalAnswerTimeMs: 0
    });

    rooms.set(code, room);
    currentRoomCode = code;
    socket.join(code);

    if (typeof cb === 'function') cb({ ok: true, code, playerId: socket.id });
    emitRoomState(room);
  });

  socket.on('room:join', ({ code, name } = {}, cb) => {
    const cleanCode = String(code || '').trim().toUpperCase();
    const cleanName = String(name || 'Játékos').trim().slice(0, 18) || 'Játékos';
    const room = rooms.get(cleanCode);
    if (!room) {
      if (typeof cb === 'function') cb({ ok: false, error: 'Nem található ilyen szobakód!' });
      return;
    }

    const isLate = room.phase !== 'lobby';
    const redCnt = [...room.players.values()].filter(p => p.team === 'red').length;
    const blueCnt = [...room.players.values()].filter(p => p.team === 'blue').length;
    const autoTeam = redCnt <= blueCnt ? 'red' : 'blue';

    room.players.set(socket.id, {
      id: socket.id,
      name: cleanName,
      isHost: false,
      status: isLate ? 'eliminated' : 'active',
      team: autoTeam,
      lives: 3,
      streak: 0,
      jokers: { shield: 1, double: 1 },
      activeJoker: null,
      score: 0,
      lastPointsDelta: 0,
      lastAnswerMs: null,
      currentStep: 0,
      answered: null,
      decision: null,
      lastResult: null,
      totalAnswerTimeMs: 0
    });

    currentRoomCode = cleanCode;
    socket.join(cleanCode);

    if (typeof cb === 'function') cb({ ok: true, code: cleanCode, playerId: socket.id, spectator: isLate });
    emitRoomState(room);
  });

  socket.on('room:set_team', ({ team } = {}) => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'lobby') return;
    if (team !== 'red' && team !== 'blue') return;
    const player = room.players.get(socket.id);
    if (!player) return;
    player.team = team;
    emitRoomState(room);
  });

  socket.on('room:shuffle_teams', () => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'lobby') return;
    const caller = room.players.get(socket.id);
    if (!caller?.isHost) return;
    const list = [...room.players.values()];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    list.forEach((p, idx) => { p.team = idx % 2 === 0 ? 'red' : 'blue'; });
    emitRoomState(room);
  });

  socket.on('room:settings', (patch = {}) => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'lobby') return;
    const player = room.players.get(socket.id);
    if (!player?.isHost) return;

    if (['classic', 'points', 'lives', 'teams'].includes(patch.gameMode)) {
      room.settings.gameMode = patch.gameMode;
    }
    if ([10, 15, 20].includes(Number(patch.totalRounds))) {
      room.settings.totalRounds = Number(patch.totalRounds);
    }
    if ([8, 10, 12, 15].includes(Number(patch.answerTime))) {
      room.settings.answerTime = Number(patch.answerTime);
    }
    if (typeof patch.allowStop === 'boolean') {
      room.settings.allowStop = patch.allowStop;
    }
    if ([0, 1, 2, 3, 4].includes(Number(patch.categoryPickEvery))) {
      room.settings.categoryPickEvery = Number(patch.categoryPickEvery);
    }
    if (['off', 'drinks', 'party'].includes(patch.partyTwist)) {
      room.settings.partyTwist = patch.partyTwist;
    }
    if (typeof patch.bonusRounds === 'boolean') {
      room.settings.bonusRounds = patch.bonusRounds;
    }
    if (typeof patch.jokersEnabled === 'boolean') {
      room.settings.jokersEnabled = patch.jokersEnabled;
    }
    if (typeof patch.tvHostMode === 'boolean') {
      room.settings.tvHostMode = patch.tvHostMode;
    }
    emitRoomState(room);
  });

  socket.on('room:start', () => {
    const room = rooms.get(currentRoomCode);
    if (!room || (room.phase !== 'lobby' && room.phase !== 'gameover')) return;
    const player = room.players.get(socket.id);
    if (!player?.isHost) return;
    try { questionBank = loadQuestionBank(); } catch (e) {}
    startReadyPhase(room);
  });

  socket.on('room:restart', () => {
    const room = rooms.get(currentRoomCode);
    if (!room) return;
    const player = room.players.get(socket.id);
    if (!player?.isHost) return;
    clearRoomTimers(room);
    room.phase = 'lobby';
    room.roundNumber = 0;
    room.currentQuestion = null;
    room.revealData = null;
    room.picker = null;
    room.categoryOptions = null;
    for (const p of room.players.values()) {
      p.status = 'active';
      p.score = 0;
      p.currentStep = 0;
      p.answered = null;
      p.decision = null;
      p.lastResult = null;
      p.totalAnswerTimeMs = 0;
    }
    emitRoomState(room);
  });

  socket.on('game:pick_category', ({ categoryId } = {}) => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'category_pick') return;
    if (room.picker?.id !== socket.id) return;
    const valid = room.categoryOptions?.some(c => c.id === categoryId);
    if (!valid) return;

    clearRoomTimers(room);
    room.currentCategoryId = categoryId;
    const q = pickRandomQuestion(room, categoryId);
    startQuestionPhase(room, q);
  });

  socket.on('game:use_joker', ({ joker } = {}) => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'question') return;
    if (!room.settings.jokersEnabled) return;
    if (joker !== 'shield' && joker !== 'double') return;
    const player = room.players.get(socket.id);
    if (!player || player.status !== 'active' || player.activeJoker) return;
    if (!player.jokers || (player.jokers[joker] || 0) <= 0) return;

    player.jokers[joker]--;
    player.activeJoker = joker;
    emitRoomState(room);
  });

  socket.on('game:answer', ({ choice } = {}) => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'question') return;
    if (choice !== 'red' && choice !== 'blue') return;
    const player = room.players.get(socket.id);
    if (!player || player.status !== 'active' || player.answered !== null) return;

    const elapsed = Math.max(0, Date.now() - room.questionStartedAt);
    player.answered = choice;
    player.lastAnswerMs = elapsed;
    player.totalAnswerTimeMs += elapsed;

    // Check if all active players have answered
    const active = getActivePlayers(room);
    const allAnswered = active.every(p => p.answered !== null);
    if (allAnswered) {
      revealRound(room);
    } else {
      emitRoomState(room);
    }
  });

  socket.on('game:decision', ({ decision } = {}) => {
    const room = rooms.get(currentRoomCode);
    if (!room || room.phase !== 'decision') return;
    if (decision !== 'stop' && decision !== 'continue') return;
    const player = room.players.get(socket.id);
    if (!player || player.status !== 'active' || player.decision !== null) return;

    player.decision = decision;

    const active = getActivePlayers(room);
    const allDecided = active.every(p => p.decision !== null);
    if (allDecided) {
      finalizeDecisions(room);
    } else {
      emitRoomState(room);
    }
  });

  socket.on('room:leave', () => {
    handleLeave();
  });

  socket.on('disconnect', () => {
    handleLeave();
  });

  function handleLeave() {
    if (!currentRoomCode) return;
    const room = rooms.get(currentRoomCode);
    if (!room) {
      currentRoomCode = null;
      return;
    }
    const leaving = room.players.get(socket.id);
    room.players.delete(socket.id);
    socket.leave(currentRoomCode);
    currentRoomCode = null;

    if (room.players.size === 0) {
      clearRoomTimers(room);
      rooms.delete(room.code);
      return;
    }

    // Transfer host if host left
    if (leaving?.isHost) {
      const nextHost = room.players.values().next().value;
      if (nextHost) nextHost.isHost = true;
    }

    // If picker disconnected during category_pick, pick randomly immediately
    if (room.phase === 'category_pick' && room.picker?.id === socket.id) {
      clearRoomTimers(room);
      const randCat = room.categoryOptions?.[0];
      const q = pickRandomQuestion(room, randCat?.id);
      startQuestionPhase(room, q);
      return;
    }

    // Check if remaining active players all answered/decided
    const active = getActivePlayers(room);
    if (room.phase === 'question') {
      if (active.length === 0) {
        finishGame(room);
        return;
      }
      if (active.every(p => p.answered !== null)) {
        revealRound(room);
        return;
      }
    } else if (room.phase === 'decision') {
      if (active.length === 0) {
        finishGame(room);
        return;
      }
      if (active.every(p => p.decision !== null)) {
        finalizeDecisions(room);
        return;
      }
    }

    emitRoomState(room);
  }
});

// Attach Activity, Poker & Rummy multiplayer namespaces (/activity, /poker, /rummy)
const attachActivityServer = require('./activity-server');
attachActivityServer(io);
const attachPokerServer = require('./poker-server');
attachPokerServer(io);
const attachRummyServer = require('./rummy-server');
attachRummyServer(io);
const attachPartyGames = require('./party-games-server');
attachPartyGames(io);
const attachCrowdGames = require('./crowd-games-server');
attachCrowdGames(io);
const attachHonfoglalo = require('./honfoglalo-server');
attachHonfoglalo(io);
const attachSocialGames = require('./social-games-server');
attachSocialGames(io);
const attachCreativeGames = require('./creative-games-server');
attachCreativeGames(io);
const attachTacticalGames = require('./tactical-games-server');
attachTacticalGames(io);
const attachClassicGames = require('./classic-games-server');
attachClassicGames(io);
const attachBoardGames = require('./board-games-server');
attachBoardGames(io);
const attachCombatGames = require('./combat-games-server');
attachCombatGames(io);
const attachClassics2 = require('./classics2-server');
attachClassics2(io);
const attachModernGames = require('./modern-games-server');
attachModernGames(io);
const attachMilliomos = require('./milliomos-server');
attachMilliomos(io);
const attachTvShows = require('./tvshows-server');
attachTvShows(io);
const attachTvShows2 = require('./tvshows2-server');
attachTvShows2(io);
const attachParty2 = require('./party2-server');
attachParty2(io);
const attachSzilveszter = require('./szilveszter-server');
attachSzilveszter(app, io, verifyAdminToken);

// ==================== GAME POPULARITY & ANALYTICS API ====================
const GAME_STATS_PATH = path.join(__dirname, 'data', 'game_stats.json');
let gameStats = {};
try {
  if (fs.existsSync(GAME_STATS_PATH)) {
    gameStats = JSON.parse(fs.readFileSync(GAME_STATS_PATH, 'utf8')) || {};
  }
} catch { gameStats = {}; }

function getOrCreateStat(gameId) {
  const id = String(gameId || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
  if (!id) return null;
  if (!gameStats[id]) gameStats[id] = { opens: 0, likes: 0, playSeconds: 0 };
  return { id, stat: gameStats[id] };
}

function calcPopularity(s) {
  return (s.opens || 0) * 2 + (s.likes || 0) * 10 + Math.floor((s.playSeconds || 0) / 30);
}

function saveGameStatsFile() {
  try {
    fs.writeFileSync(GAME_STATS_PATH, JSON.stringify(gameStats, null, 2), 'utf8');
  } catch { /* ignore */ }
}

async function initPostgresGameStats() {
  if (!pgPool) return;
  try {
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS game_stats (
        game_id TEXT PRIMARY KEY,
        opens INTEGER NOT NULL DEFAULT 0,
        likes INTEGER NOT NULL DEFAULT 0,
        play_seconds INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    const res = await pgPool.query('SELECT * FROM game_stats');
    for (const row of res.rows) {
      gameStats[row.game_id] = {
        opens: Number(row.opens) || 0,
        likes: Number(row.likes) || 0,
        playSeconds: Number(row.play_seconds) || 0
      };
    }
  } catch (e) {
    console.error('PostgreSQL game_stats init error:', e.message);
  }
}
initPostgresGameStats();

async function persistGameStat(id, stat) {
  saveGameStatsFile();
  if (!pgPool) return;
  try {
    await pgPool.query(`
      INSERT INTO game_stats (game_id, opens, likes, play_seconds, updated_at)
      VALUES ($1, $2, $3, $4, NOW())
      ON CONFLICT (game_id) DO UPDATE SET
        opens = EXCLUDED.opens,
        likes = EXCLUDED.likes,
        play_seconds = EXCLUDED.play_seconds,
        updated_at = NOW()
    `, [id, stat.opens || 0, stat.likes || 0, stat.playSeconds || 0]);
  } catch { /* ignore */ }
}

app.get('/api/games/stats', (req, res) => {
  const out = {};
  Object.entries(gameStats).forEach(([id, s]) => {
    out[id] = { ...s, score: calcPopularity(s) };
  });
  res.json({ ok: true, stats: out });
});

app.post('/api/games/open', (req, res) => {
  const rec = getOrCreateStat(req.body?.gameId);
  if (!rec) return res.status(400).json({ ok: false });
  rec.stat.opens = (rec.stat.opens || 0) + 1;
  persistGameStat(rec.id, rec.stat);
  res.json({ ok: true, stat: { ...rec.stat, score: calcPopularity(rec.stat) } });
});

app.post('/api/games/time', (req, res) => {
  const rec = getOrCreateStat(req.body?.gameId);
  const secs = Math.max(0, Math.min(600, Math.floor(Number(req.body?.seconds) || 0)));
  if (!rec || secs <= 0) return res.json({ ok: true });
  rec.stat.playSeconds = (rec.stat.playSeconds || 0) + secs;
  persistGameStat(rec.id, rec.stat);
  res.json({ ok: true, stat: { ...rec.stat, score: calcPopularity(rec.stat) } });
});

app.post('/api/games/like', (req, res) => {
  const rec = getOrCreateStat(req.body?.gameId);
  if (!rec) return res.status(400).json({ ok: false });
  const delta = Number(req.body?.delta) < 0 ? -1 : 1;
  rec.stat.likes = Math.max(0, (rec.stat.likes || 0) + delta);
  persistGameStat(rec.id, rec.stat);
  res.json({ ok: true, stat: { ...rec.stat, score: calcPopularity(rec.stat) } });
});

// ============================================================================
// PARTY LIVE ENGINE: Emoji Reactions, Quick Room Chat, Host Kick, Evening Cup,
// Dual-Screen TV/Admin Sync, Soundboard, Challenge Wheel & Custom Questions
// ============================================================================
const CUP_FILE = path.join(__dirname, 'data', 'party_cup.json');
let partyCup = { players: {}, history: [], startedAt: new Date().toISOString() };
try {
  if (fs.existsSync(CUP_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(CUP_FILE, 'utf8'));
    if (parsed && typeof parsed === 'object') partyCup = { players: parsed.players || {}, history: parsed.history || [], startedAt: parsed.startedAt || new Date().toISOString() };
  }
} catch { /* ignore */ }

function savePartyCup() {
  try { fs.writeFileSync(CUP_FILE, JSON.stringify(partyCup, null, 2), 'utf8'); } catch { /* ignore */ }
  persistPartyKv('party_cup', partyCup);
}

function getCupLeaderboard() {
  return Object.entries(partyCup.players)
    .map(([name, info]) => ({ name, wins: info.wins || 0, points: info.points || 0, lastGame: info.lastGame || '' }))
    .sort((a, b) => b.points - a.points || b.wins - a.wins || a.name.localeCompare(b.name, 'hu'));
}

// Custom Inside-Joke Questions ("Belsős Poénok")
const CUSTOM_Q_FILE = path.join(__dirname, 'data', 'custom_questions.json');
let customQuestions = { mostlikely: [], badchoices: [], truth: [] };
try {
  if (fs.existsSync(CUSTOM_Q_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(CUSTOM_Q_FILE, 'utf8'));
    if (parsed && typeof parsed === 'object') {
      customQuestions = {
        mostlikely: Array.isArray(parsed.mostlikely) ? parsed.mostlikely : [],
        badchoices: Array.isArray(parsed.badchoices) ? parsed.badchoices : [],
        truth: Array.isArray(parsed.truth) ? parsed.truth : []
      };
    }
  }
} catch { /* ignore */ }

function saveCustomQuestions() {
  try { fs.writeFileSync(CUSTOM_Q_FILE, JSON.stringify(customQuestions, null, 2), 'utf8'); } catch { /* ignore */ }
  persistPartyKv('custom_questions', customQuestions);
}
global.PARTYBOX_CUSTOM_QUESTIONS = customQuestions;

// Per-Game Persistent Leaderboards (ALL 62+ games -> JSON + PostgreSQL party_kv)
const GAME_LB_FILE = path.join(__dirname, 'data', 'game_leaderboards.json');
let gameLeaderboards = {};
try {
  if (fs.existsSync(GAME_LB_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(GAME_LB_FILE, 'utf8'));
    if (parsed && typeof parsed === 'object') gameLeaderboards = parsed;
  }
} catch { /* ignore */ }

function saveGameLeaderboards() {
  try { fs.writeFileSync(GAME_LB_FILE, JSON.stringify(gameLeaderboards, null, 2), 'utf8'); } catch { /* ignore */ }
  persistPartyKv('game_leaderboards', gameLeaderboards);
}

function getGameLeaderboardEntries(gameId) {
  const g = gameLeaderboards[gameId];
  if (!g || !g.players) return [];
  return Object.values(g.players)
    .map(p => ({
      name: p.name,
      bestScore: Number(p.bestScore) || 0,
      wins: Number(p.wins) || 0,
      plays: Number(p.plays) || 1,
      lastPlayed: p.lastPlayed || ''
    }))
    .sort((a, b) => b.bestScore - a.bestScore || b.wins - a.wins || b.plays - a.plays || a.name.localeCompare(b.name, 'hu'))
    .slice(0, 30);
}

// Persist party_cup & custom_questions to PostgreSQL so they survive Render restarts!
async function persistPartyKv(key, value) {
  if (!pgPool) return;
  try {
    await pgPool.query(`
      INSERT INTO party_kv (k, v, updated_at) VALUES ($1, $2, NOW())
      ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v, updated_at = NOW()
    `, [key, JSON.stringify(value)]);
  } catch { /* ignore */ }
}

async function initPostgresPartyKv() {
  if (!pgPool) return;
  try {
    await pgPool.query(`
      CREATE TABLE IF NOT EXISTS party_kv (
        k TEXT PRIMARY KEY,
        v TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    const res = await pgPool.query('SELECT k, v FROM party_kv');
    for (const row of res.rows) {
      const parsed = JSON.parse(row.v);
      if (row.k === 'party_cup' && parsed && typeof parsed === 'object') {
        partyCup = { players: parsed.players || {}, history: parsed.history || [], startedAt: parsed.startedAt || new Date().toISOString() };
      } else if (row.k === 'custom_questions' && parsed && typeof parsed === 'object') {
        customQuestions.mostlikely = Array.isArray(parsed.mostlikely) ? parsed.mostlikely : [];
        customQuestions.badchoices = Array.isArray(parsed.badchoices) ? parsed.badchoices : [];
        customQuestions.truth = Array.isArray(parsed.truth) ? parsed.truth : [];
      } else if (row.k === 'game_leaderboards' && parsed && typeof parsed === 'object') {
        gameLeaderboards = parsed;
      }
    }
  } catch (e) {
    console.error('PostgreSQL party_kv init error:', e.message);
  }
}
initPostgresPartyKv();

// Shared TV / Admin State
const WHEEL_PACKS = {
  family: [
    '💃 Táncolj 10 másodpercet zene nélkül!',
    '🎤 Énekelj el egy ismert refrént!',
    '🦖 Utánozz egy dinoszauruszt 5 mp-ig!',
    '👏 Mondj 3 bókot a győztesnek!',
    '🤪 Készíts egy vicces szelfit a csapattal!',
    '🐸 Ugrálj békaként 3-szor!',
    '🎭 Beszélj akcentussal a következő kör végéig!',
    '🎁 Szerencséd van! Megúsztad büntetés nélkül!'
  ],
  party18: [
    '🍻 2 korty a vesztesnek!',
    '🥂 Koccints a győztessel és igyál egyet!',
    '💃 10 mp tánc VAGY 3 korty!',
    '🎤 Énekelj egy sort VAGY 2 korty!',
    '🔥 Válassz valakit, aki veled együtt iszik!',
    '🍻 Mindenki iszik 1 kortyot!',
    '🤫 Vallj be egy vicces kínos sztorit VAGY 2 korty!',
    '👑 Immunitás! Te választod ki, ki igyon helyetted!'
  ]
};

let tvState = {
  mode: 'welcome', // 'welcome' | 'game' | 'countdown' | 'wheel' | 'message'
  bannerText: '🎉 52 játék telefonról, telepítés nélkül!',
  messageText: '🎉 BULI VAN!',
  featuredGame: null, // { id, title, icon, roomCode }
  countdownTarget: `${new Date().getFullYear()}-12-31T23:59:59`,
  countdownTitle: '🎆 VISSZASZÁMLÁLÁS ÉJFÉLIG',
  wheelPack: 'family',
  wheelLast: null
};

const plNsp = io.of('/party-live');
const plRooms = new Map(); // roomKey -> { members: Map<socketId, { id, name, isHost }>, chat: [] }
const ALLOWED_EMOJIS = new Set(['👏', '😂', '🔥', '😱', '🤯', '💀', '🍻', '🎉', '❤️', '👑']);

let activePoll = null;
let activeBuzzer = null;
let activeShake = null;
function activePollPublic() {
  if (!activePoll) return null;
  const total = activePoll.options.reduce((s, o) => s + o.votes, 0);
  return { id: activePoll.id, open: activePoll.open, timeLeft: activePoll.timeLeft, total, options: activePoll.options };
}

function emitPLStats() {
  const tvCount = plNsp.adapter.rooms.get('TV_SCREEN')?.size || 0;
  const totalOnline = plNsp.sockets.size;
  plNsp.emit('pl:stats', { tvCount, totalOnline });
}

function emitPLMembers(roomKey) {
  const r = plRooms.get(roomKey);
  if (!r) return;
  plNsp.to(roomKey).emit('pl:members', { members: [...r.members.values()] });
}

plNsp.on('connection', socket => {
  let curKey = null;
  let myName = 'Vendég';

  // Send current TV state on connect (used by /tv.html & /host.html)
  socket.emit('pl:tv_state', { tvState, leaderboard: getCupLeaderboard(), wheelPacks: WHEEL_PACKS, poll: activePollPublic() });
  if (activePoll?.open) socket.emit('pl:poll_state', activePollPublic());
  emitPLStats();

  socket.on('pl:join', ({ roomKey, name, isHost } = {}) => {
    const cleanKey = String(roomKey || '').trim().slice(0, 48);
    if (!cleanKey) return;
    if (curKey && curKey !== cleanKey) {
      socket.leave(curKey);
      const old = plRooms.get(curKey);
      if (old) { old.members.delete(socket.id); if (!old.members.size) plRooms.delete(curKey); else emitPLMembers(curKey); }
    }
    curKey = cleanKey;
    myName = String(name || 'Vendég').trim().slice(0, 22) || 'Vendég';
    socket.join(curKey);
    if (!plRooms.has(curKey)) plRooms.set(curKey, { members: new Map(), chat: [] });
    const r = plRooms.get(curKey);
    r.members.set(socket.id, { id: socket.id, name: myName, isHost: Boolean(isHost) });
    socket.emit('pl:chat_history', { chat: r.chat });
    emitPLMembers(curKey);
    emitPLStats();
  });

  socket.on('pl:react', ({ emoji, name } = {}) => {
    if (!ALLOWED_EMOJIS.has(emoji)) return;
    const sender = String(name || myName || 'Vendég').trim().slice(0, 24);
    if (curKey) plNsp.to(curKey).emit('pl:react', { emoji, name: sender });
    // Always mirror reactions to the Big-Screen TV room!
    plNsp.to('TV_SCREEN').emit('pl:react', { emoji, name: sender });
  });

  socket.on('pl:chat', ({ text } = {}) => {
    if (!curKey) return;
    const msg = String(text || '').trim().slice(0, 120);
    if (!msg) return;
    const r = plRooms.get(curKey);
    if (!r) return;
    const entry = { id: Date.now() + Math.random(), name: myName, text: msg, ts: new Date().toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' }) };
    r.chat.push(entry);
    if (r.chat.length > 35) r.chat.shift();
    plNsp.to(curKey).emit('pl:chat', entry);
  });

  socket.on('pl:kick', ({ targetId } = {}) => {
    if (!curKey || !targetId || targetId === socket.id) return;
    const r = plRooms.get(curKey);
    if (!r) return;
    const targetSock = plNsp.sockets.get(targetId);
    if (targetSock) {
      targetSock.emit('pl:kicked', { by: myName });
      targetSock.leave(curKey);
    }
    r.members.delete(targetId);
    emitPLMembers(curKey);
  });

  // Admin -> TV & Phones controls (strictly protected by signed adminToken with explicit ack!)
  let isAuthedAdmin = verifyAdminToken(socket.handshake?.auth?.adminToken);
  socket.on('pl:admin_auth', ({ adminToken } = {}, cb) => {
    isAuthedAdmin = verifyAdminToken(adminToken);
    if (typeof cb === 'function') cb({ ok: isAuthedAdmin });
  });

  function requireAdmin(cb) {
    if (!isAuthedAdmin) {
      socket.emit('pl:admin_denied', { error: 'Lejárt vagy hiányzó admin belépés!' });
      if (typeof cb === 'function') cb({ ok: false, error: 'Nincs admin jogosultság!' });
      return false;
    }
    return true;
  }

  socket.on('pl:tv_update', (patch, cb) => {
    if (!requireAdmin(cb) || !patch || typeof patch !== 'object') return;
    if (['welcome', 'game', 'countdown', 'wheel', 'message', 'poll'].includes(patch.mode)) tvState.mode = patch.mode;
    if (typeof patch.bannerText === 'string') tvState.bannerText = patch.bannerText.trim().slice(0, 120);
    if (typeof patch.messageText === 'string') tvState.messageText = patch.messageText.trim().slice(0, 120);
    if (patch.featuredGame !== undefined) tvState.featuredGame = patch.featuredGame;
    if (typeof patch.countdownTarget === 'string' || typeof patch.countdownTarget === 'number') tvState.countdownTarget = patch.countdownTarget;
    if (typeof patch.countdownTitle === 'string') tvState.countdownTitle = patch.countdownTitle.trim().slice(0, 60);
    if (['family', 'party18'].includes(patch.wheelPack)) tvState.wheelPack = patch.wheelPack;
    plNsp.emit('pl:tv_state', { tvState, leaderboard: getCupLeaderboard(), wheelPacks: WHEEL_PACKS, poll: activePollPublic() });
    if (typeof cb === 'function') cb({ ok: true });
  });

  socket.on('pl:sfx', ({ sound, allPhones } = {}, cb) => {
    if (!requireAdmin(cb)) return;
    const allowed = ['drumroll', 'fail', 'applause', 'airhorn', 'champagne', 'drama', 'victory', 'tick'];
    if (!allowed.includes(sound)) return;
    if (allPhones) plNsp.emit('pl:sfx', { sound });
    else plNsp.to('TV_SCREEN').emit('pl:sfx', { sound });
    if (typeof cb === 'function') cb({ ok: true });
  });

  socket.on('pl:wheel_spin', ({ pack, playerName } = {}, cb) => {
    if (!requireAdmin(cb)) return;
    const pKey = ['family', 'party18'].includes(pack) ? pack : tvState.wheelPack;
    const list = WHEEL_PACKS[pKey];
    const idx = Math.floor(Math.random() * list.length);
    tvState.mode = 'wheel';
    tvState.wheelPack = pKey;
    tvState.wheelLast = { idx, text: list[idx], playerName: String(playerName || '').trim().slice(0, 22), ts: Date.now() };
    plNsp.emit('pl:tv_state', { tvState, leaderboard: getCupLeaderboard(), wheelPacks: WHEEL_PACKS, poll: activePollPublic() });
    plNsp.emit('pl:wheel_spin', { pack: pKey, idx, text: list[idx], playerName: tvState.wheelLast.playerName, items: list });
    if (typeof cb === 'function') cb({ ok: true, text: list[idx] });
  });

  socket.on('pl:fireworks', ({ title } = {}, cb) => {
    if (!requireAdmin(cb)) return;
    plNsp.emit('pl:fireworks', { title: String(title || '🎆 BOLDOG ÚJ ÉVET! 🥂').slice(0, 60) });
    if (typeof cb === 'function') cb({ ok: true });
  });

  // Feature #1: Push-to-Phones ("Mindenki ugorjon át ide!")
  socket.on('pl:push_game', ({ id, title, icon, roomCode } = {}, cb) => {
    if (!requireAdmin(cb)) return;
    const cleanId = String(id || '').replace(/[^a-z0-9_-]/gi, '').toLowerCase();
    if (!cleanId) return;
    const rc = String(roomCode || '').trim().toUpperCase().slice(0, 4);
    const payload = { id: cleanId, title: String(title || cleanId.toUpperCase()).slice(0, 40), icon: String(icon || '🎮').slice(0, 6), roomCode: rc };
    tvState.mode = 'game';
    tvState.featuredGame = payload;
    plNsp.emit('pl:tv_state', { tvState, leaderboard: getCupLeaderboard(), wheelPacks: WHEEL_PACKS, poll: activePollPublic() });
    plNsp.emit('pl:push_game', payload);
    if (typeof cb === 'function') cb({ ok: true });
  });

  // Push everyone back to the Main Hub
  socket.on('pl:push_hub', ({} = {}, cb) => {
    if (!requireAdmin(cb)) return;
    tvState.mode = 'welcome';
    plNsp.emit('pl:tv_state', { tvState, leaderboard: getCupLeaderboard(), wheelPacks: WHEEL_PACKS, poll: activePollPublic() });
    plNsp.emit('pl:push_hub', { text: '🏠 A házigazda visszahívott mindenkit a Főoldalra!' });
    if (typeof cb === 'function') cb({ ok: true });
  });

  // Feature #2: Live "Next Game" Poll on TV + Phones
  socket.on('pl:poll_start', ({ options, durationSec } = {}, cb) => {
    if (!requireAdmin(cb)) return;
    if (!Array.isArray(options) || options.length < 2) return;
    if (activePoll?.timer) clearInterval(activePoll.timer);
    const sec = Math.max(10, Math.min(60, Number(durationSec) || 20));
    activePoll = {
      id: 'poll_' + Date.now(),
      open: true,
      timeLeft: sec,
      options: options.slice(0, 4).map(o => ({
        id: String(o.id || ''),
        title: String(o.title || o.id || '').slice(0, 36),
        icon: String(o.icon || '🎮').slice(0, 6),
        votes: 0
      })),
      voters: new Map(),
      timer: null
    };
    tvState.mode = 'poll';
    plNsp.emit('pl:tv_state', { tvState, leaderboard: getCupLeaderboard(), wheelPacks: WHEEL_PACKS, poll: activePollPublic() });
    plNsp.emit('pl:poll_state', activePollPublic());
    activePoll.timer = setInterval(() => {
      if (!activePoll) return;
      activePoll.timeLeft--;
      if (activePoll.timeLeft <= 0) {
        clearInterval(activePoll.timer);
        activePoll.timer = null;
        activePoll.open = false;
        plNsp.to('TV_SCREEN').emit('pl:sfx', { sound: 'victory' });
      }
      plNsp.emit('pl:poll_state', activePollPublic());
    }, 1000);
    if (typeof cb === 'function') cb({ ok: true });
  });

  socket.on('pl:poll_vote', ({ pollId, idx } = {}) => {
    if (!activePoll || !activePoll.open || activePoll.id !== pollId) return;
    const i = Number(idx);
    if (isNaN(i) || i < 0 || i >= activePoll.options.length) return;
    const prev = activePoll.voters.get(socket.id);
    if (prev !== undefined && activePoll.options[prev]) activePoll.options[prev].votes = Math.max(0, activePoll.options[prev].votes - 1);
    activePoll.voters.set(socket.id, i);
    activePoll.options[i].votes++;
    plNsp.emit('pl:poll_state', activePollPublic());
  });

  // Feature: Full-Screen Party Show Effects (Disco, Toast, Siren, Snow, Hearts)
  socket.on('pl:effect', ({ type, text } = {}, cb) => {
    if (!requireAdmin(cb)) return;
    if (!['disco', 'toast', 'siren', 'snow', 'hearts'].includes(type)) return;
    plNsp.emit('pl:effect', { type, text: String(text || '').trim().slice(0, 80) });
    if (typeof cb === 'function') cb({ ok: true });
  });

  // Feature: Hungarian Text-to-Speech Announcer (TV + All Phones)
  socket.on('pl:speak', ({ text, allPhones } = {}, cb) => {
    if (!requireAdmin(cb)) return;
    const clean = String(text || '').trim().slice(0, 160);
    if (!clean) return;
    if (allPhones) plNsp.emit('pl:speak', { text: clean });
    else plNsp.to('TV_SCREEN').emit('pl:speak', { text: clean });
    if (typeof cb === 'function') cb({ ok: true });
  });

  // Feature: Flash Buzzer ("Ki nyomja meg először?")
  socket.on('pl:buzzer_start', ({ prompt } = {}, cb) => {
    if (!requireAdmin(cb)) return;
    activeBuzzer = { id: 'bz_' + Date.now(), startedAt: Date.now(), open: true, prompt: String(prompt || '⚡ NYOMD MEG A LEGGYORSABBAN!').slice(0, 80) };
    plNsp.emit('pl:buzzer_start', { id: activeBuzzer.id, prompt: activeBuzzer.prompt });
    if (typeof cb === 'function') cb({ ok: true });
  });

  socket.on('pl:buzzer_hit', ({ id, name } = {}) => {
    if (!activeBuzzer || !activeBuzzer.open || activeBuzzer.id !== id) return;
    activeBuzzer.open = false;
    const ms = Math.max(1, Date.now() - activeBuzzer.startedAt);
    const winnerName = String(name || myName || 'Játékos').trim().slice(0, 24);
    plNsp.emit('pl:buzzer_win', { id, winnerName, ms });
  });

  // Feature: Champagne Shake Race ("Pezsgőrázás")
  socket.on('pl:shake_start', ({} = {}, cb) => {
    if (!requireAdmin(cb)) return;
    activeShake = { id: 'sh_' + Date.now(), startedAt: Date.now(), open: true };
    plNsp.emit('pl:shake_start', { id: activeShake.id });
    if (typeof cb === 'function') cb({ ok: true });
  });

  socket.on('pl:shake_win', ({ id, name } = {}) => {
    if (!activeShake || !activeShake.open || activeShake.id !== id) return;
    activeShake.open = false;
    const ms = Math.max(100, Date.now() - activeShake.startedAt);
    const winnerName = String(name || myName || 'Játékos').trim().slice(0, 24);
    plNsp.emit('pl:shake_result', { id, winnerName, ms });
  });

  socket.on('disconnect', () => {
    emitPLStats();
    if (!curKey) return;
    const r = plRooms.get(curKey);
    if (!r) return;
    r.members.delete(socket.id);
    if (!r.members.size) plRooms.delete(curKey);
    else emitPLMembers(curKey);
  });
});

app.get('/api/custom-questions', (req, res) => {
  res.json({ ok: true, questions: customQuestions });
});

app.post('/api/custom-questions', (req, res) => {
  if (!verifyAdminReq(req)) return res.status(403).json({ ok: false, error: 'Nincs admin jogosultság!' });
  const type = String(req.body?.type || '');
  const text = String(req.body?.text || '').trim().slice(0, 160);
  if (!['mostlikely', 'badchoices', 'truth'].includes(type) || text.length < 4) {
    return res.status(400).json({ ok: false, error: 'Érvénytelen kérdés vagy kategória!' });
  }
  const item = { id: 'cq_' + Date.now() + '_' + Math.floor(Math.random() * 999), text };
  customQuestions[type].push(item);
  saveCustomQuestions();
  res.json({ ok: true, questions: customQuestions });
});

app.delete('/api/custom-questions/:type/:id', (req, res) => {
  if (!verifyAdminReq(req)) return res.status(403).json({ ok: false, error: 'Nincs admin jogosultság!' });
  const { type, id } = req.params;
  if (!customQuestions[type]) return res.status(400).json({ ok: false });
  customQuestions[type] = customQuestions[type].filter(x => x.id !== id);
  saveCustomQuestions();
  res.json({ ok: true, questions: customQuestions });
});

app.get('/api/cup', (req, res) => {
  res.json({ ok: true, leaderboard: getCupLeaderboard(), history: partyCup.history.slice(-15).reverse(), startedAt: partyCup.startedAt });
});

app.post('/api/cup/win', (req, res) => {
  if (!verifyAdminReq(req)) return res.status(403).json({ ok: false, error: 'Csak az Admin adhat pontot az Esti Bajnokságban!' });
  const name = String(req.body?.name || '').trim().slice(0, 22);
  const game = String(req.body?.game || 'PARTYBOX').trim().slice(0, 32);
  const pts = Math.max(1, Math.min(10, Math.floor(Number(req.body?.points) || 3)));
  if (!name) return res.status(400).json({ ok: false, error: 'Add meg a győztes nevét!' });
  if (!partyCup.players[name]) partyCup.players[name] = { wins: 0, points: 0, lastGame: '' };
  partyCup.players[name].wins += 1;
  partyCup.players[name].points += pts;
  partyCup.players[name].lastGame = game;
  partyCup.history.push({ name, game, points: pts, ts: new Date().toLocaleTimeString('hu-HU', { hour: '2-digit', minute: '2-digit' }) });
  if (partyCup.history.length > 50) partyCup.history.shift();
  savePartyCup();
  const payload = { ok: true, leaderboard: getCupLeaderboard(), history: partyCup.history.slice(-15).reverse() };
  plNsp.emit('pl:cup_update', payload);
  res.json(payload);
});

app.delete('/api/cup/player/:name', (req, res) => {
  if (!verifyAdminReq(req)) return res.status(403).json({ ok: false, error: 'Nincs admin jogosultság!' });
  const name = decodeURIComponent(String(req.params.name || '')).trim();
  if (partyCup.players[name]) {
    delete partyCup.players[name];
    savePartyCup();
  }
  const payload = { ok: true, leaderboard: getCupLeaderboard(), history: partyCup.history.slice(-15).reverse() };
  plNsp.emit('pl:cup_update', payload);
  res.json(payload);
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, uptime: Math.floor(process.uptime()), online: plNsp.sockets.size });
});

// ==================== GAMEPLAY & ERROR DIAGNOSTIC REPORTS ====================
const BUG_REPORTS_FILE = path.join(__dirname, 'data', 'bug_reports.json');
let bugReports = [];
try {
  if (fs.existsSync(BUG_REPORTS_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(BUG_REPORTS_FILE, 'utf8'));
    if (Array.isArray(parsed)) bugReports = parsed.slice(0, 200);
  }
} catch {}

let saveReportsTimer = null;
function saveBugReports() {
  clearTimeout(saveReportsTimer);
  saveReportsTimer = setTimeout(() => {
    try {
      fs.mkdirSync(path.dirname(BUG_REPORTS_FILE), { recursive: true });
      fs.writeFileSync(BUG_REPORTS_FILE, JSON.stringify(bugReports.slice(0, 200), null, 2), 'utf8');
    } catch {}
  }, 400);
}

app.post('/api/reports', (req, res) => {
  const b = req.body || {};
  const entry = {
    id: `rep_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    ts: new Date().toISOString(),
    kind: String(b.kind || 'JÁTÉKOS').slice(0, 24),
    page: String(b.page || '/').slice(0, 180),
    gameId: String(b.gameId || '').slice(0, 40),
    mode: String(b.mode || '').slice(0, 24),
    roomCode: String(b.roomCode || '').slice(0, 16),
    playerName: String(b.playerName || '').slice(0, 32),
    message: String(b.message || '').slice(0, 600),
    stack: String(b.stack || '').slice(0, 1500),
    viewport: String(b.viewport || '').slice(0, 32),
    events: Array.isArray(b.events) ? b.events.slice(-25) : []
  };
  bugReports.unshift(entry);
  if (bugReports.length > 200) bugReports.length = 200;
  saveBugReports();
  res.json({ ok: true, id: entry.id });
});

app.get('/api/admin/reports', (req, res) => {
  if (!verifyAdminReq(req)) return res.status(403).json({ ok: false, error: 'Nincs admin jogosultság!' });
  res.json({ ok: true, reports: bugReports });
});

app.delete('/api/admin/reports', (req, res) => {
  if (!verifyAdminReq(req)) return res.status(403).json({ ok: false, error: 'Nincs admin jogosultság!' });
  bugReports = [];
  saveBugReports();
  res.json({ ok: true });
});

// ==================== PER-GAME LEADERBOARD API (ALL 62 GAMES) ====================
app.get('/api/game-leaderboard/:gameId', (req, res) => {
  const gameId = String(req.params.gameId || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
  if (!gameId) return res.status(400).json({ ok: false, error: 'Hiányzó játék azonosító' });
  res.json({ ok: true, gameId, entries: getGameLeaderboardEntries(gameId) });
});

app.post('/api/game-leaderboard/:gameId/submit', (req, res) => {
  const gameId = String(req.params.gameId || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
  if (!gameId) return res.status(400).json({ ok: false, error: 'Hiányzó játék azonosító' });
  const name = String(req.body?.name || '').trim().slice(0, 22);
  if (!name) return res.status(400).json({ ok: false, error: 'Add meg a neved!' });
  const score = Math.max(0, Math.min(999999999, Math.floor(Number(req.body?.score) || 0)));
  const won = Boolean(req.body?.won);

  if (!gameLeaderboards[gameId]) gameLeaderboards[gameId] = { players: {} };
  const key = name.toLowerCase();
  const prev = gameLeaderboards[gameId].players[key] || { name, bestScore: 0, wins: 0, plays: 0, lastPlayed: '' };
  prev.name = name;
  if (score > prev.bestScore) prev.bestScore = score;
  if (won) prev.wins += 1;
  prev.plays += 1;
  prev.lastPlayed = new Date().toISOString();
  gameLeaderboards[gameId].players[key] = prev;
  saveGameLeaderboards();

  res.json({ ok: true, gameId, entries: getGameLeaderboardEntries(gameId) });
});

app.put('/api/admin/game-leaderboard/:gameId/entry', (req, res) => {
  if (!verifyAdminReq(req)) return res.status(403).json({ ok: false, error: 'Nincs admin jogosultság!' });
  const gameId = String(req.params.gameId || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
  if (!gameId) return res.status(400).json({ ok: false, error: 'Hiányzó játék azonosító' });
  const oldKey = String(req.body?.oldName || req.body?.name || '').trim().toLowerCase();
  const newName = String(req.body?.name || '').trim().slice(0, 22);
  if (!oldKey || !newName) return res.status(400).json({ ok: false, error: 'Hiányzó név!' });
  if (!gameLeaderboards[gameId]) gameLeaderboards[gameId] = { players: {} };
  const players = gameLeaderboards[gameId].players;
  const existing = players[oldKey] || { name: newName, bestScore: 0, wins: 0, plays: 1, lastPlayed: '' };
  const newKey = newName.toLowerCase();
  if (oldKey !== newKey) delete players[oldKey];
  players[newKey] = {
    name: newName,
    bestScore: Math.max(0, Math.min(999999999, Math.floor(Number(req.body?.bestScore ?? existing.bestScore) || 0))),
    wins: Math.max(0, Math.min(999999, Math.floor(Number(req.body?.wins ?? existing.wins) || 0))),
    plays: Math.max(0, Math.min(999999, Math.floor(Number(req.body?.plays ?? existing.plays) || 0))),
    lastPlayed: new Date().toISOString()
  };
  saveGameLeaderboards();
  res.json({ ok: true, gameId, entries: getGameLeaderboardEntries(gameId) });
});

app.delete('/api/admin/game-leaderboard/:gameId/entry', (req, res) => {
  if (!verifyAdminReq(req)) return res.status(403).json({ ok: false, error: 'Nincs admin jogosultság!' });
  const gameId = String(req.params.gameId || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
  const key = String(req.body?.name || '').trim().toLowerCase();
  if (!gameId || !key) return res.status(400).json({ ok: false, error: 'Hiányzó adat!' });
  if (gameLeaderboards[gameId]?.players) {
    delete gameLeaderboards[gameId].players[key];
    saveGameLeaderboards();
  }
  res.json({ ok: true, gameId, entries: getGameLeaderboardEntries(gameId) });
});

app.delete('/api/admin/game-leaderboard/:gameId', (req, res) => {
  if (!verifyAdminReq(req)) return res.status(403).json({ ok: false, error: 'Nincs admin jogosultság!' });
  const gameId = String(req.params.gameId || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32);
  if (!gameId) return res.status(400).json({ ok: false, error: 'Hiányzó játék azonosító' });
  delete gameLeaderboards[gameId];
  saveGameLeaderboards();
  res.json({ ok: true, gameId, entries: [] });
});

app.get('/api/game-leaderboards/summary', (req, res) => {
  const summary = {};
  for (const gameId of Object.keys(gameLeaderboards)) {
    const entries = getGameLeaderboardEntries(gameId);
    if (entries.length) {
      summary[gameId] = {
        topName: entries[0].name,
        topScore: entries[0].bestScore,
        topWins: entries[0].wins,
        totalPlayers: entries.length,
        top3: entries.slice(0, 3).map(e => ({
          name: e.name,
          bestScore: e.bestScore,
          wins: e.wins
        }))
      };
    }
  }
  if (!summary.kvizbox && leaderboardStore?.users) {
    const kvUsers = Object.values(leaderboardStore.users)
      .filter(u => u && u.name)
      .sort((a, b) => (b.bestScore || 0) - (a.bestScore || 0));
    if (kvUsers.length) {
      summary.kvizbox = {
        topName: kvUsers[0].name,
        topScore: kvUsers[0].bestScore || 0,
        topWins: 0,
        totalPlayers: kvUsers.length,
        top3: kvUsers.slice(0, 3).map(u => ({
          name: u.name,
          bestScore: u.bestScore || 0,
          wins: 0
        }))
      };
    }
  }
  res.json({ ok: true, games: summary });
});

app.post('/api/cup/reset', (req, res) => {
  if (!verifyAdminReq(req)) return res.status(403).json({ ok: false, error: 'Csak az Admin nullázhatja az Esti Bajnokságot!' });
  partyCup = { players: {}, history: [], startedAt: new Date().toISOString() };
  savePartyCup();
  const payload = { ok: true, leaderboard: [], history: [] };
  plNsp.emit('pl:cup_update', payload);
  res.json(payload);
});

// Mount 15-20 player Team Torpedó (/torpedo namespace + /api/torpedo/settings)
function submitTorpedoLeaderboardScore(gameId, name, score, won) {
  if (!name) return;
  if (!gameLeaderboards[gameId]) gameLeaderboards[gameId] = { players: {} };
  const key = String(name).trim().toLowerCase();
  const prev = gameLeaderboards[gameId].players[key] || { name, bestScore: 0, wins: 0, plays: 0, lastPlayed: '' };
  prev.name = name;
  if (score > prev.bestScore) prev.bestScore = score;
  if (won) prev.wins += 1;
  prev.plays += 1;
  prev.lastPlayed = new Date().toISOString();
  gameLeaderboards[gameId].players[key] = prev;
  saveGameLeaderboards();
}
const { attachTorpedoServer } = require('./torpedo-server.js');
attachTorpedoServer(app, io, {
  verifyAdminReq,
  submitLeaderboardScore: submitTorpedoLeaderboardScore
});

server.listen(PORT, '0.0.0.0', () => {
  const lanIp = getLanIp();
  console.log('====================================================');
  console.log('   KVIZBOX BLUE-RED (Think & Drink Pub Quiz) FUT!   ');
  console.log('====================================================');
  console.log(`  Helyi gép:       http://localhost:${PORT}`);
  console.log(`  Telefon/Tablet:  http://${lanIp}:${PORT}`);
  console.log(`  Kérdésbank:      ${questionBank.questions.length} kérdés (${questionBank.categories.length} témakör)`);
  console.log('====================================================');
});
