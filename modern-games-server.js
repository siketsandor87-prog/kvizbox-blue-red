// ============================================================================
// MODERN BOARD & CASINO GAMES SERVER (6 hits!)
//   7.  /splendor    - 💎 Splendor (2-4 fő, drágakövek, fejlődőkártyák, 15 GP)
//   8.  /azul        - 🎨 Azul Csempemester (2-4 fő, gyárak, 5x5 fal)
//   9.  /carcassonne - 🏰 Carcassonne (2-5 fő, 7x7 térkép lapkákból)
//   10. /dobble      - 👁️ Dobble Villámszem (2-30+ fő egyidejű reflexverseny!)
//   11. /blackjack   - 🃏 Blackjack 21 Kaszinó Asztal (1-12 fő vs Osztó!)
//   12. /farao       - 🃏 Fáraó / Macao (Magyar kártya: 7=+2, Ász=kimaradsz, Felső=szín)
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

const GEMS = ['ruby', 'sapphire', 'emerald', 'diamond', 'onyx'];

function buildSplendorDeck() {
  const cards = [];
  let id = 1;
  // Tier 1 (cheap, 0-1 VP), Tier 2 (mid, 2-3 VP), Tier 3 (high, 4-5 VP)
  for (let t = 1; t <= 3; t++) {
    for (let i = 0; i < 10; i++) {
      const bonus = GEMS[(i + t) % 5];
      const cost = {};
      const g1 = GEMS[(i + 1) % 5], g2 = GEMS[(i + 2) % 5];
      if (t === 1) { cost[g1] = 2; cost[g2] = 1; }
      else if (t === 2) { cost[g1] = 3; cost[g2] = 2; }
      else { cost[g1] = 4; cost[g2] = 3; }
      cards.push({ id: id++, tier: t, bonus, vp: t === 1 ? (i % 2) : t === 2 ? 2 + (i % 2) : 4 + (i % 2), cost });
    }
  }
  return shuffle(cards);
}

// Dobble 31 emojis (guaranteed 1 common symbol between any generated pair!)
const DOBBLE_EMOJIS = ['🍕','🔥','🐶','🚀','🎸','👑','🌈','⚽','💎','🍔','🐱','🌵','🍩','⚡','🎩','🦄','🍓','🎲','🚗','👻','🌟','🍦','🦊','🎈','🍄','⚓','🎯','🦋','🧀','🎺','🍀'];

function makeDobblePair() {
  const pool = shuffle(DOBBLE_EMOJIS);
  const match = pool[0];
  const center = shuffle([match, ...pool.slice(1, 8)]);
  const player = shuffle([match, ...pool.slice(8, 15)]);
  return { match, center, player };
}

