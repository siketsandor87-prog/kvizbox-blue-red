// ============================================================================
// DEEP STRATEGY BOARD GAMES SERVER (4 mega-hit classics!)
//   1. /monopoly - 🎩 Magyar Ingatlanbáró (24 mezős tábla, házak, börtön, kártyák)
//   2. /catan    - 🏝️ Catan Telepesei (19 hatszög, 5 nyersanyag, falu/város/rabló)
//   3. /ttr      - 🚂 Ticket to Ride (Európa vasút, színes kártyák, titkos célok)
//   4. /risk     - 🌍 Rizikó (6 kontinens, 18 terület, toborzás, kockás csata)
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

const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#f97316'];

// ---------------- 1. 🎩 MONOPOLY BOARD (24 Hungarian tiles) ----------------
const MONO_TILES = [
  { id: 0,  name: 'START (+200M)',      type: 'start' },
  { id: 1,  name: 'Miskolc',            type: 'prop', group: '#92400e', price: 60,  rent: 12, houseCost: 50 },
  { id: 2,  name: 'Szerencse ❓',        type: 'chance' },
  { id: 3,  name: 'Nyíregyháza',        type: 'prop', group: '#92400e', price: 80,  rent: 16, houseCost: 50 },
  { id: 4,  name: 'Adó (-100M) 💸',      type: 'tax', amount: 100 },
  { id: 5,  name: 'Keleti Pályaudvar 🚂', type: 'rail', group: '#64748b', price: 200, rent: 45 },
  { id: 6,  name: 'Eger',               type: 'prop', group: '#0ea5e9', price: 100, rent: 22, houseCost: 50 },
  { id: 7,  name: 'Pécs',               type: 'prop', group: '#0ea5e9', price: 120, rent: 26, houseCost: 50 },
  { id: 8,  name: 'BÖRTÖN (Látogató)',  type: 'jail' },
  { id: 9,  name: 'Szeged',             type: 'prop', group: '#ec4899', price: 140, rent: 32, houseCost: 100 },
  { id: 10, name: 'Debrecen',           type: 'prop', group: '#ec4899', price: 160, rent: 36, houseCost: 100 },
  { id: 11, name: 'Nyugati Pályaudvar 🚂', type: 'rail', group: '#64748b', price: 200, rent: 45 },
  { id: 12, name: 'INGYEN PARKOLÓ 🅿️',  type: 'free' },
  { id: 13, name: 'Győr',               type: 'prop', group: '#f97316', price: 180, rent: 42, houseCost: 100 },
  { id: 14, name: 'Szerencse ❓',        type: 'chance' },
  { id: 15, name: 'Sopron',             type: 'prop', group: '#f97316', price: 200, rent: 46, houseCost: 100 },
  { id: 16, name: 'Siófok',             type: 'prop', group: '#ef4444', price: 220, rent: 52, houseCost: 150 },
  { id: 17, name: 'Balatonfüred',       type: 'prop', group: '#ef4444', price: 240, rent: 58, houseCost: 150 },
  { id: 18, name: 'IRÁNY A BÖRTÖN! 🚓',  type: 'gotojail' },
  { id: 19, name: 'Szentendre',         type: 'prop', group: '#22c55e', price: 260, rent: 64, houseCost: 150 },
  { id: 20, name: 'Andrássy út',        type: 'prop', group: '#22c55e', price: 300, rent: 75, houseCost: 200 },
  { id: 21, name: 'Luxusadó (-150M) 💎', type: 'tax', amount: 150 },
  { id: 22, name: 'Budai Várnegyed',    type: 'prop', group: '#2563eb', price: 350, rent: 90, houseCost: 200 },
  { id: 23, name: 'Rózsadomb 👑',        type: 'prop', group: '#2563eb', price: 400, rent: 110, houseCost: 200 }
];

const MONO_CHANCE = [
  { msg: '🎉 Lottónyeremény! Kapsz +150M Ft-ot!', delta: 150 },
  { msg: '💸 Gyorshajtási bírság! Fizetsz -80M Ft-ot!', delta: -80 },
  { msg: '🎁 Születésnapi ajándék! Kapsz +100M Ft-ot!', delta: 100 },
  { msg: '🔧 Házfelújítás! Fizetsz -100M Ft-ot!', delta: -100 },
  { msg: '📈 Tőzsdei osztalék! Kapsz +120M Ft-ot!', delta: 120 },
  { msg: '🚓 NAV ellenőrzés! Irány a Börtön!', jail: true },
  { msg: '🚀 Ugorj a START mezőre (+200M Ft)!', goto: 0 }
];

