'use strict';

const crypto = require('crypto');

function genCode() {
  return crypto.randomBytes(2).toString('hex').toUpperCase();
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function normalizeWord(s) {
  return String(s || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// ============================================================================
// 1. AVALON ONLINE (/avalon)
// ============================================================================
const AVALON_ROLES_BY_COUNT = {
  5: ['merlin', 'percival', 'loyal', 'morgana', 'assassin'],
  6: ['merlin', 'percival', 'loyal', 'loyal', 'morgana', 'assassin'],
  7: ['merlin', 'percival', 'loyal', 'loyal', 'morgana', 'assassin', 'minion'],
  8: ['merlin', 'percival', 'loyal', 'loyal', 'loyal', 'morgana', 'assassin', 'minion'],
  9: ['merlin', 'percival', 'loyal', 'loyal', 'loyal', 'loyal', 'morgana', 'assassin', 'minion'],
  10: ['merlin', 'percival', 'loyal', 'loyal', 'loyal', 'loyal', 'morgana', 'assassin', 'minion', 'minion']
};

const AVALON_QUEST_SIZES = {
  5: [2, 3, 2, 3, 3],
  6: [2, 3, 4, 3, 4],
  7: [2, 3, 3, 4, 4],
  8: [3, 4, 4, 5, 5],
  9: [3, 4, 4, 5, 5],
  10: [3, 4, 4, 5, 5]
};

const AVALON_ROLE_INFO = {
  merlin: { name: 'Merlin', team: 'GOOD', desc: 'Látod a gonoszokat, de rejtőznöd kell az Orgyilkos elől!' },
  percival: { name: 'Percival', team: 'GOOD', desc: 'Látod Merlint és Morganát, de nem tudod, melyik az igazi.' },
  loyal: { name: 'Hű Lovag', team: 'GOOD', desc: 'Artúr király hűséges lovagja. Segítsd a küldetések sikerét!' },
  morgana: { name: 'Morgana', team: 'EVIL', desc: 'Merlinnek álcázod magad Percival előtt.' },
  assassin: { name: 'Orgyilkos', team: 'EVIL', desc: 'Ha a jók 3 küldetést nyernek, kilőheted Merlint!' },
  minion: { name: 'Mordred Szolgája', team: 'EVIL', desc: 'Szabotáld a küldetéseket és védd a gonoszokat!' }
};

function attachAvalon(io) {
  const nsp = io.of('/avalon');
  const rooms = new Map();

  function getPublic(room, forSocketId) {
    const me = room.players.find(p => p.id === forSocketId);
    const myRole = me?.role || null;
    const isEvil = myRole && AVALON_ROLE_INFO[myRole]?.team === 'EVIL';

    const players = room.players.map(p => {
      let knownTag = null;
      if (room.phase === 'GAME_OVER') {
        knownTag = AVALON_ROLE_INFO[p.role]?.name || null;
      } else if (p.id !== forSocketId && myRole) {
        const pTeam = AVALON_ROLE_INFO[p.role]?.team;
        if (myRole === 'merlin' && pTeam === 'EVIL') knownTag = '😈 Gonosz';
        else if (myRole === 'percival' && (p.role === 'merlin' || p.role === 'morgana')) knownTag = '🧙 Merlin?';
        else if (isEvil && pTeam === 'EVIL') knownTag = '😈 Társ';
      }
      return {
        id: p.id,
        name: p.name,
        isBot: p.isBot,
        isHost: p.id === room.hostId,
        voted: room.votes[p.id] !== undefined,
        onQuest: room.proposedTeam.includes(p.id),
        knownTag,
        roleName: room.phase === 'GAME_OVER' ? AVALON_ROLE_INFO[p.role]?.name : undefined
      };
    });

    return {
      code: room.code,
      phase: room.phase,
      questIndex: room.questIndex,
      questResults: room.questResults,
      questSizes: AVALON_QUEST_SIZES[room.players.length] || AVALON_QUEST_SIZES[5],
      leaderId: room.players[room.leaderIdx]?.id || null,
      rejectStreak: room.rejectStreak,
      proposedTeam: room.proposedTeam,
      lastVoteSummary: room.lastVoteSummary,
      lastQuestSummary: room.lastQuestSummary,
      winner: room.winner,
      message: room.message,
      players,
      me: me ? {
        id: me.id,
        role: myRole,
        roleInfo: myRole ? AVALON_ROLE_INFO[myRole] : null,
        isLeader: room.players[room.leaderIdx]?.id === me.id,
        isHost: me.id === room.hostId,
        mustQuest: room.phase === 'QUEST' && room.proposedTeam.includes(me.id) && room.questCards[me.id] === undefined
      } : null
    };
  }

  function broadcast(room) {
    for (const p of room.players) {
      if (!p.isBot) nsp.to(p.id).emit('state', getPublic(room, p.id));
    }
  }

  function runBots(room) {
    if (room.phase === 'PROPOSE') {
      const leader = room.players[room.leaderIdx];
      if (leader?.isBot) {
        setTimeout(() => {
          if (room.phase !== 'PROPOSE') return;
          const size = (AVALON_QUEST_SIZES[room.players.length] || AVALON_QUEST_SIZES[5])[room.questIndex];
          const picks = shuffle(room.players).slice(0, size).map(p => p.id);
          if (!picks.includes(leader.id) && Math.random() < 0.7) picks[0] = leader.id;
          room.proposedTeam = picks;
          room.votes = {};
          room.phase = 'VOTE';
          room.message = `${leader.name} kijelölte a ${size} fős csapatot! Szavazzatok!`;
          broadcast(room);
          runBots(room);
        }, 900);
      }
    } else if (room.phase === 'VOTE') {
      setTimeout(() => {
        if (room.phase !== 'VOTE') return;
        for (const p of room.players) {
          if (p.isBot && room.votes[p.id] === undefined) {
            room.votes[p.id] = Math.random() < 0.72;
          }
        }
        checkVotes(room);
      }, 900);
    } else if (room.phase === 'QUEST') {
      setTimeout(() => {
        if (room.phase !== 'QUEST') return;
        for (const pid of room.proposedTeam) {
          const p = room.players.find(x => x.id === pid);
          if (p?.isBot && room.questCards[pid] === undefined) {
            const isEvil = AVALON_ROLE_INFO[p.role]?.team === 'EVIL';
            room.questCards[pid] = isEvil ? (Math.random() < 0.75 ? 'FAIL' : 'SUCCESS') : 'SUCCESS';
          }
        }
        checkQuest(room);
      }, 900);
    } else if (room.phase === 'ASSASSIN') {
      const assassin = room.players.find(p => p.role === 'assassin');
      if (assassin?.isBot) {
        setTimeout(() => {
          if (room.phase !== 'ASSASSIN') return;
          const goodTargets = room.players.filter(p => AVALON_ROLE_INFO[p.role]?.team === 'GOOD');
          const target = goodTargets[Math.floor(Math.random() * goodTargets.length)];
          resolveAssassination(room, target?.id);
        }, 1200);
      }
    }
  }

  function checkVotes(room) {
    if (Object.keys(room.votes).length < room.players.length) {
      broadcast(room);
      return;
    }
    const yes = room.players.filter(p => room.votes[p.id]).map(p => p.name);
    const no = room.players.filter(p => !room.votes[p.id]).map(p => p.name);
    const approved = yes.length > no.length;
    room.lastVoteSummary = { approved, yes, no };
    if (approved) {
      room.rejectStreak = 0;
      room.questCards = {};
      room.phase = 'QUEST';
      room.message = 'A csapat elindul a küldetésre! A tagok titkos lapot adnak le.';
    } else {
      room.rejectStreak += 1;
      if (room.rejectStreak >= 5) {
        room.phase = 'GAME_OVER';
        room.winner = 'EVIL';
        room.message = '5 elutasított szavazás! Mordred erői győztek!';
      } else {
        room.leaderIdx = (room.leaderIdx + 1) % room.players.length;
        room.proposedTeam = [];
        room.phase = 'PROPOSE';
        room.message = `Elutasítva (${yes.length}–${no.length}). Új vezér: ${room.players[room.leaderIdx].name}`;
      }
    }
    broadcast(room);
    runBots(room);
  }

  function checkQuest(room) {
    if (Object.keys(room.questCards).length < room.proposedTeam.length) {
      broadcast(room);
      return;
    }
    const cards = Object.values(room.questCards);
    const fails = cards.filter(c => c === 'FAIL').length;
    const needsTwoFails = room.players.length >= 7 && room.questIndex === 3;
    const success = fails < (needsTwoFails ? 2 : 1);
    room.questResults.push(success ? 'GOOD' : 'EVIL');
    room.lastQuestSummary = { success, fails, total: cards.length };

    const goodWins = room.questResults.filter(r => r === 'GOOD').length;
    const evilWins = room.questResults.filter(r => r === 'EVIL').length;

    if (evilWins >= 3) {
      room.phase = 'GAME_OVER';
      room.winner = 'EVIL';
      room.message = '3 sikertelen küldetés! A Gonoszok győztek!';
    } else if (goodWins >= 3) {
      room.phase = 'ASSASSIN';
      room.message = '3 sikeres küldetés! Az Orgyilkos még kilőheti Merlint!';
    } else {
      room.questIndex += 1;
      room.leaderIdx = (room.leaderIdx + 1) % room.players.length;
      room.proposedTeam = [];
      room.phase = 'PROPOSE';
      room.message = `${success ? '✅ Sikeres küldetés!' : `💀 Szabotázs (${fails} bukás)!`} Következő vezér: ${room.players[room.leaderIdx].name}`;
    }
    broadcast(room);
    runBots(room);
  }

  function resolveAssassination(room, targetId) {
    const target = room.players.find(p => p.id === targetId);
    if (target?.role === 'merlin') {
      room.winner = 'EVIL';
      room.message = `🗡️ Az Orgyilkos eltalálta Merlint (${target.name})! A Gonoszok nyertek!`;
    } else {
      room.winner = 'GOOD';
      room.message = `🛡️ Az Orgyilkos mellélőtt (${target?.name || '?'})! Artúr Lovagjai győztek!`;
    }
    room.phase = 'GAME_OVER';
    broadcast(room);
  }

  nsp.on('connection', (socket) => {
    socket.on('create_room', ({ name }, cb) => {
      const code = genCode();
      const room = {
        code,
        hostId: socket.id,
        phase: 'LOBBY',
        players: [{ id: socket.id, name: (name || 'Játékos').slice(0, 20), isBot: false, role: null }],
        leaderIdx: 0,
        questIndex: 0,
        questResults: [],
        rejectStreak: 0,
        proposedTeam: [],
        votes: {},
        questCards: {},
        lastVoteSummary: null,
        lastQuestSummary: null,
        winner: null,
        message: 'Várakozás játékosokra (5–10 fő, vagy töltsd fel botokkal).'
      };
      rooms.set(code, room);
      socket.join(code);
      socket.data.roomCode = code;
      cb?.({ ok: true, code });
      broadcast(room);
    });

    socket.on('join_room', ({ code, name }, cb) => {
      const c = String(code || '').toUpperCase().trim();
      const room = rooms.get(c);
      if (!room) return cb?.({ ok: false, error: 'Nincs ilyen szoba!' });
      if (room.phase !== 'LOBBY') return cb?.({ ok: false, error: 'A játék már elindult!' });
      if (room.players.length >= 10) return cb?.({ ok: false, error: 'A szoba megtelt (max 10 fő)!' });
      room.players.push({ id: socket.id, name: (name || 'Vendég').slice(0, 20), isBot: false, role: null });
      socket.join(c);
      socket.data.roomCode = c;
      cb?.({ ok: true, code: c });
      broadcast(room);
    });

    socket.on('fill_bots', () => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'LOBBY') return;
      const botNames = ['Sir Galahad', 'Lady Isolde', 'Artúr Bot', 'Morgana Bot', 'Lancelot Bot', 'Guinevere Bot'];
      let idx = 0;
      while (room.players.length < 5) {
        room.players.push({ id: `bot_${Date.now()}_${idx}`, name: botNames[idx % botNames.length], isBot: true, role: null });
        idx++;
      }
      broadcast(room);
    });

    socket.on('start_game', () => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.hostId !== socket.id || room.players.length < 5) return;
      const roles = shuffle(AVALON_ROLES_BY_COUNT[room.players.length] || AVALON_ROLES_BY_COUNT[5]);
      room.players.forEach((p, i) => { p.role = roles[i]; });
      room.phase = 'PROPOSE';
      room.leaderIdx = 0;
      room.questIndex = 0;
      room.questResults = [];
      room.rejectStreak = 0;
      room.proposedTeam = [];
      room.votes = {};
      room.questCards = {};
      room.lastVoteSummary = null;
      room.lastQuestSummary = null;
      room.winner = null;
      room.message = `Szerepek kiosztva! Első vezér: ${room.players[0].name}`;
      broadcast(room);
      runBots(room);
    });

    socket.on('propose_team', ({ teamIds }) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'PROPOSE' || room.players[room.leaderIdx]?.id !== socket.id) return;
      const size = (AVALON_QUEST_SIZES[room.players.length] || AVALON_QUEST_SIZES[5])[room.questIndex];
      if (!Array.isArray(teamIds) || teamIds.length !== size) return;
      room.proposedTeam = teamIds;
      room.votes = {};
      room.phase = 'VOTE';
      room.message = `${room.players[room.leaderIdx].name} javaslatot tett. Szavazzatok!`;
      broadcast(room);
      runBots(room);
    });

    socket.on('vote', ({ approve }) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'VOTE') return;
      room.votes[socket.id] = Boolean(approve);
      checkVotes(room);
    });

    socket.on('quest_card', ({ card }) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'QUEST' || !room.proposedTeam.includes(socket.id)) return;
      const p = room.players.find(x => x.id === socket.id);
      const isEvil = p && AVALON_ROLE_INFO[p.role]?.team === 'EVIL';
      room.questCards[socket.id] = (card === 'FAIL' && isEvil) ? 'FAIL' : 'SUCCESS';
      checkQuest(room);
    });

    socket.on('assassinate', ({ targetId }) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'ASSASSIN') return;
      const me = room.players.find(p => p.id === socket.id);
      if (me?.role !== 'assassin') return;
      resolveAssassination(room, targetId);
    });

    socket.on('disconnect', () => {
      const room = rooms.get(socket.data.roomCode);
      if (!room) return;
      if (room.phase === 'LOBBY') {
        room.players = room.players.filter(p => p.id !== socket.id);
        if (room.players.filter(p => !p.isBot).length === 0) rooms.delete(room.code);
        else {
          if (room.hostId === socket.id) room.hostId = room.players.find(p => !p.isBot)?.id || room.players[0]?.id;
          broadcast(room);
        }
      }
    });
  });
}

