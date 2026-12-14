// ============================================================================
// 📺 HUNGARIAN TV SHOWS TRIO SERVER
//   1. 🎡 Szerencsekerék (Wheel of Fortune)       -> /wheel
//   2. 💼 Áll az alku! (Deal or No Deal)          -> /deal
//   3. ⏱️ Maradj talpon! (Still Standing Duel)    -> /talpon
// All 3 support 1-player Solo Studio AND 2-30 player Team / Party modes!
// ============================================================================

const { buildDerivedBanks, readJsonSafe } = require('./content-expander');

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

function normHu(str) {
  return String(str || '')
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9]/g, '');
}

const TEAM_DEFS = [
  { id: 0, name: 'Piros Csapat', icon: '🔴', color: '#ff4757' },
  { id: 1, name: 'Kék Csapat', icon: '🔵', color: '#24e5ff' },
  { id: 2, name: 'Zöld Csapat', icon: '🟢', color: '#2ed573' },
  { id: 3, name: 'Arany Csapat', icon: '🟡', color: '#ffdf5e' }
];

// ============================================================================
// 1. 🎡 SZERENCSEKERÉK (/wheel)
// ============================================================================
const WHEEL_WEDGES = [
  { label: '50 000', value: 50000, type: 'cash', color: '#e74c3c' },
  { label: '100 000', value: 100000, type: 'cash', color: '#3498db' },
  { label: 'CSŐD', value: 0, type: 'bankrupt', color: '#111111' },
  { label: '150 000', value: 150000, type: 'cash', color: '#2ecc71' },
  { label: '75 000', value: 75000, type: 'cash', color: '#9b59b6' },
  { label: '250 000', value: 250000, type: 'cash', color: '#f1c40f' },
  { label: 'PASSZ', value: 0, type: 'lose', color: '#7f8c8d' },
  { label: '120 000', value: 120000, type: 'cash', color: '#e67e22' },
  { label: '200 000', value: 200000, type: 'cash', color: '#1abc9c' },
  { label: '500 000', value: 500000, type: 'cash', color: '#d4af37' },
  { label: '80 000', value: 80000, type: 'cash', color: '#2980b9' },
  { label: 'DUPLA', value: 0, type: 'double', color: '#ff007f' },
  { label: '60 000', value: 60000, type: 'cash', color: '#27ae60' },
  { label: '300 000', value: 300000, type: 'cash', color: '#8e44ad' },
  { label: 'CSŐD', value: 0, type: 'bankrupt', color: '#111111' },
  { label: '180 000', value: 180000, type: 'cash', color: '#c0392b' }
];

const VOWELS = new Set(['A', 'Á', 'E', 'É', 'I', 'Í', 'O', 'Ó', 'Ö', 'Ő', 'U', 'Ú', 'Ü', 'Ű']);

