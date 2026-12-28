// ==================== CSAPAT-TORPEDÓ (2–20 FŐS ANIMÁLT FLOTTA-CSATA) ====================
const MAX_PLAYERS = 20;

const globalSettings = {
  aimSeconds: 10,
  minShips: 5,
  gridSize: 'auto' // 'auto' | 10 | 12 | 14
};

function sanitizeSettings(raw = {}, base = globalSettings) {
  const aimSeconds = Math.max(5, Math.min(30, Math.round(Number(raw.aimSeconds ?? base.aimSeconds) || 10)));
  const minShips = Math.max(5, Math.min(12, Math.round(Number(raw.minShips ?? base.minShips) || 5)));
  const gs = raw.gridSize ?? base.gridSize;
  const gridSize = (gs === 10 || gs === 12 || gs === 14 || gs === '10' || gs === '12' || gs === '14')
    ? Number(gs)
    : 'auto';
  return { aimSeconds, minShips, gridSize };
}

function resolveGridSize(settingGridSize, maxShipCount) {
  if (settingGridSize === 10 || settingGridSize === 12 || settingGridSize === 14) return settingGridSize;
  if (maxShipCount >= 10) return 14;
  if (maxShipCount >= 7) return 12;
  return 10;
}

function buildShipLengths(shipCount) {
  const base = [4, 3, 3, 2, 2];
  const out = [];
  for (let i = 0; i < shipCount; i++) {
    out.push(base[i] ?? (i % 3 === 0 ? 3 : 2));
  }
  return out;
}

function placeFleet(gridSize, shipCount) {
  const lengths = buildShipLengths(shipCount);
  const occupied = new Set();
  const ships = [];

  for (let idx = 0; idx < lengths.length; idx++) {
    const len = lengths[idx];
    let placed = false;
    for (let attempt = 0; attempt < 400; attempt++) {
      const horiz = Math.random() < 0.5;
      const x = Math.floor(Math.random() * (horiz ? gridSize - len + 1 : gridSize));
      const y = Math.floor(Math.random() * (horiz ? gridSize : gridSize - len + 1));
      const cells = [];
      let ok = true;
      for (let k = 0; k < len; k++) {
        const cx = horiz ? x + k : x;
        const cy = horiz ? y : y + k;
        const key = `${cx},${cy}`;
        if (occupied.has(key)) { ok = false; break; }
        cells.push({ x: cx, y: cy, hit: false });
      }
      if (ok) {
        cells.forEach(c => occupied.add(`${c.x},${c.y}`));
        ships.push({
          id: `ship-${idx + 1}`,
          name: len >= 4 ? 'Csatahajó' : len === 3 ? 'Cirkáló' : 'Romboló',
          length: len,
          horizontal: horiz,
          cells,
          sunk: false
        });
        placed = true;
        break;
      }
    }
    if (!placed) {
      // Fallback: 1-cell patrol boat if grid is ultra-packed
      for (let y = 0; y < gridSize && !placed; y++) {
        for (let x = 0; x < gridSize && !placed; x++) {
          const key = `${x},${y}`;
          if (!occupied.has(key)) {
            occupied.add(key);
            ships.push({
              id: `ship-${idx + 1}`,
              name: 'Őrnaszád',
              length: 1,
              horizontal: true,
              cells: [{ x, y, hit: false }],
              sunk: false
            });
            placed = true;
          }
        }
      }
    }
  }
  return ships;
}

function genRoomCode(existing) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = '';
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  } while (existing.has(code));
  return code;
}