module.exports = function attachModernGames(io) {
  // ==========================================================================
  // 7. 💎 SPLENDOR (/splendor)
  // ==========================================================================
  const spNsp = io.of('/splendor');
  const spRooms = new Map();

  function emitSP(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    spNsp.to(room.code).emit('sp:state', {
      code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
      bank: room.bank, market: room.market, lastMsg: room.lastMsg,
      players: room.players.map(p => ({
        id: p.id, name: p.name, vp: p.vp, gems: p.gems, bonuses: p.bonuses, isHost: p.id === room.hostId
      }))
    });
  }

  function advanceSP(room) {
    const winner = room.players.find(p => p.vp >= 15);
    if (winner) {
      room.phase = 'gameover';
      room.lastMsg = `👑 SPLENDOR MESTER: ${winner.name} (${winner.vp} GP)!`;
      emitSP(room); return;
    }
    room.turnIdx = (room.turnIdx + 1) % room.players.length;
    emitSP(room);
  }

  spNsp.on('connection', socket => {
    let cur = null;
    socket.on('sp:create', ({ name }, cb) => {
      const code = genCode(spRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, bank: {}, deck: [], market: [], lastMsg: '', players: [{ id: socket.id, name: String(name || 'Kereskedő').trim().slice(0, 18), vp: 0, gems: {}, bonuses: {} }] };
      spRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitSP(room);
    });
    socket.on('sp:join', ({ code, name }, cb) => {
      const r = spRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 4) return cb && cb({ ok: false, error: 'Max 4 fő, vagy már fut!' });
      r.players.push({ id: socket.id, name: String(name || 'Kereskedő').trim().slice(0, 18), vp: 0, gems: {}, bonuses: {} });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitSP(r);
    });
    socket.on('sp:start', () => {
      const r = spRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.bank = { ruby: 5, sapphire: 5, emerald: 5, diamond: 5, onyx: 5 };
      r.deck = buildSplendorDeck();
      r.market = r.deck.splice(0, 9);
      r.players.forEach(p => {
        p.vp = 0;
        p.gems = { ruby: 0, sapphire: 0, emerald: 0, diamond: 0, onyx: 0 };
        p.bonuses = { ruby: 0, sapphire: 0, emerald: 0, diamond: 0, onyx: 0 };
      });
      r.turnIdx = 0; r.phase = 'playing';
      r.lastMsg = `💎 Splendor indul (15 GP-ig)! ${r.players[0].name} vesz 3 drágakövet vagy kártyát!`;
      emitSP(r);
    });
    socket.on('sp:take', ({ gems }) => {
      const r = spRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      const pick = Array.isArray(gems) ? [...new Set(gems)].filter(g => GEMS.includes(g) && r.bank[g] > 0).slice(0, 3) : [];
      if (!pick.length) return;
      pick.forEach(g => { r.bank[g]--; p.gems[g]++; });
      r.lastMsg = `💎 ${p.name} elvett ${pick.length} drágakövet!`;
      advanceSP(r);
    });
    socket.on('sp:buy', ({ cardId }) => {
      const r = spRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      const idx = r.market.findIndex(c => c.id === Number(cardId));
      if (idx < 0) return;
      const card = r.market[idx];
      for (const [g, req] of Object.entries(card.cost)) {
        const pay = Math.max(0, req - (p.bonuses[g] || 0));
        if ((p.gems[g] || 0) < pay) return;
      }
      for (const [g, req] of Object.entries(card.cost)) {
        const pay = Math.max(0, req - (p.bonuses[g] || 0));
        p.gems[g] -= pay; r.bank[g] += pay;
      }
      p.bonuses[card.bonus]++;
      p.vp += card.vp;
      r.market.splice(idx, 1);
      if (r.deck.length) r.market.push(r.deck.pop());
      // Noble bonus every 4 total bonuses!
      const totB = Object.values(p.bonuses).reduce((a, b) => a + b, 0);
      let nobleTxt = '';
      if (totB > 0 && totB % 4 === 0) { p.vp += 3; nobleTxt = ' 👑 NEMES LÁTOGATÁS (+3 GP)!'; }
      r.lastMsg = `🃏 ${p.name} kártyát vásárolt (+${card.vp} GP, állandó kedvezmény)!${nobleTxt}`;
      advanceSP(r);
    });
    function leave() {
      if (!cur) return; const r = spRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { spRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitSP(r);
    }
    socket.on('sp:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 8. 🎨 AZUL (/azul)
  // ==========================================================================
  const azNsp = io.of('/azul');
  const azRooms = new Map();
  const AZ_TILES = ['blue', 'yellow', 'red', 'black', 'teal'];

  function fillAzulFactories(room) {
    room.factories = Array.from({ length: 5 }, () =>
      Array.from({ length: 4 }, () => AZ_TILES[Math.floor(Math.random() * 5)])
    );
    room.center = [];
  }

  function emitAZ(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    azNsp.to(room.code).emit('az:state', {
      code: room.code, phase: room.phase, round: room.round,
      turnId: curP?.id || null, turnName: curP?.name || '',
      factories: room.factories, center: room.center, lastMsg: room.lastMsg,
      players: room.players.map(p => ({
        id: p.id, name: p.name, score: p.score, wall: p.wall, isHost: p.id === room.hostId
      }))
    });
  }

  azNsp.on('connection', socket => {
    let cur = null;
    socket.on('az:create', ({ name }, cb) => {
      const code = genCode(azRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', round: 1, turnIdx: 0, factories: [], center: [], lastMsg: '', players: [{ id: socket.id, name: String(name || 'Mester').trim().slice(0, 18), score: 0, wall: Array.from({ length: 5 }, () => Array(5).fill(null)) }] };
      azRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitAZ(room);
    });
    socket.on('az:join', ({ code, name }, cb) => {
      const r = azRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 4) return cb && cb({ ok: false, error: 'Max 4 fő, vagy már fut!' });
      r.players.push({ id: socket.id, name: String(name || 'Mester').trim().slice(0, 18), score: 0, wall: Array.from({ length: 5 }, () => Array(5).fill(null)) });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitAZ(r);
    });
    socket.on('az:start', () => {
      const r = azRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.round = 1; r.turnIdx = 0; r.phase = 'playing';
      r.players.forEach(p => { p.score = 0; p.wall = Array.from({ length: 5 }, () => Array(5).fill(null)); });
      fillAzulFactories(r);
      r.lastMsg = `🎨 Azul indul (4 forduló)! ${r.players[0].name} válasszon színt egy gyárból!`;
      emitAZ(r);
    });
    socket.on('az:pick', ({ source, color }) => {
      const r = azRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      let taken = 0;
      if (source === 'center') {
        taken = r.center.filter(c => c === color).length;
        if (!taken) return;
        r.center = r.center.filter(c => c !== color);
      } else {
        const fi = Number(source);
        const fac = r.factories[fi];
        if (!fac || !fac.includes(color)) return;
        taken = fac.filter(c => c === color).length;
        fac.filter(c => c !== color).forEach(c => r.center.push(c));
        r.factories[fi] = [];
      }
      // Place on first empty row for this color's column offset
      const cIdx = AZ_TILES.indexOf(color);
      let placed = false;
      for (let row = 0; row < 5; row++) {
        const col = (cIdx + row) % 5;
        if (!p.wall[row][col]) {
          p.wall[row][col] = color;
          // Adjacency score
          let pts = 1;
          for (let x = 0; x < 5; x++) if (x !== col && p.wall[row][x]) pts++;
          for (let y = 0; y < 5; y++) if (y !== row && p.wall[y][col]) pts++;
          const overflow = Math.max(0, taken - (row + 1));
          p.score = Math.max(0, p.score + pts - overflow);
          r.lastMsg = `🎨 ${p.name} elvitt ${taken} db csempét (+${pts} pt${overflow ? `, -${overflow} túlcsordulás` : ''})!`;
          placed = true;
          break;
        }
      }
      if (!placed) {
        p.score = Math.max(0, p.score - taken);
        r.lastMsg = `😅 ${p.name} falán már tele volt ez a szín (-${taken} pt)!`;
      }

      const empty = r.center.length === 0 && r.factories.every(f => f.length === 0);
      if (empty) {
        if (r.round >= 4) {
          r.phase = 'gameover';
          const top = [...r.players].sort((a, b) => b.score - a.score);
          r.lastMsg = `👑 AZUL CSEMPEMESTER: ${top[0].name} (${top[0].score} pont)!`;
          emitAZ(r); return;
        }
        r.round++;
        fillAzulFactories(r);
      }
      r.turnIdx = (r.turnIdx + 1) % r.players.length;
      emitAZ(r);
    });
    function leave() {
      if (!cur) return; const r = azRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { azRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitAZ(r);
    }
    socket.on('az:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 9. 🏰 CARCASSONNE (/carcassonne)
  // ==========================================================================
  const ccNsp = io.of('/carcassonne');
  const ccRooms = new Map();
  const CC_TYPES = [
    { id: 'city', icon: '🏰', name: 'Város', base: 4 },
    { id: 'road', icon: '🛣️', name: 'Út', base: 2 },
    { id: 'monastery', icon: '⛪', name: 'Kolostor', base: 3 },
    { id: 'field', icon: '🌾', name: 'Mező + Város', base: 3 }
  ];

  function emitCC(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    ccNsp.to(room.code).emit('cc:state', {
      code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
      board: room.board, currentTile: room.currentTile, tilesLeft: room.tilesLeft, lastMsg: room.lastMsg,
      players: room.players.map(p => ({ id: p.id, name: p.name, color: p.color, score: p.score, isHost: p.id === room.hostId }))
    });
  }

  ccNsp.on('connection', socket => {
    let cur = null;
    const COLS = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7'];
    socket.on('cc:create', ({ name }, cb) => {
      const code = genCode(ccRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, board: [], currentTile: null, tilesLeft: 24, lastMsg: '', players: [{ id: socket.id, name: String(name || 'Építő').trim().slice(0, 18), color: COLS[0], score: 0 }] };
      ccRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitCC(room);
    });
    socket.on('cc:join', ({ code, name }, cb) => {
      const r = ccRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 5) return cb && cb({ ok: false, error: 'Max 5 fő, vagy már fut!' });
      r.players.push({ id: socket.id, name: String(name || 'Építő').trim().slice(0, 18), color: COLS[r.players.length % 5], score: 0 });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitCC(r);
    });
    socket.on('cc:start', () => {
      const r = ccRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.board = Array.from({ length: 7 }, () => Array(7).fill(null));
      r.board[3][3] = { id: 'city', icon: '🏰', ownerColor: '#94a3b8' };
      r.tilesLeft = 24;
      r.currentTile = CC_TYPES[Math.floor(Math.random() * CC_TYPES.length)];
      r.players.forEach((p, i) => { p.score = 0; p.color = COLS[i % 5]; });
      r.turnIdx = 0; r.phase = 'playing';
      r.lastMsg = `🏰 Carcassonne indul! ${r.players[0].name} tegye le a lapkát egy meglévő lapka mellé!`;
      emitCC(r);
    });
    socket.on('cc:place', ({ r: row, c: col }) => {
      const room = ccRooms.get(cur); if (!room || room.phase !== 'playing') return;
      const p = room.players[room.turnIdx]; if (!p || (p.id !== socket.id && room.hostId !== socket.id)) return;
      const rr = Number(row), cc = Number(col);
      if (rr < 0 || rr >= 7 || cc < 0 || cc >= 7 || room.board[rr][cc]) return;
      // Must be adjacent to an existing tile
      const adj = [[rr-1,cc],[rr+1,cc],[rr,cc-1],[rr,cc+1]].filter(([y,x]) => y>=0 && y<7 && x>=0 && x<7 && room.board[y][x]);
      if (!adj.length) return;
      const tile = room.currentTile;
      room.board[rr][cc] = { id: tile.id, icon: tile.icon, ownerColor: p.color };
      // Score: base + bonus for matching neighbor types or monastery surrounding tiles!
      let pts = tile.base;
      if (tile.id === 'monastery') pts += adj.length * 2;
      else pts += adj.filter(([y, x]) => room.board[y][x].id === tile.id).length * 3;
      p.score += pts;
      room.tilesLeft--;
      if (room.tilesLeft <= 0) {
        room.phase = 'gameover';
        const top = [...room.players].sort((a, b) => b.score - a.score);
        room.lastMsg = `👑 CARCASSONNE BAJNOKA: ${top[0].name} (${top[0].score} pont)!`;
      } else {
        room.turnIdx = (room.turnIdx + 1) % room.players.length;
        room.currentTile = CC_TYPES[Math.floor(Math.random() * CC_TYPES.length)];
        room.lastMsg = `🏰 ${p.name} letette: ${tile.icon} ${tile.name} (+${pts} pt)! Most ${room.players[room.turnIdx].name} jön!`;
      }
      emitCC(room);
    });
    function leave() {
      if (!cur) return; const r = ccRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { ccRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitCC(r);
    }
    socket.on('cc:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 10. 👁️ DOBBLE VILLÁMSZEM (/dobble)
  // ==========================================================================
  const dbNsp = io.of('/dobble');
  const dbRooms = new Map();

  function emitDB(room) {
    dbNsp.to(room.code).emit('db:state', {
      code: room.code, phase: room.phase, round: room.round, maxRounds: room.maxRounds || 15,
      center: room.pair ? room.pair.center : [],
      playerCard: room.pair ? room.pair.player : [],
      lastMsg: room.lastMsg,
      players: room.players.map(p => ({ id: p.id, name: p.name, score: p.score, isHost: p.id === room.hostId }))
        .sort((a, b) => b.score - a.score)
    });
  }

  function nextDB(room) {
    if (room.round >= (room.maxRounds || 15)) {
      room.phase = 'gameover';
      const top = [...room.players].sort((a, b) => b.score - a.score);
      room.lastMsg = `👑 DOBBLE VILLÁMSZEM GYŐZTES: ${top[0]?.name} (${top[0]?.score} pont)!`;
      emitDB(room); return;
    }
    room.round++;
    room.pair = makeDobblePair();
    emitDB(room);
  }

  dbNsp.on('connection', socket => {
    let cur = null;
    socket.on('db:create', ({ name }, cb) => {
      const code = genCode(dbRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', round: 0, pair: null, lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), score: 0 }] };
      dbRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitDB(room);
    });
    socket.on('db:join', ({ code, name }, cb) => {
      const r = dbRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), score: 0 });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitDB(r);
    });
    socket.on('db:start', ({ maxRounds } = {}) => {
      const r = dbRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      if ([10, 15, 25].includes(Number(maxRounds))) r.maxRounds = Number(maxRounds);
      r.round = 0; r.phase = 'playing'; r.lastMsg = `👁️ Találd meg a 2 kártyán az EGYETLEN közös szimbólumot (${r.maxRounds || 15} kör)!`;
      r.players.forEach(p => { p.score = 0; });
      nextDB(r);
    });
    socket.on('db:pick', ({ emoji }) => {
      const r = dbRooms.get(cur); if (!r || r.phase !== 'playing' || !r.pair) return;
      const p = r.players.find(x => x.id === socket.id); if (!p) return;
      if (emoji === r.pair.match) {
        p.score += 1;
        r.lastMsg = `⚡ ${p.name} volt a leggyorsabb (${emoji})! +1 pont!`;
        nextDB(r);
      }
    });
    function leave() {
      if (!cur) return; const r = dbRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { dbRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitDB(r);
    }
    socket.on('db:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 11. 🃏 BLACKJACK 21 (/blackjack)
  // ==========================================================================
  const bjNsp = io.of('/blackjack');
  const bjRooms = new Map();

  function buildBJDeck() {
    const suits = ['♠️', '♥️', '♦️', '♣️'], ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
    const d = [];
    for (let k = 0; k < 2; k++) suits.forEach(s => ranks.forEach(r => d.push({ r, s })));
    return shuffle(d);
  }
  function bjVal(hand) {
    let total = 0, aces = 0;
    hand.forEach(c => {
      if (c.r === 'A') { total += 11; aces++; }
      else if (['K','Q','J'].includes(c.r)) total += 10;
      else total += Number(c.r);
    });
    while (total > 21 && aces > 0) { total -= 10; aces--; }
    return total;
  }

  function emitBJ(room) {
    bjNsp.to(room.code).emit('bj:state', {
      code: room.code, phase: room.phase,
      dealer: room.phase === 'reveal' ? room.dealer : (room.dealer.length ? [room.dealer[0], { r: '?', s: '🂠' }] : []),
      dealerVal: room.phase === 'reveal' ? bjVal(room.dealer) : null,
      lastMsg: room.lastMsg,
      players: room.players.map(p => ({
        id: p.id, name: p.name, chips: p.chips, bet: p.bet, hand: p.hand,
        val: bjVal(p.hand), done: p.done, outcome: p.outcome, isHost: p.id === room.hostId
      }))
    });
  }

  function finishBJRound(room) {
    while (bjVal(room.dealer) < 17) {
      if (!room.deck.length) room.deck = buildBJDeck();
      room.dealer.push(room.deck.pop());
    }
    const dv = bjVal(room.dealer);
    room.players.forEach(p => {
      const pv = bjVal(p.hand);
      if (pv > 21) { p.outcome = '💥 BUKTA (-' + p.bet + ')'; }
      else if (dv > 21 || pv > dv) { p.chips += p.bet * 2; p.outcome = '🏆 NYERT (+' + p.bet + ')'; }
      else if (pv === dv) { p.chips += p.bet; p.outcome = '🤝 DÖNTETLEN'; }
      else { p.outcome = '❌ OSZTÓ NYERT'; }
      if (p.chips <= 0) p.chips = 200; // Free party rebuy!
    });
    room.phase = 'reveal';
    room.lastMsg = `🃏 Osztó keze: ${dv}${dv > 21 ? ' (BESOKALLT!)' : ''}!`;
    emitBJ(room);
  }

  bjNsp.on('connection', socket => {
    let cur = null;
    socket.on('bj:create', ({ name }, cb) => {
      const code = genCode(bjRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', deck: buildBJDeck(), dealer: [], lastMsg: '', players: [{ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), chips: 500, bet: 50, hand: [], done: false, outcome: '' }] };
      bjRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitBJ(room);
    });
    socket.on('bj:join', ({ code, name }, cb) => {
      const r = bjRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.players.length >= 12) return cb && cb({ ok: false, error: 'Nem lehet csatlakozni!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), chips: 500, bet: 50, hand: [], done: false, outcome: '' });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitBJ(r);
    });
    socket.on('bj:start', ({ startChips } = {}) => {
      const r = bjRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      if (r.phase === 'lobby' && [500, 1000, 2500].includes(Number(startChips))) {
        r.players.forEach(p => { p.chips = Number(startChips); });
      }
      if (r.deck.length < 25) r.deck = buildBJDeck();
      r.dealer = [r.deck.pop(), r.deck.pop()];
      r.players.forEach(p => {
        p.bet = Math.min(p.chips, 50);
        p.chips -= p.bet;
        p.hand = [r.deck.pop(), r.deck.pop()];
        p.done = bjVal(p.hand) === 21;
        p.outcome = p.done ? '🔥 BLACKJACK!' : '';
      });
      r.phase = 'playing';
      r.lastMsg = '🃏 Osztás kész! Kérj lapot (Hit), Állj meg (Stand), vagy Duplázz!';
      if (r.players.every(p => p.done)) finishBJRound(r); else emitBJ(r);
    });
    socket.on('bj:action', ({ type }) => {
      const r = bjRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players.find(x => x.id === socket.id); if (!p || p.done) return;
      if (type === 'hit') {
        p.hand.push(r.deck.pop());
        if (bjVal(p.hand) >= 21) p.done = true;
      } else if (type === 'double' && p.chips >= p.bet) {
        p.chips -= p.bet; p.bet *= 2;
        p.hand.push(r.deck.pop());
        p.done = true;
      } else if (type === 'stand') {
        p.done = true;
      }
      if (r.players.every(x => x.done)) finishBJRound(r); else emitBJ(r);
    });
    socket.on('bj:force', () => {
      const r = bjRooms.get(cur); if (!r || r.hostId !== socket.id || r.phase !== 'playing') return;
      finishBJRound(r);
    });
    function leave() {
      if (!cur) return; const r = bjRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { bjRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitBJ(r);
    }
    socket.on('bj:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 12. 🃏 FÁRAÓ / MACAO – MAGYAR KÁRTYA (/farao)
  // ==========================================================================
  const frNsp = io.of('/farao');
  const frRooms = new Map();
  const HU_SUITS = ['piros', 'zold', 'makk', 'tok'];
  const HU_RANKS = ['VII', 'VIII', 'IX', 'X', 'Alsó', 'Felső', 'Király', 'Ász'];

  function buildHuDeck() {
    const d = [];
    HU_SUITS.forEach(s => HU_RANKS.forEach(r => d.push({ suit: s, rank: r })));
    return shuffle(d);
  }
  function drawHu(room, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      if (!room.deck.length) {
        const top = room.discard.pop();
        room.deck = shuffle(room.discard);
        room.discard = top ? [top] : [];
      }
      if (room.deck.length) out.push(room.deck.pop());
    }
    return out;
  }

  function emitFR(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    const top = room.discard[room.discard.length - 1] || null;
    room.players.forEach(p => {
      frNsp.to(p.id).emit('fr:state', {
        code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
        top, activeSuit: room.activeSuit, lastMsg: room.lastMsg, hand: p.hand,
        players: room.players.map(x => ({ id: x.id, name: x.name, cards: x.hand.length, isHost: x.id === room.hostId }))
      });
    });
  }

  frNsp.on('connection', socket => {
    let cur = null;
    socket.on('fr:create', ({ name }, cb) => {
      const code = genCode(frRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', deck: [], discard: [], activeSuit: 'piros', turnIdx: 0, lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), hand: [] }] };
      frRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitFR(room);
    });
    socket.on('fr:join', ({ code, name }, cb) => {
      const r = frRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 6) return cb && cb({ ok: false, error: 'Max 6 fő, vagy már fut!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), hand: [] });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitFR(r);
    });
    socket.on('fr:start', ({ handSize } = {}) => {
      const r = frRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      const cnt = [4, 5, 7].includes(Number(handSize)) ? Number(handSize) : (r.handSize || 5);
      r.handSize = cnt;
      r.deck = buildHuDeck(); r.discard = [];
      r.players.forEach(p => { p.hand = drawHu(r, cnt); });
      const first = r.deck.pop();
      r.discard.push(first); r.activeSuit = first.suit;
      r.turnIdx = 0; r.phase = 'playing';
      r.lastMsg = `🃏 Fáraó / Macao (${cnt} lap) indul! VII = +2 • Ász = Kimaradsz • Felső = Színkérő!`;
      emitFR(r);
    });
    socket.on('fr:play', ({ idx, chosenSuit }) => {
      const r = frRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      const card = p.hand[Number(idx)];
      const top = r.discard[r.discard.length - 1];
      if (!card) return;
      const valid = card.rank === 'Felső' || card.suit === r.activeSuit || card.rank === top.rank;
      if (!valid) return;
      p.hand.splice(Number(idx), 1);
      r.discard.push(card);
      r.activeSuit = card.rank === 'Felső' && HU_SUITS.includes(chosenSuit) ? chosenSuit : card.suit;

      if (p.hand.length === 0) {
        r.phase = 'gameover';
        r.lastMsg = `🏆 FÁRAÓ GYŐZTES: ${p.name}! Elfogyott az összes magyar kártyája!`;
        emitFR(r); return;
      }

      if (card.rank === 'VII') {
        const nextIdx = (r.turnIdx + 1) % r.players.length;
        r.players[nextIdx].hand.push(...drawHu(r, 2));
        r.lastMsg = `💥 VII-es! ${r.players[nextIdx].name} húzott +2 lapot és kimaradt!`;
        r.turnIdx = (r.turnIdx + 2) % r.players.length;
      } else if (card.rank === 'Ász') {
        r.lastMsg = `🚫 ÁSZ! A következő játékos kimarad!`;
        r.turnIdx = (r.turnIdx + 2) % r.players.length;
      } else {
        r.lastMsg = `🃏 ${p.name} lerakta: ${card.rank} (${r.activeSuit.toUpperCase()})!`;
        r.turnIdx = (r.turnIdx + 1) % r.players.length;
      }
      emitFR(r);
    });
    socket.on('fr:draw', () => {
      const r = frRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      p.hand.push(...drawHu(r, 1));
      r.lastMsg = `🃏 ${p.name} húzott 1 lapot.`;
      r.turnIdx = (r.turnIdx + 1) % r.players.length;
      emitFR(r);
    });
    function leave() {
      if (!cur) return; const r = frRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { frRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitFR(r);
    }
    socket.on('fr:leave', leave); socket.on('disconnect', leave);
  });
};