const WHEEL_PUZZLES = [
  { cat: 'Közmondás', text: 'KI KORÁN KEL ARANYAT LEL' },
  { cat: 'Közmondás', text: 'AJÁNDÉK LÓNAK NE NÉZD A FOGÁT' },
  { cat: 'Közmondás', text: 'ADDIG ÜSD A VASAT AMÍG MELEG' },
  { cat: 'Közmondás', text: 'SOK LÚD DISZNÓT GYŐZ' },
  { cat: 'Közmondás', text: 'NEM MIND ARANY AMI FÉNYLIK' },
  { cat: 'Közmondás', text: 'MINDEN JÓ HA A VÉGE JÓ' },
  { cat: 'Közmondás', text: 'A KIVÉTEL ERŐSÍTI A SZABÁLYT' },
  { cat: 'Közmondás', text: 'LASSÚ VÍZ PARTOT MOS' },
  { cat: 'Közmondás', text: 'EGY FECSKE NEM CSINÁL NYARAT' },
  { cat: 'Közmondás', text: 'AMILYEN AZ ADJONISTEN OLYAN A FOGADJISTEN' },
  { cat: 'Szilveszter & Buli', text: 'BOLDOG ÚJ ÉVET KÍVÁNOK' },
  { cat: 'Szilveszter & Buli', text: 'ÉJFÉLI PEZSGŐBONTÁS ÉS TŰZIJÁTÉK' },
  { cat: 'Szilveszter & Buli', text: 'LENCSEFŐZELÉK ÉS SÜLT MALAC' },
  { cat: 'Szilveszter & Buli', text: 'ÚJÉVI FOGADALOM HOLNAPTÓL' },
  { cat: 'Szilveszter & Buli', text: 'KONFETTI ESŐ A NAPPALIBAN' },
  { cat: 'Film & Sorozat', text: 'A TANÚ ÉS A MAGYAR NARANCS' },
  { cat: 'Film & Sorozat', text: 'INDUL A BAKTERHÁZ' },
  { cat: 'Film & Sorozat', text: 'ÜVEGTIGRIS A TÓPARTON' },
  { cat: 'Film & Sorozat', text: 'A GYŰRŰK URA ÉS A HOBBIT' },
  { cat: 'Film & Sorozat', text: 'MACSKAFOGÓ ÉS GRABOWSKY' },
  { cat: 'Film & Sorozat', text: 'CSILLAGOK HÁBORÚJA' },
  { cat: 'Film & Sorozat', text: 'RESZKESSETEK BETÖRŐK' },
  { cat: 'Film & Sorozat', text: 'VALAMI AMERIKA' },
  { cat: 'Étel & Ital', text: 'HATPUTTONYOS TOKAJI ASZÚ' },
  { cat: 'Étel & Ital', text: 'TÚRÓS CSUSZA SZALONNAPÖRCCEL' },
  { cat: 'Étel & Ital', text: 'HORTOBÁGYI HÚSOS PALACSINTA' },
  { cat: 'Étel & Ital', text: 'PÖRKÖLT NOKEDLIVEL ÉS UBORKÁVAL' },
  { cat: 'Étel & Ital', text: 'SOMLÓI GALUSKA TEJSZÍNHABBAL' },
  { cat: 'Étel & Ital', text: 'SAJTOS TEJFÖLÖS LÁNGOS' },
  { cat: 'Étel & Ital', text: 'FORRALT BOR FAHÉJJAL ÉS SZEGFŰSZEGGEL' },
  { cat: 'Magyarország', text: 'BUDAPEST A DUNA GYÖNGYSZEME' },
  { cat: 'Magyarország', text: 'BALATONI NYÁR ÉS VITORLÁZÁS' },
  { cat: 'Magyarország', text: 'EGRI VÁR ÉS BIKAVÉR' },
  { cat: 'Magyarország', text: 'HORTOBÁGYI KILENCLYUKÚ HÍD' },
  { cat: 'Magyarország', text: 'SZÉCHENYI LÁNCHÍD ÉS HALÁSZBÁSTYA' },
  { cat: 'Zene & Sláger', text: 'GYÖNGYHAJÚ LÁNY AZ OMEGÁTÓL' },
  { cat: 'Zene & Sláger', text: 'REPTÉR KORDA GYÖRGYTŐL' },
  { cat: 'Zene & Sláger', text: 'AZ ÉJJEL SOHA NEM ÉRHET VÉGET' },
  { cat: 'Zene & Sláger', text: 'POCSOLYÁBA LÉPTEM TAKÁTS TAMÁS' },
  { cat: 'Zene & Sláger', text: 'CSAVARD FEL A SZŐNYEGET' },
  { cat: 'Híres Magyarok', text: 'PUSKÁS FERENC ÉS AZ ARANYCSAPAT' },
  { cat: 'Híres Magyarok', text: 'RUBIK ERNŐ ÉS A BŰVÖS KOCKA' },
  { cat: 'Híres Magyarok', text: 'SZENT GYÖRGYI ALBERT' },
  { cat: 'Híres Magyarok', text: 'HOSSZÚ KATINKA OLIMPIAI BAJNOK' },
  { cat: 'Híres Magyarok', text: 'PETŐFI SÁNDOR ÉS ARANY JÁNOS' },
  { cat: 'Mindennapok', text: 'HÉTVÉGI NAGYBEVÁSÁRLÁS' },
  { cat: 'Mindennapok', text: 'REGGELI KÁVÉ ÉS FRISS KIFLI' },
  { cat: 'Mindennapok', text: 'OKOSOTTHON ÉS GYORS INTERNET' },
  { cat: 'Mindennapok', text: 'CSALÁDI NYARALÁS A TENGERPARTON' },
  { cat: 'Mindennapok', text: 'TÁRSASJÁTÉK EST A BARÁTOKKAL' },
  { cat: 'Közmondás', text: 'A HAZUGSÁGNAK RÖVID A LÁBA' },
  { cat: 'Közmondás', text: 'AKI MÁSNAK VERMET ÁS MAGA ESIK BELE' },
  { cat: 'Közmondás', text: 'JOBB MA EGY VERÉB MINT HOLNAP EGY TÚZOK' },
  { cat: 'Közmondás', text: 'KÉT LÉGY EGY CSAPÁSRA' },
  { cat: 'Közmondás', text: 'NÉMA GYEREKNEK ANYJA SEM ÉRTI A SZAVÁT' },
  { cat: 'Közmondás', text: 'TÖBBET ÉSSZEL MINT ERŐVEL' },
  { cat: 'Közmondás', text: 'ÉHES DISZNÓ MAKKAL ÁLMODIK' },
  { cat: 'Közmondás', text: 'AHÁNY HÁZ ANNYI SZOKÁS' },
  { cat: 'Közmondás', text: 'BAGOLY MONDJA VERÉBNEK HOGY NAGYFEJŰ' },
  { cat: 'Közmondás', text: 'KICSI A BORS DE ERŐS' },
  { cat: 'Közmondás', text: 'MINDEN KEZDET NEHÉZ' },
  { cat: 'Közmondás', text: 'NEM ESIK MESSZE AZ ALMA A FÁJÁTÓL' },
  { cat: 'Közmondás', text: 'RITKA MINT A FEHÉR HOLLÓ' },
  { cat: 'Közmondás', text: 'SZEMÉRMETLEN MINT A PIACI LÉGY' },
  { cat: 'Közmondás', text: 'ÚJ SEPRŰ JÓL SEPER' },
  { cat: 'Közmondás', text: 'VAKOK KÖZÖTT FÉLSZEMŰ A KIRÁLY' },
  { cat: 'Közmondás', text: 'GYAKORLAT TESZI A MESTERT' },
  { cat: 'Közmondás', text: 'MADARAT TOLLÁRÓL EMBERT BARÁTJÁRÓL' },
  { cat: 'Közmondás', text: 'NINCS RÓZSA TÖVIS NÉLKÜL' },
  { cat: 'Közmondás', text: 'A TÜRELEM RÓZSÁT TEREM' },
  { cat: 'Étel & Ital', text: 'HALÁSZLÉ GYUFATÉSZTÁVAL' },
  { cat: 'Étel & Ital', text: 'TÖLTÖTT KÁPOSZTA TEJFÖLLEL' },
  { cat: 'Étel & Ital', text: 'PAPRIKÁS CSIRKE GALUSKÁVAL' },
  { cat: 'Étel & Ital', text: 'RÁNTOTT SAJT TARTÁRMÁRTÁSSAL' },
  { cat: 'Étel & Ital', text: 'RAKOTT KRUMPLI KOLBÁSSZAL' },
  { cat: 'Étel & Ital', text: 'MÁKOS GUBA VANÍLIASODÓVAL' },
  { cat: 'Étel & Ital', text: 'GUNDEL PALACSINTA CSOKOLÁDÉÖNTETTEL' },
  { cat: 'Étel & Ital', text: 'KÜRTŐSKALÁCS FAHÉJAS CUKORRAL' },
  { cat: 'Étel & Ital', text: 'BARACKPÁLINKA ÉS HIDEG SZÓDA' },
  { cat: 'Étel & Ital', text: 'DOBOS TORTA KARAMELLTETŐVEL' },
  { cat: 'Étel & Ital', text: 'LECSÓ TOJÁSSAL ÉS FRISS KENYÉRREL' },
  { cat: 'Étel & Ital', text: 'BABGULYÁS CSIPETKÉVEL' },
  { cat: 'Étel & Ital', text: 'SZILVÁS GOMBÓC FAHÉJJAL' },
  { cat: 'Étel & Ital', text: 'MEGGYES RÉTES PORCUKORRAL' },
  { cat: 'Magyarország', text: 'TIHANYI APÁTSÁG ÉS LEVENDULAMEZŐ' },
  { cat: 'Magyarország', text: 'VISEGRÁDI FELLEGVÁR A DUNAKANYARBAN' },
  { cat: 'Magyarország', text: 'SZEGEDI DÓM TÉR ÉS TISZA PART' },
  { cat: 'Magyarország', text: 'PÉCSI TV TORONY ÉS MECSEK' },
  { cat: 'Magyarország', text: 'DEBRECENI NAGYERDŐ ÉS VIRÁGKARNEVÁL' },
  { cat: 'Magyarország', text: 'SOPRONI TŰZTORONY ÉS LŐVÉREK' },
  { cat: 'Magyarország', text: 'AGGTELEKI CSEPPKŐBARLANG' },
  { cat: 'Magyarország', text: 'HÉVÍZI GYÓGYTÓ ÉS TAVIRÓZSÁK' },
  { cat: 'Magyarország', text: 'HOLLÓKŐ ÓFALU ÉS VÁRA' },
  { cat: 'Magyarország', text: 'ESZTERGOMI BAZILIKA A DUNA PARTJÁN' },
  { cat: 'Magyarország', text: 'BADACSONYI SZŐLŐHEGY ÉS PINCÉK' },
  { cat: 'Magyarország', text: 'BUDAPESTI ORSZÁGHÁZ ÉS HŐSÖK TERE' },
  { cat: 'Film & Sorozat', text: 'A TIZEDES MEG A TÖBBIEK' },
  { cat: 'Film & Sorozat', text: 'LUDAS MATYI ÉS DÖBRÖGI' },
  { cat: 'Film & Sorozat', text: 'SZAFFI ÉS JÓNÁS' },
  { cat: 'Film & Sorozat', text: 'VUK A KIS RÓKA KALANDJAI' },
  { cat: 'Film & Sorozat', text: 'A MÉZGA CSALÁD KALANDJAI' },
  { cat: 'Film & Sorozat', text: 'BARÁTOK KÖZT A MÁTYÁS KIRÁLY TÉREN' },
  { cat: 'Film & Sorozat', text: 'A MI KIS FALUNK PAJKASZEGEN' },
  { cat: 'Film & Sorozat', text: 'HARRY POTTER ÉS A BÖLCSEK KÖVE' },
  { cat: 'Film & Sorozat', text: 'VISSZA A JÖVŐBE IDŐGÉPPEL' },
  { cat: 'Film & Sorozat', text: 'FORREST GUMP ÉS A BONBONOSDOBOZ' },
  { cat: 'Film & Sorozat', text: 'A KARIB TENGER KALÓZAI' },
  { cat: 'Film & Sorozat', text: 'TRÓNOK HARCA ÉS A VÁRVA VÁRT TÉL' },
  { cat: 'Szilveszter & Buli', text: 'VISSZASZÁMLÁLÁS ÉJFÉL ELŐTT' },
  { cat: 'Szilveszter & Buli', text: 'CSILLAGSZÓRÓ ÉS TROMBITA' },
  { cat: 'Szilveszter & Buli', text: 'HÁZIBULI A BARÁTI TÁRSASÁGGAL' },
  { cat: 'Szilveszter & Buli', text: 'ÚJÉVI KONCERT ÉS KOCCINTÁS' },
  { cat: 'Szilveszter & Buli', text: 'KARAOKE EST ÉS TÁNC HAJNALIG' },
  { cat: 'Sport', text: 'MAGYAR VÍZILABDA VÁLOGATOTT' },
  { cat: 'Sport', text: 'OLIMPIAI ARANYÉREM ÉS HIMNUSZ' },
  { cat: 'Sport', text: 'FORMA EGY A HUNGARORINGEN' },
  { cat: 'Sport', text: 'BALATON ÁTÚSZÁS NYÁRON' },
  { cat: 'Mindennapok', text: 'VASÁRNAPI CSALÁDI EBÉD' },
  { cat: 'Mindennapok', text: 'KIRÁNDULÁS A HEGYEKBEN' },
  { cat: 'Mindennapok', text: 'MOZIEST POPCORNNAL ÉS ÜDÍTŐVEL' }
];
{
  const seenW = new Set(WHEEL_PUZZLES.map(p => p.text.toUpperCase()));
  for (const extra of readJsonSafe('wheel_extra.json', [])) {
    if (extra?.cat && extra?.text && !seenW.has(extra.text.toUpperCase())) {
      seenW.add(extra.text.toUpperCase());
      WHEEL_PUZZLES.push(extra);
    }
  }
}

