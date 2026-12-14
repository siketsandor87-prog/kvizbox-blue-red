// ============================================================================
// TACTICAL & BLUFFING PARTY GAMES SERVER (5 games!)
//   7.  /codenames - 🕵️‍♂️ Fedőnevek (25 szavas 5x5 tábla, 2 csapat + 🎲 Sorsolás)
//   8.  /kittens   - 💣 Robbanó Cicák (2-8 fő, Hatástalanító, Támadás, Jövőbe látás)
//   9.  /perudo    - 💰 Cinkelt Kockák / Liar's Dice (2-12 fő)
//   10. /saboteur  - 🏛️ Szabotőrök (Titkos politika, 5-16 fő)
//   11. /auction   - ⚖️ Veszélyes Licit / High Society (3-10 fő)
// ============================================================================

function genCode(map) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  do {
    c = '';
    for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)];
  } while (map.has(c));
  return c;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const CODENAMES_WORDS = [
  'ALMA','ARANY','ÁRNYÉK','ASZTAL','AUTÓ','BALATON','BANK','BÁRÁNY','BÉKA','BERLIN','BICIKLI','BIKA','BOMBÁZÓ','BOR','BŐR','BUDAPEST',
  'CÁPA','CSILLAG','CSOKI','DÁRDA','DELFIN','DIÓ','DOKTOR','DUNA','EGÉR','ELEFÁNT','ERDŐ','ESERNYŐ','FAGYI','FARKAS','FEJ','FELHŐ',
  'FILM','FOCI','FOG','FŰ','GÉP','GITÁR','GOMB','GÓLYA','GYÉMÁNT','GYŰRŰ','HAJÓ','HAL','HARANG','HÁZ','HEGY','HÍD','HOLD','HÓ',
  'JÉG','KACSA','KAKAS','KALAP','KÁVÉ','KARD','KASTÉLY','KÉK','KÉM','KÉP','KERÉK','KÉS','KIRÁLY','KÍGYÓ','KOCSI','KÖNYV','KORONA',
  'KUTYA','LABDA','LÁMPA','LÁNC','LEVÉL','LÓ','LONDON','LOVAG','MACSKA','MADÁR','MAJOM','MÁGNES','MARS','MEDVE','MÉZ','MOZI','NAP',
  'NYÚL','ÓRA','OROSZLÁN','ORVOS','PÁRIZS','PÉNZ','PEZSGŐ','PIZZA','PINGVIN','PÓK','POSTA','RÁDIÓ','RAKÉTA','RENDŐR','REPÜLŐ','ROBOT',
  'RÓKA','RÓZSA','SÁRKÁNY','SAJT','SAS','SIVATAG','SÖR','STRAND','SZÁJ','SZÉK','SZEM','SZÍV','SZÍNHÁZ','TÁBLA','TÁNC','TAVASZ','TEA',
  'TENGER','TÉRKÉP','TIGRIS','TORTA','TORONY','TŰZ','ŰR','VÁMPÍR','VÁR','VAS','VÍZ','VONAT','ZÁR','ZENE','ZSIRÁF','ZSOLTÁR'
];

