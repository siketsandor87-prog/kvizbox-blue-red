// ============================================================================
// TIMELESS CLASSICS SERVER (6 iconic games!)
//   1. /ludo       - 🏃 Ki Nevet a Végén? (2-4 fő, 4 bábu, 6-os, kiütés)
//   2. /cluedo     - 🔍 Cluedo (Ki a Gyilkos?, 3-6 fő, gyanúsítás + cáfolat)
//   3. /scrabble   - 🔤 Scrabble Szókirakó (2-4 fő, 11x11 bónuszos tábla)
//   4. /chess      - ♟️ Sakk (2 fő, 8x8 szabályos lépések + 5 perces sakkóra)
//   5. /connect4   - 🔴🟡 Connect 4 (2 fő, 7x6 gravitációs amőba)
//   6. /mastermind - 🧩 Mastermind Kódtörő (1-20 fő egyidejű verseny)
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

const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#eab308'];

// Cluedo cards
const CLUE_SUSPECTS = ['🔴 Piros Professzor', '🟡 Mustár Ezredes', '🟢 Zöld Tisztelendő', '🔵 Páva Asszony', '🟣 Szilva Doktor', '⚪ Fehér Házvezetőnő'];
const CLUE_WEAPONS  = ['🔪 Tőr', '🔫 Revolver', '🕯️ Gyertyatartó', '🔧 Franciakulcs', '🪢 Kötél', '🏏 Ólomcső'];
const CLUE_ROOMS    = ['📚 Könyvtár', '🍳 Konyha', '🛋️ Szalon', '🎱 Biliárdterem', '🌿 Télikert', '🍽️ Ebédlő'];

// Scrabble Hungarian letter bag
const SCRABBLE_BAG = 'AAAAAAAAEEEEEEEEIIIIIIOOOOOOUUUUBBCCDDFGGHHJJKKLLLLMMMMNNNNNNPPPRRRRRSSSSSTTTTTTVVZZ';
const SCRABBLE_VAL = { A:1,E:1,I:1,O:1,U:2,N:1,R:1,S:1,T:1,L:1,K:2,M:2,B:2,D:2,G:2,P:2,V:3,C:4,F:4,H:3,J:4,Z:4 };