function attachWheelServer(io) {
  const nsp = io.of('/wheel');
  const rooms = new Map();

  function getEntities(room) {
    return room.settings.mode === 'teams' ? room.teams.filter(t => t.active) : room.players;
  }

  function currentTurnEntity(room) {
    const ents = getEntities(room);
    if (!ents.length) return null;
    room.turnIdx = room.turnIdx % ents.length;
    return ents[room.turnIdx];
  }

  function canPlayerAct(room, socketId) {
    const ent = currentTurnEntity(room);
    if (!ent) return false;
    if (room.settings.mode === 'teams') {
      const p = room.players.find(x => x.id === socketId);
      return Boolean(p && p.teamId === ent.id);
    }
    return ent.id === socketId;
  }

  function nextTurn(room) {
    const ents = getEntities(room);
    if (!ents.length) return;
    room.turnIdx = (room.turnIdx + 1) % ents.length;
    room.turnStep = 'spin';
    room.currentWedge = null;
  }

  function buildPuzzleDisplay(room) {
    if (!room.puzzle) return null;
    const rev = room.revealed;
    const isEnd = room.phase === 'round_over' || room.phase === 'gameover';
    return {
      cat: room.puzzle.cat,
      chars: [...room.puzzle.text].map(ch => {
        if (ch === ' ') return { ch: ' ', isSpace: true, shown: true };
        const shown = isEnd || rev.has(ch);
        return { ch: shown ? ch : '', isSpace: false, shown };
      })
    };
  }

  function buildState(room) {
    const turnEnt = currentTurnEntity(room);
    return {
      code: room.code,
      phase: room.phase, // 'lobby' | 'playing' | 'round_over' | 'gameover'
      settings: room.settings,
      round: room.round,
      totalRounds: room.settings.totalRounds,
      wedges: WHEEL_WEDGES,
      wheelAngle: room.wheelAngle,
      lastWedgeIdx: room.lastWedgeIdx,
      currentWedge: room.currentWedge,
      turnStep: room.turnStep, // 'spin' | 'guess'
      turnEntityId: turnEnt ? turnEnt.id : null,
      turnEntityName: turnEnt ? turnEnt.name : '',
      puzzle: buildPuzzleDisplay(room),
      usedLetters: [...room.usedLetters],
      lastBanner: room.lastBanner || '',
      players: room.players.map(p => ({
        id: p.id, name: p.name, isHost: p.id === room.hostId, teamId: p.teamId,
        roundCash: p.roundCash, totalCash: p.totalCash
      })),
      teams: room.teams.map(t => ({
        id: t.id, name: t.name, icon: t.icon, color: t.color, active: t.active,
        roundCash: t.roundCash, totalCash: t.totalCash,
        memberCount: room.players.filter(p => p.teamId === t.id).length
      }))
    };
  }

  function broadcast(room) {
    nsp.to(room.code).emit('wh:state', buildState(room));
  }

  function startRound(room) {
    if (room.round >= room.settings.totalRounds) {
      room.phase = 'gameover';
      room.lastBanner = '🏆 VÉGEREDMÉNY — GRATULÁLUNK!';
      broadcast(room);
      return;
    }
    room.round++;
    room.phase = 'playing';
    room.turnStep = 'spin';
    room.currentWedge = null;
    room.revealed = new Set();
    room.usedLetters = new Set();
    room.puzzle = room.deck.pop() || shuffle(WHEEL_PUZZLES)[0];
    room.players.forEach(p => { p.roundCash = 0; });
    room.teams.forEach(t => { t.roundCash = 0; });
    room.lastBanner = `🎡 ${room.round}. kör (${room.puzzle.cat}) — Pörgesd meg a kereket!`;
    broadcast(room);
  }

  function winRound(room, ent) {
    const bonus = Math.max(ent.roundCash, 100000);
    ent.totalCash += bonus;
    room.phase = room.round >= room.settings.totalRounds ? 'gameover' : 'round_over';
    room.lastBanner = `🎉 ${ent.name} MEGFEJTETTE! (+${bonus.toLocaleString('hu-HU')} Ft) — „${room.puzzle.text}”`;
    broadcast(room);
  }

  nsp.on('connection', (socket) => {
    let currentRoom = null;

    socket.on('wh:create', ({ name, solo } = {}, cb) => {
      const cleanName = String(name || '').trim().slice(0, 18) || 'Játékos';
      const code = genCode(rooms);
      const room = {
        code,
        hostId: socket.id,
        phase: 'lobby',
        settings: { mode: solo ? 'solo' : 'teams', teamCount: 2, totalRounds: 3 },
        players: [{ id: socket.id, name: cleanName, teamId: 0, roundCash: 0, totalCash: 0 }],
        teams: TEAM_DEFS.slice(0, 2).map(td => ({ ...td, active: true, roundCash: 0, totalCash: 0 })),
        deck: shuffle(WHEEL_PUZZLES),
        puzzle: null,
        revealed: new Set(),
        usedLetters: new Set(),
        round: 0,
        turnIdx: 0,
        turnStep: 'spin',
        wheelAngle: 0,
        lastWedgeIdx: 0,
        currentWedge: null,
        lastBanner: ''
      };
      rooms.set(code, room);
      currentRoom = room;
      socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id });
      if (solo) {
        room.round = 0;
        startRound(room);
      } else {
        broadcast(room);
      }
    });

    socket.on('wh:join', ({ code, name } = {}, cb) => {
      const c = String(code || '').trim().toUpperCase();
      const room = rooms.get(c);
      if (!room) return cb && cb({ ok: false, error: 'Nincs ilyen szobakód!' });
      if (room.players.length >= 30) return cb && cb({ ok: false, error: 'A szoba megtelt (max. 30 fő)!' });
      const cleanName = String(name || '').trim().slice(0, 18) || 'Vendég';
      const tc = room.settings.teamCount || 2;
      let bestTeam = 0, minCnt = Infinity;
      for (let i = 0; i < tc; i++) {
        const cnt = room.players.filter(p => p.teamId === i).length;
        if (cnt < minCnt) { minCnt = cnt; bestTeam = i; }
      }
      room.players.push({ id: socket.id, name: cleanName, teamId: bestTeam, roundCash: 0, totalCash: 0 });
      currentRoom = room;
      socket.join(c);
      if (cb) cb({ ok: true, code: room.code, playerId: socket.id });
      broadcast(room);
    });

    socket.on('wh:settings', (patch = {}) => {
      if (!currentRoom || currentRoom.hostId !== socket.id || currentRoom.phase !== 'lobby') return;
      if (['teams', 'individual'].includes(patch.mode)) currentRoom.settings.mode = patch.mode;
      if ([2, 3, 4].includes(Number(patch.teamCount))) {
        currentRoom.settings.teamCount = Number(patch.teamCount);
        currentRoom.teams = TEAM_DEFS.slice(0, currentRoom.settings.teamCount).map(td => ({ ...td, active: true, roundCash: 0, totalCash: 0 }));
        currentRoom.players.forEach((p, idx) => { if (p.teamId >= currentRoom.settings.teamCount) p.teamId = idx % currentRoom.settings.teamCount; });
      }
      if ([3, 5, 7].includes(Number(patch.totalRounds))) currentRoom.settings.totalRounds = Number(patch.totalRounds);
      broadcast(currentRoom);
    });

    socket.on('wh:pick_team', ({ teamId } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'lobby') return;
      const p = currentRoom.players.find(x => x.id === socket.id);
      const tid = Number(teamId);
      if (!p || isNaN(tid) || tid < 0 || tid >= currentRoom.settings.teamCount) return;
      p.teamId = tid;
      broadcast(currentRoom);
    });

    socket.on('wh:randomize_teams', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id || currentRoom.phase !== 'lobby') return;
      const tc = currentRoom.settings.teamCount || 2;
      shuffle(currentRoom.players).forEach((p, idx) => { p.teamId = idx % tc; });
      broadcast(currentRoom);
    });

    socket.on('wh:start', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      if (currentRoom.settings.mode === 'teams') {
        currentRoom.teams.forEach(t => { t.active = currentRoom.players.some(p => p.teamId === t.id); t.totalCash = 0; t.roundCash = 0; });
      }
      currentRoom.players.forEach(p => { p.totalCash = 0; p.roundCash = 0; });
      currentRoom.deck = shuffle(WHEEL_PUZZLES);
      currentRoom.round = 0;
      currentRoom.turnIdx = 0;
      startRound(currentRoom);
    });

    socket.on('wh:spin', () => {
      if (!currentRoom || currentRoom.phase !== 'playing' || currentRoom.turnStep !== 'spin') return;
      if (!canPlayerAct(currentRoom, socket.id)) return;
      const ent = currentTurnEntity(currentRoom);
      const idx = Math.floor(Math.random() * WHEEL_WEDGES.length);
      const wedge = WHEEL_WEDGES[idx];
      const wedgeDeg = 360 / WHEEL_WEDGES.length;
      const targetMod = (360 - (idx * wedgeDeg + wedgeDeg / 2)) % 360;
      const curMod = ((currentRoom.wheelAngle % 360) + 360) % 360;
      let delta = targetMod - curMod;
      if (delta <= 0) delta += 360;
      currentRoom.wheelAngle += 1440 + delta; // 4 full rotations + exact wedge!
      currentRoom.lastWedgeIdx = idx;
      currentRoom.currentWedge = wedge;

      if (wedge.type === 'bankrupt') {
        ent.roundCash = 0;
        currentRoom.lastBanner = `💀 CSŐD! ${ent.name} elvesztette a köri pénzét!`;
        if (getEntities(currentRoom).length > 1) nextTurn(currentRoom);
        else { currentRoom.turnStep = 'spin'; }
      } else if (wedge.type === 'lose') {
        currentRoom.lastBanner = `⏭️ PASSZ! ${ent.name} kimarad ebből a körből.`;
        if (getEntities(currentRoom).length > 1) nextTurn(currentRoom);
        else { currentRoom.turnStep = 'spin'; }
      } else if (wedge.type === 'double') {
        ent.roundCash = Math.max(ent.roundCash * 2, 200000);
        currentRoom.turnStep = 'guess';
        currentRoom.lastBanner = `🔥 DUPLA! ${ent.name} válassz egy mássalhangzót!`;
      } else {
        currentRoom.turnStep = 'guess';
        currentRoom.lastBanner = `💰 ${wedge.label} Ft! ${ent.name} válassz egy mássalhangzót!`;
      }
      broadcast(currentRoom);
    });

    socket.on('wh:guess', ({ letter } = {}, cb) => {
      if (!currentRoom || currentRoom.phase !== 'playing') return;
      if (!canPlayerAct(currentRoom, socket.id)) return;
      const ch = String(letter || '').toUpperCase().slice(0, 1);
      if (!ch || currentRoom.usedLetters.has(ch)) return cb && cb({ ok: false, error: 'Ez a betű már volt!' });

      const ent = currentTurnEntity(currentRoom);
      const isVowel = VOWELS.has(ch);

      if (isVowel) {
        if (ent.roundCash < 50000) return cb && cb({ ok: false, error: 'Magánhangzó vásárlásához min. 50 000 Ft kell!' });
        ent.roundCash -= 50000;
      } else {
        if (currentRoom.turnStep !== 'guess') return cb && cb({ ok: false, error: 'Előbb pörgesd meg a kereket!' });
      }

      currentRoom.usedLetters.add(ch);
      const count = [...currentRoom.puzzle.text].filter(c => c === ch).length;
      if (count > 0) {
        currentRoom.revealed.add(ch);
        if (!isVowel) {
          const val = (currentRoom.currentWedge?.value || 100000) * count;
          ent.roundCash += val;
          currentRoom.lastBanner = `✅ ${count} db „${ch}” betű! (+${val.toLocaleString('hu-HU')} Ft)`;
          currentRoom.turnStep = 'spin';
        } else {
          currentRoom.lastBanner = `✅ ${count} db „${ch}” magánhangzó!`;
        }
        // Check if entire puzzle is revealed
        const allShown = [...currentRoom.puzzle.text].every(c => c === ' ' || currentRoom.revealed.has(c));
        if (allShown) { winRound(currentRoom, ent); return cb && cb({ ok: true }); }
      } else {
        currentRoom.lastBanner = `❌ Nincs „${ch}” betű a feladványban!`;
        if (getEntities(currentRoom).length > 1) nextTurn(currentRoom);
        else { currentRoom.turnStep = 'spin'; }
      }
      if (cb) cb({ ok: true });
      broadcast(currentRoom);
    });

    socket.on('wh:solve', ({ guess } = {}, cb) => {
      if (!currentRoom || currentRoom.phase !== 'playing') return;
      if (!canPlayerAct(currentRoom, socket.id)) return;
      const ent = currentTurnEntity(currentRoom);
      if (normHu(guess) === normHu(currentRoom.puzzle.text)) {
        winRound(currentRoom, ent);
        if (cb) cb({ ok: true, correct: true });
      } else {
        currentRoom.lastBanner = `❌ Nem ez a megfejtés (${ent.name})!`;
        if (getEntities(currentRoom).length > 1) nextTurn(currentRoom);
        else { currentRoom.turnStep = 'spin'; }
        broadcast(currentRoom);
        if (cb) cb({ ok: true, correct: false });
      }
    });

    socket.on('wh:next_round', () => {
      if (!currentRoom || currentRoom.phase !== 'round_over') return;
      if (currentRoom.hostId !== socket.id && currentRoom.settings.mode !== 'solo') return;
      startRound(currentRoom);
    });

    socket.on('wh:back_lobby', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      currentRoom.phase = 'lobby';
      broadcast(currentRoom);
    });

    function leave() {
      if (!currentRoom) return;
      const r = currentRoom;
      currentRoom = null;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { rooms.delete(r.code); return; }
      if (r.hostId === socket.id) r.hostId = r.players[0].id;
      if (r.settings.mode === 'teams') {
        r.teams.forEach(t => { t.active = r.players.some(p => p.teamId === t.id); });
      }
      const ents = getEntities(r);
      if (ents.length) r.turnIdx = r.turnIdx % ents.length;
      broadcast(r);
    }
    socket.on('wh:leave', leave);
    socket.on('disconnect', leave);
  });
}

