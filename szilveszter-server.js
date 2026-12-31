const path = require('path');
const os = require('os');
const QRCode = require('qrcode');
const RoomManager = require('./szilveszter/RoomManager');
const { getCounts } = require('./szilveszter/datasets');
const tvShows = require('./szilveszter/games/tvShows');
const boardCards = require('./szilveszter/games/boardCards');
const partyGames = require('./szilveszter/games/partyGames');
const ezustTo = require('./szilveszter/games/ezustTo');

const GAME_MODULES = {
  milliomos: tvShows.milliomos,
  honfoglalo: tvShows.honfoglalo,
  szerencsekerek: tvShows.szerencsekerek,
  all_az_alku: tvShows.all_az_alku,
  maradj_talpon: tvShows.maradj_talpon,
  monopoly: boardCards.monopoly,
  ezust_to: ezustTo.ezust_to,
  romi: boardCards.romi,
  uno: boardCards.uno,
  poker: boardCards.poker,
  activity: partyGames.activity,
  kvizbox: partyGames.kvizbox
};

function getLanIp() {
  const nets = os.networkInterfaces();
  const candidates = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        candidates.push(net.address);
      }
    }
  }
  return candidates.find(ip => ip.startsWith('192.168.') || ip.startsWith('10.')) || candidates[0] || 'localhost';
}

function genRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

