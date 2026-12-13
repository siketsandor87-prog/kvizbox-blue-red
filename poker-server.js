// ==================== TEXAS HOLD'EM POKER MULTIPLAYER ENGINE ====================

const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; // 11=J, 12=Q, 13=K, 14=A
const RANK_LABELS = { 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9', 10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
const HAND_NAMES_HU = [
  'Magas lap',
  'Egy pár',
  'Két pár',
  'Drill',
  'Sor',
  'Flöss',
  'Full House',
  'Póker',
  'Színsor',
  'Royal Flöss'
];

function createShuffledDeck() {
  const deck = [];
  for (const s of SUITS) {
    for (const r of RANKS) {
      deck.push({ r, s, label: RANK_LABELS[r], red: s === '♥' || s === '♦' });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Evaluate exactly 5 cards -> { category (0..9), tiebreakers: number[], name: string }
function eval5(cards) {
  const ranks = cards.map(c => c.r).sort((a, b) => b - a);
  const suits = cards.map(c => c.s);
  const isFlush = suits.every(s => s === suits[0]);

  const counts = {};
  for (const r of ranks) counts[r] = (counts[r] || 0) + 1;
  const groups = Object.entries(counts)
    .map(([r, cnt]) => ({ r: Number(r), cnt }))
    .sort((a, b) => b.cnt - a.cnt || b.r - a.r);

  const uniqueRanks = [...new Set(ranks)];
  let isStraight = false;
  let straightHigh = 0;
  if (uniqueRanks.length === 5) {
    if (uniqueRanks[0] - uniqueRanks[4] === 4) {
      isStraight = true;
      straightHigh = uniqueRanks[0];
    } else if (uniqueRanks[0] === 14 && uniqueRanks[1] === 5 && uniqueRanks[2] === 4 && uniqueRanks[3] === 3 && uniqueRanks[4] === 2) {
      isStraight = true;
      straightHigh = 5; // Wheel A-2-3-4-5
    }
  }

  let cat = 0;
  let tb = ranks;
  if (isStraight && isFlush) {
    cat = straightHigh === 14 ? 9 : 8;
    tb = [straightHigh];
  } else if (groups[0].cnt === 4) {
    cat = 7;
    tb = [groups[0].r, groups[1].r];
  } else if (groups[0].cnt === 3 && groups[1].cnt === 2) {
    cat = 6;
    tb = [groups[0].r, groups[1].r];
  } else if (isFlush) {
    cat = 5;
    tb = ranks;
  } else if (isStraight) {
    cat = 4;
    tb = [straightHigh];
  } else if (groups[0].cnt === 3) {
    cat = 3;
    tb = [groups[0].r, groups[1].r, groups[2].r];
  } else if (groups[0].cnt === 2 && groups[1].cnt === 2) {
    cat = 2;
    tb = [groups[0].r, groups[1].r, groups[2].r];
  } else if (groups[0].cnt === 2) {
    cat = 1;
    tb = [groups[0].r, groups[1].r, groups[2].r, groups[3].r];
  }

  return { category: cat, tiebreakers: tb, name: HAND_NAMES_HU[cat] };
}

function compareHands(a, b) {
  if (a.category !== b.category) return a.category - b.category;
  const len = Math.max(a.tiebreakers.length, b.tiebreakers.length);
  for (let i = 0; i < len; i++) {
    const diff = (a.tiebreakers[i] || 0) - (b.tiebreakers[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function evaluateBestHand(cards) {
  if (cards.length < 5) return { category: 0, tiebreakers: [0], name: 'Magas lap' };
  let best = null;
  const n = cards.length;
  for (let a = 0; a < n - 4; a++) {
    for (let b = a + 1; b < n - 3; b++) {
      for (let c = b + 1; c < n - 2; c++) {
        for (let d = c + 1; d < n - 1; d++) {
          for (let e = d + 1; e < n; e++) {
            const ev = eval5([cards[a], cards[b], cards[c], cards[d], cards[e]]);
            if (!best || compareHands(ev, best) > 0) best = ev;
          }
        }
      }
    }
  }
  return best;
}

module.exports = function attachPokerServer(io) {
  const nsp = io.of('/poker');
  const rooms = new Map();

  function genCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let c = '';
    for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)];
    return rooms.has(c) ? genCode() : c;
  }

  function clearTimers(room) {
    if (room.timeout) { clearTimeout(room.timeout); room.timeout = null; }
  }

  function getSeatPlayers(room) {
    return [...room.players.values()].filter(p => !p.isTvHost);
  }

  function buildPublicState(room) {
    const players = [...room.players.values()].map(p => ({
      id: p.id,
      name: p.name,
      isHost: p.isHost,
      isTvHost: Boolean(p.isTvHost),
      chips: p.chips,
      bet: p.bet,
      folded: p.folded,
      allIn: p.allIn,
      inHand: p.inHand,
      hasActed: p.hasActed,
      lastAction: p.lastAction || '',
      // Only reveal cards at showdown for non-folded players
      revealedCards: (room.phase === 'showdown' && p.inHand && !p.folded) ? p.cards : null,
      handName: (room.phase === 'showdown' && p.inHand && !p.folded && p.evalResult) ? p.evalResult.name : null
    }));

    return {
      code: room.code,
      phase: room.phase, // 'lobby' | 'preflop' | 'flop' | 'turn' | 'river' | 'showdown'
      handNumber: room.handNumber,
      settings: room.settings,
      smallBlind: room.currentSB,
      bigBlind: room.currentBB,
      pot: room.pot,
      currentBet: room.currentBet,
      minRaise: room.minRaise,
      community: room.community,
      dealerId: room.dealerId,
      turnPlayerId: room.turnPlayerId,
      players,
      winners: room.phase === 'showdown' ? room.winners : null
    };
  }

  function emitState(room) {
    nsp.to(room.code).emit('poker:state', buildPublicState(room));
  }

  function sendPrivateHands(room) {
    for (const p of room.players.values()) {
      const sock = nsp.sockets.get(p.id);
      if (sock) {
        sock.emit('poker:hand', { handNumber: room.handNumber, cards: p.cards || [] });
      }
    }
  }

  function getNextSeatIndex(seats, fromIdx, predicate) {
    const n = seats.length;
    for (let step = 1; step <= n; step++) {
      const idx = (fromIdx + step) % n;
      if (predicate(seats[idx])) return idx;
    }
    return -1;
  }

  function startNewHand(room) {
    clearTimers(room);
    const seats = getSeatPlayers(room);
    const eligible = seats.filter(p => p.chips > 0);
    if (eligible.length < 2) {
      room.phase = 'lobby';
      room.turnPlayerId = null;
      emitState(room);
      return;
    }

    room.handNumber++;
    // Blind escalation every 5 hands if enabled
    const level = room.settings.blindEscalation ? Math.floor((room.handNumber - 1) / 5) : 0;
    const mult = Math.pow(2, Math.min(level, 5));
    room.currentSB = (room.settings.baseSB || 10) * mult;
    room.currentBB = room.currentSB * 2;

    room.deck = createShuffledDeck();
    room.community = [];
    room.pot = 0;
    room.winners = null;

    // Reset players
    for (const p of room.players.values()) {
      p.cards = [];
      p.bet = 0;
      p.totalBetInHand = 0;
      p.folded = false;
      p.allIn = false;
      p.hasActed = false;
      p.lastAction = '';
      p.evalResult = null;
      p.inHand = !p.isTvHost && p.chips > 0;
    }

    const activeSeats = seats.filter(p => p.inHand);
    room.dealerIndex = (room.dealerIndex + 1) % activeSeats.length;
    const dealer = activeSeats[room.dealerIndex];
    room.dealerId = dealer.id;

    // Deal 2 cards to each active player
    for (const p of activeSeats) {
      p.cards = [room.deck.pop(), room.deck.pop()];
    }

    // Post Small Blind & Big Blind (Heads-up rule: dealer is SB!)
    const sbIdx = activeSeats.length === 2 ? room.dealerIndex : (room.dealerIndex + 1) % activeSeats.length;
    const bbIdx = (sbIdx + 1) % activeSeats.length;
    postBlind(room, activeSeats[sbIdx], room.currentSB, 'Kisvak');
    postBlind(room, activeSeats[bbIdx], room.currentBB, 'Nagyvak');

    room.currentBet = Math.max(activeSeats[sbIdx].bet, activeSeats[bbIdx].bet);
    room.minRaise = room.currentBB;
    room.phase = 'preflop';

    // First to act preflop: left of BB
    const firstIdx = getNextSeatIndex(activeSeats, bbIdx, p => p.inHand && !p.folded && !p.allIn);
    if (firstIdx === -1) {
      runOutBoardToShowdown(room);
      return;
    }
    room.turnPlayerId = activeSeats[firstIdx].id;

    sendPrivateHands(room);
    emitState(room);
  }

  function postBlind(room, player, amount, label) {
    const actual = Math.min(player.chips, amount);
    player.chips -= actual;
    player.bet += actual;
    player.totalBetInHand += actual;
    room.pot += actual;
    if (player.chips === 0) player.allIn = true;
    player.lastAction = `${label} (${actual})`;
  }

  function advanceTurnOrStreet(room) {
    const seats = getSeatPlayers(room).filter(p => p.inHand);
    const alive = seats.filter(p => !p.folded);

    // Everyone else folded -> last standing wins immediately!
    if (alive.length === 1) {
      const winner = alive[0];
      winner.chips += room.pot;
      room.winners = [{ id: winner.id, name: winner.name, amount: room.pot, handName: 'Mindenki más dobott' }];
      room.phase = 'showdown';
      room.turnPlayerId = null;
      emitState(room);
      return;
    }

    const canAct = alive.filter(p => !p.allIn);
    const allMatched = canAct.every(p => p.hasActed && p.bet === room.currentBet);

    if (canAct.length === 0 || (canAct.length === 1 && allMatched) || allMatched) {
      if (canAct.length <= 1) {
        runOutBoardToShowdown(room);
      } else {
        advanceStreet(room);
      }
      return;
    }

    const curIdx = seats.findIndex(p => p.id === room.turnPlayerId);
    const nextIdx = getNextSeatIndex(seats, curIdx, p => p.inHand && !p.folded && !p.allIn);
    if (nextIdx === -1) {
      runOutBoardToShowdown(room);
      return;
    }
    room.turnPlayerId = seats[nextIdx].id;
    emitState(room);
  }

  function advanceStreet(room) {
    const seats = getSeatPlayers(room).filter(p => p.inHand);
    for (const p of seats) {
      p.bet = 0;
      p.hasActed = false;
      if (!p.folded && !p.allIn) p.lastAction = '';
    }
    room.currentBet = 0;
    room.minRaise = room.currentBB;

    if (room.phase === 'preflop') {
      room.phase = 'flop';
      room.community.push(room.deck.pop(), room.deck.pop(), room.deck.pop());
    } else if (room.phase === 'flop') {
      room.phase = 'turn';
      room.community.push(room.deck.pop());
    } else if (room.phase === 'turn') {
      room.phase = 'river';
      room.community.push(room.deck.pop());
    } else if (room.phase === 'river') {
      finishShowdown(room);
      return;
    }

    const dealerIdx = seats.findIndex(p => p.id === room.dealerId);
    const firstIdx = getNextSeatIndex(seats, dealerIdx >= 0 ? dealerIdx : 0, p => p.inHand && !p.folded && !p.allIn);
    if (firstIdx === -1) {
      runOutBoardToShowdown(room);
      return;
    }
    room.turnPlayerId = seats[firstIdx].id;
    emitState(room);
  }

  function runOutBoardToShowdown(room) {
    while (room.community.length < 5 && room.deck.length > 0) {
      room.community.push(room.deck.pop());
    }
    finishShowdown(room);
  }

  function finishShowdown(room) {
    const alive = getSeatPlayers(room).filter(p => p.inHand && !p.folded);
    for (const p of alive) {
      p.evalResult = evaluateBestHand([...p.cards, ...room.community]);
    }

    let best = null;
    let winners = [];
    for (const p of alive) {
      if (!best) {
        best = p.evalResult;
        winners = [p];
      } else {
        const cmp = compareHands(p.evalResult, best);
        if (cmp > 0) {
          best = p.evalResult;
          winners = [p];
        } else if (cmp === 0) {
          winners.push(p);
        }
      }
    }

    const share = Math.floor(room.pot / Math.max(1, winners.length));
    let remainder = room.pot - share * winners.length;
    room.winners = winners.map(w => {
      const won = share + (remainder > 0 ? 1 : 0);
      if (remainder > 0) remainder--;
      w.chips += won;
      return {
        id: w.id,
        name: w.name,
        amount: won,
        handName: w.evalResult?.name || ''
      };
    });

    room.phase = 'showdown';
    room.turnPlayerId = null;
    emitState(room);
  }

  nsp.on('connection', (socket) => {
    let currentCode = null;

    socket.on('poker:create', ({ name } = {}, cb) => {
      const cleanName = String(name || 'Osztó').trim().slice(0, 18) || 'Osztó';
      const code = genCode();
      const room = {
        code,
        phase: 'lobby',
        handNumber: 0,
        dealerIndex: -1,
        dealerId: null,
        turnPlayerId: null,
        currentSB: 10,
        currentBB: 20,
        pot: 0,
        currentBet: 0,
        minRaise: 20,
        deck: [],
        community: [],
        winners: null,
        settings: {
          startingChips: 2000,
          baseSB: 10,
          blindEscalation: true,
          allowRebuy: true,
          tvHostMode: false
        },
        players: new Map(),
        timeout: null
      };

      room.players.set(socket.id, {
        id: socket.id,
        name: cleanName,
        isHost: true,
        isTvHost: false,
        chips: room.settings.startingChips,
        bet: 0,
        totalBetInHand: 0,
        cards: [],
        folded: false,
        allIn: false,
        inHand: false,
        hasActed: false,
        lastAction: ''
      });

      rooms.set(code, room);
      currentCode = code;
      socket.join(code);
      if (typeof cb === 'function') cb({ ok: true, code, playerId: socket.id });
      emitState(room);
    });

    socket.on('poker:join', ({ code, name } = {}, cb) => {
      const cleanCode = String(code || '').trim().toUpperCase();
      const cleanName = String(name || 'Játékos').trim().slice(0, 18) || 'Játékos';
      const room = rooms.get(cleanCode);
      if (!room) {
        if (typeof cb === 'function') cb({ ok: false, error: 'Nem található ilyen Póker szobakód!' });
        return;
      }
      if (getSeatPlayers(room).length >= 8) {
        if (typeof cb === 'function') cb({ ok: false, error: 'Az asztal megtelt (max. 8 játékos)!' });
        return;
      }

      room.players.set(socket.id, {
        id: socket.id,
        name: cleanName,
        isHost: false,
        isTvHost: false,
        chips: room.settings.startingChips,
        bet: 0,
        totalBetInHand: 0,
        cards: [],
        folded: false,
        allIn: false,
        inHand: false,
        hasActed: false,
        lastAction: ''
      });

      currentCode = cleanCode;
      socket.join(cleanCode);
      if (typeof cb === 'function') cb({ ok: true, code: cleanCode, playerId: socket.id });
      emitState(room);
    });

    socket.on('poker:settings', (patch = {}) => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'lobby') return;
      const p = room.players.get(socket.id);
      if (!p?.isHost) return;

      if ([1000, 2000, 5000].includes(Number(patch.startingChips))) {
        room.settings.startingChips = Number(patch.startingChips);
        for (const pl of room.players.values()) pl.chips = room.settings.startingChips;
      }
      if ([10, 25, 50].includes(Number(patch.baseSB))) {
        room.settings.baseSB = Number(patch.baseSB);
        room.currentSB = room.settings.baseSB;
        room.currentBB = room.settings.baseSB * 2;
      }
      if (typeof patch.blindEscalation === 'boolean') room.settings.blindEscalation = patch.blindEscalation;
      if (typeof patch.allowRebuy === 'boolean') room.settings.allowRebuy = patch.allowRebuy;
      if (typeof patch.tvHostMode === 'boolean') {
        room.settings.tvHostMode = patch.tvHostMode;
        p.isTvHost = patch.tvHostMode;
      }
      emitState(room);
    });

    socket.on('poker:start', () => {
      const room = rooms.get(currentCode);
      if (!room) return;
      const p = room.players.get(socket.id);
      if (!p?.isHost) return;
      if (room.phase === 'lobby') {
        room.handNumber = 0;
        room.dealerIndex = -1;
        for (const pl of room.players.values()) {
          pl.isTvHost = Boolean(pl.isHost && room.settings.tvHostMode && room.players.size > 2);
          pl.chips = room.settings.startingChips;
        }
      }
      startNewHand(room);
    });

    socket.on('poker:next_hand', () => {
      const room = rooms.get(currentCode);
      if (!room || room.phase !== 'showdown') return;
      const p = room.players.get(socket.id);
      if (!p?.isHost) return;
      startNewHand(room);
    });

    socket.on('poker:rebuy', () => {
      const room = rooms.get(currentCode);
      if (!room || !room.settings.allowRebuy) return;
      if (room.phase !== 'showdown' && room.phase !== 'lobby') return;
      const p = room.players.get(socket.id);
      if (!p || p.isTvHost || p.chips > 0) return;
      p.chips = room.settings.startingChips;
      p.lastAction = 'Újravásárlás!';
      emitState(room);
    });

    socket.on('poker:action', ({ action, amount } = {}) => {
      const room = rooms.get(currentCode);
      if (!room || !['preflop', 'flop', 'turn', 'river'].includes(room.phase)) return;
      if (room.turnPlayerId !== socket.id) return;
      const p = room.players.get(socket.id);
      if (!p || !p.inHand || p.folded || p.allIn) return;

      const toCall = Math.max(0, room.currentBet - p.bet);

      if (action === 'fold') {
        p.folded = true;
        p.hasActed = true;
        p.lastAction = 'Dobta';
      } else if (action === 'check') {
        if (toCall > 0) return;
        p.hasActed = true;
        p.lastAction = 'Passz';
      } else if (action === 'call') {
        const pay = Math.min(p.chips, toCall);
        p.chips -= pay;
        p.bet += pay;
        p.totalBetInHand += pay;
        room.pot += pay;
        p.hasActed = true;
        if (p.chips === 0) {
          p.allIn = true;
          p.lastAction = `ALL-IN (${p.bet})`;
        } else {
          p.lastAction = toCall === 0 ? 'Passz' : `Tartotta (${pay})`;
        }
      } else if (action === 'raise') {
        const targetTotal = Math.max(room.currentBet + room.minRaise, Math.floor(Number(amount) || 0));
        const needed = targetTotal - p.bet;
        const pay = Math.min(p.chips, Math.max(toCall, needed));
        p.chips -= pay;
        p.bet += pay;
        p.totalBetInHand += pay;
        room.pot += pay;
        p.hasActed = true;

        if (p.bet > room.currentBet) {
          const raiseDiff = p.bet - room.currentBet;
          if (raiseDiff > room.minRaise) room.minRaise = raiseDiff;
          room.currentBet = p.bet;
          // Others must act again
          for (const other of getSeatPlayers(room)) {
            if (other.id !== p.id && other.inHand && !other.folded && !other.allIn) {
              other.hasActed = false;
            }
          }
        }
        if (p.chips === 0) {
          p.allIn = true;
          p.lastAction = `ALL-IN (${p.bet})`;
        } else {
          p.lastAction = `Emelt → ${p.bet}`;
        }
      } else {
        return;
      }

      advanceTurnOrStreet(room);
    });

    socket.on('poker:back_lobby', () => {
      const room = rooms.get(currentCode);
      if (!room) return;
      const p = room.players.get(socket.id);
      if (!p?.isHost) return;
      clearTimers(room);
      room.phase = 'lobby';
      room.turnPlayerId = null;
      room.community = [];
      room.pot = 0;
      room.winners = null;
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
        clearTimers(room);
        rooms.delete(room.code);
        return;
      }
      if (leaving?.isHost) {
        const nextHost = room.players.values().next().value;
        if (nextHost) { nextHost.isHost = true; nextHost.isTvHost = false; }
      }
      if (wasTurn && ['preflop', 'flop', 'turn', 'river'].includes(room.phase)) {
        advanceTurnOrStreet(room);
      } else {
        emitState(room);
      }
    }

    socket.on('poker:leave', handleLeave);
    socket.on('disconnect', handleLeave);
  });
};