// ============================================================================
// 2. 💼 ÁLL AZ ALKU! (DEAL OR NO DEAL) -> /deal
// ============================================================================
const DEAL_VALUES_22 = [
  1, 5, 10, 50, 100, 500, 1000, 5000, 10000, 25000, 50000,
  100000, 250000, 500000, 1000000, 2500000, 5000000, 7500000, 10000000, 15000000, 25000000, 50000000
];
const DEAL_VALUES_16 = [
  1, 10, 100, 1000, 10000, 50000, 100000, 250000,
  500000, 1000000, 2500000, 5000000, 10000000, 15000000, 25000000, 50000000
];
const BANKER_QUOTES = [
  '„Nagylelkű vagyok ma este… de ne kísértsétek a sorsot!”',
  '„Vigyétek a biztos pénzt, mielőtt kinyílik az 50 millió!”',
  '„Ennél jobb ajánlatot ma már biztosan nem kaptok!”',
  '„Látom a szemükben a félelmet… Áll az alku?”',
  '„Bátor döntés lenne továbbmenni, én nem merném!”'
];

function attachDealServer(io) {
  const nsp = io.of('/deal');
  const rooms = new Map();

  function calcBankerOffer(room) {
    const remaining = room.cases.filter(c => !c.opened).map(c => c.value);
    if (!remaining.length) return 0;
    const avg = remaining.reduce((s, v) => s + v, 0) / remaining.length;
    const progress = room.cases.filter(c => c.opened).length / room.cases.length;
    const factor = 0.52 + progress * 0.44; // rises from ~52% to ~96% of EV!
    const raw = avg * factor;
    if (raw >= 1000000) return Math.round(raw / 50000) * 50000;
    if (raw >= 100000) return Math.round(raw / 10000) * 10000;
    if (raw >= 10000) return Math.round(raw / 1000) * 1000;
    return Math.max(100, Math.round(raw / 100) * 100);
  }

  function casesToOpenThisRound(room) {
    const unopened = room.cases.filter(c => !c.opened && c.num !== room.myCaseNum).length;
    if (unopened > 14) return 5;
    if (unopened > 9) return 4;
    if (unopened > 5) return 3;
    if (unopened > 2) return 2;
    return 1;
  }

  function buildState(room) {
    const vals = room.settings.caseCount === 16 ? DEAL_VALUES_16 : DEAL_VALUES_22;
    const dealVotes = room.players.filter(p => p.vote === 'deal').length;
    const noDealVotes = room.players.filter(p => p.vote === 'nodeal').length;
    return {
      code: room.code,
      phase: room.phase, // 'lobby' | 'pick_own' | 'opening' | 'banker' | 'final_swap' | 'gameover'
      settings: room.settings,
      values: vals,
      cases: room.cases.map(c => ({
        num: c.num,
        opened: c.opened,
        value: (c.opened || room.phase === 'gameover') ? c.value : null,
        isOwn: c.num === room.myCaseNum,
        holderName: c.holderName || null
      })),
      myCaseNum: room.myCaseNum,
      toOpenLeft: room.toOpenLeft,
      bankerOffer: room.bankerOffer,
      bankerQuote: room.bankerQuote,
      offerHistory: room.offerHistory,
      wonAmount: room.wonAmount,
      ownCaseValue: room.phase === 'gameover' ? (room.cases.find(c => c.num === room.myCaseNum)?.value || 0) : null,
      dealVotes,
      noDealVotes,
      lastBanner: room.lastBanner || '',
      players: room.players.map(p => ({ id: p.id, name: p.name, isHost: p.id === room.hostId, vote: p.vote }))
    };
  }

  function broadcast(room) {
    nsp.to(room.code).emit('dl:state', buildState(room));
  }

  function startNewGame(room) {
    const vals = shuffle(room.settings.caseCount === 16 ? DEAL_VALUES_16 : DEAL_VALUES_22);
    // Assign guests as briefcase holders for fun 20-player party vibe!
    const guests = shuffle(room.players);
    room.cases = vals.map((v, i) => ({
      num: i + 1,
      value: v,
      opened: false,
      holderName: guests.length > 1 ? guests[i % guests.length].name : null
    }));
    room.myCaseNum = null;
    room.phase = 'pick_own';
    room.toOpenLeft = 0;
    room.bankerOffer = 0;
    room.bankerQuote = '';
    room.offerHistory = [];
    room.wonAmount = 0;
    room.players.forEach(p => { p.vote = null; });
    room.lastBanner = '💼 Válasszátok ki a SAJÁT szerencsetáskátokat!';
    broadcast(room);
  }

  nsp.on('connection', (socket) => {
    let currentRoom = null;

    socket.on('dl:create', ({ name, solo } = {}, cb) => {
      const cleanName = String(name || '').trim().slice(0, 18) || 'Játékos';
      const code = genCode(rooms);
      const room = {
        code, hostId: socket.id, phase: 'lobby',
        settings: { caseCount: 22, solo: Boolean(solo) },
        players: [{ id: socket.id, name: cleanName, vote: null }],
        cases: [], myCaseNum: null, toOpenLeft: 0,
        bankerOffer: 0, bankerQuote: '', offerHistory: [], wonAmount: 0, lastBanner: ''
      };
      rooms.set(code, room);
      currentRoom = room;
      socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id });
      if (solo) startNewGame(room);
      else broadcast(room);
    });

    socket.on('dl:join', ({ code, name } = {}, cb) => {
      const c = String(code || '').trim().toUpperCase();
      const room = rooms.get(c);
      if (!room) return cb && cb({ ok: false, error: 'Nincs ilyen szobakód!' });
      if (room.players.length >= 30) return cb && cb({ ok: false, error: 'A szoba megtelt!' });
      const cleanName = String(name || '').trim().slice(0, 18) || 'Vendég';
      room.players.push({ id: socket.id, name: cleanName, vote: null });
      currentRoom = room;
      socket.join(c);
      if (cb) cb({ ok: true, code: room.code, playerId: socket.id });
      broadcast(room);
    });

    socket.on('dl:settings', (patch = {}) => {
      if (!currentRoom || currentRoom.hostId !== socket.id || currentRoom.phase !== 'lobby') return;
      if ([16, 22].includes(Number(patch.caseCount))) currentRoom.settings.caseCount = Number(patch.caseCount);
      broadcast(currentRoom);
    });

    socket.on('dl:start', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      startNewGame(currentRoom);
    });

    socket.on('dl:pick_case', ({ num } = {}) => {
      if (!currentRoom) return;
      const n = Number(num);
      const box = currentRoom.cases.find(c => c.num === n);
      if (!box || box.opened) return;

      if (currentRoom.phase === 'pick_own') {
        if (currentRoom.hostId !== socket.id && !currentRoom.settings.solo) return;
        currentRoom.myCaseNum = n;
        currentRoom.phase = 'opening';
        currentRoom.toOpenLeft = casesToOpenThisRound(currentRoom);
        currentRoom.lastBanner = `💼 A #${n} táska a tiétek! Nyissatok ki ${currentRoom.toOpenLeft} táskát!`;
        broadcast(currentRoom);
      } else if (currentRoom.phase === 'opening') {
        if (n === currentRoom.myCaseNum) return;
        // Any player can open a case in party mode (or host/solo)!
        box.opened = true;
        currentRoom.toOpenLeft--;
        const isBig = box.value >= 1000000;
        currentRoom.lastBanner = `${isBig ? '😱 AUCS!' : '🎉 SZUPER!'} A #${n} táskában ${box.value.toLocaleString('hu-HU')} Ft volt!`;

        const unopenedOthers = currentRoom.cases.filter(c => !c.opened && c.num !== currentRoom.myCaseNum);
        if (unopenedOthers.length === 1) {
          currentRoom.phase = 'final_swap';
          currentRoom.lastBanner = '🔥 UTOLSÓ 2 TÁSKA! Megtartjátok a sajátotokat vagy cseréltek?';
        } else if (currentRoom.toOpenLeft <= 0) {
          currentRoom.phase = 'banker';
          currentRoom.bankerOffer = calcBankerOffer(currentRoom);
          currentRoom.bankerQuote = BANKER_QUOTES[Math.floor(Math.random() * BANKER_QUOTES.length)];
          currentRoom.offerHistory.push(currentRoom.bankerOffer);
          currentRoom.players.forEach(p => { p.vote = null; });
          currentRoom.lastBanner = `📞 HÍV A BANKÁR! Ajánlata: ${currentRoom.bankerOffer.toLocaleString('hu-HU')} Ft!`;
        }
        broadcast(currentRoom);
      }
    });

    socket.on('dl:vote', ({ choice } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'banker') return;
      if (choice !== 'deal' && choice !== 'nodeal') return;
      const p = currentRoom.players.find(x => x.id === socket.id);
      if (!p) return;
      p.vote = choice;
      // In solo mode or 1-player room, resolve immediately!
      if (currentRoom.players.length === 1) {
        if (choice === 'deal') {
          currentRoom.wonAmount = currentRoom.bankerOffer;
          currentRoom.phase = 'gameover';
          currentRoom.lastBanner = `🤝 ÁLL AZ ALKU! Elvittél ${currentRoom.wonAmount.toLocaleString('hu-HU')} Ft-ot!`;
        } else {
          currentRoom.phase = 'opening';
          currentRoom.toOpenLeft = casesToOpenThisRound(currentRoom);
          currentRoom.lastBanner = `🔥 NEM ÁLL AZ ALKU! Nyiss ki még ${currentRoom.toOpenLeft} táskát!`;
        }
      }
      broadcast(currentRoom);
    });

    socket.on('dl:banker_decide', ({ choice } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'banker' || currentRoom.hostId !== socket.id) return;
      const dealVotes = currentRoom.players.filter(p => p.vote === 'deal').length;
      const noDealVotes = currentRoom.players.filter(p => p.vote === 'nodeal').length;
      const finalChoice = choice || (dealVotes > noDealVotes ? 'deal' : 'nodeal');
      if (finalChoice === 'deal') {
        currentRoom.wonAmount = currentRoom.bankerOffer;
        currentRoom.phase = 'gameover';
        currentRoom.lastBanner = `🤝 ÁLL AZ ALKU! A társaság elvitte a(z) ${currentRoom.wonAmount.toLocaleString('hu-HU')} Ft-ot!`;
      } else {
        currentRoom.phase = 'opening';
        currentRoom.toOpenLeft = casesToOpenThisRound(currentRoom);
        currentRoom.lastBanner = `🔥 TOVÁBB! Nyissatok ki még ${currentRoom.toOpenLeft} táskát!`;
      }
      broadcast(currentRoom);
    });

    socket.on('dl:final_choice', ({ swap } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'final_swap') return;
      if (currentRoom.hostId !== socket.id && !currentRoom.settings.solo) return;
      const other = currentRoom.cases.find(c => !c.opened && c.num !== currentRoom.myCaseNum);
      if (swap && other) currentRoom.myCaseNum = other.num;
      const myBox = currentRoom.cases.find(c => c.num === currentRoom.myCaseNum);
      currentRoom.wonAmount = myBox ? myBox.value : 0;
      currentRoom.phase = 'gameover';
      currentRoom.lastBanner = `💼 A #${currentRoom.myCaseNum} táskát nyitottátok ki: ${currentRoom.wonAmount.toLocaleString('hu-HU')} Ft!`;
      broadcast(currentRoom);
    });

    socket.on('dl:back_lobby', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      currentRoom.phase = 'lobby';
      broadcast(currentRoom);
    });

    function leave() {
      if (!currentRoom) return;
      const r = currentRoom;
      currentRoom = null;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { rooms.delete(r.code); return; }
      if (r.hostId === socket.id) r.hostId = r.players[0].id;
      broadcast(r);
    }
    socket.on('dl:leave', leave);
    socket.on('disconnect', leave);
  });
}