// ============================================================================
// 2. ÁRULÁS / COUP (/coup)
// ============================================================================
const COUP_CARDS = ['Herceg', 'Orgyilkos', 'Kapitány', 'Nagykövet', 'Grófnő'];

function attachCoup(io) {
  const nsp = io.of('/coup');
  const rooms = new Map();

  function buildDeck() {
    const d = [];
    for (const c of COUP_CARDS) d.push(c, c, c);
    return shuffle(d);
  }

  function alivePlayers(room) {
    return room.players.filter(p => p.cards.length > 0);
  }

  function nextTurn(room) {
    const alive = alivePlayers(room);
    if (alive.length <= 1) {
      room.phase = 'GAME_OVER';
      room.message = `🏆 ${alive[0]?.name || 'Senki'} nyerte az Árulást!`;
      broadcast(room);
      return;
    }
    let idx = room.turnIdx;
    for (let i = 0; i < room.players.length; i++) {
      idx = (idx + 1) % room.players.length;
      if (room.players[idx].cards.length > 0) break;
    }
    room.turnIdx = idx;
    room.pending = null;
    room.phase = 'ACTION';
    room.message = `${room.players[idx].name} következik!`;
    broadcast(room);
    runCoupBot(room);
  }

  function loseInfluence(room, playerId, cardIdx = 0) {
    const p = room.players.find(x => x.id === playerId);
    if (!p || p.cards.length === 0) return;
    const removed = p.cards.splice(Math.min(cardIdx, p.cards.length - 1), 1)[0];
    p.revealed.push(removed);
    room.log.unshift(`💀 ${p.name} elvesztett egy lapot: ${removed}`);
    room.log = room.log.slice(0, 8);
  }

  function executePending(room) {
    const act = room.pending;
    if (!act) return nextTurn(room);
    const actor = room.players.find(p => p.id === act.actorId);
    const target = room.players.find(p => p.id === act.targetId);

    if (act.type === 'FOREIGN_AID' && actor) {
      actor.coins += 2;
      room.log.unshift(`💰 ${actor.name} felvett +2 érmét (Külföldi segély).`);
    } else if (act.type === 'TAX' && actor) {
      actor.coins += 3;
      room.log.unshift(`👑 ${actor.name} adót szedett (+3 érme).`);
    } else if (act.type === 'STEAL' && actor && target) {
      const amt = Math.min(2, target.coins);
      target.coins -= amt;
      actor.coins += amt;
      room.log.unshift(`🏴‍☠️ ${actor.name} ellopott ${amt} érmét ${target.name}-tól.`);
    } else if (act.type === 'ASSASSINATE' && target && target.cards.length > 0) {
      if (target.isBot || target.cards.length === 1) {
        loseInfluence(room, target.id, 0);
      } else {
        room.phase = 'LOSE_CARD';
        room.losePlayerId = target.id;
        room.message = `${target.name} válassza ki, melyik lapját veszíti el!`;
        broadcast(room);
        return;
      }
    } else if (act.type === 'EXCHANGE' && actor) {
      room.deck.push(...actor.cards);
      room.deck = shuffle(room.deck);
      const count = actor.cards.length;
      actor.cards = room.deck.splice(0, count);
      room.log.unshift(`🔄 ${actor.name} kicserélte a lapjait (Nagykövet).`);
    }
    room.log = room.log.slice(0, 8);
    nextTurn(room);
  }

  function runCoupBot(room) {
    if (room.phase === 'ACTION') {
      const cur = room.players[room.turnIdx];
      if (!cur?.isBot) return;
      setTimeout(() => {
        if (room.phase !== 'ACTION' || room.players[room.turnIdx]?.id !== cur.id) return;
        const others = alivePlayers(room).filter(p => p.id !== cur.id);
        const target = others[Math.floor(Math.random() * others.length)];
        if (cur.coins >= 7 && target) {
          cur.coins -= 7;
          room.log.unshift(`💥 ${cur.name} puccsot hajtott végre ${target.name} ellen!`);
          if (target.isBot || target.cards.length === 1) {
            loseInfluence(room, target.id, 0);
            nextTurn(room);
          } else {
            room.phase = 'LOSE_CARD';
            room.losePlayerId = target.id;
            room.pending = null;
            room.message = `${target.name} válasszon eldobandó lapot!`;
            broadcast(room);
          }
          return;
        }
        const roll = Math.random();
        if (roll < 0.35) {
          cur.coins += 1;
          room.log.unshift(`🪙 ${cur.name} bevételt vett fel (+1).`);
          nextTurn(room);
        } else if (roll < 0.7) {
          startChallengeWindow(room, cur.id, 'TAX', null, 'Herceg');
        } else if (target) {
          startChallengeWindow(room, cur.id, 'STEAL', target.id, 'Kapitány');
        } else {
          cur.coins += 1;
          nextTurn(room);
        }
      }, 1000);
    } else if (room.phase === 'RESPONSE') {
      setTimeout(() => {
        if (room.phase !== 'RESPONSE' || !room.pending) return;
        for (const p of alivePlayers(room)) {
          if (p.isBot && p.id !== room.pending.actorId && !room.pending.passed.includes(p.id)) {
            room.pending.passed.push(p.id);
          }
        }
        if (room.pending.passed.length >= alivePlayers(room).length - 1) {
          executePending(room);
        } else {
          broadcast(room);
        }
      }, 900);
    }
  }

  function startChallengeWindow(room, actorId, type, targetId, claimedCard) {
    room.pending = { actorId, type, targetId, claimedCard, passed: [] };
    room.phase = 'RESPONSE';
    const actor = room.players.find(p => p.id === actorId);
    const target = room.players.find(p => p.id === targetId);
    room.message = `${actor?.name} akciója: ${type}${target ? ` → ${target.name}` : ''}. Kihívod / Blokkolod, vagy Átengeded?`;
    broadcast(room);
    runCoupBot(room);
  }

  function getPublic(room, sid) {
    const me = room.players.find(p => p.id === sid);
    return {
      code: room.code,
      phase: room.phase,
      turnPlayerId: room.players[room.turnIdx]?.id || null,
      pending: room.pending,
      losePlayerId: room.losePlayerId || null,
      message: room.message,
      log: room.log,
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        coins: p.coins,
        cardCount: p.cards.length,
        revealed: p.revealed,
        isBot: p.isBot,
        isHost: p.id === room.hostId
      })),
      me: me ? { id: me.id, cards: me.cards, coins: me.coins, isHost: me.id === room.hostId } : null
    };
  }

  function broadcast(room) {
    for (const p of room.players) {
      if (!p.isBot) nsp.to(p.id).emit('state', getPublic(room, p.id));
    }
  }

  nsp.on('connection', (socket) => {
    socket.on('create_room', ({ name }, cb) => {
      const code = genCode();
      const room = {
        code,
        hostId: socket.id,
        phase: 'LOBBY',
        deck: [],
        players: [{ id: socket.id, name: (name || 'Játékos').slice(0, 20), isBot: false, coins: 2, cards: [], revealed: [] }],
        turnIdx: 0,
        pending: null,
        losePlayerId: null,
        log: [],
        message: 'Várakozás játékosokra (2–6 fő, vagy adj hozzá botot).'
      };
      rooms.set(code, room);
      socket.join(code);
      socket.data.roomCode = code;
      cb?.({ ok: true, code });
      broadcast(room);
    });

    socket.on('join_room', ({ code, name }, cb) => {
      const c = String(code || '').toUpperCase().trim();
      const room = rooms.get(c);
      if (!room || room.phase !== 'LOBBY') return cb?.({ ok: false, error: 'Nem lehet csatlakozni!' });
      if (room.players.length >= 6) return cb?.({ ok: false, error: 'Max 6 fő!' });
      room.players.push({ id: socket.id, name: (name || 'Vendég').slice(0, 20), isBot: false, coins: 2, cards: [], revealed: [] });
      socket.join(c);
      socket.data.roomCode = c;
      cb?.({ ok: true, code: c });
      broadcast(room);
    });

    socket.on('add_bot', () => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'LOBBY' || room.players.length >= 6) return;
      const names = ['Machiavelli Bot', 'Borgia Bot', 'Richelieu Bot', 'Medici Bot', 'Tudor Bot'];
      room.players.push({
        id: `bot_${Date.now()}_${room.players.length}`,
        name: names[room.players.length % names.length],
        isBot: true,
        coins: 2,
        cards: [],
        revealed: []
      });
      broadcast(room);
    });

    socket.on('start_game', () => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.hostId !== socket.id || room.players.length < 2) return;
      room.deck = buildDeck();
      for (const p of room.players) {
        p.coins = 2;
        p.cards = room.deck.splice(0, 2);
        p.revealed = [];
      }
      room.turnIdx = 0;
      room.log = ['🎲 A játszma elkezdődött!'];
      room.phase = 'ACTION';
      room.message = `${room.players[0].name} következik!`;
      broadcast(room);
      runCoupBot(room);
    });

    socket.on('action', ({ type, targetId }) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'ACTION') return;
      const cur = room.players[room.turnIdx];
      if (!cur || cur.id !== socket.id) return;
      if (cur.coins >= 10 && type !== 'COUP') return;

      if (type === 'INCOME') {
        cur.coins += 1;
        room.log.unshift(`🪙 ${cur.name} bevételt vett fel (+1).`);
        nextTurn(room);
      } else if (type === 'COUP') {
        if (cur.coins < 7 || !targetId) return;
        cur.coins -= 7;
        const target = room.players.find(p => p.id === targetId);
        room.log.unshift(`💥 ${cur.name} puccsot hajtott végre ${target?.name || '?'} ellen!`);
        if (target && (target.isBot || target.cards.length === 1)) {
          loseInfluence(room, target.id, 0);
          nextTurn(room);
        } else if (target) {
          room.phase = 'LOSE_CARD';
          room.losePlayerId = target.id;
          room.pending = null;
          room.message = `${target.name} válassza ki az eldobandó lapját!`;
          broadcast(room);
        }
      } else if (type === 'FOREIGN_AID') {
        startChallengeWindow(room, cur.id, 'FOREIGN_AID', null, null);
      } else if (type === 'TAX') {
        startChallengeWindow(room, cur.id, 'TAX', null, 'Herceg');
      } else if (type === 'EXCHANGE') {
        startChallengeWindow(room, cur.id, 'EXCHANGE', null, 'Nagykövet');
      } else if (type === 'STEAL' && targetId) {
        startChallengeWindow(room, cur.id, 'STEAL', targetId, 'Kapitány');
      } else if (type === 'ASSASSINATE' && targetId && cur.coins >= 3) {
        cur.coins -= 3;
        startChallengeWindow(room, cur.id, 'ASSASSINATE', targetId, 'Orgyilkos');
      }
    });

    socket.on('respond', ({ decision }) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'RESPONSE' || !room.pending) return;
      if (socket.id === room.pending.actorId) return;

      if (decision === 'PASS') {
        if (!room.pending.passed.includes(socket.id)) room.pending.passed.push(socket.id);
        if (room.pending.passed.length >= alivePlayers(room).length - 1) executePending(room);
        else broadcast(room);
      } else if (decision === 'CHALLENGE' && room.pending.claimedCard) {
        const actor = room.players.find(p => p.id === room.pending.actorId);
        const challenger = room.players.find(p => p.id === socket.id);
        const hasCard = actor?.cards.includes(room.pending.claimedCard);
        if (hasCard) {
          room.log.unshift(`✅ ${actor.name} megmutatta: ${room.pending.claimedCard}! ${challenger?.name} bukott egy lapot.`);
          const idx = actor.cards.indexOf(room.pending.claimedCard);
          actor.cards.splice(idx, 1);
          room.deck.push(room.pending.claimedCard);
          room.deck = shuffle(room.deck);
          actor.cards.push(room.deck.shift());
          if (challenger) loseInfluence(room, challenger.id, 0);
          executePending(room);
        } else {
          room.log.unshift(`🚨 ${challenger?.name} lebuktatta ${actor?.name} blöffjét!`);
          if (actor) loseInfluence(room, actor.id, 0);
          nextTurn(room);
        }
      } else if (decision === 'BLOCK') {
        const blocker = room.players.find(p => p.id === socket.id);
        room.log.unshift(`🛡️ ${blocker?.name} blokkolta az akciót!`);
        nextTurn(room);
      }
    });

    socket.on('lose_card', ({ idx }) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'LOSE_CARD' || room.losePlayerId !== socket.id) return;
      loseInfluence(room, socket.id, Number(idx || 0));
      room.losePlayerId = null;
      nextTurn(room);
    });
  });
}