function pickSmartBotCell(gridSize, shots, enemyShips, takenKeys) {
  // Look for hit-but-unsunk cells to target adjacent squares
  const hitSet = new Set();
  for (const s of shots) {
    if (s.hit) hitSet.add(`${s.x},${s.y}`);
  }
  const sunkSet = new Set();
  for (const ship of enemyShips) {
    if (ship.sunk) ship.cells.forEach(c => sunkSet.add(`${c.x},${c.y}`));
  }
  const activeHits = [...hitSet].filter(k => !sunkSet.has(k));
  const candidates = [];
  for (const k of activeHits) {
    const [hx, hy] = k.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = hx + dx;
      const ny = hy + dy;
      const nk = `${nx},${ny}`;
      if (nx >= 0 && ny >= 0 && nx < gridSize && ny < gridSize && !takenKeys.has(nk)) {
        candidates.push({ x: nx, y: ny });
      }
    }
  }
  if (candidates.length > 0) {
    return candidates[Math.floor(Math.random() * candidates.length)];
  }
  const allFree = [];
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      if (!takenKeys.has(`${x},${y}`)) allFree.push({ x, y });
    }
  }
  if (allFree.length === 0) return null;
  return allFree[Math.floor(Math.random() * allFree.length)];
}

function attachTorpedoServer(app, io, { verifyAdminReq, submitLeaderboardScore }) {
  const rooms = new Map();
  const nsp = io.of('/torpedo');

  // REST Settings (Admin + Public Read)
  app.get('/api/torpedo/settings', (req, res) => {
    res.json({ ok: true, settings: { ...globalSettings } });
  });

  app.post('/api/torpedo/settings', (req, res) => {
    if (!verifyAdminReq(req)) {
      return res.status(403).json({ ok: false, error: 'Nincs admin jogosultság!' });
    }
    const next = sanitizeSettings(req.body || {}, globalSettings);
    Object.assign(globalSettings, next);
    for (const room of rooms.values()) {
      if (room.phase === 'lobby') {
        room.settings = sanitizeSettings(globalSettings, room.settings);
        broadcastRoom(room);
      }
    }
    res.json({ ok: true, settings: { ...globalSettings } });
  });

  function clearRoomTimers(room) {
    if (room.aimTimer) { clearTimeout(room.aimTimer); room.aimTimer = null; }
    if (room.fireTimer) { clearTimeout(room.fireTimer); room.fireTimer = null; }
    room.botTimers.forEach(t => clearTimeout(t));
    room.botTimers = [];
  }

  function publicRoomsPayload() {
    const list = [];
    for (const r of rooms.values()) {
      list.push({
        code: r.code,
        phase: r.phase,
        playerCount: r.players.length,
        maxPlayers: MAX_PLAYERS,
        round: r.round,
        hostName: r.players.find(p => p.id === r.hostId)?.name || 'Játékmester'
      });
    }
    return list;
  }

  function sanitizeBoardForPublic(board, marksForView) {
    // NEVER expose unhit ship cells! Only shots (miss/hit) + sunk ships + current X marks.
    const sunkShips = board.ships
      .filter(s => s.sunk)
      .map(s => ({
        id: s.id,
        name: s.name,
        length: s.length,
        horizontal: s.horizontal,
        cells: s.cells.map(c => ({ x: c.x, y: c.y }))
      }));
    const aliveShipsCount = board.ships.filter(s => !s.sunk).length;
    return {
      totalShips: board.ships.length,
      aliveShipsCount,
      sunkShips,
      shots: board.shots,
      marks: marksForView
    };
  }

  function broadcastRoom(room) {
    const blueCount = room.players.filter(p => p.team === 'blue').length;
    const redCount = room.players.filter(p => p.team === 'red').length;

    const basePayload = {
      code: room.code,
      hostId: room.hostId,
      phase: room.phase,
      round: room.round,
      gridSize: room.gridSize,
      aimEndsAt: room.aimEndsAt,
      winner: room.winner,
      settings: room.settings,
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        team: p.team,
        isBot: p.isBot,
        connected: p.connected,
        kills: p.kills || 0,
        hits: p.hits || 0,
        hasMarked: Boolean(room.marks[p.team]?.some(m => m.playerId === p.id))
      })),
      counts: { blue: blueCount, red: redCount, total: room.players.length }
    };

    for (const sock of nsp.sockets.values()) {
      if (sock.data.roomCode !== room.code) continue;
      const viewer = room.players.find(p => p.id === sock.id);
      const isTv = sock.data.isTv || !viewer;
      // On TV/host view show both teams' X marks during aiming so spectators see live targeting,
      // on player view show only their team's X marks on the enemy board (and all shots/sunk ships).
      const blueBoardMarks = isTv
        ? room.marks.red // red team aims at blue board
        : viewer.team === 'red'
          ? room.marks.red
          : [];
      const redBoardMarks = isTv
        ? room.marks.blue // blue team aims at red board
        : viewer.team === 'blue'
          ? room.marks.blue
          : [];

      sock.emit('torpedo:state', {
        ...basePayload,
        you: viewer ? { id: viewer.id, name: viewer.name, team: viewer.team } : null,
        boards: {
          blue: sanitizeBoardForPublic(room.boards.blue, blueBoardMarks),
          red: sanitizeBoardForPublic(room.boards.red, redBoardMarks)
        }
      });
    }
  }

  function startAimingPhase(room) {
    clearRoomTimers(room);
    room.phase = 'aiming';
    room.round += 1;
    room.marks = { blue: [], red: [] };
    room.aimEndsAt = Date.now() + room.settings.aimSeconds * 1000;
    broadcastRoom(room);

    // Schedule AI bots to place their X marks naturally
    for (const bot of room.players.filter(p => p.isBot)) {
      const delay = 800 + Math.floor(Math.random() * Math.max(800, (room.settings.aimSeconds - 3) * 700));
      const t = setTimeout(() => {
        if (room.phase !== 'aiming') return;
        const targetTeam = bot.team === 'blue' ? 'red' : 'blue';
        const targetBoard = room.boards[targetTeam];
        const taken = new Set([
          ...targetBoard.shots.map(s => `${s.x},${s.y}`),
          ...room.marks[bot.team].map(m => `${m.x},${m.y}`)
        ]);
        const cell = pickSmartBotCell(room.gridSize, targetBoard.shots, targetBoard.ships, taken);
        if (cell) {
          placeMark(room, bot, cell.x, cell.y);
        }
      }, delay);
      room.botTimers.push(t);
    }

    room.aimTimer = setTimeout(() => {
      if (room.phase === 'aiming') {
        fireSalvo(room);
      }
    }, room.settings.aimSeconds * 1000);
  }

  function allPlayersMarked(room) {
    const active = room.players.filter(p => p.connected || p.isBot);
    if (active.length === 0) return false;
    return active.every(p => room.marks[p.team].some(m => m.playerId === p.id));
  }

  function placeMark(room, player, x, y) {
    if (room.phase !== 'aiming') return { ok: false, error: 'Most nem lehet célozni!' };
    if (x < 0 || y < 0 || x >= room.gridSize || y >= room.gridSize) {
      return { ok: false, error: 'Érvénytelen koordináta!' };
    }
    const targetTeam = player.team === 'blue' ? 'red' : 'blue';
    const targetBoard = room.boards[targetTeam];
    if (targetBoard.shots.some(s => s.x === x && s.y === y)) {
      return { ok: false, error: 'Erre a mezőre már lőtt a csapat!' };
    }
    const teamMarks = room.marks[player.team];
    if (teamMarks.some(m => m.x === x && m.y === y && m.playerId !== player.id)) {
      return { ok: false, error: 'Ezt a mezőt már kijelölte egy csapattársad!' };
    }
    // Replace existing mark for this player (if moving X)
    const filtered = teamMarks.filter(m => m.playerId !== player.id);
    filtered.push({
      x,
      y,
      playerId: player.id,
      playerName: player.name,
      team: player.team
    });
    room.marks[player.team] = filtered;
    broadcastRoom(room);

    if (allPlayersMarked(room)) {
      fireSalvo(room);
    }
    return { ok: true };
  }

  function resolveMarksForTeam(room, attackerTeam, defenderTeam) {
    const marks = room.marks[attackerTeam];
    const board = room.boards[defenderTeam];
    const shotsOut = [];
    const newlySunk = [];

    for (const mark of marks) {
      if (board.shots.some(s => s.x === mark.x && s.y === mark.y)) continue;
      let hit = false;
      let sunkShip = null;

      for (const ship of board.ships) {
        const cell = ship.cells.find(c => c.x === mark.x && c.y === mark.y);
        if (cell) {
          cell.hit = true;
          hit = true;
          const shooter = room.players.find(p => p.id === mark.playerId);
          if (shooter) shooter.hits = (shooter.hits || 0) + 1;
          if (!ship.sunk && ship.cells.every(c => c.hit)) {
            ship.sunk = true;
            sunkShip = {
              id: ship.id,
              name: ship.name,
              length: ship.length,
              horizontal: ship.horizontal,
              cells: ship.cells.map(c => ({ x: c.x, y: c.y }))
            };
            newlySunk.push(sunkShip);
            if (shooter) shooter.kills = (shooter.kills || 0) + 1;
          }
          break;
        }
      }

      const shotRecord = {
        x: mark.x,
        y: mark.y,
        hit,
        playerId: mark.playerId,
        playerName: mark.playerName,
        round: room.round
      };
      board.shots.push(shotRecord);
      shotsOut.push({
        ...shotRecord,
        attackerTeam,
        defenderTeam,
        sunkShip
      });
    }
    return { shotsOut, newlySunk };
  }

  function fireSalvo(room) {
    if (room.phase !== 'aiming') return;
    clearRoomTimers(room);
    room.phase = 'firing';
    room.aimEndsAt = null;

    const blueRes = resolveMarksForTeam(room, 'blue', 'red');
    const redRes = resolveMarksForTeam(room, 'red', 'blue');
    const allShots = [...blueRes.shotsOut, ...redRes.shotsOut];

    const blueAlive = room.boards.blue.ships.some(s => !s.sunk);
    const redAlive = room.boards.red.ships.some(s => !s.sunk);

    let winner = null;
    if (!blueAlive && !redAlive) winner = 'draw';
    else if (!redAlive) winner = 'blue';
    else if (!blueAlive) winner = 'red';

    nsp.to(room.code).emit('torpedo:salvo', {
      round: room.round,
      shots: allShots,
      newlySunk: { blue: redRes.newlySunk, red: blueRes.newlySunk }
    });
    broadcastRoom(room);

    const animDuration = allShots.length > 0 ? 3400 : 1200;
    room.fireTimer = setTimeout(() => {
      if (winner) {
        room.phase = 'finished';
        room.winner = winner;
        if (typeof submitLeaderboardScore === 'function') {
          for (const p of room.players) {
            if (p.isBot) continue;
            const won = p.team === winner;
            const score = (p.hits || 0) * 100 + (p.kills || 0) * 250 + (won ? 500 : 100);
            submitLeaderboardScore('battleship', p.name, score, won);
          }
        }
        broadcastRoom(room);
      } else {
        startAimingPhase(room);
      }
    }, animDuration);
  }

  function startMatch(room) {
    const bluePlayers = room.players.filter(p => p.team === 'blue');
    const redPlayers = room.players.filter(p => p.team === 'red');
    if (bluePlayers.length === 0 || redPlayers.length === 0) {
      return { ok: false, error: 'Mindkét csapatba kell legalább 1 játékos vagy bot!' };
    }
    const blueShipsCount = Math.max(room.settings.minShips, bluePlayers.length);
    const redShipsCount = Math.max(room.settings.minShips, redPlayers.length);
    room.gridSize = resolveGridSize(room.settings.gridSize, Math.max(blueShipsCount, redShipsCount));
    room.round = 0;
    room.winner = null;
    room.players.forEach(p => { p.hits = 0; p.kills = 0; });
    room.boards = {
      blue: { ships: placeFleet(room.gridSize, blueShipsCount), shots: [] },
      red: { ships: placeFleet(room.gridSize, redShipsCount), shots: [] }
    };
    startAimingPhase(room);
    return { ok: true };
  }

  nsp.on('connection', (socket) => {
    socket.on('torpedo:list_rooms', (cb) => {
      cb?.({ ok: true, rooms: publicRoomsPayload(), settings: { ...globalSettings } });
    });

    socket.on('torpedo:create', ({ name, settings, isTv } = {}, cb) => {
      const cleanName = String(name || 'Parancsnok').trim().slice(0, 20) || 'Parancsnok';
      const code = genRoomCode(rooms);
      const room = {
        code,
        hostId: socket.id,
        phase: 'lobby',
        round: 0,
        gridSize: 10,
        aimEndsAt: null,
        winner: null,
        settings: sanitizeSettings(settings || {}, globalSettings),
        players: [],
        boards: { blue: { ships: [], shots: [] }, red: { ships: [], shots: [] } },
        marks: { blue: [], red: [] },
        aimTimer: null,
        fireTimer: null,
        botTimers: []
      };
      if (!isTv) {
        room.players.push({ id: socket.id, name: cleanName, team: 'blue', isBot: false, connected: true, hits: 0, kills: 0 });
      }
      rooms.set(code, room);
      socket.join(code);
      socket.data.roomCode = code;
      socket.data.isTv = Boolean(isTv);
      nsp.emit('torpedo:rooms_update', publicRoomsPayload());
      broadcastRoom(room);
      cb?.({ ok: true, code });
    });

    socket.on('torpedo:join', ({ code, name, isTv } = {}, cb) => {
      const cleanCode = String(code || '').trim().toUpperCase();
      const room = rooms.get(cleanCode);
      if (!room) return cb?.({ ok: false, error: 'Nincs ilyen szobakód!' });
      if (isTv) {
        socket.join(cleanCode);
        socket.data.roomCode = cleanCode;
        socket.data.isTv = true;
        broadcastRoom(room);
        return cb?.({ ok: true, code: cleanCode });
      }
      if (room.players.length >= MAX_PLAYERS) {
        return cb?.({ ok: false, error: 'A szoba megtelt (max. 20 fő)!' });
      }
      const cleanName = String(name || 'Matróz').trim().slice(0, 20) || 'Matróz';
      const existing = room.players.find(p => p.id === socket.id);
      if (!existing) {
        const blueCount = room.players.filter(p => p.team === 'blue').length;
        const redCount = room.players.filter(p => p.team === 'red').length;
        room.players.push({
          id: socket.id,
          name: cleanName,
          team: blueCount <= redCount ? 'blue' : 'red',
          isBot: false,
          connected: true,
          hits: 0,
          kills: 0
        });
      }
      socket.join(cleanCode);
      socket.data.roomCode = cleanCode;
      socket.data.isTv = false;
      nsp.emit('torpedo:rooms_update', publicRoomsPayload());
      broadcastRoom(room);
      cb?.({ ok: true, code: cleanCode });
    });

    socket.on('torpedo:switch_team', ({ team } = {}, cb) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'lobby') return cb?.({ ok: false });
      const player = room.players.find(p => p.id === socket.id);
      if (!player) return cb?.({ ok: false });
      player.team = team === 'red' ? 'red' : 'blue';
      broadcastRoom(room);
      cb?.({ ok: true });
    });

    socket.on('torpedo:shuffle_teams', (_, cb) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'lobby') return cb?.({ ok: false });
      for (let i = room.players.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [room.players[i], room.players[j]] = [room.players[j], room.players[i]];
      }
      room.players.forEach((p, idx) => {
        p.team = idx % 2 === 0 ? 'blue' : 'red';
      });
      broadcastRoom(room);
      cb?.({ ok: true });
    });

    socket.on('torpedo:update_settings', (patch = {}, cb) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'lobby') return cb?.({ ok: false });
      room.settings = sanitizeSettings(patch, room.settings);
      broadcastRoom(room);
      cb?.({ ok: true, settings: room.settings });
    });

    socket.on('torpedo:add_bots', ({ count = 4 } = {}, cb) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'lobby') return cb?.({ ok: false });
      const targetAdd = Math.max(1, Math.min(MAX_PLAYERS - room.players.length, Number(count) || 4));
      const botNames = ['Kapitány Bot', 'Torpedó Tibi', 'Ágyús Anna', 'Matróz Marci', 'Radaros Rózi', 'Tengernagy Tomi', 'Búvár Béla', 'Vihar Vera', 'Sirály Sanyi', 'Kormányos Kata'];
      for (let i = 0; i < targetAdd; i++) {
        const blueCount = room.players.filter(p => p.team === 'blue').length;
        const redCount = room.players.filter(p => p.team === 'red').length;
        const botIdx = room.players.filter(p => p.isBot).length;
        room.players.push({
          id: `bot_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
          name: `🤖 ${botNames[botIdx % botNames.length]}`,
          team: blueCount <= redCount ? 'blue' : 'red',
          isBot: true,
          connected: true,
          hits: 0,
          kills: 0
        });
      }
      nsp.emit('torpedo:rooms_update', publicRoomsPayload());
      broadcastRoom(room);
      cb?.({ ok: true });
    });

    socket.on('torpedo:start', (_, cb) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room) return cb?.({ ok: false, error: 'Nincs szoba!' });
      const res = startMatch(room);
      nsp.emit('torpedo:rooms_update', publicRoomsPayload());
      cb?.(res);
    });

    socket.on('torpedo:restart', (_, cb) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room) return cb?.({ ok: false });
      clearRoomTimers(room);
      room.phase = 'lobby';
      room.winner = null;
      room.round = 0;
      room.aimEndsAt = null;
      room.players = room.players.filter(p => p.isBot || p.connected);
      room.marks = { blue: [], red: [] };
      room.boards = { blue: { ships: [], shots: [] }, red: { ships: [], shots: [] } };
      broadcastRoom(room);
      nsp.emit('torpedo:rooms_update', publicRoomsPayload());
      cb?.({ ok: true });
    });

    socket.on('torpedo:mark', ({ x, y } = {}, cb) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room) return cb?.({ ok: false });
      const player = room.players.find(p => p.id === socket.id);
      if (!player) return cb?.({ ok: false, error: 'Nézőként nem tudsz lőni!' });
      const res = placeMark(room, player, Number(x), Number(y));
      cb?.(res);
    });

    socket.on('disconnect', () => {
      const code = socket.data.roomCode;
      if (!code) return;
      const room = rooms.get(code);
      if (!room) return;
      const player = room.players.find(p => p.id === socket.id);
      if (player) {
        if (room.phase === 'lobby') {
          room.players = room.players.filter(p => p.id !== socket.id);
        } else {
          player.connected = false;
        }
      }
      const anyHumanConnected = room.players.some(p => !p.isBot && p.connected);
      const tvSocket = [...nsp.sockets.values()].find(s => s.data.roomCode === code && s.data.isTv);
      if (!anyHumanConnected && !tvSocket) {
        clearRoomTimers(room);
        rooms.delete(code);
      } else {
        if (room.hostId === socket.id) {
          const nextHuman = room.players.find(p => !p.isBot && p.connected);
          room.hostId = nextHuman ? nextHuman.id : (tvSocket ? tvSocket.id : room.hostId);
        }
        if (room.phase === 'aiming' && allPlayersMarked(room)) {
          fireSalvo(room);
        } else {
          broadcastRoom(room);
        }
      }
      nsp.emit('torpedo:rooms_update', publicRoomsPayload());
    });
  });

  return { getPublicRooms: publicRoomsPayload };
}

module.exports = { attachTorpedoServer };
