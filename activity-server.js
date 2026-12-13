const fs = require('fs');
const path = require('path');

const WORDS_PATH = path.join(__dirname, 'data', 'activity_words.json');

const TEAMS = [
  { id: 'red', name: 'Piros csapat', emoji: '🔴', color: '#ff4757' },
  { id: 'blue', name: 'Kék csapat', emoji: '🔵', color: '#1e90ff' },
  { id: 'green', name: 'Zöld csapat', emoji: '🟢', color: '#2ed573' },
  { id: 'yellow', name: 'Sárga csapat', emoji: '🟡', color: '#ffa502' },
  { id: 'purple', name: 'Lila csapat', emoji: '🟣', color: '#a855f7' },
  { id: 'orange', name: 'Narancs csapat', emoji: '🟠', color: '#ff6b35' }
];

const METHODS = ['draw', 'describe', 'mime'];

function loadWords() {
  try {
    const raw = JSON.parse(fs.readFileSync(WORDS_PATH, 'utf8'));
    return raw.words || [];
  } catch (e) {
    console.error('Failed to load activity_words.json:', e.message);
    return [];
  }
}

module.exports = function attachActivityServer(io) {
  const nsp = io.of('/activity');
  const rooms = new Map();
  let allWords = loadWords();

  function genCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let c = '';
    for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)];
    return rooms.has(c) ? genCode() : c;
  }

  function clearTimers(room) {
    if (room.timer) { clearInterval(room.timer); room.timer = null; }
    if (room.timeout) { clearTimeout(room.timeout); room.timeout = null; }
  }

  function getActiveTeams(room) {
    return TEAMS.slice(0, room.settings.teamCount || 2);
  }

  function pickWord(room, points) {
    const enabledPacks = new Set();
    if (room.settings.packs?.classic) enabledPacks.add('classic');
    if (room.settings.packs?.party) enabledPacks.add('party');
    if (room.settings.packs?.adult) enabledPacks.add('adult');
    if (enabledPacks.size === 0) enabledPacks.add('classic');

    let pool = allWords.filter(w => w.points === points && enabledPacks.has(w.pack) && !room.usedWordIds.has(w.id));
    if (pool.length === 0) {
      room.usedWordIds.clear();
      pool = allWords.filter(w => w.points === points && enabledPacks.has(w.pack));
    }
    if (pool.length === 0) pool = allWords.filter(w => enabledPacks.has(w.pack));
    if (pool.length === 0) pool = allWords;

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    if (chosen) room.usedWordIds.add(chosen.id);
    return chosen || { id: 'fallback', word: 'Szilveszter', points, pack: 'classic' };
  }

  function buildPublicState(room) {
    const activeTeams = getActiveTeams(room);
    const players = [...room.players.values()].map(p => ({
      id: p.id,
      name: p.name,
      isHost: p.isHost,
      isTvHost: Boolean(p.isHost && room.settings.tvHostMode && room.players.size > 1),
      team: p.team
    }));

    return {
      code: room.code,
      phase: room.phase,
      turnNumber: room.turnNumber,
      settings: room.settings,
      teams: activeTeams.map(t => ({
        ...t,
        score: room.teamScores[t.id] || 0
      })),
      players,
      activeTeam: room.activeTeam,
      actor: room.actorId && room.players.has(room.actorId)
        ? { id: room.actorId, name: room.players.get(room.actorId).name, team: room.players.get(room.actorId).team }
        : null,
      isOpenRound: Boolean(room.isOpenRound),
      chosenCardPublic: room.chosenCard
        ? {
            points: room.chosenCard.points,
            method: room.chosenCard.method,
            pack: room.chosenCard.pack,
            word: (room.phase === 'round_result' || room.phase === 'gameover') ? room.chosenCard.word : null
          }
        : null,
      timeLeft: room.timeLeft,
      maxTime: room.maxTime,
      lastResult: room.phase === 'round_result' ? room.lastResult : null,
      winnerTeam: room.phase === 'gameover' ? room.winnerTeam : null
    };
  }

  function emitState(room) {
    nsp.to(room.code).emit('act:state', buildPublicState(room));
  }

  function sendSecretToActor(room) {
    if (!room.actorId) return;
    const sock = nsp.sockets.get(room.actorId);
    if (!sock) return;
    sock.emit('act:secret', {
      turnNumber: room.turnNumber,
      cards: room.secretCards || null,
      chosenCard: room.chosenCard || null
    });
  }

  function startNextTurn(room) {
    clearTimers(room);
    const activeTeams = getActiveTeams(room);

    // Find next team that has at least 1 non-TV player
    const playablePlayers = [...room.players.values()].filter(p => !(p.isHost && room.settings.tvHostMode && room.players.size > 1));
    if (playablePlayers.length === 0) {
      room.phase = 'lobby';
      emitState(room);
      return;
    }

    let selectedTeam = null;
    for (let step = 0; step < activeTeams.length; step++) {
      const idx = (room.teamTurnIndex + step) % activeTeams.length;
      const t = activeTeams[idx];
      const members = playablePlayers.filter(p => p.team === t.id);
      if (members.length > 0) {
        selectedTeam = t;
        room.teamTurnIndex = (idx + 1) % activeTeams.length;
        // Rotate actor within team
        const actorIdx = (room.teamActorIndex[t.id] || 0) % members.length;
        room.teamActorIndex[t.id] = (actorIdx + 1) % members.length;
        room.actorId = members[actorIdx].id;
        break;
      }
    }

    if (!selectedTeam) {
      // Fallback: assign everyone to team 0
      selectedTeam = activeTeams[0];
      room.actorId = playablePlayers[0].id;
    }

    room.turnNumber++;
    room.activeTeam = selectedTeam.id;
    const teamPos = room.teamScores[selectedTeam.id] || 0;
    // Open "Rablás" round every 6th space (6, 12, 18, 24, ...)
    room.isOpenRound = teamPos > 0 && teamPos % 6 === 0;
    room.chosenCard = null;
    room.lastResult = null;
    room.strokes = [];
    nsp.to(room.code).emit('act:clear_canvas');

    // Generate 3 secret cards (3, 4, 5 points) with shuffled methods (draw, describe, mime)
    const shuffledMethods = [...METHODS].sort(() => Math.random() - 0.5);
    room.secretCards = [3, 4, 5].map((pts, i) => {
      const w = pickWord(room, pts);
      return {
        index: i,
        points: pts,
        method: shuffledMethods[i],
        word: w.word,
        pack: w.pack
      };
    });

    room.phase = 'pick_card';
    room.timeLeft = 20;
    room.maxTime = 20;
    emitState(room);
    sendSecretToActor(room);

    room.timer = setInterval(() => {
      room.timeLeft--;
      if (room.timeLeft <= 0) {
        clearTimers(room);
        // Auto-pick card 0 if actor didn't choose in time
        chooseCard(room, 0);
      } else {
        emitState(room);
      }
    }, 1000);
  }

  function chooseCard(room, cardIndex) {
    if (room.phase !== 'pick_card' || !room.secretCards) return;
    const card = room.secretCards[cardIndex] || room.secretCards[0];
    clearTimers(room);
    room.chosenCard = card;
    room.phase = 'playing';
    room.timeLeft = room.settings.roundTime || 60;
    room.maxTime = room.timeLeft;
    room.strokes = [];
    nsp.to(room.code).emit('act:clear_canvas');
    emitState(room);
    sendSecretToActor(room);

    room.timer = setInterval(() => {
      room.timeLeft--;
      if (room.timeLeft <= 0) {
        clearTimers(room);
        resolveTurn(room, false, null);
      } else {
        emitState(room);
      }
    }, 1000);
  }

  function resolveTurn(room, success, winnerTeamId) {
    if (room.phase !== 'playing' || !room.chosenCard) return;
    clearTimers(room);

    const activeTeams = getActiveTeams(room);
    const validTeamIds = new Set(activeTeams.map(t => t.id));
    let awardedTeam = null;

    if (success) {
      if (room.isOpenRound && winnerTeamId && validTeamIds.has(winnerTeamId)) {
        awardedTeam = winnerTeamId;
      } else {
        awardedTeam = room.activeTeam;
      }
      room.teamScores[awardedTeam] = (room.teamScores[awardedTeam] || 0) + room.chosenCard.points;
    }

    room.lastResult = {
      success: Boolean(success),
      awardedTeam,
      points: success ? room.chosenCard.points : 0,
      word: room.chosenCard.word,
      method: room.chosenCard.method
    };

    const goal = room.settings.goalScore || 30;
    if (awardedTeam && room.teamScores[awardedTeam] >= goal) {
      room.phase = 'gameover';
      room.winnerTeam = activeTeams.find(t => t.id === awardedTeam) || null;
      emitState(room);
      return;
    }

    room.phase = 'round_result';
    room.timeLeft = 6;
    room.maxTime = 6;
    emitState(room);

    room.timer = setInterval(() => {
      room.timeLeft--;
      if (room.timeLeft <= 0) {
        clearTimers(room);
        startNextTurn(room);
      } else {
        emitState(room);
      }
    }, 1000);
  }

  nsp.on('connection', (socket) => {
    let currentCode = null;

    socket.on('act:create', ({ name } = {}, cb) => {
      const cleanName = String(name || 'Játékvezető').trim().slice(0, 18) || 'Játékvezető';
      const code = genCode();
      const room = {
        code,
        phase: 'lobby',
        turnNumber: 0,
        teamTurnIndex: 0,
        teamActorIndex: { red: 0, blue: 0, green: 0, yellow: 0 },
        teamScores: { red: 0, blue: 0, green: 0, yellow: 0 },
        settings: {
          teamCount: 2,
          goalScore: 30,
          roundTime: 60,
          packs: { classic: true, party: true, adult: false },
          tvHostMode: false
        },
        players: new Map(),
        usedWordIds: new Set(),
        activeTeam: null,
        actorId: null,
        isOpenRound: false,
        secretCards: null,
        chosenCard: null,
        strokes: [],
        timeLeft: 0,
        maxTime: 0,
        lastResult: null,
        winnerTeam: null,
        timer: null,
        timeout: null
      };

      room.players.set(socket.id, {
        id: socket.id,
        name: cleanName,
        isHost: true,
        team: 'red'
      });

      rooms.set(code, room);
      currentCode = code;
      socket.join(code);
      if (typeof cb === 'function') cb({ ok: true, code, playerId: socket.id });
      emitState(room);
    });

    socket.on('act:join', ({ code, name } = {}, cb) => {
      const cleanCode = String(code || '').trim().toUpperCase();
      const cleanName = String(name || 'Játékos').trim().slice(0, 18) || 'Játékos';
      const room = rooms.get(cleanCode);
      if (!room) {
        if (typeof cb === 'function') cb({ ok: false, error: 'Nem található ilyen Activity szobakód!' });
        return;
      }

      // Auto-balance team assignment
      const activeTeams = getActiveTeams(room);
      let bestTeam = activeTeams[0].id;
      let minCount = Infinity;
      for (const t of activeTeams) {
        const cnt = [...room.players.values()].filter(p => p.team === t.id && !(p.isHost && room.settings.tvHostMode)).length;
        if (cnt < minCount) { minCount = cnt; bestTeam = t.id; }
      }

      room.players.set(socket.id, {
        id: socket.id,
        name: cleanName,
        isHost: false,
        team: bestTeam
      });

      currentCode = cleanCode;
      socket.join(cleanCode);
      if (typeof cb === 'function') cb({ ok: true, code: cleanCode, playerId: socket.id });
      emitState(room);
      if (room.phase === 'playing' && room.strokes.length) {
        socket.emit('act:sync_strokes', room.strokes);
      }
    });

    socket.on('act:set_team', ({ team } = {}) => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'lobby') return;
      const activeIds = getActiveTeams(room).map(t => t.id);
      if (!activeIds.includes(team)) return;
      const p = room.players.get(socket.id);
      if (!p) return;
      p.team = team;
      emitState(room);
    });

    socket.on('act:shuffle_teams', () => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'lobby') return;
      const caller = room.players.get(socket.id);
      if (!caller?.isHost) return;
      const activeIds = getActiveTeams(room).map(t => t.id);
      const list = [...room.players.values()].filter(p => !(p.isHost && room.settings.tvHostMode));
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      list.forEach((p, idx) => { p.team = activeIds[idx % activeIds.length]; });
      emitState(room);
    });

    socket.on('act:settings', (patch = {}) => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'lobby') return;
      const p = room.players.get(socket.id);
      if (!p?.isHost) return;

      if ([2, 3, 4, 5, 6].includes(Number(patch.teamCount))) {
        room.settings.teamCount = Number(patch.teamCount);
        const validIds = getActiveTeams(room).map(t => t.id);
        for (const pl of room.players.values()) {
          if (!validIds.includes(pl.team)) pl.team = validIds[0];
        }
      }
      if ([20, 30, 40].includes(Number(patch.goalScore))) {
        room.settings.goalScore = Number(patch.goalScore);
      }
      if ([45, 60, 90].includes(Number(patch.roundTime))) {
        room.settings.roundTime = Number(patch.roundTime);
      }
      if (patch.packs && typeof patch.packs === 'object') {
        room.settings.packs = {
          classic: Boolean(patch.packs.classic),
          party: Boolean(patch.packs.party),
          adult: Boolean(patch.packs.adult)
        };
      }
      if (typeof patch.tvHostMode === 'boolean') {
        room.settings.tvHostMode = patch.tvHostMode;
      }
      emitState(room);
    });

    socket.on('act:start', () => {
      const room = rooms.get(currentCode);
      if (!room || (room.phase !== 'lobby' && room.phase !== 'gameover')) return;
      const p = room.players.get(socket.id);
      if (!p?.isHost) return;

      allWords = loadWords();
      room.turnNumber = 0;
      room.teamTurnIndex = 0;
      room.teamActorIndex = { red: 0, blue: 0, green: 0, yellow: 0 };
      room.teamScores = { red: 0, blue: 0, green: 0, yellow: 0 };
      room.usedWordIds.clear();
      room.winnerTeam = null;
      startNextTurn(room);
    });

    socket.on('act:choose_card', ({ index } = {}) => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'pick_card') return;
      if (room.actorId !== socket.id) return;
      chooseCard(room, Number(index) || 0);
    });

    socket.on('act:draw', (seg) => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'playing') return;
      if (room.actorId !== socket.id) return;
      if (!seg || typeof seg.x0 !== 'number') return;
      if (room.strokes.length < 4000) room.strokes.push(seg);
      socket.to(room.code).emit('act:draw', seg);
    });

    socket.on('act:clear_canvas', () => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'playing') return;
      if (room.actorId !== socket.id) return;
      room.strokes = [];
      nsp.to(room.code).emit('act:clear_canvas');
    });

    socket.on('act:resolve', ({ success, winnerTeam } = {}) => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'playing') return;
      const p = room.players.get(socket.id);
      if (!p) return;
      if (socket.id !== room.actorId && !p.isHost) return;
      resolveTurn(room, Boolean(success), winnerTeam || null);
    });

    socket.on('act:next_turn', () => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'round_result') return;
      const p = room.players.get(socket.id);
      if (!p) return;
      if (socket.id !== room.actorId && !p.isHost) return;
      startNextTurn(room);
    });

    socket.on('act:restart_lobby', () => {
      const room = rooms.get(currentCode);
      if (!room) return;
      const p = room.players.get(socket.id);
      if (!p?.isHost) return;
      clearTimers(room);
      room.phase = 'lobby';
      room.teamScores = { red: 0, blue: 0, green: 0, yellow: 0 };
      room.chosenCard = null;
      room.secretCards = null;
      room.lastResult = null;
      room.winnerTeam = null;
      emitState(room);
    });

    function handleLeave() {
      if (!currentCode) return;
      const room = rooms.get(currentCode);
      if (!room) { currentCode = null; return; }
      const leaving = room.players.get(socket.id);
      room.players.delete(socket.id);
      socket.leave(currentCode);
      currentCode = null;

      if (room.players.size === 0) {
        clearTimers(room);
        rooms.delete(room.code);
        return;
      }
      if (leaving?.isHost) {
        const nextHost = room.players.values().next().value;
        if (nextHost) nextHost.isHost = true;
      }
      if (room.actorId === socket.id && (room.phase === 'pick_card' || room.phase === 'playing')) {
        startNextTurn(room);
        return;
      }
      emitState(room);
    }

    socket.on('act:leave', handleLeave);
    socket.on('disconnect', handleLeave);
  });
};