module.exports = function attachClassics2(io) {
  // ==========================================================================
  // 1. 🏃 KI NEVET A VÉGÉN? / LUDO (/ludo)
  // ==========================================================================
  const ldNsp = io.of('/ludo');
  const ldRooms = new Map();

  function emitLD(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    ldNsp.to(room.code).emit('ld:state', {
      code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
      dice: room.dice, hasRolled: room.hasRolled, lastMsg: room.lastMsg,
      players: room.players.map((p, idx) => ({
        id: p.id, name: p.name, color: p.color, slot: idx,
        pieces: p.pieces, // -1 = base, 0..39 = track steps taken, 40 = home!
        isHost: p.id === room.hostId
      }))
    });
  }

  function pieceTrackPos(slot, steps) {
    if (steps < 0 || steps >= 40) return -1;
    return (slot * 10 + steps) % 40;
  }

  function advanceLD(room) {
    room.turnIdx = (room.turnIdx + 1) % room.players.length;
    room.hasRolled = false;
    emitLD(room);
  }

  ldNsp.on('connection', socket => {
    let cur = null;
    socket.on('ld:create', ({ name }, cb) => {
      const code = genCode(ldRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, dice: 1, hasRolled: false, lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), color: COLORS[0], pieces: [-1, -1, -1, -1] }] };
      ldRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitLD(room);
    });
    socket.on('ld:join', ({ code, name }, cb) => {
      const r = ldRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 4) return cb && cb({ ok: false, error: 'Max 4 fő, vagy már fut!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), color: COLORS[r.players.length % 4], pieces: [-1, -1, -1, -1] });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitLD(r);
    });
    socket.on('ld:start', ({ fastStart } = {}) => {
      const r = ldRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      const fast = fastStart !== undefined ? Boolean(fastStart) : (r.fastStart !== undefined ? r.fastStart : true);
      r.fastStart = fast;
      r.players.forEach((p, i) => { p.color = COLORS[i % 4]; p.pieces = fast ? [0, -1, -1, -1] : [-1, -1, -1, -1]; });
      r.turnIdx = 0; r.hasRolled = false; r.phase = 'playing';
      r.lastMsg = `🏃 Ki Nevet a Végén elindult (${fast ? 'Gyors mód' : 'Klasszikus mód'})! ${r.players[0].name} dob!`;
      emitLD(r);
    });
    socket.on('ld:roll', () => {
      const r = ldRooms.get(cur); if (!r || r.phase !== 'playing' || r.hasRolled) return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      r.dice = Math.floor(Math.random() * 6) + 1;
      r.hasRolled = true;
      const canMove = p.pieces.some(st => (st === -1 && r.dice === 6) || (st >= 0 && st < 40 && st + r.dice <= 40));
      if (!canMove) {
        r.lastMsg = `🎲 ${p.name} dobott: ${r.dice} — nem tud lépni, következő jön!`;
        advanceLD(r);
      } else {
        r.lastMsg = `🎲 ${p.name} dobott: ${r.dice}! Kattints egy bábudra a lépéshez!`;
        emitLD(r);
      }
    });
    socket.on('ld:move', ({ pieceIdx }) => {
      const r = ldRooms.get(cur); if (!r || r.phase !== 'playing' || !r.hasRolled) return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      const i = Number(pieceIdx);
      const st = p.pieces[i];
      if (st === undefined || st === 40) return;
      if (st === -1) {
        if (r.dice !== 6) return;
        p.pieces[i] = 0;
        r.lastMsg = `🚀 ${p.name} kijött a bázisról egy új bábuval!`;
      } else {
        if (st + r.dice > 40) return;
        p.pieces[i] = st + r.dice;
        if (p.pieces[i] === 40) {
          r.lastMsg = `🏁 ${p.name} beért egy bábuval a CÉLBA!`;
        } else {
          // Check capture
          const myTrack = pieceTrackPos(r.turnIdx, p.pieces[i]);
          let hitName = '';
          r.players.forEach((op, opIdx) => {
            if (opIdx === r.turnIdx) return;
            op.pieces.forEach((ost, oi) => {
              if (ost >= 0 && ost < 40 && pieceTrackPos(opIdx, ost) === myTrack) {
                op.pieces[oi] = -1;
                hitName = op.name;
              }
            });
          });
          r.lastMsg = hitName ? `💥 KIÜTÉS! ${p.name} hazaküldte ${hitName} bábuját!` : `🏃 ${p.name} lépett ${r.dice}-t!`;
        }
      }
      if (p.pieces.every(x => x === 40)) {
        r.phase = 'gameover';
        r.lastMsg = `👑 GYŐZTES: ${p.name}! Mind a 4 bábuja célba ért!`;
        emitLD(r); return;
      }
      if (r.dice === 6) {
        r.hasRolled = false;
        r.lastMsg += ' 🎲 6-os miatt újra dobhat!';
        emitLD(r);
      } else {
        advanceLD(r);
      }
    });
    function leave() {
      if (!cur) return; const r = ldRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { ldRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitLD(r);
    }
    socket.on('ld:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 2. 🔍 CLUEDO (/cluedo)
  // ==========================================================================
  const clNsp = io.of('/cluedo');
  const clRooms = new Map();

  function emitCL(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    room.players.forEach(p => {
      clNsp.to(p.id).emit('cl:state', {
        code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
        suspects: CLUE_SUSPECTS, weapons: CLUE_WEAPONS, rooms: CLUE_ROOMS,
        myCards: p.cards, myClues: p.clues, lastMsg: room.lastMsg,
        solution: room.phase === 'gameover' ? room.solution : null,
        players: room.players.map(x => ({ id: x.id, name: x.name, alive: x.alive, isHost: x.id === room.hostId }))
      });
    });
  }

  function advanceCL(room) {
    const alive = room.players.filter(p => p.alive);
    if (!alive.length) {
      room.phase = 'gameover';
      room.lastMsg = `💀 Mindenki rosszul vádolt! A megoldás: ${room.solution.s} • ${room.solution.w} • ${room.solution.r}`;
      emitCL(room); return;
    }
    do { room.turnIdx = (room.turnIdx + 1) % room.players.length; } while (!room.players[room.turnIdx].alive);
    emitCL(room);
  }

  clNsp.on('connection', socket => {
    let cur = null;
    socket.on('cl:create', ({ name }, cb) => {
      const code = genCode(clRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, solution: null, lastMsg: '', players: [{ id: socket.id, name: String(name || 'Nyomozó').trim().slice(0, 18), alive: true, cards: [], clues: [] }] };
      clRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitCL(room);
    });
    socket.on('cl:join', ({ code, name }, cb) => {
      const r = clRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 6) return cb && cb({ ok: false, error: 'Max 6 nyomozó, vagy már fut!' });
      r.players.push({ id: socket.id, name: String(name || 'Nyomozó').trim().slice(0, 18), alive: true, cards: [], clues: [] });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitCL(r);
    });
    socket.on('cl:start', () => {
      const r = clRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      const s = CLUE_SUSPECTS[Math.floor(Math.random() * CLUE_SUSPECTS.length)];
      const w = CLUE_WEAPONS[Math.floor(Math.random() * CLUE_WEAPONS.length)];
      const rm = CLUE_ROOMS[Math.floor(Math.random() * CLUE_ROOMS.length)];
      r.solution = { s, w, r: rm };
      const rest = shuffle([
        ...CLUE_SUSPECTS.filter(x => x !== s),
        ...CLUE_WEAPONS.filter(x => x !== w),
        ...CLUE_ROOMS.filter(x => x !== rm)
      ]);
      r.players.forEach(p => { p.alive = true; p.cards = []; p.clues = []; });
      rest.forEach((card, i) => { r.players[i % r.players.length].cards.push(card); });
      r.turnIdx = 0; r.phase = 'playing';
      r.lastMsg = `🔍 Gyilkosság történt a kastélyban! ${r.players[0].name} kezdheti a gyanúsítást!`;
      emitCL(r);
    });
    socket.on('cl:suggest', ({ s, w, r: rm }) => {
      const room = clRooms.get(cur); if (!room || room.phase !== 'playing') return;
      const p = room.players[room.turnIdx]; if (!p || (p.id !== socket.id && room.hostId !== socket.id)) return;
      // Check clockwise for first player holding any of s, w, rm
      let refuter = null, shown = null;
      for (let step = 1; step < room.players.length; step++) {
        const cand = room.players[(room.turnIdx + step) % room.players.length];
        const match = cand.cards.find(c => c === s || c === w || c === rm);
        if (match) { refuter = cand; shown = match; break; }
      }
      if (refuter) {
        p.clues.push(`${refuter.name} megmutatta: ${shown}`);
        room.lastMsg = `🔎 ${p.name} gyanúsítása (${s}, ${w}, ${rm}) — ${refuter.name} CÁFOLTA (titkos lap megmutatva)!`;
      } else {
        p.clues.push(`SENKI sem tudta cáfolni: ${s} / ${w} / ${rm}!`);
        room.lastMsg = `😱 ${p.name} gyanúsítása (${s}, ${w}, ${rm}) — SENKI NEM TUDTA CÁFOLNI!`;
      }
      advanceCL(room);
    });
    socket.on('cl:accuse', ({ s, w, r: rm }) => {
      const room = clRooms.get(cur); if (!room || room.phase !== 'playing') return;
      const p = room.players[room.turnIdx]; if (!p || p.id !== socket.id) return;
      if (s === room.solution.s && w === room.solution.w && rm === room.solution.r) {
        room.phase = 'gameover';
        room.lastMsg = `🏆 ${p.name} MEGOLDOTTA A REJTÉLYT! Tettes: ${s} • ${w} • ${rm}!`;
        emitCL(room);
      } else {
        p.alive = false;
        room.lastMsg = `❌ ${p.name} tévesen vádolt és kiesett a nyomozásból!`;
        advanceCL(room);
      }
    });
    function leave() {
      if (!cur) return; const r = clRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { clRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitCL(r);
    }
    socket.on('cl:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 3. 🔤 SCRABBLE (/scrabble)
  // ==========================================================================
  const scNsp = io.of('/scrabble');
  const scRooms = new Map();

  function drawTiles(bag, n) {
    const out = [];
    for (let i = 0; i < n && bag.length; i++) out.push(bag.pop());
    return out;
  }

  function emitSC(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    room.players.forEach(p => {
      scNsp.to(p.id).emit('sc:state', {
        code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
        board: room.board, bagLeft: room.bag.length, lastMsg: room.lastMsg,
        myRack: p.rack,
        players: room.players.map(x => ({ id: x.id, name: x.name, score: x.score, isHost: x.id === room.hostId }))
      });
    });
  }

  scNsp.on('connection', socket => {
    let cur = null;
    socket.on('sc:create', ({ name }, cb) => {
      const code = genCode(scRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, board: [], bag: [], lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), score: 0, rack: [] }] };
      scRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitSC(room);
    });
    socket.on('sc:join', ({ code, name }, cb) => {
      const r = scRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 4) return cb && cb({ ok: false, error: 'Max 4 fő, vagy már fut!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), score: 0, rack: [] });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitSC(r);
    });
    socket.on('sc:start', () => {
      const r = scRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.board = Array.from({ length: 11 }, () => Array(11).fill(''));
      r.bag = shuffle(SCRABBLE_BAG.split(''));
      r.players.forEach(p => { p.score = 0; p.rack = drawTiles(r.bag, 7); });
      r.turnIdx = 0; r.phase = 'playing';
      r.lastMsg = `🔤 Scrabble elindult! ${r.players[0].name} rakja ki az első szót a középső ⭐ mezőre!`;
      emitSC(r);
    });
    socket.on('sc:place', ({ placements }) => {
      const r = scRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      if (!Array.isArray(placements) || !placements.length) return;
      let pts = 0;
      const usedLetters = [];
      for (const pl of placements) {
        const rr = Number(pl.r), cc = Number(pl.c), ch = String(pl.ch || '').toUpperCase();
        if (rr < 0 || rr >= 11 || cc < 0 || cc >= 11 || r.board[rr][cc]) return;
        const ri = p.rack.indexOf(ch);
        if (ri < 0) return;
        p.rack.splice(ri, 1);
        usedLetters.push({ rr, cc, ch });
      }
      let mult = 1;
      usedLetters.forEach(({ rr, cc, ch }) => {
        r.board[rr][cc] = ch;
        const isDW = (rr === 5 && cc === 5) || (rr === cc && (rr === 1 || rr === 9)) || (rr + cc === 10 && (rr === 1 || rr === 9));
        const isTW = (rr === 0 || rr === 10) && (cc === 0 || cc === 10);
        pts += (SCRABBLE_VAL[ch] || 1);
        if (isDW) mult *= 2;
        if (isTW) mult *= 3;
      });
      const totalPts = pts * mult + (usedLetters.length >= 7 ? 30 : 0);
      p.score += totalPts;
      p.rack.push(...drawTiles(r.bag, 7 - p.rack.length));
      r.lastMsg = `🔤 ${p.name} kirakott ${usedLetters.length} betűt (+${totalPts} pont)!`;
      r.turnIdx = (r.turnIdx + 1) % r.players.length;
      if (!r.bag.length && p.rack.length === 0) {
        r.phase = 'gameover';
        const top = [...r.players].sort((a, b) => b.score - a.score);
        r.lastMsg = `🏆 SCRABBLE GYŐZTES: ${top[0].name} (${top[0].score} pont)!`;
      }
      emitSC(r);
    });
    socket.on('sc:pass', () => {
      const r = scRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      // Swap up to 2 tiles on pass
      if (r.bag.length >= 2 && p.rack.length >= 2) {
        r.bag.unshift(p.rack.pop(), p.rack.pop());
        r.bag = shuffle(r.bag);
        p.rack.push(...drawTiles(r.bag, 2));
      }
      r.lastMsg = `⏭️ ${p.name} passzolt (és cserélt 2 betűt).`;
      r.turnIdx = (r.turnIdx + 1) % r.players.length;
      emitSC(r);
    });
    function leave() {
      if (!cur) return; const r = scRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { scRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitSC(r);
    }
    socket.on('sc:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 4. ♟️ SAKK / CHESS (/chess)
  // ==========================================================================
  const chsNsp = io.of('/chess');
  const chsRooms = new Map();

  function initialChessBoard() {
    return [
      ['bR','bN','bB','bQ','bK','bB','bN','bR'],
      ['bP','bP','bP','bP','bP','bP','bP','bP'],
      ['','','','','','','',''],
      ['','','','','','','',''],
      ['','','','','','','',''],
      ['','','','','','','',''],
      ['wP','wP','wP','wP','wP','wP','wP','wP'],
      ['wR','wN','wB','wQ','wK','wB','wN','wR']
    ];
  }

  function isLegalChessMove(b, r1, c1, r2, c2, color) {
    const p = b[r1]?.[c1];
    if (!p || p[0] !== color) return false;
    const target = b[r2]?.[c2];
    if (target && target[0] === color) return false;
    const dr = r2 - r1, dc = c2 - c1, adr = Math.abs(dr), adc = Math.abs(dc);
    const type = p[1];
    const clearPath = () => {
      const sr = Math.sign(dr), sc = Math.sign(dc);
      let r = r1 + sr, c = c1 + sc;
      while (r !== r2 || c !== c2) {
        if (b[r][c]) return false;
        r += sr; c += sc;
      }
      return true;
    };
    if (type === 'P') {
      const dir = color === 'w' ? -1 : 1;
      const startRow = color === 'w' ? 6 : 1;
      if (dc === 0 && dr === dir && !target) return true;
      if (dc === 0 && r1 === startRow && dr === 2 * dir && !target && !b[r1 + dir][c1]) return true;
      if (adc === 1 && dr === dir && target && target[0] !== color) return true;
      return false;
    }
    if (type === 'R') return (dr === 0 || dc === 0) && clearPath();
    if (type === 'B') return adr === adc && clearPath();
    if (type === 'Q') return (dr === 0 || dc === 0 || adr === adc) && clearPath();
    if (type === 'N') return (adr === 2 && adc === 1) || (adr === 1 && adc === 2);
    if (type === 'K') return adr <= 1 && adc <= 1 && (adr + adc > 0);
    return false;
  }

  function stopChessClock(r) { if (r.timer) { clearInterval(r.timer); r.timer = null; } }

  function emitCHS(room) {
    chsNsp.to(room.code).emit('chs:state', {
      code: room.code, phase: room.phase, turn: room.turn, board: room.board,
      wTime: room.wTime, bTime: room.bTime, lastMsg: room.lastMsg,
      players: room.players.map(p => ({ id: p.id, name: p.name, color: p.color, isHost: p.id === room.hostId }))
    });
  }

  chsNsp.on('connection', socket => {
    let cur = null;
    socket.on('chs:create', ({ name }, cb) => {
      const code = genCode(chsRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turn: 'w', board: initialChessBoard(), wTime: 300, bTime: 300, timer: null, lastMsg: '', players: [{ id: socket.id, name: String(name || 'Fehér').trim().slice(0, 18), color: 'w' }] };
      chsRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitCHS(room);
    });
    socket.on('chs:join', ({ code, name }, cb) => {
      const r = chsRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.players.length >= 2) return cb && cb({ ok: false, error: 'A sakkasztal megtelt (2 fő)!' });
      r.players.push({ id: socket.id, name: String(name || 'Fekete').trim().slice(0, 18), color: 'b' });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitCHS(r);
    });
    socket.on('chs:start', ({ minutes } = {}) => {
      const r = chsRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      stopChessClock(r);
      const mins = [3, 5, 10].includes(Number(minutes)) ? Number(minutes) : (r.minutes || 5);
      r.minutes = mins;
      r.board = initialChessBoard(); r.turn = 'w'; r.wTime = mins * 60; r.bTime = mins * 60; r.phase = 'playing';
      r.lastMsg = `♟️ Villámsakk (${mins}-${mins} perc) elindult! Fehér (${r.players[0].name}) lép!`;
      emitCHS(r);
      r.timer = setInterval(() => {
        if (r.phase !== 'playing') { stopChessClock(r); return; }
        if (r.turn === 'w') { r.wTime--; if (r.wTime <= 0) { stopChessClock(r); r.phase = 'gameover'; r.lastMsg = `⏱️ Fehér ideje lejárt! 👑 Fekete (${r.players[1]?.name}) NYERT!`; } }
        else { r.bTime--; if (r.bTime <= 0) { stopChessClock(r); r.phase = 'gameover'; r.lastMsg = `⏱️ Fekete ideje lejárt! 👑 Fehér (${r.players[0]?.name}) NYERT!`; } }
        emitCHS(r);
      }, 1000);
    });
    socket.on('chs:move', ({ r1, c1, r2, c2 }) => {
      const r = chsRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players.find(x => x.id === socket.id);
      if (!p || p.color !== r.turn) return;
      if (!isLegalChessMove(r.board, r1, c1, r2, c2, p.color)) return;
      const captured = r.board[r2][c2];
      let piece = r.board[r1][c1];
      // Pawn promotion to Queen
      if (piece === 'wP' && r2 === 0) piece = 'wQ';
      if (piece === 'bP' && r2 === 7) piece = 'bQ';
      r.board[r2][c2] = piece;
      r.board[r1][c1] = '';
      if (captured === 'wK' || captured === 'bK') {
        stopChessClock(r);
        r.phase = 'gameover';
        r.lastMsg = `👑 SAKK-MATT! ${p.name} leütötte az ellenséges Királyt!`;
      } else {
        r.turn = r.turn === 'w' ? 'b' : 'w';
        r.lastMsg = `${p.color === 'w' ? '⬜ Fehér' : '⬛ Fekete'} lépett! Most ${r.turn === 'w' ? 'Fehér' : 'Fekete'} következik.`;
      }
      emitCHS(r);
    });
    function leave() {
      if (!cur) return; const r = chsRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { stopChessClock(r); chsRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitCHS(r);
    }
    socket.on('chs:resign', () => {
      const r = chsRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players.find(x => x.id === socket.id); if (!p) return;
      const opp = r.players.find(x => x.id !== socket.id);
      stopChessClock(r);
      r.phase = 'gameover';
      r.lastMsg = `🏳️ ${p.name} feladta! 👑 GYŐZTES: ${opp?.name || 'Ellenfél'}!`;
      emitCHS(r);
    });
    socket.on('chs:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 5. 🔴🟡 CONNECT 4 (/connect4)
  // ==========================================================================
  const c4Nsp = io.of('/connect4');
  const c4Rooms = new Map();

  function checkC4Win(g, color) {
    const dirs = [[0,1],[1,0],[1,1],[1,-1]];
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 7; c++) {
        if (g[r][c] !== color) continue;
        for (const [dr, dc] of dirs) {
          if ([1,2,3].every(k => g[r + dr*k]?.[c + dc*k] === color)) return true;
        }
      }
    }
    return false;
  }

  function emitC4(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    c4Nsp.to(room.code).emit('c4:state', {
      code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
      grid: room.grid, lastMsg: room.lastMsg,
      players: room.players.map(p => ({ id: p.id, name: p.name, color: p.color, wins: p.wins, isHost: p.id === room.hostId }))
    });
  }

  c4Nsp.on('connection', socket => {
    let cur = null;
    socket.on('c4:create', ({ name }, cb) => {
      const code = genCode(c4Rooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, grid: Array.from({ length: 6 }, () => Array(7).fill(0)), lastMsg: '', players: [{ id: socket.id, name: String(name || 'Piros').trim().slice(0, 18), color: 1, wins: 0 }] };
      c4Rooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitC4(room);
    });
    socket.on('c4:join', ({ code, name }, cb) => {
      const r = c4Rooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.players.length >= 2) return cb && cb({ ok: false, error: 'A pálya megtelt (2 fő)!' });
      r.players.push({ id: socket.id, name: String(name || 'Sárga').trim().slice(0, 18), color: 2, wins: 0 });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitC4(r);
    });
    socket.on('c4:start', () => {
      const r = c4Rooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.grid = Array.from({ length: 6 }, () => Array(7).fill(0));
      r.turnIdx = 0; r.phase = 'playing';
      r.lastMsg = `🔴 ${r.players[0].name} dobja be az első korongot!`;
      emitC4(r);
    });
    socket.on('c4:drop', ({ col }) => {
      const r = c4Rooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      const c = Number(col); if (c < 0 || c > 6) return;
      let row = -1;
      for (let rr = 5; rr >= 0; rr--) { if (r.grid[rr][c] === 0) { row = rr; break; } }
      if (row < 0) return;
      r.grid[row][c] = p.color;
      if (checkC4Win(r.grid, p.color)) {
        p.wins++; r.phase = 'gameover';
        r.lastMsg = `👑 4 EGY SORBAN! ${p.name} NYERT!`;
      } else if (r.grid[0].every(v => v !== 0)) {
        r.phase = 'gameover'; r.lastMsg = '🤝 DÖNTETLEN! Betelt a tábla!';
      } else {
        r.turnIdx = (r.turnIdx + 1) % 2;
        r.lastMsg = `${r.turnIdx === 0 ? '🔴' : '🟡'} ${r.players[r.turnIdx].name} jön!`;
      }
      emitC4(r);
    });
    function leave() {
      if (!cur) return; const r = c4Rooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { c4Rooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitC4(r);
    }
    socket.on('c4:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 6. 🧩 MASTERMIND (/mastermind)
  // ==========================================================================
  const mmNsp = io.of('/mastermind');
  const mmRooms = new Map();
  const MM_COLORS = ['🔴', '🔵', '🟢', '🟡', '🟣', '🟠'];

  function evalMM(secret, guess) {
    let black = 0, white = 0;
    const sRem = [], gRem = [];
    for (let i = 0; i < 4; i++) {
      if (secret[i] === guess[i]) black++;
      else { sRem.push(secret[i]); gRem.push(guess[i]); }
    }
    gRem.forEach(g => {
      const idx = sRem.indexOf(g);
      if (idx >= 0) { white++; sRem.splice(idx, 1); }
    });
    return { black, white };
  }

  function emitMM(room) {
    room.players.forEach(p => {
      mmNsp.to(p.id).emit('mm2:state', {
        code: room.code, phase: room.phase, colors: MM_COLORS,
        myHistory: p.history, lastMsg: room.lastMsg,
        secret: room.phase === 'gameover' ? room.secret : null,
        players: room.players.map(x => ({
          id: x.id, name: x.name, tries: x.history.length, solved: x.solved, wins: x.wins, isHost: x.id === room.hostId
        }))
      });
    });
  }

  mmNsp.on('connection', socket => {
    let cur = null;
    socket.on('mm2:create', ({ name }, cb) => {
      const code = genCode(mmRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', secret: [], lastMsg: '', players: [{ id: socket.id, name: String(name || 'Kódtörő').trim().slice(0, 18), history: [], solved: false, wins: 0 }] };
      mmRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitMM(room);
    });
    socket.on('mm2:join', ({ code, name }, cb) => {
      const r = mmRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      r.players.push({ id: socket.id, name: String(name || 'Kódtörő').trim().slice(0, 18), history: [], solved: false, wins: 0 });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitMM(r);
    });
    socket.on('mm2:start', () => {
      const r = mmRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      r.secret = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6));
      r.players.forEach(p => { p.history = []; p.solved = false; });
      r.phase = 'playing';
      r.lastMsg = '🧩 Új 4 színű titkos kód generálva! Ki töri fel leghamarabb? (⚫ = jó hely, ⚪ = jó szín, rossz hely)';
      emitMM(r);
    });
    socket.on('mm2:guess', ({ guess }) => {
      const r = mmRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players.find(x => x.id === socket.id);
      if (!p || p.solved || !Array.isArray(guess) || guess.length !== 4) return;
      const clean = guess.map(x => Math.max(0, Math.min(5, Number(x) || 0)));
      const res = evalMM(r.secret, clean);
      p.history.push({ guess: clean, ...res });
      if (res.black === 4) {
        p.solved = true; p.wins++;
        r.phase = 'gameover';
        r.lastMsg = `🏆 ${p.name} FELTÖRTE A KÓDOT ${p.history.length} tippből! Kód: ${r.secret.map(i => MM_COLORS[i]).join('')}`;
      }
      emitMM(r);
    });
    function leave() {
      if (!cur) return; const r = mmRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { mmRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitMM(r);
    }
    socket.on('mm2:leave', leave); socket.on('disconnect', leave);
  });
};