// ---------------- 2. 🏝️ CATAN HEXES (19 hexes) ----------------
const CATAN_RES = [
  'wood', 'wood', 'wood', 'wood',
  'brick', 'brick', 'brick',
  'wheat', 'wheat', 'wheat', 'wheat',
  'sheep', 'sheep', 'sheep', 'sheep',
  'ore', 'ore', 'ore',
  'desert'
];
const CATAN_NUMS = [5, 2, 6, 3, 8, 10, 9, 12, 11, 4, 8, 10, 9, 4, 5, 6, 3, 11];

// ---------------- 3. 🚂 TICKET TO RIDE EUROPE (12 cities, 18 routes) ----------------
const TTR_ROUTES = [
  { id: 0,  a: 'Budapest', b: 'Bécs',      color: 'red',    len: 2 },
  { id: 1,  a: 'Budapest', b: 'Zágráb',    color: 'blue',   len: 2 },
  { id: 2,  a: 'Budapest', b: 'Bukarest',  color: 'yellow', len: 4 },
  { id: 3,  a: 'Budapest', b: 'Varsó',     color: 'green',  len: 3 },
  { id: 4,  a: 'Bécs',     b: 'Prága',     color: 'green',  len: 2 },
  { id: 5,  a: 'Bécs',     b: 'Velence',   color: 'yellow', len: 3 },
  { id: 6,  a: 'Prága',    b: 'Berlin',    color: 'blue',   len: 2 },
  { id: 7,  a: 'Prága',    b: 'Varsó',     color: 'red',    len: 3 },
  { id: 8,  a: 'Berlin',   b: 'Varsó',     color: 'yellow', len: 3 },
  { id: 9,  a: 'Berlin',   b: 'Párizs',    color: 'red',    len: 4 },
  { id: 10, a: 'Berlin',   b: 'Amszterdam',color: 'green',  len: 3 },
  { id: 11, a: 'Amszterdam', b: 'Párizs',  color: 'yellow', len: 2 },
  { id: 12, a: 'Amszterdam', b: 'London',  color: 'blue',   len: 2 },
  { id: 13, a: 'London',   b: 'Párizs',    color: 'green',  len: 2 },
  { id: 14, a: 'Párizs',   b: 'Velence',   color: 'blue',   len: 4 },
  { id: 15, a: 'Velence',  b: 'Róma',      color: 'red',    len: 2 },
  { id: 16, a: 'Velence',  b: 'Zágráb',    color: 'green',  len: 2 },
  { id: 17, a: 'Zágráb',   b: 'Bukarest',  color: 'red',    len: 4 }
];
const TTR_TICKETS = [
  { a: 'Budapest', b: 'London', pts: 12 },
  { a: 'Budapest', b: 'Róma', pts: 9 },
  { a: 'Budapest', b: 'Párizs', pts: 10 },
  { a: 'Bécs', b: 'Bukarest', pts: 8 },
  { a: 'Berlin', b: 'Róma', pts: 11 },
  { a: 'Varsó', b: 'Velence', pts: 9 },
  { a: 'London', b: 'Prága', pts: 10 },
  { a: 'Amszterdam', b: 'Zágráb', pts: 11 },
  { a: 'Párizs', b: 'Varsó', pts: 10 },
  { a: 'Róma', b: 'Bukarest', pts: 11 }
];
const TTR_LEN_PTS = { 2: 2, 3: 4, 4: 7 };

