// ============================================================================
// COMBAT & ACTION STRATEGY GAMES SERVER (3 mega-hits!)
//   8.  /bang       - 🤠 BANG! (Vadnyugati szerepes lövöldözős, 4-7 fő)
//   9.  /tokyo      - 🦖 KING OF TOKYO (Óriásszörnyek csatája, 2-6 fő)
//   10. /battleship - ⚓ TORPEDÓ PRO (10x10 Flotta + Radar + Szőnyegbombázás)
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

module.exports = function attachCombatGames(io) {
  // ==========================================================================
  // 8. 🤠 BANG! (/bang)
  // ==========================================================================
  const bgNsp = io.of('/bang');
  const bgRooms = new Map();

  function buildBangDeck() {
    return shuffle([
      ...Array(20).fill('bang'),
      ...Array(12).fill('missed'),
      ...Array(8).fill('beer'),
      ...Array(4).fill('stagecoach'),
      ...Array(3).fill('gatling'),
      ...Array(4).fill('panic'),
      ...Array(3).fill('saloon')
    ]);
  }

  function drawBang(room, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      if (!room.deck.length) room.deck = buildBangDeck();
      out.push(room.deck.pop());
    }
    return out;
  }

  function emitBG(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    room.players.forEach(p => {
      bgNsp.to(p.id).emit('bg:state', {
        code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
        bangUsed: room.bangUsed, lastMsg: room.lastMsg,
        myRole: p.role, myHand: p.hand,
        players: room.players.map(x => ({
          id: x.id, name: x.name, hp: x.hp, maxHp: x.maxHp, alive: x.alive, cards: x.hand.length,
          isHost: x.id === room.hostId,
          publicRole: (x.role === 'sheriff' || !x.alive || room.phase === 'gameover') ? x.role : null
        }))
      });
    });
  }

  function checkBangWin(room) {
    const sheriff = room.players.find(p => p.role === 'sheriff');
    const aliveOutlaws = room.players.filter(p => p.alive && p.role === 'outlaw');
    const aliveRenegade = room.players.filter(p => p.alive && p.role === 'renegade');
    const alive = room.players.filter(p => p.alive);

    if (sheriff && !sheriff.alive) {
      room.phase = 'gameover';
      if (alive.length === 1 && alive[0].role === 'renegade') {
        room.lastMsg = `👑 A RENEGÁT (${alive[0].name}) GYŐZÖTT! Mindenkit elintézett!`;
      } else {
        room.lastMsg = '🤠 A BANDITÁK GYŐZTEK! A Seriff elesett!';
      }
      emitBG(room); return true;
    }
    if (aliveOutlaws.length === 0 && aliveRenegade.length === 0) {
      room.phase = 'gameover';
      room.lastMsg = '⭐ A SERIFF ÉS A TÖRVÉNY GYŐZÖTT! Minden gonosztevő elbukott!';
      emitBG(room); return true;
    }
    return false;
  }

  function advanceBG(room) {
    if (checkBangWin(room)) return;
    do { room.turnIdx = (room.turnIdx + 1) % room.players.length; } while (!room.players[room.turnIdx].alive);
    const next = room.players[room.turnIdx];
    next.hand.push(...drawBang(room, 2));
    room.bangUsed = false;
    emitBG(room);
  }

  bgNsp.on('connection', socket => {
    let cur = null;
    socket.on('bg:create', ({ name }, cb) => {
      const code = genCode(bgRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, bangUsed: false, deck: [], lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), role: 'sheriff', hp: 5, maxHp: 5, alive: true, hand: [] }] };
      bgRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitBG(room);
    });
    socket.on('bg:join', ({ code, name }, cb) => {
      const r = bgRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 7) return cb && cb({ ok: false, error: 'Max 7 fő, vagy már fut!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), role: 'outlaw', hp: 4, maxHp: 4, alive: true, hand: [] });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitBG(r);
    });
    socket.on('bg:start', () => {
      const r = bgRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 3) return;
      const n = r.players.length;
      const rolePool = n === 3 ? ['sheriff', 'outlaw', 'renegade']
        : n === 4 ? ['sheriff', 'outlaw', 'outlaw', 'renegade']
        : n === 5 ? ['sheriff', 'deputy', 'outlaw', 'outlaw', 'renegade']
        : n === 6 ? ['sheriff', 'deputy', 'outlaw', 'outlaw', 'outlaw', 'renegade']
        : ['sheriff', 'deputy', 'deputy', 'outlaw', 'outlaw', 'outlaw', 'renegade'];
      const roles = shuffle(rolePool);
      r.deck = buildBangDeck();
      r.players.forEach((p, i) => {
        p.role = roles[i];
        p.maxHp = p.role === 'sheriff' ? 5 : 4;
        p.hp = p.maxHp;
        p.alive = true;
        p.hand = drawBang(r, p.maxHp);
      });
      r.turnIdx = r.players.findIndex(p => p.role === 'sheriff');
      r.players[r.turnIdx].hand.push(...drawBang(r, 2));
      r.bangUsed = false; r.phase = 'playing';
      r.lastMsg = `🤠 BANG! Elindult a párbaj! ⭐ ${r.players[r.turnIdx].name} a Seriff és ő kezd!`;
      emitBG(r);
    });
    socket.on('bg:play', ({ idx, targetId }) => {
      const r = bgRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      const card = p.hand[Number(idx)];
      if (!card || card === 'missed') return;
      if (card === 'bang') {
        if (r.bangUsed) return;
        const t = r.players.find(x => x.id === targetId && x.alive && x.id !== p.id);
        if (!t) return;
        p.hand.splice(Number(idx), 1);
        r.bangUsed = true;
        const mIdx = t.hand.indexOf('missed');
        if (mIdx >= 0) {
          t.hand.splice(mIdx, 1);
          r.lastMsg = `🛡️ ${p.name} rálőtt ${t.name}-ra, de NEM TALÁLT! (kivédve)`;
        } else {
          t.hp--;
          if (t.hp <= 0) { t.alive = false; r.lastMsg = `💀 BANG! ${p.name} lelőtte ${t.name}-t (${t.role.toUpperCase()})!`; }
          else r.lastMsg = `🔫 BANG! ${p.name} eltalálta ${t.name}-t (${t.hp} ❤️ maradt)!`;
        }
      } else if (card === 'beer') {
        if (p.hp >= p.maxHp) return;
        p.hand.splice(Number(idx), 1);
        p.hp++;
        r.lastMsg = `🍺 ${p.name} ivott egy sört (+1 ❤️)!`;
      } else if (card === 'stagecoach') {
        p.hand.splice(Number(idx), 1);
        p.hand.push(...drawBang(r, 2));
        r.lastMsg = `🏇 ${p.name} Postakocsival +2 lapot húzott!`;
      } else if (card === 'saloon') {
        p.hand.splice(Number(idx), 1);
        r.players.filter(x => x.alive && x.hp < x.maxHp).forEach(x => { x.hp++; });
        r.lastMsg = `🍻 ${p.name} meghívta a Szalont — mindenki +1 ❤️!`;
      } else if (card === 'gatling') {
        p.hand.splice(Number(idx), 1);
        const hits = [];
        r.players.filter(x => x.alive && x.id !== p.id).forEach(t => {
          const mIdx = t.hand.indexOf('missed');
          if (mIdx >= 0) t.hand.splice(mIdx, 1);
          else { t.hp--; if (t.hp <= 0) t.alive = false; hits.push(t.name); }
        });
        r.lastMsg = `💥 GATLING! ${p.name} mindenkit megszórt! Eltalálva: ${hits.length ? hits.join(', ') : 'senki (kivédték)!'}`;
      } else if (card === 'panic') {
        const t = r.players.find(x => x.id === targetId && x.alive && x.id !== p.id && x.hand.length > 0);
        if (!t) return;
        p.hand.splice(Number(idx), 1);
        const stolen = t.hand.splice(Math.floor(Math.random() * t.hand.length), 1)[0];
        p.hand.push(stolen);
        r.lastMsg = `💰 PÁNIK! ${p.name} ellopott 1 lapot ${t.name} kezéből!`;
      }
      if (!checkBangWin(r)) emitBG(r);
    });
    socket.on('bg:end_turn', () => {
      const r = bgRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      advanceBG(r);
    });
    function leave() {
      if (!cur) return; const r = bgRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { bgRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitBG(r);
    }
    socket.on('bg:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 9. 🦖 KING OF TOKYO (/tokyo)
  // ==========================================================================
  const tkNsp = io.of('/tokyo');
  const tkRooms = new Map();
  const TK_FACES = ['1', '2', '3', 'claw', 'energy', 'heart'];
  const TK_SHOP = [
    { id: 'nuke', name: '☢️ Atomcsapás (+3 GP)', cost: 4, vp: 3 },
    { id: 'heal', name: '💉 Szupergyógyítás (+3 ❤️)', cost: 3, heal: 3 },
    { id: 'roar', name: '🦖 Szörnyüvöltés (Mindenki -2 ❤️)', cost: 5, aoe: 2 },
    { id: 'vip',  name: '🏆 Tokió Trón (+2 GP +1 ❤️)', cost: 4, vp: 2, heal: 1 }
  ];

  function emitTK(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    tkNsp.to(room.code).emit('tk:state', {
      code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
      tokyoId: room.tokyoId, dice: room.dice, held: room.held, rollsLeft: room.rollsLeft,
      shop: TK_SHOP, lastMsg: room.lastMsg,
      players: room.players.map(p => ({
        id: p.id, name: p.name, hp: p.hp, vp: p.vp, energy: p.energy, alive: p.alive, isHost: p.id === room.hostId
      }))
    });
  }

  function advanceTK(room) {
    const goal = room.targetVp || 20;
    const alive = room.players.filter(p => p.alive);
    const vpWin = alive.find(p => p.vp >= goal);
    if (vpWin || alive.length <= 1) {
      room.phase = 'gameover';
      const w = vpWin || alive[0];
      room.lastMsg = `👑 TOKIÓ KIRÁLYA: ${w?.name || 'Senki'} (${w?.vp || 0} GP, ${w?.hp || 0} ❤️)!`;
      emitTK(room); return;
    }
    do { room.turnIdx = (room.turnIdx + 1) % room.players.length; } while (!room.players[room.turnIdx].alive);
    const next = room.players[room.turnIdx];
    if (room.tokyoId === next.id) {
      next.vp += 2;
      room.lastMsg = `🏙️ ${next.name} megtartotta Tokiót (+2 GP)!`;
      if (next.vp >= goal) { room.phase = 'gameover'; room.lastMsg = `👑 TOKIÓ KIRÁLYA: ${next.name} (${next.vp} GP)!`; emitTK(room); return; }
    }
    room.rollsLeft = 3;
    room.held = [false, false, false, false, false, false];
    room.dice = ['1', '2', '3', 'claw', 'energy', 'heart'];
    emitTK(room);
  }

  tkNsp.on('connection', socket => {
    let cur = null;
    socket.on('tk:create', ({ name }, cb) => {
      const code = genCode(tkRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, tokyoId: null, dice: [], held: [false,false,false,false,false,false], rollsLeft: 3, lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), hp: 10, vp: 0, energy: 0, alive: true }] };
      tkRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitTK(room);
    });
    socket.on('tk:join', ({ code, name }, cb) => {
      const r = tkRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 6) return cb && cb({ ok: false, error: 'Max 6 fő, vagy már fut!' });
      r.players.push({ id: socket.id, name: String(name || 'Szörny').trim().slice(0, 18), hp: 10, vp: 0, energy: 0, alive: true });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitTK(r);
    });
    socket.on('tk:start', ({ targetVp } = {}) => {
      const r = tkRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      const goal = [15, 20, 25].includes(Number(targetVp)) ? Number(targetVp) : (r.targetVp || 20);
      r.targetVp = goal;
      r.players.forEach(p => { p.hp = 10; p.vp = 0; p.energy = 0; p.alive = true; });
      r.tokyoId = null; r.turnIdx = 0; r.rollsLeft = 3;
      r.held = [false,false,false,false,false,false];
      r.dice = ['1','2','3','claw','energy','heart'];
      r.phase = 'playing';
      r.lastMsg = `🦖 KING OF TOKYO (${goal} GP-ig)! ${r.players[0].name} dob!`;
      emitTK(r);
    });
    socket.on('tk:toggle_hold', ({ idx }) => {
      const r = tkRooms.get(cur); if (!r || r.phase !== 'playing' || r.rollsLeft === 3) return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      const i = Number(idx); if (i >= 0 && i < 6) { r.held[i] = !r.held[i]; emitTK(r); }
    });
    socket.on('tk:roll', () => {
      const r = tkRooms.get(cur); if (!r || r.phase !== 'playing' || r.rollsLeft <= 0) return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      r.dice = r.dice.map((d, i) => r.held[i] ? d : TK_FACES[Math.floor(Math.random() * TK_FACES.length)]);
      r.rollsLeft--;
      r.lastMsg = `🎲 ${p.name} dobott! (${r.rollsLeft} újradobás maradt)`;
      emitTK(r);
    });
    socket.on('tk:resolve', () => {
      const r = tkRooms.get(cur); if (!r || r.phase !== 'playing' || r.rollsLeft === 3) return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      const cnt = f => r.dice.filter(d => d === f).length;
      let vpAdd = 0;
      ['1', '2', '3'].forEach(n => { const c = cnt(n); if (c >= 3) vpAdd += Number(n) + (c - 3); });
      const claws = cnt('claw'), eng = cnt('energy'), hearts = cnt('heart');
      p.vp += vpAdd;
      p.energy += eng;
      if (r.tokyoId !== p.id) p.hp = Math.min(10, p.hp + hearts);

      let msg = `🦖 ${p.name}: +${vpAdd} GP, +${eng}⚡${r.tokyoId !== p.id && hearts ? `, +${hearts}❤️` : ''}`;
      if (claws > 0) {
        if (!r.tokyoId) {
          r.tokyoId = p.id; p.vp += 1;
          msg += ` • 🏙️ ELFOGLALTA TOKIÓT (+1 GP)!`;
        } else if (r.tokyoId === p.id) {
          r.players.filter(x => x.alive && x.id !== p.id).forEach(x => { x.hp -= claws; if (x.hp <= 0) x.alive = false; });
          msg += ` • 🐾 Tokióból mindenki kapott -${claws}❤️!`;
        } else {
          const king = r.players.find(x => x.id === r.tokyoId);
          if (king) {
            king.hp -= claws;
            if (king.hp <= 0) { king.alive = false; r.tokyoId = p.id; p.vp += 1; msg += ` • 💥 ${king.name} KIESETT! ${p.name} lett Tokió Királya!`; }
            else { msg += ` • 🐾 ${king.name} kapott -${claws}❤️!`; }
          }
        }
      }
      r.lastMsg = msg;
      advanceTK(r);
    });
    socket.on('tk:buy', ({ cardId }) => {
      const r = tkRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      const card = TK_SHOP.find(c => c.id === cardId);
      if (!card || p.energy < card.cost) return;
      p.energy -= card.cost;
      if (card.vp) p.vp += card.vp;
      if (card.heal) p.hp = Math.min(10, p.hp + card.heal);
      if (card.aoe) r.players.filter(x => x.alive && x.id !== p.id).forEach(x => { x.hp -= card.aoe; if (x.hp <= 0) x.alive = false; });
      r.lastMsg = `⚡ ${p.name} aktiválta: ${card.name}!`;
      if (p.vp >= 20) { r.phase = 'gameover'; r.lastMsg = `👑 TOKIÓ KIRÁLYA: ${p.name} (${p.vp} GP)!`; }
      emitTK(r);
    });
    function leave() {
      if (!cur) return; const r = tkRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { tkRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitTK(r);
    }
    socket.on('tk:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 10. ⚓ TORPEDÓ PRO (/battleship)
  // ==========================================================================
  const bsNsp = io.of('/battleship');
  const bsRooms = new Map();

  function generateFleet() {
    const grid = Array.from({ length: 10 }, () => Array(10).fill(0));
    const lens = [5, 4, 3, 3, 2];
    lens.forEach((len, sIdx) => {
      let placed = false;
      for (let tries = 0; tries < 200 && !placed; tries++) {
        const horiz = Math.random() < 0.5;
        const r = Math.floor(Math.random() * (horiz ? 10 : 11 - len));
        const c = Math.floor(Math.random() * (horiz ? 11 - len : 10));
        let ok = true;
        for (let k = 0; k < len; k++) {
          if (grid[horiz ? r : r + k][horiz ? c + k : c] !== 0) { ok = false; break; }
        }
        if (ok) {
          for (let k = 0; k < len; k++) grid[horiz ? r : r + k][horiz ? c + k : c] = sIdx + 1;
          placed = true;
        }
      }
    });
    return grid;
  }

  function emitBS(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    room.players.forEach(p => {
      const opp = room.players.find(x => x.id !== p.id);
      bsNsp.to(p.id).emit('bs:state', {
        code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
        lastMsg: room.lastMsg,
        myGrid: p.grid, myHitsReceived: p.hitsReceived,
        radarLeft: p.radarLeft, salvoLeft: p.salvoLeft,
        oppShots: opp ? opp.hitsReceived : {},
        oppName: opp?.name || 'Ellenfél',
        players: room.players.map(x => ({ id: x.id, name: x.name, isHost: x.id === room.hostId }))
      });
    });
  }

  function allSunk(player) {
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        if (player.grid[r][c] > 0 && player.hitsReceived[`${r}-${c}`] !== 'hit') return false;
      }
    }
    return true;
  }

  bsNsp.on('connection', socket => {
    let cur = null;
    socket.on('bs:create', ({ name }, cb) => {
      const code = genCode(bsRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, lastMsg: '', players: [{ id: socket.id, name: String(name || 'Kapitány').trim().slice(0, 18), grid: generateFleet(), hitsReceived: {}, radarLeft: 1, salvoLeft: 1 }] };
      bsRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitBS(room);
    });
    socket.on('bs:join', ({ code, name }, cb) => {
      const r = bsRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.players.length >= 2) return cb && cb({ ok: false, error: 'A csata megtelt (2 kapitány) vagy nem található!' });
      r.players.push({ id: socket.id, name: String(name || 'Kapitány').trim().slice(0, 18), grid: generateFleet(), hitsReceived: {}, radarLeft: 1, salvoLeft: 1 });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitBS(r);
    });
    socket.on('bs:shuffle_fleet', () => {
      const r = bsRooms.get(cur); if (!r || r.phase !== 'lobby') return;
      const p = r.players.find(x => x.id === socket.id);
      if (p) { p.grid = generateFleet(); emitBS(r); }
    });
    socket.on('bs:start', () => {
      const r = bsRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.players.forEach(p => { p.hitsReceived = {}; p.radarLeft = 1; p.salvoLeft = 1; });
      r.turnIdx = 0; r.phase = 'playing';
      r.lastMsg = `⚓ TŰZPARANCS! ${r.players[0].name} lő először!`;
      emitBS(r);
    });
    socket.on('bs:fire', ({ r: row, c: col, weapon }) => {
      const room = bsRooms.get(cur); if (!room || room.phase !== 'playing') return;
      const shooter = room.players[room.turnIdx];
      if (!shooter || shooter.id !== socket.id) return;
      const opp = room.players.find(x => x.id !== shooter.id);
      if (!opp) return;
      const rr = Number(row), cc = Number(col);
      if (rr < 0 || rr > 9 || cc < 0 || cc > 9) return;

      if (weapon === 'radar' && shooter.radarLeft > 0) {
        shooter.radarLeft--;
        let found = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = rr + dr, nc = cc + dc;
            if (nr >= 0 && nr < 10 && nc >= 0 && nc < 10 && opp.grid[nr][nc] > 0) found++;
          }
        }
        room.lastMsg = `📡 RADAR (${rr + 1},${cc + 1} környéke): ${found} hajóelem észlelve a 3×3-as zónában!`;
        room.turnIdx = (room.turnIdx + 1) % 2;
        emitBS(room); return;
      }

      const targets = weapon === 'salvo' && shooter.salvoLeft > 0
        ? [[rr, cc], [rr, Math.min(9, cc + 1)], [rr, Math.max(0, cc - 1)]]
        : [[rr, cc]];
      if (weapon === 'salvo' && shooter.salvoLeft > 0) shooter.salvoLeft--;

      let hits = 0;
      targets.forEach(([tr, tc]) => {
        const key = `${tr}-${tc}`;
        if (!opp.hitsReceived[key]) {
          if (opp.grid[tr][tc] > 0) { opp.hitsReceived[key] = 'hit'; hits++; }
          else opp.hitsReceived[key] = 'miss';
        }
      });

      if (allSunk(opp)) {
        room.phase = 'gameover';
        room.lastMsg = `🏆 GYŐZELEM! ${shooter.name} elsüllyesztette ${opp.name} teljes flottáját!`;
      } else if (hits > 0) {
        room.lastMsg = `💥 TALÁLAT (${hits}×)! ${shooter.name} újra lőhet!`;
      } else {
        room.lastMsg = `🌊 MELLÉ! Most ${opp.name} lő!`;
        room.turnIdx = (room.turnIdx + 1) % 2;
      }
      emitBS(room);
    });
    function leave() {
      if (!cur) return; const r = bsRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { bsRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitBS(r);
    }
    socket.on('bs:leave', leave); socket.on('disconnect', leave);
  });
};