// ============================================================================
// 3. ⏱️ MARADJ TALPON! (STILL STANDING TRAPDOOR DUEL) -> /talpon
// ============================================================================
const TALPON_CLUES = [
  { q: 'Magyarország legnagyobb tava', a: 'BALATON' },
  { q: 'Budapestet kettészelő folyó', a: 'DUNA' },
  { q: 'Magyarország második leghosszabb folyója', a: 'TISZA' },
  { q: 'A magyar nemzeti eledel piros fűszere', a: 'PAPRIKA' },
  { q: 'A Himnusz költője (vezetéknév)', a: 'KÖLCSEY' },
  { q: 'A Nemzeti dal költője (vezetéknév)', a: 'PETŐFI' },
  { q: 'Magyarország legmagasabb hegycsúcsa', a: 'KÉKES' },
  { q: 'A bűvös kocka feltalálója (vezetéknév)', a: 'RUBIK' },
  { q: 'A golyóstoll feltalálója (vezetéknév)', a: 'BÍRÓ' },
  { q: 'Az Aranycsapat legendás csatára (vezetéknév)', a: 'PUSKÁS' },
  { q: 'Olaszország fővárosa', a: 'RÓMA' },
  { q: 'Franciaország fővárosa', a: 'PÁRIZS' },
  { q: 'Ausztria fővárosa', a: 'BÉCS' },
  { q: 'Anglia fővárosa', a: 'LONDON' },
  { q: 'Németország fővárosa', a: 'BERLIN' },
  { q: 'Spanyolország fővárosa', a: 'MADRID' },
  { q: 'Japán fővárosa', a: 'TOKIÓ' },
  { q: 'Egyiptom híres építménye', a: 'PIRAMIS' },
  { q: 'A Naphoz legközelebbi bolygó', a: 'MERKÚR' },
  { q: 'A vörös bolygó', a: 'MARS' },
  { q: 'Gyűrűs bolygó a Naprendszerben', a: 'SZATURNUSZ' },
  { q: 'A legnagyobb bolygó a Naprendszerben', a: 'JUPITER' },
  { q: 'A leggyorsabb szárazföldi állat', a: 'GEPÁRD' },
  { q: 'Ausztrália ugráló erszényes állata', a: 'KENGURU' },
  { q: 'A tenger legnagyobb emlősállata', a: 'BÁLNA' },
  { q: 'Fekete-fehér röpképtelen madár', a: 'PINGVIN' },
  { q: 'Híres magyar pásztorkutya raszta szőrrel', a: 'PULI' },
  { q: 'Híres magyar szilveszteri főzelék', a: 'LENCSE' },
  { q: 'Éjfélkor bontott buborékos ital', a: 'PEZSGŐ' },
  { q: 'Magyar lángos kedvelt feltéte', a: 'TEJFÖL' },
  { q: 'Híres tokaji édes bor', a: 'ASZÚ' },
  { q: 'Eger híres vörösbora', a: 'BIKAVÉR' },
  { q: 'Híres egri várkapitány (vezetéknév)', a: 'DOBÓ' },
  { q: 'Az igazságos magyar király keresztneve', a: 'MÁTYÁS' },
  { q: 'Első magyar királyunk keresztneve', a: 'ISTVÁN' },
  { q: 'A Pál utcai fiúk bátor kisfiúja (vezetéknév)', a: 'NEMECSEK' },
  { q: 'Vuk, a kis rajzfilmhős milyen állat?', a: 'RÓKA' },
  { q: 'A 200 forintos érmén látható budapesti híd', a: 'LÁNCHÍD' },
  { q: 'Magyarország legnagyobb pusztája', a: 'HORTOBÁGY' },
  { q: 'A C-vitamin magyar Nobel-díjasa (vezetéknév)', a: 'SZENTGYÖRGYI' },
  { q: 'Mona Lisa festője (keresztnév)', a: 'LEONARDO' },
  { q: 'Rómeó szerelme', a: 'JÚLIA' },
  { q: 'Sakkban a legértékesebb bábu a király után', a: 'VEZÉR' },
  { q: 'Téli csúszós csapadék', a: 'ÓNOSESŐ' },
  { q: 'A szivárvány legfelső színe', a: 'PIROS' },
  { q: 'A víz szilárd halmazállapota', a: 'JÉG' },
  { q: 'A második helyezett érmének nemesféme', a: 'EZÜST' },
  { q: 'A világ legmagasabb hegycsúcsa (utótag)', a: 'EVEREST' },
  { q: 'Dél-Amerika legnagyobb országa', a: 'BRAZÍLIA' },
  { q: 'A tangó hazája', a: 'ARGENTÍNA' },
  { q: 'A pizza és tészta hazája', a: 'OLASZORSZÁG' },
  { q: 'A szauna és ezer tó országa', a: 'FINNORSZÁG' },
  { q: 'A fáraók és a Nílus országa', a: 'EGYIPTOM' },
  { q: 'A világ legmélyebb tava', a: 'BAJKÁL' },
  { q: 'A gyémánt kémiai eleme', a: 'SZÉN' },
  { q: 'A vért pumpáló szervünk', a: 'SZÍV' },
  { q: 'Az inzulint termelő szerv', a: 'HASNYÁLMIRIGY' },
  { q: 'A csillagászati év 12. hónapja', a: 'DECEMBER' },
  { q: 'Az év első hónapja', a: 'JANUÁR' },
  { q: 'Tejszínhabos, csokis magyar desszert (… galuska)', a: 'SOMLÓI' },
  { q: 'Magyarország fővárosa', a: 'BUDAPEST' },
  { q: 'A magyar pénznem neve', a: 'FORINT' },
  { q: 'Magyarország második legnagyobb városa', a: 'DEBRECEN' },
  { q: 'A napfény városa a Tisza partján', a: 'SZEGED' },
  { q: 'A Mecsek lábánál fekvő mediterrán magyar város', a: 'PÉCS' },
  { q: 'A folyók városa a Kisalföldön', a: 'GYŐR' },
  { q: 'Levendulájáról híres balatoni félsziget', a: 'TIHANY' },
  { q: 'Híres magyar termáltó Zala vármegyében', a: 'HÉVÍZ' },
  { q: 'Az Alföld híres szikes pusztája és nemzeti parkja', a: 'BUGAC' },
  { q: 'Magyarország legnagyobb szigete a Dunán (…-sziget)', a: 'CSEPEL' },
  { q: 'Híres kék festésű porcelángyár a Bakonyban', a: 'HEREND' },
  { q: 'Vörösboráról világhírű baranyai borvidék', a: 'VILLÁNY' },
  { q: 'Szeged híres fűszeres téli felvágottja', a: 'SZALÁMI' },
  { q: 'Békéscsaba és Gyula híres füstölt húskészítménye', a: 'KOLBÁSZ' },
  { q: 'Magyar lángos másik klasszikus feltéte a tejföl mellett', a: 'SAJT' },
  { q: 'Kenyértésztából sült, parázson forgatott édesség', a: 'KÜRTŐSKALÁCS' },
  { q: 'A szilveszteri szerencsehozó háziállat', a: 'MALAC' },
  { q: 'Az újév első napjának hónapja után következő hónap', a: 'FEBRUÁR' },
  { q: 'Az év legrövidebb hónapja utáni tavaszi hónap', a: 'MÁRCIUS' },
  { q: 'Az 1848-as forradalom egyik vezetője (vezetéknév)', a: 'KOSSUTH' },
  { q: 'A Lánchíd megálmodója, a legnagyobb magyar (vezetéknév)', a: 'SZÉCHENYI' },
  { q: 'A haza bölcse, a kiegyezés atyja (vezetéknév)', a: 'DEÁK' },
  { q: 'Az Egri csillagok írója (vezetéknév)', a: 'GÁRDONYI' },
  { q: 'A Toldi költője (vezetéknév)', a: 'ARANY' },
  { q: 'A Szózat költője (vezetéknév)', a: 'VÖRÖSMARTY' },
  { q: 'Az ember tragédiája szerzője (vezetéknév)', a: 'MADÁCH' },
  { q: 'A Bánk bán szerzője (vezetéknév)', a: 'KATONA' },
  { q: 'A Himnusz zeneszerzője (vezetéknév)', a: 'ERKEL' },
  { q: 'Világhírű magyar zongoraművész és zeneszerző (vezetéknév)', a: 'LISZT' },
  { q: 'A magyar népzene gyűjtője Kodály mellett (vezetéknév)', a: 'BARTÓK' },
  { q: 'A Pál utcai fiúk írója (vezetéknév)', a: 'MOLNÁR' },
  { q: 'A világ legnépesebb országa Ázsiában', a: 'INDIA' },
  { q: 'A Nagy Fal országa', a: 'KÍNA' },
  { q: 'Görögország fővárosa', a: 'ATHÉN' },
  { q: 'Portugália fővárosa', a: 'LISSZABON' },
  { q: 'Csehország fővárosa', a: 'PRÁGA' },
  { q: 'Lengyelország fővárosa', a: 'VARSÓ' },
  { q: 'Hollandia fővárosa', a: 'AMSZTERDAM' },
  { q: 'Belgium fővárosa', a: 'BRÜSSZEL' },
  { q: 'Svédország fővárosa', a: 'STOCKHOLM' },
  { q: 'Norvégia fővárosa', a: 'OSLO' },
  { q: 'Dánia fővárosa', a: 'KOPPENHÁGA' },
  { q: 'Írország fővárosa', a: 'DUBLIN' },
  { q: 'Horvátország fővárosa', a: 'ZÁGRÁB' },
  { q: 'Szlovákia fővárosa', a: 'POZSONY' },
  { q: 'Románia fővárosa', a: 'BUKAREST' },
  { q: 'Törökország fővárosa', a: 'ANKARA' },
  { q: 'Oroszország fővárosa', a: 'MOSZKVA' },
  { q: 'Kanada fővárosa', a: 'OTTAWA' },
  { q: 'Ausztrália fővárosa', a: 'CANBERRA' },
  { q: 'A világ leghosszabb hegysége Dél-Amerikában', a: 'ANDOK' },
  { q: 'Európa legmagasabb hegysége', a: 'ALPOK' },
  { q: 'A világ legnagyobb sivataga Afrikában', a: 'SZAHARA' },
  { q: 'A világ legbővizűbb folyója Dél-Amerikában', a: 'AMAZONAS' },
  { q: 'A Föld egyetlen természetes holdja', a: 'HOLD' },
  { q: 'Naprendszerünk központi csillaga', a: 'NAP' },
  { q: 'A Földhöz legközelebbi bolygó, az Esthajnalcsillag', a: 'VÉNUSZ' },
  { q: 'Az óceánok legokosabb, ugráló emlőse', a: 'DELFIN' },
  { q: 'Az afrikai szavanna leghosszabb nyakú állata', a: 'ZSIRÁF' },
  { q: 'Az erdő királyának nevezett nagy ragadozó', a: 'MEDVE' },
  { q: 'A mézet gyűjtő szorgos rovar', a: 'MÉH' },
  { q: 'Nyolclábú hálószövő ízeltlábú', a: 'PÓK' },
  { q: 'Tüskékkel borított kis kerti emlős', a: 'SÜN' },
  { q: 'Éjszakai repülő emlősállat', a: 'DENEVÉR' },
  { q: 'A fehér-fekete csíkos afrikai patás', a: 'ZEBRA' },
  { q: 'Az elefánt orrának neve', a: 'ORMÁNY' },
  { q: 'A csiga hátán lévő védelmező rész', a: 'HÁZ' },
  { q: 'A fényt megtörő, 7 színű égi jelenség', a: 'SZIVÁRVÁNY' },
  { q: 'A villámlást követő hangjelenség', a: 'MENNYDÖRGÉS' },
  { q: 'A fák zöld színét adó pigmentanyag', a: 'KLOROFILL' },
  { q: 'A levegőben leggyakoribb gáz (78%)', a: 'NITROGÉN' },
  { q: 'A légzéshez nélkülözhetetlen gáz', a: 'OXIGÉN' },
  { q: 'A konyhasó hétköznapi neve', a: 'SÓ' },
  { q: 'A csontok legfontosabb ásványi anyaga', a: 'KALCIUM' },
  { q: 'Hat húros pengetős hangszer', a: 'GITÁR' },
  { q: 'Vonós hangszer, a zenekar legkisebb vonósa', a: 'HEGEDŰ' },
  { q: 'Fehér és fekete billentyűs hangszer', a: 'ZONGORA' },
  { q: 'A sakkjáték végső, nyerő állása', a: 'SAKKMATT' }
];
{
  const seenT = new Set(TALPON_CLUES.map(c => c.a.toUpperCase()));
  for (const extra of buildDerivedBanks().talponExtra) {
    if (!seenT.has(extra.a.toUpperCase())) {
      seenT.add(extra.a.toUpperCase());
      TALPON_CLUES.push(extra);
    }
  }
}

