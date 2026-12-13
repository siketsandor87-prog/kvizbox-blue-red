// ==================== RUMMY (MAGYAR RÖMI) MULTIPLAYER ENGINE ====================

const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; // 11=J,12=Q,13=K,14=A
const RANK_LABELS = { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };

function cardPoints(c) {
  if (c.isJoker) return 25;
  if (c.r === 14) return 11;
  if (c.r >= 10) return 10;
  return c.r;
}

function createRummyDeck() {
  const deck = [];
  let uid = 1;
  for (let copy = 0; copy < 2; copy++) {
    for (const s of SUITS) {
      for (const r of RANKS) {
        deck.push({
          uid: `c_${uid++}`,
          r,
          s,
          label: RANK_LABELS[r],
          red: s === '♥' || s === '♦',
          isJoker: false
        });
      }
    }
    deck.push({ uid: `c_${uid++}`, r: 0, s: '🃏', label: 'JOKER', red: copy === 0, isJoker: true });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Validate a meld (Set or Run, supports Jokers) -> { valid, type, points, orderedCards }
function validateMeld(cards) {
  if (!Array.isArray(cards) || cards.length < 3) return { valid: false };
  const jokers = cards.filter(c => c.isJoker);
  const normals = cards.filter(c => !c.isJoker);
  if (normals.length === 0) return { valid: false };

  // 1. Check SET (3 or 4 cards of same rank, distinct suits)
  if (cards.length <= 4) {
    const sameRank = normals.every(c => c.r === normals[0].r);
    const suits = new Set(normals.map(c => c.s));
    if (sameRank && suits.size === normals.length) {
      const unitPts = cardPoints(normals[0]);
      return {
        valid: true,
        type: 'set',
        points: unitPts * cards.length,
        orderedCards: [...normals, ...jokers]
      };
    }
  }

  // 2. Check RUN (3+ cards of same suit, consecutive ranks; Ace can be low=1 or high=14)
  const sameSuit = normals.every(c => c.s === normals[0].s);
  if (!sameSuit) return { valid: false };

  function tryRun(aceLow) {
    const mapped = normals.map(c => ({ c, val: (aceLow && c.r === 14) ? 1 : c.r }))
      .sort((a, b) => a.val - b.val);
    // No duplicate values allowed in a run
    for (let i = 1; i < mapped.length; i++) {
      if (mapped[i].val === mapped[i - 1].val) return null;
    }
    const minV = mapped[0].val;
    const maxV = mapped[mapped.length - 1].val;
    const span = maxV - minV + 1;
    const neededJokers = span - mapped.length;
    if (neededJokers > jokers.length) return null;
    const extraJokers = jokers.length - neededJokers;
    // Ensure total length fits in 1..14
    if (span + extraJokers > 14) return null;

    // Build ordered sequence filling gaps with jokers
    const ordered = [];
    let jIdx = 0;
    let pts = 0;
    for (let v = minV; v <= maxV; v++) {
      const found = mapped.find(m => m.val === v);
      if (found) {
        ordered.push(found.c);
        pts += (v === 1 ? 1 : v >= 10 ? (v === 14 ? 11 : 10) : v);
      } else {
        ordered.push(jokers[jIdx++]);
        pts += (v === 1 ? 1 : v >= 10 ? (v === 14 ? 11 : 10) : v);
      }
    }
    // Append remaining jokers at high end (or low end if high > 14)
    let hi = maxV;
    let lo = minV;
    while (jIdx < jokers.length) {
      if (hi < 14) {
        hi++;
        ordered.push(jokers[jIdx++]);
        pts += (hi === 14 ? 11 : hi >= 10 ? 10 : hi);
      } else if (lo > 1) {
        lo--;
        ordered.unshift(jokers[jIdx++]);
        pts += (lo === 1 ? 1 : lo >= 10 ? 10 : lo);
      } else {
        return null;
      }
    }
    return { valid: true, type: 'run', points: pts, orderedCards: ordered };
  }

  return tryRun(false) || tryRun(true) || { valid: false };
}

module.exports = function attachRummyServer(io) {
  const nsp = io.of('/rummy');
  const rooms = new Map();

  function genCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let c = '';
    for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)];
    return rooms.has(c) ? genCode() : c;
  }

  function buildPublicState(room) {
    const players = [...room.players.values()].map(p => ({
      id: p.id,
      name: p.name,
      isHost: p.isHost,
      handCount: p.hand.length,
      hasOpened: p.hasOpened,
      totalPenalty: p.totalPenalty,
      lastRoundPenalty: p.lastRoundPenalty || 0
    }));

    return {
      code: room.code,
      phase: room.phase, // 'lobby' | 'playing' | 'round_over'
      roundNumber: room.roundNumber,
      settings: room.settings,
      players,
      turnPlayerId: room.turnPlayerId,
      turnStep: room.turnStep, // 'draw' | 'play'
      stockCount: room.stock.length,
      discardTop: room.discard.length ? room.discard[room.discard.length - 1] : null,
      melds: room.melds,
      roundWinner: room.phase === 'round_over' ? room.roundWinner : null
    };
  }

  function emitState(room) {
    nsp.to(room.code).emit('rummy:state', buildPublicState(room));
  }

  function sendHand(room, player) {
    const sock = nsp.sockets.get(player.id);
    if (sock) {
      sock.emit('rummy:hand', { hand: player.hand });
    }
  }

  function sendAllHands(room) {
    for (const p of room.players.values()) sendHand(room, p);
  }

  function reshuffleIfEmpty(room) {
    if (room.stock.length > 0) return;
    if (room.discard.length <= 1) return;
    const top = room.discard.pop();
    room.stock = room.discard;
    room.discard = [top];
    for (let i = room.stock.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [room.stock[i], room.stock[j]] = [room.stock[j], room.stock[i]];
    }
  }

  function startNewRound(room) {
    const list = [...room.players.values()];
    if (list.length < 2) {
      room.phase = 'lobby';
      emitState(room);
      return;
    }

    room.roundNumber++;
    room.stock = createRummyDeck();
    room.discard = [];
    room.melds = [];
    room.roundWinner = null;

    const handSize = room.settings.handSize || 14;
    for (const p of list) {
      p.hand = [];
      p.hasOpened = (room.settings.openPoints || 0) === 0;
      p.lastRoundPenalty = 0;
      for (let i = 0; i < handSize; i++) p.hand.push(room.stock.pop());
    }

    room.discard.push(room.stock.pop());
    room.turnIndex = (room.roundNumber - 1) % list.length;
    room.turnPlayerId = list[room.turnIndex].id;
    room.turnStep = 'draw';
    room.phase = 'playing';

    sendAllHands(room);
    emitState(room);
  }

  function finishRound(room, winner) {
    for (const p of room.players.values()) {
      if (p.id === winner.id) {
        p.lastRoundPenalty = 0;
      } else {
        const pen = p.hand.reduce((sum, c) => sum + cardPoints(c), 0);
        p.lastRoundPenalty = pen;
        p.totalPenalty += pen;
      }
    }
    room.roundWinner = { id: winner.id, name: winner.name };
    room.phase = 'round_over';
    room.turnPlayerId = null;
    sendAllHands(room);
    emitState(room);
  }

  function advanceTurn(room) {
    const list = [...room.players.values()];
    if (list.length === 0) return;
    room.turnIndex = (room.turnIndex + 1) % list.length;
    room.turnPlayerId = list[room.turnIndex].id;
    room.turnStep = 'draw';
    emitState(room);
  }

  nsp.on('connection', (socket) => {
    let currentCode = null;

    socket.on('rummy:create', ({ name } = {}, cb) => {
      const cleanName = String(name || 'Játékvezető').trim().slice(0, 18) || 'Játékvezető';
      const code = genCode();
      const room = {
        code,
        phase: 'lobby',
        roundNumber: 0,
        turnIndex: 0,
        turnPlayerId: null,
        turnStep: 'draw',
        stock: [],
        discard: [],
        melds: [],
        roundWinner: null,
        settings: {
          handSize: 14,
          openPoints: 30
        },
        players: new Map()
      };

      room.players.set(socket.id, {
        id: socket.id,
        name: cleanName,
        isHost: true,
        hand: [],
        hasOpened: false,
        totalPenalty: 0,
        lastRoundPenalty: 0
      });

      rooms.set(code, room);
      currentCode = code;
      socket.join(code);
      if (typeof cb === 'function') cb({ ok: true, code, playerId: socket.id });
      emitState(room);
    });

    socket.on('rummy:join', ({ code, name } = {}, cb) => {
      const cleanCode = String(code || '').trim().toUpperCase();
      const cleanName = String(name || 'Játékos').trim().slice(0, 18) || 'Játékos';
      const room = rooms.get(cleanCode);
      if (!room) {
        if (typeof cb === 'function') cb({ ok: false, error: 'Nem található ilyen Römi szobakód!' });
        return;
      }
      if (room.players.size >= 6) {
        if (typeof cb === 'function') cb({ ok: false, error: 'Az asztal megtelt (max. 6 játékos)!' });
        return;
      }
      if (room.phase !== 'lobby') {
        if (typeof cb === 'function') cb({ ok: false, error: 'A kör már elindult, várd meg a végét!' });
        return;
      }

      room.players.set(socket.id, {
        id: socket.id,
        name: cleanName,
        isHost: false,
        hand: [],
        hasOpened: false,
        totalPenalty: 0,
        lastRoundPenalty: 0
      });

      currentCode = cleanCode;
      socket.join(cleanCode);
      if (typeof cb === 'function') cb({ ok: true, code: cleanCode, playerId: socket.id });
      emitState(room);
    });

    socket.on('rummy:settings', (patch = {}) => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'lobby') return;
      const p = room.players.get(socket.id);
      if (!p?.isHost) return;
      if ([10, 14].includes(Number(patch.handSize))) room.settings.handSize = Number(patch.handSize);
      if ([0, 30, 51].includes(Number(patch.openPoints))) room.settings.openPoints = Number(patch.openPoints);
      emitState(room);
    });

    socket.on('rummy:start', () => {
      const room = rooms.get(currentCode);
      if (!room) return;
      const p = room.players.get(socket.id);
      if (!p?.isHost) return;
      if (room.phase === 'lobby') {
        room.roundNumber = 0;
        for (const pl of room.players.values()) pl.totalPenalty = 0;
      }
      startNewRound(room);
    });

    socket.on('rummy:draw', ({ source } = {}, cb) => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'playing') return;
      if (room.turnPlayerId !== socket.id || room.turnStep !== 'draw') return;
      const p = room.players.get(socket.id);
      if (!p) return;

      let card = null;
      if (source === 'discard' && room.discard.length > 0) {
        card = room.discard.pop();
      } else {
        reshuffleIfEmpty(room);
        if (room.stock.length === 0) return;
        card = room.stock.pop();
      }
      p.hand.push(card);
      room.turnStep = 'play';
      sendHand(room, p);
      emitState(room);
      if (typeof cb === 'function') cb({ ok: true });
    });

    socket.on('rummy:meld', ({ cardUids } = {}, cb) => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'playing') return;
      if (room.turnPlayerId !== socket.id || room.turnStep !== 'play') return;
      const p = room.players.get(socket.id);
      if (!p || !Array.isArray(cardUids) || cardUids.length < 3) {
        if (typeof cb === 'function') cb({ ok: false, error: 'Legalább 3 lapot jelölj ki a lerakáshoz!' });
        return;
      }

      const selected = [];
      for (const uid of cardUids) {
        const found = p.hand.find(c => c.uid === uid);
        if (!found) {
          if (typeof cb === 'function') cb({ ok: false, error: 'Érvénytelen lapkijelölés!' });
          return;
        }
        selected.push(found);
      }

      const check = validateMeld(selected);
      if (!check.valid) {
        if (typeof cb === 'function') cb({ ok: false, error: 'Ez nem érvényes sor vagy szett! (Min. 3 lap: azonos érték különböző színben, vagy egyszínű sor)' });
        return;
      }

      const minOpen = room.settings.openPoints || 0;
      if (!p.hasOpened && check.points < minOpen) {
        if (typeof cb === 'function') cb({ ok: false, error: `Az első lerakáshoz legalább ${minOpen} pont kell (ez most ${check.points} pont)!` });
        return;
      }

      // Remove from hand and place on table
      const uidSet = new Set(cardUids);
      p.hand = p.hand.filter(c => !uidSet.has(c.uid));
      p.hasOpened = true;
      room.melds.push({
        id: `m_${Date.now()}_${Math.floor(Math.random() * 999)}`,
        ownerName: p.name,
        type: check.type,
        cards: check.orderedCards
      });

      if (p.hand.length === 0) {
        finishRound(room, p);
      } else {
        sendHand(room, p);
        emitState(room);
      }
      if (typeof cb === 'function') cb({ ok: true });
    });

    socket.on('rummy:layoff', ({ meldId, cardUids } = {}, cb) => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'playing') return;
      if (room.turnPlayerId !== socket.id || room.turnStep !== 'play') return;
      const p = room.players.get(socket.id);
      if (!p || !p.hasOpened) {
        if (typeof cb === 'function') cb({ ok: false, error: 'Előbb le kell raknod a saját első sorodat/szettedet!' });
        return;
      }
      const meld = room.melds.find(m => m.id === meldId);
      if (!meld || !Array.isArray(cardUids) || cardUids.length === 0) return;

      const adding = [];
      for (const uid of cardUids) {
        const found = p.hand.find(c => c.uid === uid);
        if (!found) return;
        adding.push(found);
      }

      const combined = [...meld.cards, ...adding];
      const check = validateMeld(combined);
      if (!check.valid) {
        if (typeof cb === 'function') cb({ ok: false, error: 'Ez a lap nem illeszthető ehhez a sorhoz/szetthez!' });
        return;
      }

      const uidSet = new Set(cardUids);
      p.hand = p.hand.filter(c => !uidSet.has(c.uid));
      meld.cards = check.orderedCards;

      if (p.hand.length === 0) {
        finishRound(room, p);
      } else {
        sendHand(room, p);
        emitState(room);
      }
      if (typeof cb === 'function') cb({ ok: true });
    });

    socket.on('rummy:discard', ({ cardUid } = {}, cb) => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'playing') return;
      if (room.turnPlayerId !== socket.id || room.turnStep !== 'play') return;
      const p = room.players.get(socket.id);
      if (!p) return;

      const idx = p.hand.findIndex(c => c.uid === cardUid);
      if (idx === -1) return;
      const [dropped] = p.hand.splice(idx, 1);
      room.discard.push(dropped);

      if (p.hand.length === 0) {
        finishRound(room, p);
      } else {
        sendHand(room, p);
        advanceTurn(room);
      }
      if (typeof cb === 'function') cb({ ok: true });
    });

    socket.on('rummy:back_lobby', () => {
      const room = rooms.get(currentCode);
      if (!room) return;
      const p = room.players.get(socket.id);
      if (!p?.isHost) return;
      room.phase = 'lobby';
      room.melds = [];
      room.discard = [];
      room.turnPlayerId = null;
      emitState(room);
    });

    function handleLeave() {
      if (!currentCode) return;
      const room = rooms.get(currentCode);
      if (!room) { currentCode = null; return; }
      const leaving = room.players.get(socket.id);
      const wasTurn = room.turnPlayerId === socket.id;
      room.players.delete(socket.id);
      socket.leave(currentCode);
      currentCode = null;

      if (room.players.size === 0) {
        rooms.delete(room.code);
        return;
      }
      if (leaving?.isHost) {
        const nextHost = room.players.values().next().value;
        if (nextHost) nextHost.isHost = true;
      }
      if (room.phase === 'playing') {
        if (room.players.size < 2) {
          room.phase = 'lobby';
          room.turnPlayerId = null;
          emitState(room);
          return;
        }
        if (wasTurn) {
          advanceTurn(room);
          return;
        }
      }
      emitState(room);
    }

    socket.on('rummy:leave', handleLeave);
    socket.on('disconnect', handleLeave);
  });
};