module.exports = function attachSzilveszter(app, io, verifyAdminToken) {
  const rooms = new Map();
  let activeDefaultRoomCode = null;
  const nsp = io.of('/szilveszter');

  function getOrCreateRoom(code, displayMode = 'TV_AND_PHONE') {
    const clean = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) || genRoomCode();
    if (!rooms.has(clean)) {
      rooms.set(clean, new RoomManager(clean, displayMode));
    }
    activeDefaultRoomCode = clean;
    return rooms.get(clean);
  }

  function listPublicRooms() {
    const out = [];
    for (const room of rooms.values()) {
      const players = Array.from(room.players.values());
      const connectedHumans = players.filter(p => !p.isBot && p.connected);
      const isLive = Boolean(room.hostSocketId) || room.adminSocketIds.size > 0 || connectedHumans.length > 0;
      if (!isLive) continue;
      const gmPlayer = room.gmPlayerId ? room.players.get(room.gmPlayerId) : null;
      out.push({
        code: room.code,
        gameId: room.activeGameId || null,
        displayMode: room.displayMode,
        tvConnected: Boolean(room.hostSocketId),
        adminConnected: room.adminSocketIds.size > 0,
        playerCount: connectedHumans.length,
        totalCount: players.length,
        hostName: room.adminSocketIds.size > 0
          ? 'Admin / Játékmester'
          : (gmPlayer ? gmPlayer.name : (connectedHumans[0]?.name || 'Buli szoba')),
        inGame: Boolean(room.activeGameId),
        players: players.map(p => ({ id: p.id, name: p.name, isBot: Boolean(p.isBot), isGM: p.id === room.gmPlayerId })),
        lastActivity: room.lastActivity
      });
    }
    return out.sort((a, b) => b.lastActivity - a.lastActivity);
  }

  function isRoomAuthorized(room, req) {
    if (!room) return false;
    const adminTok = req.headers['x-admin-token'];
    if (typeof verifyAdminToken === 'function' && adminTok && verifyAdminToken(adminTok)) return true;
    const roomTok = String(req.headers['x-room-token'] || '');
    if (!roomTok) return false;
    const gm = room.gmPlayerId ? room.players.get(room.gmPlayerId) : null;
    return Boolean((gm && gm.token === roomTok) || (room.creatorToken && room.creatorToken === roomTok));
  }

  function closeRoom(room) {
    if (!room) return;
    nsp.to(room.code).emit('room_closed', { code: room.code, message: 'A szobagazda bezárta a szobát.' });
    rooms.delete(room.code);
    if (activeDefaultRoomCode === room.code) {
      const next = Array.from(rooms.keys())[0] || null;
      activeDefaultRoomCode = next;
    }
    broadcastPublicRooms(true);
  }

  let lastPublicRoomsSnap = '';
  function broadcastPublicRooms(force = false) {
    const list = listPublicRooms();
    const snap = JSON.stringify(list.map(({ lastActivity, ...rest }) => rest));
    if (!force && snap === lastPublicRoomsSnap) return;
    lastPublicRoomsSnap = snap;
    nsp.emit('rooms_update', list);
  }

  function emitRoomState(room, extraEvents = []) {
    const lobby = room.serializeLobby();
    const effectiveDisplayMode = (!room.hostSocketId || room.displayMode === 'PHONE_ONLY') ? 'PHONE_ONLY' : 'TV_AND_PHONE';
    lobby.effectiveDisplayMode = effectiveDisplayMode;
    const gameMod = room.activeGameId ? GAME_MODULES[room.activeGameId] : null;
    const publicGame = gameMod && room.gameState ? gameMod.getPublicState(room) : null;
    const adminSecrets = gameMod && room.gameState && gameMod.getAdminSecrets ? gameMod.getAdminSecrets(room) : null;

    if (room.hostSocketId) {
      nsp.to(room.hostSocketId).emit('state_update', {
        lobby,
        game: publicGame,
        privateState: null,
        isHost: true
      });
    }

    for (const adminSid of room.adminSocketIds) {
      nsp.to(adminSid).emit('state_update', {
        lobby,
        game: publicGame,
        adminSecrets,
        privateState: null,
        isAdmin: true
      });
    }

    for (const player of room.players.values()) {
      if (!player.socketId || player.isBot) continue;
      const privateState = gameMod && room.gameState ? gameMod.getPrivateState(room, player) : null;
      nsp.to(player.socketId).emit('state_update', {
        lobby,
        game: publicGame,
        privateState,
        me: {
          id: player.id,
          token: player.token,
          name: player.name,
          teamId: player.teamId,
          isGM: room.gmPlayerId === player.id
        }
      });
    }

    for (const ev of extraEvents) {
      nsp.to(room.code).emit(ev.name, ev.data);
    }
    broadcastPublicRooms();
  }

  // Express routes
  app.get(['/szilveszter', '/szilveszter/'], (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'szilveszter.html'));
  });

  app.get('/szilveszter/tv', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'szilveszter-tv.html'));
  });

  app.get('/szilveszter/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'szilveszter-admin.html'));
  });

  app.get('/api/szilveszter/rooms', (req, res) => {
    res.json({ ok: true, rooms: listPublicRooms() });
  });

  app.delete('/api/szilveszter/rooms/:code', (req, res) => {
    const code = String(req.params.code || '').toUpperCase().trim();
    const room = rooms.get(code);
    if (!room) return res.status(404).json({ ok: false, error: 'Szoba nem található.' });
    if (!isRoomAuthorized(room, req)) return res.status(403).json({ ok: false, error: 'Nincs jogosultságod a szoba bezárásához.' });
    closeRoom(room);
    res.json({ ok: true });
  });

  app.post('/api/szilveszter/rooms/:code/kick', (req, res) => {
    const code = String(req.params.code || '').toUpperCase().trim();
    const room = rooms.get(code);
    if (!room) return res.status(404).json({ ok: false, error: 'Szoba nem található.' });
    if (!isRoomAuthorized(room, req)) return res.status(403).json({ ok: false, error: 'Nincs jogosultságod.' });
    const playerId = String(req.body?.playerId || '');
    const target = room.players.get(playerId);
    if (!target) return res.status(404).json({ ok: false, error: 'Játékos nem található.' });
    if (target.socketId) nsp.to(target.socketId).emit('kicked');
    room.removePlayer(playerId);
    emitRoomState(room);
    broadcastPublicRooms(true);
    res.json({ ok: true });
  });

  app.post('/api/szilveszter/rooms/:code/mode', (req, res) => {
    const code = String(req.params.code || '').toUpperCase().trim();
    const room = rooms.get(code);
    if (!room) return res.status(404).json({ ok: false, error: 'Szoba nem található.' });
    if (!isRoomAuthorized(room, req)) return res.status(403).json({ ok: false, error: 'Nincs jogosultságod.' });
    const nextMode = req.body?.mode === 'PHONE_ONLY' || req.body?.mode === 'TV_AND_PHONE'
      ? req.body.mode
      : (room.displayMode === 'PHONE_ONLY' ? 'TV_AND_PHONE' : 'PHONE_ONLY');
    room.displayMode = nextMode;
    emitRoomState(room);
    broadcastPublicRooms(true);
    res.json({ ok: true, displayMode: nextMode });
  });

  app.get('/api/szilveszter/join-info', async (req, res) => {
    try {
      const port = process.env.PORT || 3000;
      const lanIp = getLanIp();
      const roomCode = String(req.query.room || activeDefaultRoomCode || '').toUpperCase().slice(0, 6);
      const originOverride = req.query.origin ? String(req.query.origin).replace(/\/$/, '') : null;
      const base = (originOverride && !originOverride.includes('localhost') && !originOverride.includes('127.0.0.1'))
        ? originOverride
        : `http://${lanIp}:${port}`;
      const joinUrl = roomCode ? `${base}/szilveszter.html?room=${roomCode}` : `${base}/szilveszter.html`;
      const tvUrl = roomCode ? `${base}/szilveszter-tv.html?room=${roomCode}` : `${base}/szilveszter-tv.html`;
      const qrDataUrl = await QRCode.toDataURL(joinUrl, {
        width: 280,
        margin: 1,
        color: { dark: '#070B19', light: '#FFFFFF' }
      });
      res.json({
        lanIp,
        port,
        activeRoomCode: activeDefaultRoomCode,
        joinUrl,
        tvUrl,
        qrDataUrl,
        datasetCounts: getCounts()
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Socket.IO namespace
  nsp.on('connection', (socket) => {
    let currentRoomCode = null;
    socket.emit('rooms_update', listPublicRooms());

    socket.on('admin_create_or_attach', ({ code, adminToken } = {}) => {
      if (typeof verifyAdminToken === 'function' && !verifyAdminToken(adminToken)) {
        socket.emit('admin_auth_required', { error: 'Admin bejelentkezés szükséges!' });
        return;
      }
      const target = code || activeDefaultRoomCode || genRoomCode();
      const room = getOrCreateRoom(target, 'TV_AND_PHONE');
      room.adminSocketIds.add(socket.id);
      if (room.gmPlayerId === player.id && !room.creatorToken) {
        room.creatorToken = player.token;
      }

      currentRoomCode = room.code;
      socket.join(room.code);
      emitRoomState(room);
    });

    socket.on('tv_attach', ({ code } = {}) => {
      const target = code || activeDefaultRoomCode || genRoomCode();
      const room = getOrCreateRoom(target, 'TV_AND_PHONE');
      room.hostSocketId = socket.id;
      if (room.gmPlayerId === player.id && !room.creatorToken) {
        room.creatorToken = player.token;
      }

      currentRoomCode = room.code;
      socket.join(room.code);
      emitRoomState(room);
    });

    socket.on('host_create_room', ({ code, displayMode } = {}) => {
      const room = getOrCreateRoom(code || genRoomCode(), displayMode || 'TV_AND_PHONE');
      room.hostSocketId = socket.id;
      if (room.gmPlayerId === player.id && !room.creatorToken) {
        room.creatorToken = player.token;
      }

      currentRoomCode = room.code;
      socket.join(room.code);
      emitRoomState(room);
    });

    socket.on('join_room', ({ code, name, avatar, token, createPhoneOnly, autoGameId, withBots } = {}) => {
      let targetCode = String(code || '').toUpperCase().trim();
      if (!targetCode && !createPhoneOnly) {
        targetCode = activeDefaultRoomCode || genRoomCode();
      }
      const room = createPhoneOnly
        ? getOrCreateRoom(targetCode || genRoomCode(), 'PHONE_ONLY')
        : getOrCreateRoom(targetCode, 'TV_AND_PHONE');

      if (createPhoneOnly) {
        room.displayMode = 'PHONE_ONLY';
      }

      const player = room.addOrReconnectPlayer({
        socketId: socket.id,
        token,
        name,
        avatarDataUrl: avatar
      });

      if (room.gmPlayerId === player.id && !room.creatorToken) {
        room.creatorToken = player.token;
      }

      currentRoomCode = room.code;
      socket.join(room.code);
      socket.emit('joined_ok', {
        roomCode: room.code,
        playerId: player.id,
        token: player.token,
        isGM: room.gmPlayerId === player.id
      });

      const extraEvents = [];
      if (room.activeGameId && room.gameState && Array.isArray(room.gameState.teams)) {
        const myTeam = room.teams.find(t => t.id === player.teamId);
        if (myTeam && !room.gameState.teams.some(t => t.id === myTeam.id)) {
          room.gameState.teams.push({
            id: myTeam.id,
            name: myTeam.name,
            color: myTeam.color,
            roundBank: room.gameState.startBonus || 0,
            totalBank: 0,
            score: 0
          });
        }
      }
      if (createPhoneOnly === true && autoGameId && GAME_MODULES[autoGameId] && !room.activeGameId) {
        if (withBots) {
          while (room.players.size < 4) {
            room.addSingleBot();
          }
        }
        room.activeGameId = autoGameId;
        room.paused = false;
        room.gameState = GAME_MODULES[autoGameId].init(room, {}, extraEvents);
      }

      emitRoomState(room, extraEvents);
    });

    socket.on('gm_action', (payload = {}) => {
      const room = rooms.get(currentRoomCode);
      if (!room) return;
      const isAdmin = room.adminSocketIds.has(socket.id);
      const isTV = room.hostSocketId === socket.id;
      const player = room.getPlayerBySocket(socket.id);
      const isGM = isAdmin || isTV || (player && room.gmPlayerId === player.id);
      if (!isGM) return;

      room.touch();
      const { type } = payload;

      if (type === 'set_display_mode' && (payload.mode === 'TV_AND_PHONE' || payload.mode === 'PHONE_ONLY')) {
        room.displayMode = payload.mode;
        emitRoomState(room);
        return;
      }

      if (type === 'shuffle_teams') {
        room.shuffleTeams(payload.mode || 'TEAMS_2');
        emitRoomState(room);
        return;
      }

      if (type === 'assign_team') {
        room.assignPlayerTeam(payload.playerId, payload.teamId);
        emitRoomState(room);
        return;
      }

      if (type === 'kick_player') {
        const target = room.players.get(payload.playerId);
        if (target?.socketId) nsp.to(target.socketId).emit('kicked');
        room.removePlayer(payload.playerId);
        emitRoomState(room);
        broadcastPublicRooms(true);
        return;
      }

      if (type === 'close_room') {
        closeRoom(room);
        return;
      }

      if (type === 'add_bot') {
        room.addSingleBot();
        emitRoomState(room);
        return;
      }

      if (type === 'clear_bots') {
        room.botsEnabled = false;
        room.removeAllBots();
        emitRoomState(room);
        return;
      }

      if (type === 'toggle_bots') {
        room.botsEnabled = !room.botsEnabled;
        room.syncBots(4);
        emitRoomState(room);
        return;
      }

      if (type === 'tv_mute') {
        nsp.to(room.code).emit('sound_event', { sound: payload.muted ? 'mute_on' : 'mute_off' });
        return;
      }

      if (type === 'toggle_pause') {
        room.paused = !room.paused;
        emitRoomState(room);
        return;
      }

      if (type === 'adjust_score') {
        room.adjustScore(payload.targetId, payload.delta);
        emitRoomState(room);
        return;
      }

      if (type === 'back_to_lobby') {
        room.activeGameId = null;
        room.gameState = null;
        room.paused = false;
        emitRoomState(room, [{ name: 'sound_event', data: { sound: 'stop_tension' } }]);
        return;
      }

      if (type === 'select_game') {
        const mod = GAME_MODULES[payload.gameId];
        if (!mod) return;
        if (room.players.size === 0) {
          socket.emit('admin_toast', { error: 'Legalább 1 játékosnak (vagy botnak) csatlakoznia kell az indításhoz!' });
          return;
        }
        room.activeGameId = payload.gameId;
        room.paused = false;
        const events = [];
        room.gameState = mod.init(room, payload.options || {}, events);
        emitRoomState(room, events);
        return;
      }

      if (type === 'skip_question' && room.activeGameId && room.gameState) {
        const mod = GAME_MODULES[room.activeGameId];
        if (mod && mod.onSkipQuestion) {
          const events = [];
          mod.onSkipQuestion(room, events);
          emitRoomState(room, events);
        }
        return;
      }

      if (type === 'force_next' && room.activeGameId && room.gameState) {
        const mod = GAME_MODULES[room.activeGameId];
        if (mod && mod.onForceNext) {
          const events = [];
          mod.onForceNext(room, events);
          emitRoomState(room, events);
        }
      }
    });

    socket.on('leave_room', () => {
      const room = rooms.get(currentRoomCode);
      if (!room) return;
      const p = room.getPlayerBySocket(socket.id);
      if (p) {
        room.removePlayer(p.id);
        socket.leave(room.code);
        currentRoomCode = null;
        emitRoomState(room);
      }
      socket.emit('left_ok');
    });

    socket.on('game_action', (action = {}) => {
      const room = rooms.get(currentRoomCode);
      if (!room || !room.activeGameId || !room.gameState || room.paused) return;
      let player = room.getPlayerBySocket(socket.id);
      // Allow TV host direct-play on laptop/solo testing
      if (!player && room.hostSocketId === socket.id) {
        const g = room.gameState;
        const activeTeamId = g.activeTeamId || g.turnTeamId || g.currentContenderId || g.turnUnitId || g.turnSeatId;
        if (activeTeamId) {
          const t = room.getTeam(activeTeamId);
          player = t?.members?.find(m => !m.isBot) || t?.members?.[0];
        }
        if (!player) {
          player = Array.from(room.players.values()).find(p => !p.isBot) || Array.from(room.players.values())[0];
        }
      }
      if (!player) return;

      room.touch();
      // Fast-path for real-time Activity canvas strokes
      if (room.activeGameId === 'activity' && action.type === 'draw_stroke') {
        const mod = GAME_MODULES.activity;
        if (mod.onDrawStroke && mod.onDrawStroke(room, player, action)) {
          socket.to(room.code).emit('activity_draw', action);
        }
        return;
      }

      const mod = GAME_MODULES[room.activeGameId];
      if (!mod || !mod.onAction) return;
      const events = [];
      const changed = mod.onAction(room, player, action, events);
      if (changed !== false) {
        emitRoomState(room, events);
      }
    });

    socket.on('disconnect', () => {
      const room = rooms.get(currentRoomCode);
      if (!room) return;
      if (room.hostSocketId === socket.id) {
        room.hostSocketId = null;
      }
      room.adminSocketIds.delete(socket.id);
      const p = room.markDisconnected(socket.id);
      if (p || true) {
        emitRoomState(room);
      }
    });
  });

  // 250ms simulation tick for timers, animations & bots
  setInterval(() => {
    const now = Date.now();
    for (const [code, room] of rooms.entries()) {
      if (now - room.lastActivity > 6 * 60 * 60 * 1000) {
        rooms.delete(code);
        broadcastPublicRooms();
        continue;
      }
      if (room.paused || !room.activeGameId || !room.gameState) continue;
      const mod = GAME_MODULES[room.activeGameId];
      if (!mod) continue;
      const events = [];
      let changed = false;
      if (mod.onBotTick) {
        if (mod.onBotTick(room, now, events)) changed = true;
      }
      if (mod.onTick) {
        if (mod.onTick(room, 250, events)) changed = true;
      }
      if (changed || events.length) {
        emitRoomState(room, events);
      }
    }
  }, 250);

  return { rooms, GAME_MODULES };
};