// ============================================================================
// 3. CSAK EGY / JUST ONE (/justone)
// ============================================================================
const JUST_ONE_WORDS = [
  'Pezsgő', 'Tűzijáték', 'Balaton', 'Parlament', 'Lángos', 'Gulyás', 'Paprika', 'Kávé', 'Csokoládé', 'Gitár',
  'Zongora', 'Űrhajó', 'Vulkán', 'Kalóz', 'Sárkány', 'Kastély', 'Labda', 'Bicikli', 'Repülő', 'Vonat',
  'Tenger', 'Sivatag', 'Hóember', 'Karácsony', 'Szilveszter', 'Éjfél', 'Konfetti', 'Álarc', 'Tükör', 'Gyertya',
  'Szivárvány', 'Villám', 'Farkas', 'Oroszlán', 'Pingvin', 'Delfin', 'Sas', 'Pillangó', 'Pók', 'Méhecske',
  'Alma', 'Banán', 'Görögdinnye', 'Eper', 'Citrom', 'Fagylalt', 'Torta', 'Pizza', 'Hamburger', 'Kenyér',
  'Sajt', 'Méz', 'Tea', 'Sör', 'Bor', 'Pálinka', 'Koktél', 'Kulcs', 'Lakat', 'Óra',
  'Telefon', 'Laptop', 'Kamera', 'Televízió', 'Rádió', 'Könyv', 'Ceruza', 'Ecset', 'Olló', 'Kalapács',
  'Esernyő', 'Szemüveg', 'Kalap', 'Kesztyű', 'Csizma', 'Korona', 'Kard', 'Pajzs', 'Iránytű', 'Térkép',
  'Híd', 'Torony', 'Világítótorony', 'Színház', 'Mozi', 'Cirkusz', 'Múzeum', 'Stadion', 'Kórház', 'Iskola',
  'Foci', 'Tenisz', 'Úszás', 'Síelés', 'Sakkozás', 'Kártya', 'Dobókocka', 'Bűvész', 'Bohóc', 'Detektív',
  'Asztronauta', 'Tűzoltó', 'Orvos', 'Séf', 'Pilóta', 'Kapitány', 'Király', 'Boszorkány', 'Vámpír', 'Szellem',
  'Robot', 'Dinoszaurusz', 'Unikornis', 'Hold', 'Csillag', 'Nap', 'Felhő', 'Szél', 'Ősz', 'Tavasz'
];