// ---------------- 4. 🌍 RISK WORLD MAP (18 territories, 6 continents) ----------------
const RISK_TERRS = [
  { id: 'na1', name: 'Alaszka & Kanada', cont: 'Észak-Amerika', nb: ['na2', 'na3', 'as3'] },
  { id: 'na2', name: 'USA',              cont: 'Észak-Amerika', nb: ['na1', 'na3', 'sa1'] },
  { id: 'na3', name: 'Grönland',         cont: 'Észak-Amerika', nb: ['na1', 'na2', 'eu1'] },
  { id: 'sa1', name: 'Brazília',         cont: 'Dél-Amerika',   nb: ['na2', 'sa2', 'af1'] },
  { id: 'sa2', name: 'Argentína',        cont: 'Dél-Amerika',   nb: ['sa1'] },
  { id: 'eu1', name: 'Nyugat-Európa',    cont: 'Európa',        nb: ['na3', 'eu2', 'eu3', 'af1'] },
  { id: 'eu2', name: 'Közép-Európa',     cont: 'Európa',        nb: ['eu1', 'eu3', 'af2'] },
  { id: 'eu3', name: 'Kelet-Európa',     cont: 'Európa',        nb: ['eu1', 'eu2', 'as1', 'as2'] },
  { id: 'af1', name: 'Észak-Afrika',     cont: 'Afrika',        nb: ['sa1', 'eu1', 'af2', 'af3'] },
  { id: 'af2', name: 'Egyiptom',         cont: 'Afrika',        nb: ['eu2', 'af1', 'af3', 'as2'] },
  { id: 'af3', name: 'Dél-Afrika',       cont: 'Afrika',        nb: ['af1', 'af2'] },
  { id: 'as1', name: 'Oroszország',      cont: 'Ázsia',         nb: ['eu3', 'as2', 'as3', 'as4'] },
  { id: 'as2', name: 'Közel-Kelet',      cont: 'Ázsia',         nb: ['eu3', 'af2', 'as1', 'as4'] },
  { id: 'as3', name: 'Szibéria & Japán', cont: 'Ázsia',         nb: ['na1', 'as1', 'as4'] },
  { id: 'as4', name: 'India & Kína',     cont: 'Ázsia',         nb: ['as1', 'as2', 'as3', 'au1'] },
  { id: 'au1', name: 'Indonézia',        cont: 'Ausztrália',    nb: ['as4', 'au2', 'au3'] },
  { id: 'au2', name: 'Nyugat-Ausztrália',cont: 'Ausztrália',    nb: ['au1', 'au3'] },
  { id: 'au3', name: 'Kelet-Ausztrália', cont: 'Ausztrália',    nb: ['au1', 'au2'] }
];
const RISK_CONT_BONUS = { 'Észak-Amerika': 3, 'Dél-Amerika': 2, 'Európa': 3, 'Afrika': 3, 'Ázsia': 5, 'Ausztrália': 2 };