module.exports = function attachTacticalGames(io) {
  // ==========================================================================
  // 7. 🕵️‍♂️ FEDŐNEVEK (/codenames)
  // ==========================================================================
  const cnNsp = io.of('/codenames');
  const cnRooms = new Map();

  function emitCN(room) {
    room.players.forEach(p => {
      const isSpy = p.isSpymaster;
      cnNsp.to(p.id).emit('cn:state', {
        code: room.code, phase: room.phase, turn: room.turn, clue: room.clue, guessesLeft: room.guessesLeft,
        redLeft: room.board.filter(c => c.color === 'red' && !c.revealed).length,
        blueLeft: room.board.filter(c => c.color === 'blue' && !c.revealed).length,
        winner: room.winner, lastMsg: room.lastMsg,
        board: room.board.map(c => ({
          word: c.word, revealed: c.revealed,
          color: (c.revealed || isSpy || room.phase === 'gameover') ? c.color : 'hidden'
        })),
        players: room.players.map(x => ({ id: x.id, name: x.name, team: x.team, isSpymaster: x.isSpymaster, isHost: x.id === room.hostId }))
      });
    });
  }

  function startCN(room) {
    const words = shuffle(CODENAMES_WORDS).slice(0, 25);
    const colors = shuffle([
      ...Array(9).fill('red'), ...Array(8).fill('blue'), ...Array(7).fill('neutral'), 'assassin'
    ]);
    room.board = words.map((w, i) => ({ word: w, color: colors[i], revealed: false }));
    room.turn = 'red';
    room.clue = null;
    room.guessesLeft = 0;
    room.winner = null;
    room.lastMsg = '🔴 Piros Kémfőnök jön: adj meg 1 szót és 1 számot!';
    room.phase = 'playing';
    // Ensure each team has a spymaster
    ['red', 'blue'].forEach(t => {
      const members = room.players.filter(p => p.team === t);
      if (members.length && !members.some(m => m.isSpymaster)) members[0].isSpymaster = true;
    });
    emitCN(room);
  }

  cnNsp.on('connection', socket => {
    let cur = null;
    socket.on('cn:create', ({ name }, cb) => {
      const code = genCode(cnRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turn: 'red', clue: null, guessesLeft: 0, board: [], winner: null, lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), team: 'red', isSpymaster: true }] };
      cnRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitCN(room);
    });
    socket.on('cn:join', ({ code, name }, cb) => {
      const r = cnRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      const rc = r.players.filter(p => p.team === 'red').length;
      const bc = r.players.filter(p => p.team === 'blue').length;
      const team = rc <= bc ? 'red' : 'blue';
      const hasSpy = r.players.some(p => p.team === team && p.isSpymaster);
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), team, isSpymaster: !hasSpy });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitCN(r);
    });
    socket.on('cn:switch', ({ team, isSpymaster }) => {
      const r = cnRooms.get(cur); if (!r || r.phase !== 'lobby') return;
      const p = r.players.find(x => x.id === socket.id); if (!p) return;
      if (team && ['red', 'blue'].includes(team)) p.team = team;
      if (typeof isSpymaster === 'boolean') {
        if (isSpymaster) r.players.filter(x => x.team === p.team).forEach(x => { x.isSpymaster = false; });
        p.isSpymaster = isSpymaster;
      }
      emitCN(r);
    });
    socket.on('cn:shuffle_teams', () => {
      const r = cnRooms.get(cur); if (!r || r.phase !== 'lobby' || r.hostId !== socket.id) return;
      const sh = shuffle(r.players);
      sh.forEach((p, i) => { p.team = i % 2 === 0 ? 'red' : 'blue'; p.isSpymaster = false; });
      const firstR = sh.find(p => p.team === 'red'); if (firstR) firstR.isSpymaster = true;
      const firstB = sh.find(p => p.team === 'blue'); if (firstB) firstB.isSpymaster = true;
      emitCN(r);
    });
    socket.on('cn:start', () => {
      const r = cnRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      startCN(r);
    });
    socket.on('cn:clue', ({ word, count }) => {
      const r = cnRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players.find(x => x.id === socket.id);
      if (!p || (!p.isSpymaster && r.hostId !== socket.id) || (p.team !== r.turn && r.hostId !== socket.id)) return;
      const w = String(word || '').trim().split(/\s+/)[0].slice(0, 22).toUpperCase();
      const c = Math.max(1, Math.min(9, Number(count) || 1));
      if (!w) return;
      r.clue = { word: w, count: c };
      r.guessesLeft = c + 1;
      r.lastMsg = `${r.turn === 'red' ? '🔴 Piros' : '🔵 Kék'} utalás: ${w} (${c})! Tippek jönnek!`;
      emitCN(r);
    });
    socket.on('cn:guess', ({ idx }) => {
      const r = cnRooms.get(cur); if (!r || r.phase !== 'playing' || !r.clue) return;
      const p = r.players.find(x => x.id === socket.id);
      if (!p || p.isSpymaster || p.team !== r.turn) return;
      const card = r.board[Number(idx)];
      if (!card || card.revealed) return;
      card.revealed = true;
      if (card.color === 'assassin') {
        r.phase = 'gameover';
        r.winner = r.turn === 'red' ? 'blue' : 'red';
        r.lastMsg = `💀 BÉRGYILKOS! ${r.winner === 'red' ? '🔴 A PIROS' : '🔵 A KÉK'} CSAPAT NYERT!`;
      } else {
        const redLeft = r.board.filter(c => c.color === 'red' && !c.revealed).length;
        const blueLeft = r.board.filter(c => c.color === 'blue' && !c.revealed).length;
        if (redLeft === 0 || blueLeft === 0) {
          r.phase = 'gameover';
          r.winner = redLeft === 0 ? 'red' : 'blue';
          r.lastMsg = `🏆 ${r.winner === 'red' ? '🔴 PIROS' : '🔵 KÉK'} CSAPAT MEGTALÁLTA AZ ÖSSZES ÜGYNÖKÉT!`;
        } else if (card.color === r.turn) {
          r.guessesLeft--;
          if (r.guessesLeft <= 0) {
            r.turn = r.turn === 'red' ? 'blue' : 'red';
            r.clue = null;
            r.lastMsg = `✅ Találat! Forduló vége — most ${r.turn === 'red' ? '🔴 Piros' : '🔵 Kék'} Kémfőnök jön!`;
          } else {
            r.lastMsg = `✅ Találat (${card.word})! Még ${r.guessesLeft} tipp lehetséges.`;
          }
        } else {
          r.turn = r.turn === 'red' ? 'blue' : 'red';
          r.clue = null;
          r.lastMsg = `❌ Mellé (${card.word})! Most ${r.turn === 'red' ? '🔴 Piros' : '🔵 Kék'} Kémfőnök jön!`;
        }
      }
      emitCN(r);
    });
    socket.on('cn:end_turn', () => {
      const r = cnRooms.get(cur); if (!r || r.phase !== 'playing') return;
      r.turn = r.turn === 'red' ? 'blue' : 'red';
      r.clue = null;
      r.lastMsg = `⏭️ Kör átadva — ${r.turn === 'red' ? '🔴 Piros' : '🔵 Kék'} Kémfőnök jön!`;
      emitCN(r);
    });
    function leave() {
      if (!cur) return; const r = cnRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { cnRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitCN(r);
    }
    socket.on('cn:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 8. 💣 ROBBANÓ CICÁK (/kittens)
  // ==========================================================================
  const ekNsp = io.of('/kittens');
  const ekRooms = new Map();

  const EK_CARDS = {
    defuse: { id: 'defuse', label: '🔧 Hatástalanító', desc: 'Megment a Robbanó Cicától!' },
    skip:   { id: 'skip',   label: '⏭️ Kihagyás',      desc: 'Nem kell húznod a kör végén!' },
    attack: { id: 'attack', label: '⚔️ Támadás',       desc: 'Nem húzol, a következő 2× húz!' },
    future: { id: 'future', label: '🔮 Jövőbe látás',  desc: 'Megnézheted a pakli felső 3 lapját!' },
    shuffle:{ id: 'shuffle',label: '🔀 Keverés',       desc: 'Megkeveri a húzópaklit!' },
    nope:   { id: 'nope',   label: '🐱 Cica-kártya',   desc: 'Játékos kártya (2 egyforma = lopás? vagy tartalék)' }
  };

  function emitEK(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    room.players.forEach(p => {
      ekNsp.to(p.id).emit('ek:state', {
        code: room.code, phase: room.phase,
        turnId: curP?.id || null, turnName: curP?.name || '',
        drawsNeeded: room.drawsNeeded, deckCount: room.deck.length,
        lastMsg: room.lastMsg, hand: p.hand,
        players: room.players.map(x => ({ id: x.id, name: x.name, alive: x.alive, cards: x.hand.length, isHost: x.id === room.hostId }))
      });
    });
  }

  function advanceEKTurn(room) {
    const alive = room.players.filter(p => p.alive);
    if (alive.length <= 1) {
      room.phase = 'gameover';
      room.lastMsg = `👑 TÚLÉLŐ GYŐZTES: ${alive[0]?.name || 'Senki'}!`;
      emitEK(room); return;
    }
    do {
      room.turnIdx = (room.turnIdx + 1) % room.players.length;
    } while (!room.players[room.turnIdx].alive);
    emitEK(room);
  }

  ekNsp.on('connection', socket => {
    let cur = null;
    socket.on('ek:create', ({ name }, cb) => {
      const code = genCode(ekRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, drawsNeeded: 1, deck: [], lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), alive: true, hand: [] }] };
      ekRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitEK(room);
    });
    socket.on('ek:join', ({ code, name }, cb) => {
      const r = ekRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 8) return cb && cb({ ok: false, error: 'Nem lehet csatlakozni (max 8 fő, vagy már fut)!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), alive: true, hand: [] });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitEK(r);
    });
    socket.on('ek:start', () => {
      const r = ekRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      const base = [
        ...Array(6).fill('skip'), ...Array(6).fill('attack'),
        ...Array(6).fill('future'), ...Array(6).fill('shuffle'),
        ...Array(8).fill('nope')
      ];
      let deck = shuffle(base);
      r.players.forEach(p => {
        p.alive = true;
        p.hand = ['defuse', deck.pop(), deck.pop(), deck.pop()];
      });
      // Add (players - 1) Exploding Kittens + 2 extra defuses
      for (let i = 0; i < r.players.length - 1; i++) deck.push('bomb');
      deck.push('defuse', 'defuse');
      r.deck = shuffle(deck);
      r.turnIdx = 0; r.drawsNeeded = 1; r.phase = 'playing';
      r.lastMsg = `🐱 A pakliban ${r.players.length - 1} db 💣 Robbanó Cica lapul!`;
      emitEK(r);
    });
    socket.on('ek:play', ({ idx }) => {
      const r = ekRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx % r.players.length];
      if (!p || p.id !== socket.id) return;
      const card = p.hand[Number(idx)];
      if (!card || card === 'defuse') return;
      p.hand.splice(Number(idx), 1);
      if (card === 'skip') {
        r.drawsNeeded--;
        r.lastMsg = `⏭️ ${p.name} KIHAGYTA a húzást!`;
        if (r.drawsNeeded <= 0) { r.drawsNeeded = 1; advanceEKTurn(r); } else emitEK(r);
      } else if (card === 'attack') {
        r.drawsNeeded = 2;
        r.lastMsg = `⚔️ ${p.name} TÁMADOTT! A következő játékosnak 2× kell húznia!`;
        advanceEKTurn(r);
      } else if (card === 'shuffle') {
        r.deck = shuffle(r.deck);
        r.lastMsg = `🔀 ${p.name} megkeverte a paklit!`;
        emitEK(r);
      } else if (card === 'future') {
        const top3 = r.deck.slice(-3).reverse().map(c => c === 'bomb' ? '💣 ROBBANÓ CICA!' : (EK_CARDS[c]?.label || c));
        ekNsp.to(p.id).emit('ek:future', { cards: top3 });
        r.lastMsg = `🔮 ${p.name} belenézett a jövőbe (felső 3 lap)!`;
        emitEK(r);
      } else {
        r.lastMsg = `🐱 ${p.name} kijátszott egy Cica-kártyát.`;
        emitEK(r);
      }
    });
    socket.on('ek:draw', () => {
      const r = ekRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx % r.players.length];
      if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      if (!r.deck.length) { r.phase = 'gameover'; emitEK(r); return; }
      const drawn = r.deck.pop();
      if (drawn === 'bomb') {
        const defIdx = p.hand.indexOf('defuse');
        if (defIdx >= 0) {
          p.hand.splice(defIdx, 1);
          // Re-insert bomb randomly into deck
          const pos = Math.floor(Math.random() * (r.deck.length + 1));
          r.deck.splice(pos, 0, 'bomb');
          r.lastMsg = `🔧 ${p.name} ROBBANÓ CICÁT húzott, de HATÁSTALANÍTOTTA! A bomba visszakerült a pakliba!`;
          r.drawsNeeded--;
          if (r.drawsNeeded <= 0) { r.drawsNeeded = 1; advanceEKTurn(r); } else emitEK(r);
        } else {
          p.alive = false;
          r.drawsNeeded = 1;
          r.lastMsg = `💥 BUMM! ${p.name} ROBBANÓ CICÁT húzott hatástalanító nélkül és KIESETT!`;
          advanceEKTurn(r);
        }
      } else {
        p.hand.push(drawn);
        r.lastMsg = `🃏 ${p.name} húzott egy lapot és túlélte!`;
        r.drawsNeeded--;
        if (r.drawsNeeded <= 0) { r.drawsNeeded = 1; advanceEKTurn(r); } else emitEK(r);
      }
    });
    function leave() {
      if (!cur) return; const r = ekRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { ekRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitEK(r);
    }
    socket.on('ek:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 9. 💰 CINKELT KOCKÁK / PERUDO (/perudo)
  // ==========================================================================
  const prNsp = io.of('/perudo');
  const prRooms = new Map();

  function emitPR(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    const totalDice = room.players.reduce((s, p) => s + p.dice.length, 0);
    room.players.forEach(p => {
      prNsp.to(p.id).emit('pr:state', {
        code: room.code, phase: room.phase, totalDice,
        turnId: curP?.id || null, turnName: curP?.name || '',
        bid: room.bid, myDice: p.dice, lastMsg: room.lastMsg,
        players: room.players.map(x => ({
          id: x.id, name: x.name, diceCount: x.dice.length, isHost: x.id === room.hostId,
          dice: room.phase === 'reveal' || room.phase === 'gameover' ? x.dice : null
        }))
      });
    });
  }

  function rollAllPR(room) {
    const alive = room.players.filter(p => p.dice.length > 0);
    if (alive.length <= 1) {
      room.phase = 'gameover';
      room.lastMsg = `👑 A KOCKÁK KIRÁLYA: ${alive[0]?.name || 'Senki'}!`;
      emitPR(room); return;
    }
    room.players.forEach(p => {
      p.dice = p.dice.map(() => Math.floor(Math.random() * 6) + 1);
    });
    room.bid = null;
    room.phase = 'playing';
    while (room.players[room.turnIdx % room.players.length].dice.length === 0) {
      room.turnIdx = (room.turnIdx + 1) % room.players.length;
    }
    room.lastMsg = `🎲 Új dobás! ${room.players[room.turnIdx].name} kezdi a licitet!`;
    emitPR(room);
  }

  prNsp.on('connection', socket => {
    let cur = null;
    socket.on('pr:create', ({ name }, cb) => {
      const code = genCode(prRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, bid: null, lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), dice: [1, 1, 1, 1, 1] }] };
      prRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitPR(room);
    });
    socket.on('pr:join', ({ code, name }, cb) => {
      const r = prRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby') return cb && cb({ ok: false, error: 'Nem lehet csatlakozni!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), dice: [1, 1, 1, 1, 1] });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitPR(r);
    });
    socket.on('pr:start', () => {
      const r = prRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.players.forEach(p => { p.dice = [1, 1, 1, 1, 1]; });
      r.turnIdx = 0; rollAllPR(r);
    });
    socket.on('pr:bid', ({ count, face }) => {
      const r = prRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx % r.players.length];
      if (!p || p.id !== socket.id) return;
      const c = Number(count), f = Number(face);
      if (!Number.isInteger(c) || c < 1 || !Number.isInteger(f) || f < 2 || f > 6) return;
      if (r.bid && !(c > r.bid.count || (c === r.bid.count && f > r.bid.face))) return;
      r.bid = { count: c, face: f, byId: p.id, byName: p.name };
      r.lastMsg = `💰 ${p.name} licitje: legalább ${c} db ${f}-es (1-es = Joker)!`;
      do { r.turnIdx = (r.turnIdx + 1) % r.players.length; } while (r.players[r.turnIdx].dice.length === 0);
      emitPR(r);
    });
    socket.on('pr:call', () => {
      const r = prRooms.get(cur); if (!r || r.phase !== 'playing' || !r.bid) return;
      const caller = r.players[r.turnIdx % r.players.length];
      if (!caller || (caller.id !== socket.id && r.hostId !== socket.id)) return;
      const actual = r.players.reduce((s, pl) => s + pl.dice.filter(d => d === r.bid.face || d === 1).length, 0);
      const bidder = r.players.find(pl => pl.id === r.bid.byId);
      if (actual >= r.bid.count) {
        caller.dice.pop();
        r.lastMsg = `🎲 IGAZ VOLT! Összesen ${actual} db ${r.bid.face}-es (1-es Jokerrel) volt az asztalon! ${caller.name} veszít 1 kockát!`;
      } else {
        if (bidder) bidder.dice.pop();
        r.lastMsg = `🚨 LEBUKOTT! Csak ${actual} db ${r.bid.face}-es volt az asztalon! ${bidder?.name} veszít 1 kockát!`;
      }
      r.phase = 'reveal'; emitPR(r);
    });
    socket.on('pr:next', () => {
      const r = prRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      rollAllPR(r);
    });
    function leave() {
      if (!cur) return; const r = prRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { prRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitPR(r);
    }
    socket.on('pr:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 10. 🏛️ SZABOTŐRÖK – TITKOS POLITIKA (/saboteur)
  // ==========================================================================
  const sbNsp = io.of('/saboteur');
  const sbRooms = new Map();

  function emitSB(room) {
    const pres = room.players[room.presIdx % Math.max(1, room.players.length)];
    const chan = room.players.find(p => p.id === room.chanId);
    sbNsp.to(room.code).emit('sb:state', {
      code: room.code, phase: room.phase, reform: room.reform, chaos: room.chaos,
      presId: pres?.id || null, presName: pres?.name || '',
      chanId: room.chanId, chanName: chan?.name || '',
      hand: room.phase === 'enact' ? room.enactCards : [],
      lastMsg: room.lastMsg,
      players: room.players.map(p => ({
        id: p.id, name: p.name, isHost: p.id === room.hostId,
        hasVoted: p.vote !== null, role: room.phase === 'gameover' ? p.role : null
      }))
    });
  }

  function nextSBTurn(room) {
    if (room.reform >= 5 || room.chaos >= 6) {
      room.phase = 'gameover';
      room.lastMsg = room.reform >= 5 ? '🏆 A TÖBBSÉG GYŐZÖTT! 5 Reform törvény elfogadva!' : '💀 A SZABOTŐRÖK GYŐZTEK! 6 Káosz törvény átment!';
      emitSB(room); return;
    }
    room.presIdx = (room.presIdx + 1) % room.players.length;
    room.chanId = null;
    room.phase = 'nominate';
    room.players.forEach(p => { p.vote = null; });
    room.lastMsg = `🏛️ ${room.players[room.presIdx].name} az Elnök! Válassz Kancellárt!`;
    emitSB(room);
  }

  sbNsp.on('connection', socket => {
    let cur = null;
    socket.on('sb:create', ({ name }, cb) => {
      const code = genCode(sbRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', presIdx: 0, chanId: null, reform: 0, chaos: 0, deck: [], enactCards: [], lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), role: 'good', vote: null }] };
      sbRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitSB(room);
    });
    socket.on('sb:join', ({ code, name }, cb) => {
      const r = sbRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby') return cb && cb({ ok: false, error: 'Nem lehet csatlakozni!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), role: 'good', vote: null });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitSB(r);
    });
    socket.on('sb:start', () => {
      const r = sbRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 4) return;
      const badCnt = r.players.length >= 9 ? 3 : r.players.length >= 7 ? 2 : 1;
      const sh = shuffle(r.players);
      sh.forEach((p, i) => { p.role = i === 0 ? 'boss' : i < badCnt + 1 ? 'saboteur' : 'good'; });
      const badNames = r.players.filter(p => p.role !== 'good').map(p => `${p.name}${p.role === 'boss' ? ' (Főszabotőr)' : ''}`);
      r.players.forEach(p => {
        sbNsp.to(p.id).emit('sb:role', { role: p.role, team: p.role !== 'good' ? badNames : [] });
      });
      r.reform = 0; r.chaos = 0; r.presIdx = -1;
      r.deck = shuffle([...Array(6).fill('reform'), ...Array(11).fill('chaos')]);
      nextSBTurn(r);
    });
    socket.on('sb:nominate', ({ targetId }) => {
      const r = sbRooms.get(cur); if (!r || r.phase !== 'nominate') return;
      const pres = r.players[r.presIdx % r.players.length];
      if (socket.id !== pres?.id && socket.id !== r.hostId) return;
      if (targetId === pres?.id) return;
      r.chanId = targetId; r.phase = 'vote';
      r.players.forEach(p => { p.vote = null; });
      const ch = r.players.find(p => p.id === targetId);
      r.lastMsg = `🗳️ Szavazás: Elfogadjátok ${pres.name} + ${ch?.name} kormányát?`;
      emitSB(r);
    });
    socket.on('sb:vote', ({ yes }) => {
      const r = sbRooms.get(cur); if (!r || r.phase !== 'vote') return;
      const p = r.players.find(x => x.id === socket.id); if (!p || p.vote !== null) return;
      p.vote = Boolean(yes);
      if (r.players.every(x => x.vote !== null)) {
        const y = r.players.filter(x => x.vote).length;
        if (y > r.players.length / 2) {
          if (r.deck.length < 2) r.deck = shuffle([...Array(6).fill('reform'), ...Array(11).fill('chaos')]);
          r.enactCards = [r.deck.pop(), r.deck.pop()];
          r.phase = 'enact';
          const ch = r.players.find(x => x.id === r.chanId);
          r.lastMsg = `✅ Kormány megszavazva (${y}–${r.players.length - y})! ${ch?.name} Kancellár választ 1 törvényt!`;
          emitSB(r);
        } else {
          r.lastMsg = `❌ Kormány elutasítva (${y}–${r.players.length - y})! Következő Elnök jön!`;
          nextSBTurn(r);
        }
      } else emitSB(r);
    });
    socket.on('sb:enact', ({ idx }) => {
      const r = sbRooms.get(cur); if (!r || r.phase !== 'enact') return;
      if (socket.id !== r.chanId && socket.id !== r.hostId) return;
      const card = r.enactCards[Number(idx)]; if (!card) return;
      if (card === 'reform') r.reform++; else r.chaos++;
      r.lastMsg = card === 'reform' ? '🟢 REFORM törvény elfogadva!' : '🔴 KÁOSZ törvény elfogadva!';
      nextSBTurn(r);
    });
    socket.on('sb:force_next', () => {
      const r = sbRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      if (r.phase === 'vote') {
        const y = r.players.filter(x => x.vote === true).length;
        const n = r.players.filter(x => x.vote === false).length;
        if (y >= n) {
          if (r.deck.length < 2) r.deck = shuffle([...Array(6).fill('reform'), ...Array(11).fill('chaos')]);
          r.enactCards = [r.deck.pop(), r.deck.pop()]; r.phase = 'enact'; emitSB(r);
        } else nextSBTurn(r);
      }
    });
    function leave() {
      if (!cur) return; const r = sbRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { sbRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitSB(r);
    }
    socket.on('sb:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 11. ⚖️ VESZÉLYES LICIT / HIGH SOCIETY (/auction)
  // ==========================================================================
  const auNsp = io.of('/auction');
  const auRooms = new Map();

  const AUCTION_ITEMS = [
    { name: '💎 Gyémánt Nyaklánc', pts: 10 }, { name: '🛥️ Luxusjacht', pts: 9 },
    { name: '🏎️ Sportautó', pts: 8 }, { name: '🏰 Balatoni Villa', pts: 7 },
    { name: '🖼️ Ritka Festmény', pts: 6 }, { name: '⌚ Arany Rolex', pts: 5 },
    { name: '🍾 100 Éves Pezsgő', pts: 4 }, { name: '🐎 Versenyló', pts: 3 },
    { name: '✈️ Magángép Bérlet', pts: 8 }, { name: '👑 VIP Aranykorona', pts: 10 }
  ];

  function emitAU(room) {
    auNsp.to(room.code).emit('au:state', {
      code: room.code, phase: room.phase, round: room.round, maxRounds: 8,
      item: room.item, lastMsg: room.lastMsg,
      players: room.players.map(p => ({
        id: p.id, name: p.name, isHost: p.id === room.hostId,
        money: p.money, pts: p.pts, hasBid: p.bid !== null,
        lastBid: room.phase === 'reveal' ? p.bid : null,
        eliminated: Boolean(p.eliminated)
      }))
    });
  }

  function nextAURound(room) {
    if (room.round >= 8) {
      room.phase = 'gameover';
      const minMoney = Math.min(...room.players.map(p => p.money));
      room.players.forEach(p => { p.eliminated = p.money === minMoney && room.players.length > 1; });
      const eligible = room.players.filter(p => !p.eliminated).sort((a, b) => b.pts - a.pts || b.money - a.money);
      const brokeNames = room.players.filter(p => p.eliminated).map(p => p.name).join(', ');
      room.lastMsg = `💀 KIESETT (legkevesebb pénz: ${minMoney}M): ${brokeNames} • 👑 GYŐZTES: ${eligible[0]?.name} (${eligible[0]?.pts} presztízs)!`;
      emitAU(room); return;
    }
    if (!room.deck.length) room.deck = shuffle(AUCTION_ITEMS);
    room.round++;
    room.item = room.deck.pop();
    room.phase = 'bid';
    room.lastMsg = '';
    room.players.forEach(p => { p.bid = null; });
    emitAU(room);
  }

  function resolveAUBid(room) {
    const bids = room.players.map(p => ({ p, val: p.bid || 0 })).sort((a, b) => b.val - a.val);
    const win = bids[0];
    if (win && win.val > 0) {
      win.p.money -= win.val;
      win.p.pts += room.item.pts;
      room.lastMsg = `🔨 ELKELT! ${win.p.name} vitte el (${room.item.name}, +${room.item.pts} pt) ${win.val}M Ft-ért!`;
    } else {
      room.lastMsg = '😅 Senki sem licitált a tárgyra!';
    }
    room.phase = 'reveal'; emitAU(room);
  }

  auNsp.on('connection', socket => {
    let cur = null;
    socket.on('au:create', ({ name }, cb) => {
      const code = genCode(auRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', round: 0, deck: shuffle(AUCTION_ITEMS), item: null, lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), money: 100, pts: 0, bid: null, eliminated: false }] };
      auRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitAU(room);
    });
    socket.on('au:join', ({ code, name }, cb) => {
      const r = auRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), money: 100, pts: 0, bid: null, eliminated: false });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitAU(r);
    });
    socket.on('au:start', () => {
      const r = auRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.round = 0; r.players.forEach(p => { p.money = 100; p.pts = 0; p.eliminated = false; });
      nextAURound(r);
    });
    socket.on('au:bid', ({ amount }) => {
      const r = auRooms.get(cur); if (!r || r.phase !== 'bid') return;
      const p = r.players.find(x => x.id === socket.id); if (!p || p.bid !== null) return;
      const val = Math.max(0, Math.min(p.money, Math.floor(Number(amount) || 0)));
      p.bid = val;
      if (r.players.every(x => x.bid !== null)) resolveAUBid(r); else emitAU(r);
    });
    socket.on('au:force_next', () => {
      const r = auRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      if (r.phase === 'bid') resolveAUBid(r);
      else if (r.phase === 'reveal') nextAURound(r);
    });
    function leave() {
      if (!cur) return; const r = auRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { auRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitAU(r);
    }
    socket.on('au:leave', leave); socket.on('disconnect', leave);
  });
};