const BOT_CLUES = ['fény', 'ünnep', 'víz', 'játék', 'zene', 'édes', 'hideg', 'magas', 'gyors', 'régi'];

function attachJustOne(io) {
  const nsp = io.of('/justone');
  const rooms = new Map();

  function getPublic(room, sid) {
    const guesser = room.players[room.guesserIdx];
    const isGuesser = guesser?.id === sid;
    const hideWord = isGuesser && room.phase !== 'RESULT' && room.phase !== 'GAME_OVER';
    return {
      code: room.code,
      phase: room.phase,
      round: room.round,
      maxRounds: room.maxRounds,
      score: room.score,
      guesserId: guesser?.id || null,
      guesserName: guesser?.name || '',
      isGuesser,
      word: hideWord ? '???' : room.word,
      clues: room.phase === 'CLUE'
        ? room.players.filter(p => p.id !== guesser?.id).map(p => ({ id: p.id, name: p.name, submitted: Boolean(room.clues[p.id]) }))
        : room.evaluatedClues,
      guessText: room.guessText,
      message: room.message,
      players: room.players.map(p => ({ id: p.id, name: p.name, isBot: p.isBot, isHost: p.id === room.hostId }))
    };
  }

  function broadcast(room) {
    for (const p of room.players) {
      if (!p.isBot) nsp.to(p.id).emit('state', getPublic(room, p.id));
    }
  }

  function startRound(room) {
    if (room.round > room.maxRounds) {
      room.phase = 'GAME_OVER';
      room.message = `🏆 Vége! Végső pontszám: ${room.score} / ${room.maxRounds}`;
      broadcast(room);
      return;
    }
    room.word = room.deck.pop() || JUST_ONE_WORDS[Math.floor(Math.random() * JUST_ONE_WORDS.length)];
    room.clues = {};
    room.evaluatedClues = [];
    room.guessText = '';
    room.phase = 'CLUE';
    const g = room.players[room.guesserIdx];
    room.message = `${room.round}. kör: ${g.name} találja ki! Írjatok 1-1 segítő szót!`;
    broadcast(room);

    setTimeout(() => {
      if (room.phase !== 'CLUE') return;
      for (const p of room.players) {
        if (p.isBot && p.id !== g.id && !room.clues[p.id]) {
          room.clues[p.id] = BOT_CLUES[Math.floor(Math.random() * BOT_CLUES.length)];
        }
      }
      checkClues(room);
    }, 1000);
  }

  function checkClues(room) {
    const g = room.players[room.guesserIdx];
    const givers = room.players.filter(p => p.id !== g?.id);
    if (givers.some(p => !room.clues[p.id])) {
      broadcast(room);
      return;
    }
    const counts = new Map();
    for (const p of givers) {
      const norm = normalizeWord(room.clues[p.id]);
      counts.set(norm, (counts.get(norm) || 0) + 1);
    }
    room.evaluatedClues = givers.map(p => {
      const raw = room.clues[p.id];
      const norm = normalizeWord(raw);
      const dup = counts.get(norm) > 1 || norm === normalizeWord(room.word);
      return { id: p.id, name: p.name, word: raw, cancelled: dup };
    });
    room.phase = 'GUESS';
    room.message = `${g.name} látja a megmaradt nyomokat — írd be a tippedet!`;
    broadcast(room);

    if (g?.isBot) {
      setTimeout(() => {
        if (room.phase !== 'GUESS') return;
        submitGuess(room, Math.random() < 0.7 ? room.word : 'Passz');
      }, 1400);
    }
  }

  function submitGuess(room, text) {
    room.guessText = String(text || '').trim();
    const ok = normalizeWord(room.guessText) === normalizeWord(room.word);
    if (ok) room.score += 1;
    room.phase = 'RESULT';
    room.message = ok
      ? `✅ TALÁLAT! A szó "${room.word}" volt!`
      : `❌ Nem talált (${room.guessText || 'Passz'}). A szó "${room.word}" volt.`;
    broadcast(room);
  }

  nsp.on('connection', (socket) => {
    socket.on('create_room', ({ name }, cb) => {
      const code = genCode();
      const room = {
        code,
        hostId: socket.id,
        phase: 'LOBBY',
        round: 1,
        maxRounds: 13,
        score: 0,
        guesserIdx: 0,
        deck: shuffle(JUST_ONE_WORDS),
        players: [{ id: socket.id, name: (name || 'Játékos').slice(0, 20), isBot: false }],
        word: '',
        clues: {},
        evaluatedClues: [],
        guessText: '',
        message: 'Várakozás játékosokra (3+ fő, vagy adj hozzá botokat).'
      };
      rooms.set(code, room);
      socket.join(code);
      socket.data.roomCode = code;
      cb?.({ ok: true, code });
      broadcast(room);
    });

    socket.on('join_room', ({ code, name }, cb) => {
      const c = String(code || '').toUpperCase().trim();
      const room = rooms.get(c);
      if (!room || room.phase !== 'LOBBY') return cb?.({ ok: false, error: 'Nem lehet csatlakozni!' });
      room.players.push({ id: socket.id, name: (name || 'Vendég').slice(0, 20), isBot: false });
      socket.join(c);
      socket.data.roomCode = c;
      cb?.({ ok: true, code: c });
      broadcast(room);
    });

    socket.on('fill_bots', () => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'LOBBY') return;
      const names = ['Peti Bot', 'Anna Bot', 'Marci Bot', 'Lili Bot'];
      let i = 0;
      while (room.players.length < 4) {
        room.players.push({ id: `bot_${Date.now()}_${i}`, name: names[i % names.length], isBot: true });
        i++;
      }
      broadcast(room);
    });

    socket.on('start_game', () => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.hostId !== socket.id || room.players.length < 2) return;
      room.round = 1;
      room.score = 0;
      room.guesserIdx = 0;
      room.deck = shuffle(JUST_ONE_WORDS);
      startRound(room);
    });

    socket.on('submit_clue', ({ clue }) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'CLUE') return;
      if (room.players[room.guesserIdx]?.id === socket.id) return;
      const clean = String(clue || '').trim().split(/\s+/)[0] || '';
      if (!clean) return;
      room.clues[socket.id] = clean.slice(0, 24);
      checkClues(room);
    });

    socket.on('submit_guess', ({ guess }) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'GUESS') return;
      if (room.players[room.guesserIdx]?.id !== socket.id) return;
      submitGuess(room, guess);
    });

    socket.on('next_round', () => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'RESULT') return;
      room.round += 1;
      room.guesserIdx = (room.guesserIdx + 1) % room.players.length;
      startRound(room);
    });
  });
}