module.exports = function attachBoardGames(io) {
  // ==========================================================================
  // 1. 🎩 MONOPOLY (/monopoly)
  // ==========================================================================
  const mnNsp = io.of('/monopoly');
  const mnRooms = new Map();

  function emitMN(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    mnNsp.to(room.code).emit('mn:state', {
      code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
      hasRolled: room.hasRolled, lastDice: room.lastDice, lastMsg: room.lastMsg,
      tiles: MONO_TILES.map(t => ({
        ...t,
        ownerId: room.owners[t.id] || null,
        ownerColor: room.players.find(p => p.id === room.owners[t.id])?.color || null,
        houses: room.houses[t.id] || 0
      })),
      players: room.players.map(p => ({
        id: p.id, name: p.name, color: p.color, money: p.money, pos: p.pos,
        jail: p.jail, bankrupt: p.bankrupt, isHost: p.id === room.hostId
      }))
    });
  }

  function advanceMN(room) {
    const alive = room.players.filter(p => !p.bankrupt);
    if (alive.length <= 1) {
      room.phase = 'gameover';
      room.lastMsg = `👑 INGATLANBÁRÓ GYŐZTES: ${alive[0]?.name || 'Senki'} (${alive[0]?.money || 0}M Ft)!`;
      emitMN(room); return;
    }
    do { room.turnIdx = (room.turnIdx + 1) % room.players.length; } while (room.players[room.turnIdx].bankrupt);
    room.hasRolled = false;
    emitMN(room);
  }

  mnNsp.on('connection', socket => {
    let cur = null;
    socket.on('mn:create', ({ name }, cb) => {
      const code = genCode(mnRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, hasRolled: false, lastDice: [1, 1], lastMsg: '', owners: {}, houses: {}, players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), color: COLORS[0], money: 1500, pos: 0, jail: 0, bankrupt: false }] };
      mnRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitMN(room);
    });
    socket.on('mn:join', ({ code, name }, cb) => {
      const r = mnRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 6) return cb && cb({ ok: false, error: 'Nem lehet csatlakozni (max 6 fő)!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), color: COLORS[r.players.length % COLORS.length], money: 1500, pos: 0, jail: 0, bankrupt: false });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitMN(r);
    });
    socket.on('mn:start', ({ startMoney } = {}) => {
      const r = mnRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      const cash = [1000, 1500, 2500].includes(Number(startMoney)) ? Number(startMoney) : (r.startMoney || 1500);
      r.startMoney = cash;
      r.owners = {}; r.houses = {}; r.turnIdx = 0; r.hasRolled = false; r.phase = 'playing';
      r.players.forEach((p, i) => { p.money = cash; p.pos = 0; p.jail = 0; p.bankrupt = false; p.color = COLORS[i % COLORS.length]; });
      r.lastMsg = `🎩 Indul a Magyar Ingatlanbáró (${cash}M Ft kezdőtőke)! ${r.players[0].name} dob!`;
      emitMN(r);
    });
    socket.on('mn:roll', () => {
      const r = mnRooms.get(cur); if (!r || r.phase !== 'playing' || r.hasRolled) return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      const d1 = Math.floor(Math.random() * 6) + 1, d2 = Math.floor(Math.random() * 6) + 1;
      r.lastDice = [d1, d2];
      r.hasRolled = true;

      if (p.jail > 0) {
        if (d1 === d2) {
          p.jail = 0;
          r.lastMsg = `🎲 Dupla (${d1}+${d2})! ${p.name} kiszabadult a börtönből!`;
        } else {
          p.jail--;
          r.lastMsg = `⛓️ ${p.name} börtönben van (${d1}+${d2}), még ${p.jail} kör!`;
          emitMN(r); return;
        }
      }

      const oldPos = p.pos;
      p.pos = (p.pos + d1 + d2) % MONO_TILES.length;
      let msg = `🎲 ${p.name} dobott: ${d1}+${d2}=${d1 + d2} → ${MONO_TILES[p.pos].name}. `;
      if (p.pos < oldPos) { p.money += 200; msg += '💰 +200M START! '; }

      const tile = MONO_TILES[p.pos];
      if (tile.type === 'tax') {
        p.money -= tile.amount; msg += `💸 -${tile.amount}M adó!`;
      } else if (tile.type === 'gotojail') {
        p.pos = 8; p.jail = 2; msg += '🚓 Irány a Börtön (2 kör)!';
      } else if (tile.type === 'chance') {
        const card = MONO_CHANCE[Math.floor(Math.random() * MONO_CHANCE.length)];
        msg += card.msg;
        if (card.delta) p.money += card.delta;
        if (card.jail) { p.pos = 8; p.jail = 2; }
        if (card.goto === 0) { p.pos = 0; p.money += 200; }
      } else if (tile.type === 'prop' || tile.type === 'rail') {
        const ownerId = r.owners[tile.id];
        if (ownerId && ownerId !== p.id) {
          const owner = r.players.find(x => x.id === ownerId);
          if (owner && !owner.bankrupt) {
            const h = r.houses[tile.id] || 0;
            const rent = tile.rent * (h === 0 ? 1 : h === 1 ? 3 : h === 2 ? 6 : 10);
            p.money -= rent;
            owner.money += rent;
            msg += `💸 ${rent}M Ft bérleti díj → ${owner.name}!`;
          }
        } else if (!ownerId) {
          msg += `Megvásárolható ${tile.price}M Ft-ért!`;
        }
      }

      if (p.money < 0) {
        p.bankrupt = true;
        Object.keys(r.owners).forEach(k => { if (r.owners[k] === p.id) { delete r.owners[k]; delete r.houses[k]; } });
        msg += ` 💀 ${p.name} CSŐDBE MENT!`;
        r.lastMsg = msg;
        advanceMN(r); return;
      }
      r.lastMsg = msg; emitMN(r);
    });
    socket.on('mn:buy', () => {
      const r = mnRooms.get(cur); if (!r || r.phase !== 'playing' || !r.hasRolled) return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      const tile = MONO_TILES[p.pos];
      if (!tile || (tile.type !== 'prop' && tile.type !== 'rail')) return;
      if (r.owners[tile.id] || p.money < tile.price) return;
      p.money -= tile.price;
      r.owners[tile.id] = p.id;
      r.houses[tile.id] = 0;
      r.lastMsg = `🏠 ${p.name} megvette: ${tile.name} (${tile.price}M Ft)!`;
      emitMN(r);
    });
    socket.on('mn:build', ({ tileId }) => {
      const r = mnRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      const tile = MONO_TILES[Number(tileId)];
      if (!tile || tile.type !== 'prop' || r.owners[tile.id] !== p.id) return;
      const h = r.houses[tile.id] || 0;
      if (h >= 3 || p.money < tile.houseCost) return;
      p.money -= tile.houseCost;
      r.houses[tile.id] = h + 1;
      r.lastMsg = `🏗️ ${p.name} fejlesztette: ${tile.name} (${h + 1 === 3 ? '🏨 Szálloda' : (h + 1) + ' ház'})!`;
      emitMN(r);
    });
    socket.on('mn:bail', () => {
      const r = mnRooms.get(cur); if (!r || r.phase !== 'playing' || r.hasRolled) return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id || p.jail <= 0 || p.money < 50) return;
      p.money -= 50; p.jail = 0;
      r.lastMsg = `💸 ${p.name} kifizette az 50M Ft óvadékot és kiszabadult! Most dobhat!`;
      emitMN(r);
    });
    socket.on('mn:end_turn', () => {
      const r = mnRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      advanceMN(r);
    });
    function leave() {
      if (!cur) return; const r = mnRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { mnRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitMN(r);
    }
    socket.on('mn:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 2. 🏝️ CATAN TELEPESEI (/catan)
  // ==========================================================================
  const ctNsp = io.of('/catan');
  const ctRooms = new Map();

  function emitCT(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    ctNsp.to(room.code).emit('ct:state', {
      code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
      hasRolled: room.hasRolled, lastRoll: room.lastRoll, robberIdx: room.robberIdx,
      hexes: room.hexes, lastMsg: room.lastMsg,
      players: room.players.map(p => ({
        id: p.id, name: p.name, color: p.color, vp: p.vp, res: p.res,
        roads: p.roads, settlements: p.settlements, cities: p.cities, isHost: p.id === room.hostId
      }))
    });
  }

  function buildCatanBoard() {
    const resList = shuffle(CATAN_RES);
    const nums = shuffle(CATAN_NUMS);
    let ni = 0;
    return resList.map((r, idx) => ({
      id: idx, res: r, num: r === 'desert' ? 0 : nums[ni++],
      buildings: [] // { playerId, color, type: 'settlement'|'city' }
    }));
  }

  ctNsp.on('connection', socket => {
    let cur = null;
    socket.on('ct:create', ({ name }, cb) => {
      const code = genCode(ctRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, hasRolled: false, lastRoll: 0, robberIdx: 0, hexes: [], lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), color: COLORS[0], vp: 0, res: { wood: 2, brick: 2, wheat: 1, sheep: 1, ore: 0 }, roads: 2, settlements: 0, cities: 0 }] };
      ctRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitCT(room);
    });
    socket.on('ct:join', ({ code, name }, cb) => {
      const r = ctRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 4) return cb && cb({ ok: false, error: 'Max 4 fő, vagy már fut!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), color: COLORS[r.players.length % COLORS.length], vp: 0, res: { wood: 2, brick: 2, wheat: 1, sheep: 1, ore: 0 }, roads: 2, settlements: 0, cities: 0 });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitCT(r);
    });
    socket.on('ct:start', ({ targetVp } = {}) => {
      const r = ctRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      const goal = [6, 10, 12].includes(Number(targetVp)) ? Number(targetVp) : (r.targetVp || 10);
      r.targetVp = goal;
      r.hexes = buildCatanBoard();
      r.robberIdx = r.hexes.findIndex(h => h.res === 'desert');
      const nonDesert = shuffle(r.hexes.filter(h => h.res !== 'desert'));
      r.players.forEach((p, i) => {
        p.color = COLORS[i % COLORS.length];
        p.res = { wood: 2, brick: 2, wheat: 2, sheep: 2, ore: 1 };
        p.roads = 2; p.settlements = 2; p.cities = 0; p.vp = 2;
        // Auto-place 2 starting settlements on rich hexes so action starts immediately!
        const h1 = nonDesert[i * 2 % nonDesert.length];
        const h2 = nonDesert[(i * 2 + 1) % nonDesert.length];
        h1.buildings.push({ playerId: p.id, color: p.color, type: 'settlement' });
        h2.buildings.push({ playerId: p.id, color: p.color, type: 'settlement' });
      });
      r.turnIdx = 0; r.hasRolled = false; r.phase = 'playing';
      r.lastMsg = `🏝️ Catan elindult (${goal} Győzelmi Pontig)! ${r.players[0].name} dob!`;
      emitCT(r);
    });
    socket.on('ct:roll', () => {
      const r = ctRooms.get(cur); if (!r || r.phase !== 'playing' || r.hasRolled) return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      const d = (Math.floor(Math.random() * 6) + 1) + (Math.floor(Math.random() * 6) + 1);
      r.lastRoll = d; r.hasRolled = true;
      if (d === 7) {
        r.lastMsg = `🏴‍☠️ 7-ES DOBÁS! A Rabló aktiválódott — ${p.name}, kattints egy mezőre, ahova áthelyezed a Rablót!`;
      } else {
        let gained = 0;
        r.hexes.forEach((h, idx) => {
          if (h.num === d && idx !== r.robberIdx && h.res !== 'desert') {
            h.buildings.forEach(b => {
              const owner = r.players.find(x => x.id === b.playerId);
              if (owner) {
                const amt = b.type === 'city' ? 2 : 1;
                owner.res[h.res] += amt;
                gained += amt;
              }
            });
          }
        });
        r.lastMsg = `🎲 ${p.name} dobott: ${d}! ${gained ? `Összesen ${gained} nyersanyag termelődött!` : 'Most senki nem kapott nyersanyagot.'}`;
      }
      emitCT(r);
    });
    socket.on('ct:robber', ({ hexId }) => {
      const r = ctRooms.get(cur); if (!r || r.phase !== 'playing' || r.lastRoll !== 7) return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      const idx = Number(hexId); if (idx < 0 || idx >= r.hexes.length) return;
      r.robberIdx = idx;
      r.lastMsg = `🏴‍☠️ ${p.name} áthelyezte a Rablót a #${idx + 1} mezőre!`;
      emitCT(r);
    });
    socket.on('ct:build', ({ type, hexId }) => {
      const r = ctRooms.get(cur); if (!r || r.phase !== 'playing' || !r.hasRolled) return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      const h = r.hexes[Number(hexId)];
      if (type === 'settlement') {
        if (!h || h.res === 'desert' || h.buildings.some(b => b.playerId === p.id)) return;
        if (p.res.wood < 1 || p.res.brick < 1 || p.res.wheat < 1 || p.res.sheep < 1) return;
        p.res.wood--; p.res.brick--; p.res.wheat--; p.res.sheep--;
        h.buildings.push({ playerId: p.id, color: p.color, type: 'settlement' });
        p.settlements++; p.vp += 1;
        r.lastMsg = `🏠 ${p.name} új FALUT épített (+1 GP)!`;
      } else if (type === 'city') {
        if (!h) return;
        const b = h.buildings.find(x => x.playerId === p.id && x.type === 'settlement');
        if (!b || p.res.wheat < 2 || p.res.ore < 3) return;
        p.res.wheat -= 2; p.res.ore -= 3;
        b.type = 'city'; p.cities++; p.vp += 1;
        r.lastMsg = `🏰 ${p.name} VÁROSSÁ fejlesztett egy falut (+1 GP, 2× termelés)!`;
      } else if (type === 'road') {
        if (p.res.wood < 1 || p.res.brick < 1) return;
        p.res.wood--; p.res.brick--;
        p.roads++;
        if (p.roads === 5) p.vp += 2; // Longest road bonus!
        r.lastMsg = `🛣️ ${p.name} utat épített (${p.roads} út${p.roads === 5 ? ' — 🏆 Leghosszabb út +2 GP!' : ''})!`;
      }
      if (p.vp >= (r.targetVp || 10)) {
        r.phase = 'gameover';
        r.lastMsg = `👑 CATAN URALKODÓJA: ${p.name} (${p.vp} Győzelmi Pont)!`;
      }
      emitCT(r);
    });
    socket.on('ct:trade_bank', ({ give, get }) => {
      const r = ctRooms.get(cur); if (!r || r.phase !== 'playing' || !r.hasRolled) return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      const valid = ['wood', 'brick', 'wheat', 'sheep', 'ore'];
      if (!valid.includes(give) || !valid.includes(get) || give === get) return;
      if (p.res[give] < 3) return; // Friendly 3:1 party bank trade!
      p.res[give] -= 3; p.res[get] += 1;
      r.lastMsg = `💱 ${p.name} banki cserét hajtott végre (3→1)!`;
      emitCT(r);
    });
    socket.on('ct:end_turn', () => {
      const r = ctRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      r.turnIdx = (r.turnIdx + 1) % r.players.length;
      r.hasRolled = false;
      emitCT(r);
    });
    function leave() {
      if (!cur) return; const r = ctRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { ctRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitCT(r);
    }
    socket.on('ct:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 3. 🚂 TICKET TO RIDE (/ttr)
  // ==========================================================================
  const ttrNsp = io.of('/ttr');
  const ttrRooms = new Map();

  function drawTrainCard() {
    const pool = ['red', 'blue', 'green', 'yellow', 'wild'];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function isConnected(routes, playerId, cityA, cityB) {
    const owned = routes.filter(r => r.ownerId === playerId);
    const vis = new Set([cityA]);
    const q = [cityA];
    while (q.length) {
      const cur = q.shift();
      if (cur === cityB) return true;
      owned.forEach(r => {
        if (r.a === cur && !vis.has(r.b)) { vis.add(r.b); q.push(r.b); }
        if (r.b === cur && !vis.has(r.a)) { vis.add(r.a); q.push(r.a); }
      });
    }
    return false;
  }

  function emitTTR(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    room.players.forEach(p => {
      ttrNsp.to(p.id).emit('ttr:state', {
        code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
        routes: room.routes, lastMsg: room.lastMsg,
        myCards: p.cards, myTicket: p.ticket,
        players: room.players.map(x => ({
          id: x.id, name: x.name, color: x.color, score: x.score, trains: x.trains, isHost: x.id === room.hostId
        }))
      });
    });
  }

  function advanceTTR(room) {
    const someoneOut = room.players.some(p => p.trains <= 2) || room.routes.every(rt => rt.ownerId);
    if (someoneOut) {
      room.phase = 'gameover';
      room.players.forEach(p => {
        if (p.ticket && isConnected(room.routes, p.id, p.ticket.a, p.ticket.b)) {
          p.score += p.ticket.pts;
        }
      });
      const top = [...room.players].sort((a, b) => b.score - a.score);
      room.lastMsg = `🏆 VASÚTMÁGNÁS GYŐZTES: ${top[0]?.name} (${top[0]?.score} pont, titkos célokkal együtt)!`;
      emitTTR(room); return;
    }
    room.turnIdx = (room.turnIdx + 1) % room.players.length;
    emitTTR(room);
  }

  ttrNsp.on('connection', socket => {
    let cur = null;
    socket.on('ttr:create', ({ name }, cb) => {
      const code = genCode(ttrRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, routes: [], lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), color: COLORS[0], score: 0, trains: 16, cards: { red: 0, blue: 0, green: 0, yellow: 0, wild: 0 }, ticket: null }] };
      ttrRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitTTR(room);
    });
    socket.on('ttr:join', ({ code, name }, cb) => {
      const r = ttrRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 5) return cb && cb({ ok: false, error: 'Max 5 fő, vagy már fut!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), color: COLORS[r.players.length % COLORS.length], score: 0, trains: 16, cards: { red: 0, blue: 0, green: 0, yellow: 0, wild: 0 }, ticket: null });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitTTR(r);
    });
    socket.on('ttr:start', () => {
      const r = ttrRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.routes = TTR_ROUTES.map(rt => ({ ...rt, ownerId: null, ownerColor: null }));
      const tickets = shuffle(TTR_TICKETS);
      r.players.forEach((p, i) => {
        p.color = COLORS[i % COLORS.length];
        p.score = 0; p.trains = 16;
        p.cards = { red: 1, blue: 1, green: 1, yellow: 1, wild: 1 };
        p.ticket = tickets[i % tickets.length];
      });
      r.turnIdx = 0; r.phase = 'playing';
      r.lastMsg = `🚂 Vasúti Kaland indul! ${r.players[0].name} húz 2 vonatkártyát vagy foglal 1 útvonalat!`;
      emitTTR(r);
    });
    socket.on('ttr:draw', () => {
      const r = ttrRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      const c1 = drawTrainCard(), c2 = drawTrainCard();
      p.cards[c1]++; p.cards[c2]++;
      r.lastMsg = `🃏 ${p.name} húzott 2 vonatkártyát!`;
      advanceTTR(r);
    });
    socket.on('ttr:claim', ({ routeId }) => {
      const r = ttrRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      const rt = r.routes.find(x => x.id === Number(routeId));
      if (!rt || rt.ownerId || p.trains < rt.len) return;
      const haveColor = p.cards[rt.color] || 0;
      const needWild = Math.max(0, rt.len - haveColor);
      if (needWild > (p.cards.wild || 0)) return;
      p.cards[rt.color] -= Math.min(haveColor, rt.len);
      p.cards.wild -= needWild;
      p.trains -= rt.len;
      p.score += TTR_LEN_PTS[rt.len] || rt.len;
      rt.ownerId = p.id; rt.ownerColor = p.color;
      r.lastMsg = `🚂 ${p.name} megépítette: ${rt.a} – ${rt.b} (+${TTR_LEN_PTS[rt.len]} pt)!`;
      advanceTTR(r);
    });
    function leave() {
      if (!cur) return; const r = ttrRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { ttrRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitTTR(r);
    }
    socket.on('ttr:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 4. 🌍 RIZIKÓ / RISK (/risk)
  // ==========================================================================
  const rkNsp = io.of('/risk');
  const rkRooms = new Map();

  function calcReinforcements(room, playerId) {
    const owned = Object.values(room.map).filter(t => t.ownerId === playerId);
    let bonus = Math.max(3, Math.floor(owned.length / 3));
    Object.keys(RISK_CONT_BONUS).forEach(cont => {
      const allInCont = RISK_TERRS.filter(t => t.cont === cont);
      if (allInCont.every(t => room.map[t.id].ownerId === playerId)) {
        bonus += RISK_CONT_BONUS[cont];
      }
    });
    return bonus;
  }

  function emitRK(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    rkNsp.to(room.code).emit('rk:state', {
      code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
      subPhase: room.subPhase, // 'deploy' | 'attack'
      reinforcements: room.reinforcements,
      map: room.map, lastMsg: room.lastMsg,
      players: room.players.map(p => ({
        id: p.id, name: p.name, color: p.color, isHost: p.id === room.hostId,
        terrs: Object.values(room.map).filter(t => t.ownerId === p.id).length
      }))
    });
  }

  function startRKTurn(room) {
    const alive = room.players.filter(p => Object.values(room.map).some(t => t.ownerId === p.id));
    if (alive.length <= 1) {
      room.phase = 'gameover';
      room.lastMsg = `👑 A VILÁG URALKODÓJA: ${alive[0]?.name || 'Senki'}!`;
      emitRK(room); return;
    }
    while (!Object.values(room.map).some(t => t.ownerId === room.players[room.turnIdx].id)) {
      room.turnIdx = (room.turnIdx + 1) % room.players.length;
    }
    const p = room.players[room.turnIdx];
    room.subPhase = 'deploy';
    room.reinforcements = calcReinforcements(room, p.id);
    room.lastMsg = `🌍 ${p.name} jön! Helyezz el +${room.reinforcements} új katonát a saját területeidre!`;
    emitRK(room);
  }

  rkNsp.on('connection', socket => {
    let cur = null;
    socket.on('rk:create', ({ name }, cb) => {
      const code = genCode(rkRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', turnIdx: 0, subPhase: 'deploy', reinforcements: 3, map: {}, lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), color: COLORS[0] }] };
      rkRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitRK(room);
    });
    socket.on('rk:join', ({ code, name }, cb) => {
      const r = rkRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 6) return cb && cb({ ok: false, error: 'Max 6 fő, vagy már fut!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), color: COLORS[r.players.length % COLORS.length] });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitRK(r);
    });
    socket.on('rk:start', () => {
      const r = rkRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.players.forEach((p, i) => { p.color = COLORS[i % COLORS.length]; });
      const sh = shuffle(RISK_TERRS);
      r.map = {};
      sh.forEach((t, i) => {
        const owner = r.players[i % r.players.length];
        r.map[t.id] = { id: t.id, name: t.name, cont: t.cont, nb: t.nb, ownerId: owner.id, color: owner.color, armies: 3 };
      });
      r.turnIdx = 0; r.phase = 'playing';
      startRKTurn(r);
    });
    socket.on('rk:deploy', ({ terrId }) => {
      const r = rkRooms.get(cur); if (!r || r.phase !== 'playing' || r.subPhase !== 'deploy') return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      const t = r.map[terrId]; if (!t || t.ownerId !== p.id || r.reinforcements <= 0) return;
      t.armies++; r.reinforcements--;
      if (r.reinforcements <= 0) {
        r.subPhase = 'attack';
        r.lastMsg = `⚔️ ${p.name} támadási fázis! Válassz saját területet (2+ katona), majd szomszédos ellenséget!`;
      }
      emitRK(r);
    });
    socket.on('rk:attack', ({ fromId, toId }) => {
      const r = rkRooms.get(cur); if (!r || r.phase !== 'playing' || r.subPhase !== 'attack') return;
      const p = r.players[r.turnIdx]; if (!p || p.id !== socket.id) return;
      const from = r.map[fromId], to = r.map[toId];
      if (!from || !to || from.ownerId !== p.id || to.ownerId === p.id || from.armies < 2 || !from.nb.includes(toId)) return;
      const aRoll = Math.floor(Math.random() * 6) + 1 + (from.armies > 3 ? 1 : 0);
      const dRoll = Math.floor(Math.random() * 6) + 1;
      if (aRoll > dRoll) {
        to.armies--;
        if (to.armies <= 0) {
          to.ownerId = p.id; to.color = p.color;
          const move = Math.max(1, from.armies - 1);
          to.armies = move; from.armies -= move;
          r.lastMsg = `⚔️ GYŐZELEM (${aRoll} vs ${dRoll})! ${p.name} elfoglalta: ${to.name}!`;
          const alive = r.players.filter(x => Object.values(r.map).some(m => m.ownerId === x.id));
          if (alive.length <= 1) { r.phase = 'gameover'; r.lastMsg = `👑 A VILÁG URALKODÓJA: ${p.name}!`; }
        } else {
          r.lastMsg = `💥 Találat (${aRoll} vs ${dRoll})! ${to.name} védői: ${to.armies}`;
        }
      } else {
        from.armies--;
        r.lastMsg = `🛡️ Visszaverve (${aRoll} vs ${dRoll})! ${from.name} serege: ${from.armies}`;
      }
      emitRK(r);
    });
    socket.on('rk:end_turn', () => {
      const r = rkRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx]; if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      r.turnIdx = (r.turnIdx + 1) % r.players.length;
      startRKTurn(r);
    });
    function leave() {
      if (!cur) return; const r = rkRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { rkRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitRK(r);
    }
    socket.on('rk:leave', leave); socket.on('disconnect', leave);
  });
};