function makeLetterMask(word) {
  const chars = [...word];
  const indices = chars.map((_, i) => i);
  // Reveal ~35% of letters as classic Maradj Talpon hints!
  const revealCnt = Math.max(1, Math.floor(chars.length * 0.36));
  const picked = new Set(shuffle(indices).slice(0, revealCnt));
  return chars.map((ch, i) => (picked.has(i) ? ch : '_'));
}

function attachTalponServer(io) {
  const nsp = io.of('/talpon');
  const rooms = new Map();

  function clearTimer(room) {
    if (room.timer) { clearTimeout(room.timer); room.timer = null; }
  }

  function buildState(room) {
    const activeTurn = room.duel ? room.duel.turn : null; // 'challenger' | 'defender'
    const turnPlayer = activeTurn === 'challenger'
      ? room.players.find(p => p.id === room.challengerId)
      : room.players.find(p => p.id === room.defenderId);

    return {
      code: room.code,
      phase: room.phase, // 'lobby' | 'pick_opponent' | 'duel' | 'fallen' | 'gameover'
      settings: room.settings,
      challengerId: room.challengerId,
      defenderId: room.defenderId,
      turnSide: activeTurn,
      turnPlayerId: turnPlayer ? turnPlayer.id : null,
      turnPlayerName: turnPlayer ? turnPlayer.name : '',
      clue: room.duel ? {
        q: room.duel.clue.q,
        mask: room.duel.mask,
        answer: room.phase !== 'duel' ? room.duel.clue.a : null
      } : null,
      timeEndsAt: room.timeEndsAt,
      pot: room.pot,
      fallenName: room.fallenName || '',
      lastBanner: room.lastBanner || '',
      players: room.players.map(p => ({
        id: p.id, name: p.name, isHost: p.id === room.hostId, isBot: Boolean(p.isBot),
        alive: p.alive, passes: p.passes, wins: p.wins, prize: p.prize
      }))
    };
  }

  function broadcast(room) {
    nsp.to(room.code).emit('tp:state', buildState(room));
  }

  function nextClue(room) {
    clearTimer(room);
    if (!room.deck.length) room.deck = shuffle(TALPON_CLUES);
    const clue = room.deck.pop();
    room.duel.clue = clue;
    room.duel.mask = makeLetterMask(clue.a);
    const secs = Number(room.settings.turnTime) || 20;
    room.timeEndsAt = Date.now() + secs * 1000;

    const turnId = room.duel.turn === 'challenger' ? room.challengerId : room.defenderId;
    const turnP = room.players.find(p => p.id === turnId);

    // If Bot's turn in solo mode, schedule bot answer!
    if (turnP && turnP.isBot) {
      const thinkMs = 2400 + Math.floor(Math.random() * 2600);
      room.timer = setTimeout(() => {
        if (room.phase !== 'duel') return;
        const botHits = Math.random() < 0.62;
        if (botHits) {
          room.lastBanner = `🤖 ${turnP.name} eltalálta: ${clue.a}!`;
          room.duel.turn = room.duel.turn === 'challenger' ? 'defender' : 'challenger';
          nextClue(room);
        } else {
          handleFall(room, turnP);
        }
      }, thinkMs);
    } else {
      room.timer = setTimeout(() => {
        if (room.phase !== 'duel') return;
        handleFall(room, turnP);
      }, secs * 1000 + 250);
    }
    broadcast(room);
  }

  function handleFall(room, loser) {
    clearTimer(room);
    if (!loser) return;
    loser.alive = false;
    room.fallenName = loser.name;
    const winnerId = loser.id === room.challengerId ? room.defenderId : room.challengerId;
    const winner = room.players.find(p => p.id === winnerId);
    if (winner) {
      winner.wins++;
      room.pot += 250000 * winner.wins;
      winner.prize = room.pot;
      room.challengerId = winner.id;
    }

    const remainingOpponents = room.players.filter(p => p.alive && p.id !== room.challengerId);
    if (remainingOpponents.length === 0) {
      room.phase = 'gameover';
      room.lastBanner = `🏆 ${winner?.name || 'Győztes'} MARADT TALPON! Nyeremény: ${room.pot.toLocaleString('hu-HU')} Ft!`;
    } else {
      room.phase = 'fallen';
      room.lastBanner = `🕳️ ${loser.name} BEESETT A CSAPÓAJTÓN! (Megfejtés: ${room.duel?.clue?.a || ''})`;
    }
    room.timeEndsAt = null;
    broadcast(room);
  }

  function startDuel(room, defenderId) {
    room.defenderId = defenderId;
    room.phase = 'duel';
    room.duel = { turn: 'challenger', clue: null, mask: [] };
    const ch = room.players.find(p => p.id === room.challengerId);
    const df = room.players.find(p => p.id === room.defenderId);
    room.lastBanner = `⚔️ PÁRBAJ: ${ch?.name} vs ${df?.name}!`;
    nextClue(room);
  }

  nsp.on('connection', (socket) => {
    let currentRoom = null;

    socket.on('tp:create', ({ name, solo } = {}, cb) => {
      const cleanName = String(name || '').trim().slice(0, 18) || 'Játékos';
      const code = genCode(rooms);
      const players = [{ id: socket.id, name: cleanName, alive: true, passes: 2, wins: 0, prize: 0, isBot: false }];
      if (solo) {
        ['Bot Béla', 'Bot Zsuzsi', 'Bot Gábor', 'Bot Eszter', 'Bot Feri'].forEach((bn, i) => {
          players.push({ id: `bot_${i}`, name: bn, alive: true, passes: 1, wins: 0, prize: 0, isBot: true });
        });
      }
      const room = {
        code, hostId: socket.id, phase: 'lobby',
        settings: { turnTime: 20, passes: 2, solo: Boolean(solo) },
        players, challengerId: socket.id, defenderId: null,
        deck: shuffle(TALPON_CLUES), duel: null,
        pot: 100000, fallenName: '', timeEndsAt: null, timer: null, lastBanner: ''
      };
      rooms.set(code, room);
      currentRoom = room;
      socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id });
      if (solo) {
        room.phase = 'pick_opponent';
        room.lastBanner = '🎯 Válassz ellenfelet a párbajhoz!';
        broadcast(room);
      } else {
        broadcast(room);
      }
    });

    socket.on('tp:join', ({ code, name } = {}, cb) => {
      const c = String(code || '').trim().toUpperCase();
      const room = rooms.get(c);
      if (!room) return cb && cb({ ok: false, error: 'Nincs ilyen szobakód!' });
      if (room.players.length >= 25) return cb && cb({ ok: false, error: 'A szoba megtelt!' });
      const cleanName = String(name || '').trim().slice(0, 18) || 'Vendég';
      room.players.push({ id: socket.id, name: cleanName, alive: true, passes: room.settings.passes, wins: 0, prize: 0, isBot: false });
      currentRoom = room;
      socket.join(c);
      if (cb) cb({ ok: true, code: room.code, playerId: socket.id });
      broadcast(room);
    });

    socket.on('tp:settings', (patch = {}) => {
      if (!currentRoom || currentRoom.hostId !== socket.id || currentRoom.phase !== 'lobby') return;
      if ([15, 20, 30].includes(Number(patch.turnTime))) currentRoom.settings.turnTime = Number(patch.turnTime);
      if ([1, 2, 3].includes(Number(patch.passes))) currentRoom.settings.passes = Number(patch.passes);
      broadcast(currentRoom);
    });

    socket.on('tp:start', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      if (currentRoom.players.length < 2) return;
      currentRoom.players.forEach(p => { p.alive = true; p.passes = currentRoom.settings.passes; p.wins = 0; p.prize = 0; });
      currentRoom.challengerId = currentRoom.players[0].id;
      currentRoom.pot = 100000;
      currentRoom.deck = shuffle(TALPON_CLUES);
      currentRoom.phase = 'pick_opponent';
      currentRoom.lastBanner = `🎯 ${currentRoom.players[0].name} áll középen! Válassz ellenfelet!`;
      broadcast(currentRoom);
    });

    socket.on('tp:pick_opponent', ({ opponentId } = {}) => {
      if (!currentRoom || (currentRoom.phase !== 'pick_opponent' && currentRoom.phase !== 'fallen')) return;
      if (socket.id !== currentRoom.challengerId && socket.id !== currentRoom.hostId) return;
      const opp = currentRoom.players.find(p => p.id === opponentId && p.alive && p.id !== currentRoom.challengerId);
      if (!opp) return;
      startDuel(currentRoom, opp.id);
    });

    socket.on('tp:answer', ({ text } = {}, cb) => {
      if (!currentRoom || currentRoom.phase !== 'duel') return;
      const turnId = currentRoom.duel.turn === 'challenger' ? currentRoom.challengerId : currentRoom.defenderId;
      if (socket.id !== turnId) return;
      if (normHu(text) === normHu(currentRoom.duel.clue.a)) {
        const p = currentRoom.players.find(x => x.id === socket.id);
        currentRoom.lastBanner = `✅ ${p?.name}: ${currentRoom.duel.clue.a}!`;
        currentRoom.duel.turn = currentRoom.duel.turn === 'challenger' ? 'defender' : 'challenger';
        if (cb) cb({ ok: true, correct: true });
        nextClue(currentRoom);
      } else {
        if (cb) cb({ ok: true, correct: false });
      }
    });

    socket.on('tp:pass', () => {
      if (!currentRoom || currentRoom.phase !== 'duel') return;
      const turnId = currentRoom.duel.turn === 'challenger' ? currentRoom.challengerId : currentRoom.defenderId;
      if (socket.id !== turnId) return;
      const p = currentRoom.players.find(x => x.id === socket.id);
      if (!p || p.passes <= 0) return;
      p.passes--;
      currentRoom.lastBanner = `⏭️ ${p.name} PASSZOLT! (${p.passes} passza maradt)`;
      currentRoom.duel.turn = currentRoom.duel.turn === 'challenger' ? 'defender' : 'challenger';
      nextClue(currentRoom);
    });

    socket.on('tp:back_lobby', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      clearTimer(currentRoom);
      currentRoom.phase = 'lobby';
      broadcast(currentRoom);
    });

    function leave() {
      if (!currentRoom) return;
      const r = currentRoom;
      currentRoom = null;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.some(p => !p.isBot)) { clearTimer(r); rooms.delete(r.code); return; }
      if (r.hostId === socket.id) r.hostId = r.players.find(p => !p.isBot)?.id || r.players[0].id;
      if (r.phase === 'duel' && (socket.id === r.challengerId || socket.id === r.defenderId)) {
        clearTimer(r);
        r.phase = 'pick_opponent';
        r.challengerId = r.players.find(p => p.alive)?.id || r.players[0].id;
      }
      broadcast(r);
    }
    socket.on('tp:leave', leave);
    socket.on('disconnect', leave);
  });
}

module.exports = function attachTvShowsServer(io) {
  attachWheelServer(io);
  attachDealServer(io);
  attachTalponServer(io);
};