// ============================================================================
// 4. FEDŐNEVEK / CODENAMES (/codenames)
// ============================================================================
const CODENAMES_WORDS = [
  'KASTÉLY', 'VILLÁM', 'TENGER', 'PÓK', 'CSILLAG', 'KARD', 'ÁRNYÉK', 'TÜKÖR', 'KORONA', 'REPÜLŐ',
  'SÁRKÁNY', 'VONAT', 'GYÉMÁNT', 'KULCS', 'ÓRA', 'BOMBÁZÓ', 'ROBOT', 'HOLD', 'NAP', 'VULKÁN',
  'KALÓZ', 'SZELLEM', 'HÍD', 'TORONY', 'KÓD', 'TÉRKÉP', 'IRÁNYTŰ', 'FARKAS', 'SAS', 'OROSZLÁN',
  'DELFIN', 'PINGVIN', 'PIZZA', 'KÁVÉ', 'PEZSGŐ', 'TORTA', 'ALMA', 'CITROM', 'GITÁR', 'ZONGORA',
  'KAMERA', 'MOZI', 'SZÍNHÁZ', 'CIRKUSZ', 'BŰVÉSZ', 'DETEKTÍV', 'ORVOS', 'PILÓTA', 'KAPITÁNY', 'KIRÁLY',
  'BOSZORKÁNY', 'VÁMPÍR', 'ŰRHAJÓ', 'BOLYGÓ', 'METEOR', 'FELHŐ', 'ESŐ', 'HÓ', 'JÉG', 'TŰZ',
  'LÁNG', 'FA', 'ERDŐ', 'HEGY', 'VÖLGY', 'FOLYÓ', 'SZIGET', 'PART', 'HOMOK', 'SIVATAG',
  'ARANY', 'EZÜST', 'VAS', 'ÜVEG', 'PAPÍR', 'KÖNYV', 'CERUZA', 'ECSET', 'FESTÉK', 'ÁLARC',
  'KESZTYŰ', 'CSIZMA', 'KALAP', 'SZEMÜVEG', 'ESERNYŐ', 'TÁSKA', 'LAKAT', 'AJTÓ', 'ABLAK', 'LÉTRA',
  'KÖTÉL', 'HORGONY', 'VITORLA', 'CSÓNAK', 'HAJÓ', 'TENGERALATTJÁRÓ', 'HELIKOPTER', 'RAKÉTA', 'AUTÓ', 'MOTOR'
];

function attachCodenames(io) {
  const nsp = io.of('/codenames');
  const rooms = new Map();

  function createBoard() {
    const words = shuffle(CODENAMES_WORDS).slice(0, 25);
    const startTeam = Math.random() < 0.5 ? 'RED' : 'BLUE';
    const colors = [
      ...Array(startTeam === 'RED' ? 9 : 8).fill('RED'),
      ...Array(startTeam === 'BLUE' ? 9 : 8).fill('BLUE'),
      ...Array(7).fill('NEUTRAL'),
      'ASSASSIN'
    ];
    const shuffledColors = shuffle(colors);
    return {
      startTeam,
      cards: words.map((w, idx) => ({ idx, word: w, color: shuffledColors[idx], revealed: false }))
    };
  }

  function getPublic(room, sid) {
    const me = room.players.find(p => p.id === sid);
    const isSpymaster = me?.role === 'SPYMASTER' || room.phase === 'GAME_OVER';
    const redLeft = room.cards.filter(c => c.color === 'RED' && !c.revealed).length;
    const blueLeft = room.cards.filter(c => c.color === 'BLUE' && !c.revealed).length;
    return {
      code: room.code,
      phase: room.phase,
      turnTeam: room.turnTeam,
      clue: room.clue,
      guessesLeft: room.guessesLeft,
      redLeft,
      blueLeft,
      winner: room.winner,
      message: room.message,
      cards: room.cards.map(c => ({
        idx: c.idx,
        word: c.word,
        revealed: c.revealed,
        color: (c.revealed || isSpymaster) ? c.color : 'HIDDEN'
      })),
      players: room.players,
      me: me || null
    };
  }

  function broadcast(room) {
    for (const p of room.players) {
      nsp.to(p.id).emit('state', getPublic(room, p.id));
    }
  }

  nsp.on('connection', (socket) => {
    socket.on('create_room', ({ name }, cb) => {
      const code = genCode();
      const board = createBoard();
      const room = {
        code,
        hostId: socket.id,
        phase: 'PLAYING',
        turnTeam: board.startTeam,
        cards: board.cards,
        clue: null,
        guessesLeft: 0,
        winner: null,
        message: `${board.startTeam === 'RED' ? '🔴 Piros' : '🔵 Kék'} Kémfőnök adhat nyomot!`,
        players: [{ id: socket.id, name: (name || 'Játékos').slice(0, 20), team: board.startTeam, role: 'SPYMASTER' }]
      };
      rooms.set(code, room);
      socket.join(code);
      socket.data.roomCode = code;
      cb?.({ ok: true, code });
      broadcast(room);
    });

    socket.on('join_room', ({ code, name }, cb) => {
      const c = String(code || '').toUpperCase().trim();
      const room = rooms.get(c);
      if (!room) return cb?.({ ok: false, error: 'Nincs ilyen szoba!' });
      const team = room.players.filter(p => p.team === 'RED').length <= room.players.filter(p => p.team === 'BLUE').length ? 'RED' : 'BLUE';
      room.players.push({ id: socket.id, name: (name || 'Vendég').slice(0, 20), team, role: 'OPERATIVE' });
      socket.join(c);
      socket.data.roomCode = c;
      cb?.({ ok: true, code: c });
      broadcast(room);
    });

    socket.on('switch_role', ({ team, role }) => {
      const room = rooms.get(socket.data.roomCode);
      const me = room?.players.find(p => p.id === socket.id);
      if (!me) return;
      if (team === 'RED' || team === 'BLUE') me.team = team;
      if (role === 'SPYMASTER' || role === 'OPERATIVE') me.role = role;
      broadcast(room);
    });

    socket.on('give_clue', ({ word, count }) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'PLAYING') return;
      const clean = String(word || '').trim().toUpperCase();
      const num = Math.max(1, Math.min(9, Number(count || 1)));
      if (!clean) return;
      room.clue = { word: clean, count: num, team: room.turnTeam };
      room.guessesLeft = num + 1;
      room.message = `${room.turnTeam === 'RED' ? '🔴 Piros' : '🔵 Kék'} nyom: „${clean}” (${num})`;
      broadcast(room);
    });

    socket.on('pick_card', ({ idx }) => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'PLAYING') return;
      const card = room.cards[idx];
      if (!card || card.revealed) return;
      card.revealed = true;

      const redLeft = room.cards.filter(c => c.color === 'RED' && !c.revealed).length;
      const blueLeft = room.cards.filter(c => c.color === 'BLUE' && !c.revealed).length;

      if (card.color === 'ASSASSIN') {
        room.phase = 'GAME_OVER';
        room.winner = room.turnTeam === 'RED' ? 'BLUE' : 'RED';
        room.message = `💀 ORGYILKOS! ${room.winner === 'RED' ? '🔴 Piros' : '🔵 Kék'} csapat nyert!`;
      } else if (redLeft === 0) {
        room.phase = 'GAME_OVER';
        room.winner = 'RED';
        room.message = '🏆 🔴 Piros csapat megtalálta az összes ügynökét!';
      } else if (blueLeft === 0) {
        room.phase = 'GAME_OVER';
        room.winner = 'BLUE';
        room.message = '🏆 🔵 Kék csapat megtalálta az összes ügynökét!';
      } else if (card.color !== room.turnTeam) {
        room.turnTeam = room.turnTeam === 'RED' ? 'BLUE' : 'RED';
        room.clue = null;
        room.guessesLeft = 0;
        room.message = `Körváltás! ${room.turnTeam === 'RED' ? '🔴 Piros' : '🔵 Kék'} Kémfőnök adhat nyomot!`;
      } else {
        room.guessesLeft = Math.max(0, room.guessesLeft - 1);
        if (room.guessesLeft === 0) {
          room.turnTeam = room.turnTeam === 'RED' ? 'BLUE' : 'RED';
          room.clue = null;
          room.message = `Elfogyott a tipp! ${room.turnTeam === 'RED' ? '🔴 Piros' : '🔵 Kék'} jön!`;
        }
      }
      broadcast(room);
    });

    socket.on('pass_turn', () => {
      const room = rooms.get(socket.data.roomCode);
      if (!room || room.phase !== 'PLAYING') return;
      room.turnTeam = room.turnTeam === 'RED' ? 'BLUE' : 'RED';
      room.clue = null;
      room.guessesLeft = 0;
      room.message = `Passzolva! ${room.turnTeam === 'RED' ? '🔴 Piros' : '🔵 Kék'} Kémfőnök adhat nyomot!`;
      broadcast(room);
    });

    socket.on('new_board', () => {
      const room = rooms.get(socket.data.roomCode);
      if (!room) return;
      const board = createBoard();
      room.phase = 'PLAYING';
      room.turnTeam = board.startTeam;
      room.cards = board.cards;
      room.clue = null;
      room.guessesLeft = 0;
      room.winner = null;
      room.message = `Új tábla! ${board.startTeam === 'RED' ? '🔴 Piros' : '🔵 Kék'} kezd!`;
      broadcast(room);
    });
  });
}

function attachExtraGames(io) {
  attachAvalon(io);
  attachCoup(io);
  attachJustOne(io);
  attachCodenames(io);
}

module.exports = { attachExtraGames };
