// ============================================================================
// 📺 HUNGARIAN TV SHOWS PART 2 SERVER
//   1. 👨‍👩‍👧‍👦 100-ból 1 / Családi Viszály (Family Feud) -> /feud
//   2. 🧩 Kockázat / Jeopardy!                      -> /jeopardy
//   3. 🎶 Énekeld tovább! (Finish the Lyric)        -> /lyrics
// All 3 support 1-player Solo AND 2-30 player Team / Party modes!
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

function normHu(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

const TEAM_DEFS = [
  { id: 0, name: 'Piros Csapat', icon: '🔴', color: '#ff4757' },
  { id: 1, name: 'Kék Csapat', icon: '🔵', color: '#24e5ff' },
  { id: 2, name: 'Zöld Csapat', icon: '🟢', color: '#2ed573' },
  { id: 3, name: 'Arany Csapat', icon: '🟡', color: '#ffdf5e' }
];

// ============================================================================
// 1. 👨‍👩‍👧‍👦 100-BÓL 1 / CSALÁDI VISZÁLY (FAMILY FEUD) -> /feud
// ============================================================================
const FEUD_SURVEYS = [
  {
    q: 'Megkérdeztünk 100 embert: Mit csinálnak az emberek szilveszter éjfélkor?',
    answers: [
      { text: 'Pezsgőt bontanak / koccintanak', pts: 34, keys: ['pezsgo', 'koccint', 'iszik', 'ital'] },
      { text: 'Tűzijátékot néznek', pts: 24, keys: ['tuzijatek', 'raketa', 'petarda'] },
      { text: 'Csókolóznak / ölelkeznek', pts: 18, keys: ['csok', 'olel', 'puszi', 'szeret'] },
      { text: 'Himnuszt énekelnek', pts: 12, keys: ['himnusz', 'enek'] },
      { text: 'BÚÉK-ot kívánnak / SMS-t írnak', pts: 7, keys: ['buek', 'sms', 'uzen', 'telefon', 'boldog'] },
      { text: 'Táncolnak / buliznak', pts: 5, keys: ['tanc', 'buli', 'zene'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Mi van szinte MINDEN magyar hűtőszekrényben?',
    answers: [
      { text: 'Tej', pts: 28, keys: ['tej'] },
      { text: 'Tojás', pts: 22, keys: ['tojas'] },
      { text: 'Sajt', pts: 18, keys: ['sajt', 'trappista'] },
      { text: 'Vaj / Margarin', pts: 13, keys: ['vaj', 'margarin', 'rama'] },
      { text: 'Felvágott / Kolbász / Párizsi', pts: 11, keys: ['felvagott', 'kolbasz', 'parizsi', 'sonka', 'szalami'] },
      { text: 'Sör / Üdítő / Ketchup', pts: 8, keys: ['sor', 'udito', 'ketchup', 'mustar', 'majonez', 'tejf'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Milyen kifogással késnek el az emberek a munkából?',
    answers: [
      { text: 'Dugó volt / forgalom', pts: 32, keys: ['dugo', 'forgalom', 'baleset', 'auto'] },
      { text: 'Elaludtam / nem szólt az ébresztő', pts: 26, keys: ['elaludt', 'ebreszto', 'aludt', 'keson'] },
      { text: 'Késett a busz / vonat / BKV', pts: 18, keys: ['busz', 'vonat', 'mav', 'bkv', 'villamos', 'metro'] },
      { text: 'Gyerek / család miatt', pts: 10, keys: ['gyerek', 'iskola', 'ovoda', 'csalad'] },
      { text: 'Orvosnál voltam / rosszul lettem', pts: 8, keys: ['orvos', 'beteg', 'rosszul', 'gyomor'] },
      { text: 'Defekt / lerobbant az autó', pts: 6, keys: ['defekt', 'lerobbant', 'kocsi'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Mi az, amit mindenki megfogad január 1-jén (aztán feladja)?',
    answers: [
      { text: 'Fogyókúra / lefogyok', pts: 35, keys: ['fogy', 'dieta', 'egeszseges', 'kevesebb'] },
      { text: 'Sportolás / edzőterem', pts: 27, keys: ['sport', 'edz', 'fut', 'konditerem', 'mozg'] },
      { text: 'Leszokom a dohányzásról', pts: 16, keys: ['cigi', 'dohany', 'fust'] },
      { text: 'Kevesebb alkohol / buli', pts: 9, keys: ['alkohol', 'iszik', 'pia', 'buli'] },
      { text: 'Spórolás / több pénz', pts: 8, keys: ['sporol', 'penz', 'takar'] },
      { text: 'Nyelvtanulás / olvasás', pts: 5, keys: ['nyelv', 'angol', 'tanul', 'olvas'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Mit viszünk magunkkal a Balatonra a strandra?',
    answers: [
      { text: 'Törölköző / pokróc', pts: 30, keys: ['torolkozo', 'pokroc', 'pledd', 'gyekeny'] },
      { text: 'Naptej / napolaj', pts: 24, keys: ['naptej', 'napolaj', 'krem'] },
      { text: 'Fürdőruha', pts: 17, keys: ['furdoruha', 'bikini', 'nadrag'] },
      { text: 'Napszemüveg', pts: 12, keys: ['napszemuveg', 'szemuveg'] },
      { text: 'Papucs', pts: 9, keys: ['papucs'] },
      { text: 'Matrac / labda / hűtőtáska', pts: 8, keys: ['matrac', 'labda', 'huto', 'viz', 'kaja', 'sapka'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Melyik a legfinomabb magyar étel?',
    answers: [
      { text: 'Gulyásleves', pts: 30, keys: ['gulyas'] },
      { text: 'Pörkölt nokedlivel', pts: 23, keys: ['porkolt', 'paprikas', 'nokedli'] },
      { text: 'Töltött káposzta', pts: 18, keys: ['toltott', 'kaposzta'] },
      { text: 'Lángos', pts: 13, keys: ['langos'] },
      { text: 'Rántott hús', pts: 9, keys: ['rantott', 'hus'] },
      { text: 'Halászlé / Palacsinta / Túrós csusza', pts: 7, keys: ['halaszle', 'palacsinta', 'csusza', 'lecso'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Mit csinál valaki, ha nyer a lottón 1 milliárd Ft-ot?',
    answers: [
      { text: 'Házat / lakást vesz', pts: 34, keys: ['haz', 'lakas', 'ingatlan', 'villa'] },
      { text: 'Utazik / világkörüli út', pts: 24, keys: ['utaz', 'nyaral', 'vilag'] },
      { text: 'Autót vesz', pts: 17, keys: ['auto', 'kocsi', 'ferrari', 'mercedes'] },
      { text: 'Felmond a munkahelyén', pts: 11, keys: ['felmond', 'munka', 'nemdolgozik'] },
      { text: 'Ad a családnak / barátoknak', pts: 8, keys: ['csalad', 'barat', 'segit', 'jotekony'] },
      { text: 'Befekteti / bankba teszi', pts: 6, keys: ['befektet', 'bank', 'kamat', 'arany'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Mi idegesíti legjobban az autósokat vezetés közben?',
    answers: [
      { text: 'Nem indexelnek', pts: 31, keys: ['index', 'iranyjelzo'] },
      { text: 'Dugó / lassú sofőrök', pts: 25, keys: ['dugo', 'lassu', 'totoj', 'bamul'] },
      { text: 'Kátyúk / rossz utak', pts: 16, keys: ['katyu', 'ut', 'aszfalt'] },
      { text: 'Telefonoznak vezetés közben', pts: 12, keys: ['telefon', 'mobil'] },
      { text: 'Bevágnak elém / tolakszanak', pts: 9, keys: ['bevag', 'tolak', 'eloz', 'bunko'] },
      { text: 'Piros lámpa / parkolóhely hiánya', pts: 7, keys: ['piros', 'lampa', 'parkol', 'duda'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Melyik ajándéknak örülnek legkevésbé karácsonykor?',
    answers: [
      { text: 'Zokni', pts: 36, keys: ['zokni'] },
      { text: 'Tusfürdő / Dezodor csomag', pts: 24, keys: ['tusfurdo', 'dezodor', 'parfum', 'szappan', 'kozmetika'] },
      { text: 'Bögre', pts: 15, keys: ['bogre', 'csesze'] },
      { text: 'Pulóver / Pizsama', pts: 11, keys: ['pulover', 'pizsama', 'ruha', 'alsonadrag'] },
      { text: 'Dísztárgy / Porfogó', pts: 8, keys: ['disz', 'porfogo', 'gyertya', 'vaza'] },
      { text: 'Könyv / Konyhai eszköz', pts: 6, keys: ['konyv', 'konyha', 'serpenyo', 'nyakkendo'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Mit szoktak az emberek elveszíteni otthon?',
    answers: [
      { text: 'Kulcs', pts: 33, keys: ['kulcs'] },
      { text: 'Távirányító', pts: 24, keys: ['taviranyito', 'kapcsolo'] },
      { text: 'Telefon', pts: 18, keys: ['telefon', 'mobil'] },
      { text: 'Zokni párja', pts: 12, keys: ['zokni'] },
      { text: 'Szemüveg', pts: 8, keys: ['szemuveg'] },
      { text: 'Pénztárca / Töltő', pts: 5, keys: ['penztarca', 'tolto', 'toll', 'oll'] }
    ]
  }
];

function attachFeudServer(io) {
  const nsp = io.of('/feud');
  const rooms = new Map();

  function activeTeams(room) {
    return room.teams.filter(t => t.active);
  }

  function currentTeam(room) {
    const ts = activeTeams(room);
    if (!ts.length) return null;
    room.turnIdx = room.turnIdx % ts.length;
    return ts[room.turnIdx];
  }

  function canAct(room, socketId) {
    if (room.settings.solo) return true;
    const t = currentTeam(room);
    const p = room.players.find(x => x.id === socketId);
    if (!t || !p) return false;
    return p.teamId === t.id || socketId === room.hostId;
  }

  function buildState(room) {
    const ct = currentTeam(room);
    const isRevealAll = room.phase === 'round_over' || room.phase === 'gameover';
    return {
      code: room.code,
      phase: room.phase, // 'lobby' | 'playing' | 'steal' | 'round_over' | 'gameover'
      settings: room.settings,
      round: room.round,
      totalRounds: room.settings.totalRounds,
      turnTeamId: ct ? ct.id : null,
      turnTeamName: ct ? ct.name : '',
      strikes: room.strikes,
      roundPot: room.roundPot,
      survey: room.survey ? {
        q: room.survey.q,
        answers: room.survey.answers.map((a, i) => ({
          idx: i,
          revealed: isRevealAll || room.revealed.has(i),
          text: (isRevealAll || room.revealed.has(i)) ? a.text : null,
          pts: (isRevealAll || room.revealed.has(i)) ? a.pts : null
        }))
      } : null,
      lastBanner: room.lastBanner || '',
      players: room.players.map(p => ({ id: p.id, name: p.name, isHost: p.id === room.hostId, teamId: p.teamId })),
      teams: room.teams.map(t => ({
        id: t.id, name: t.name, icon: t.icon, color: t.color, active: t.active, score: t.score,
        memberCount: room.players.filter(p => p.teamId === t.id).length
      }))
    };
  }

  function broadcast(room) {
    nsp.to(room.code).emit('fd:state', buildState(room));
  }

  function startRound(room) {
    if (room.round >= room.settings.totalRounds) {
      room.phase = 'gameover';
      room.lastBanner = '🏆 VÉGEREDMÉNY — 100-BÓL 1!';
      broadcast(room);
      return;
    }
    room.round++;
    room.phase = 'playing';
    room.strikes = 0;
    room.roundPot = 0;
    room.revealed = new Set();
    room.survey = room.deck.pop() || shuffle(FEUD_SURVEYS)[0];
    const ct = currentTeam(room);
    room.lastBanner = `👨‍👩‍👧‍👦 ${room.round}. kör! ${ct ? ct.name + ' tippel!' : ''}`;
    broadcast(room);
  }

  nsp.on('connection', (socket) => {
    let currentRoom = null;

    socket.on('fd:create', ({ name, solo } = {}, cb) => {
      const cleanName = String(name || '').trim().slice(0, 18) || 'Játékos';
      const code = genCode(rooms);
      const room = {
        code, hostId: socket.id, phase: 'lobby',
        settings: { teamCount: 2, totalRounds: 4, solo: Boolean(solo) },
        players: [{ id: socket.id, name: cleanName, teamId: 0 }],
        teams: TEAM_DEFS.slice(0, 2).map(td => ({ ...td, active: true, score: 0 })),
        deck: shuffle(FEUD_SURVEYS), survey: null, revealed: new Set(),
        round: 0, turnIdx: 0, strikes: 0, roundPot: 0, lastBanner: ''
      };
      rooms.set(code, room);
      currentRoom = room;
      socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id });
      if (solo) {
        room.teams = [{ ...TEAM_DEFS[0], name: cleanName, active: true, score: 0 }];
        startRound(room);
      } else {
        broadcast(room);
      }
    });

    socket.on('fd:join', ({ code, name } = {}, cb) => {
      const c = String(code || '').trim().toUpperCase();
      const room = rooms.get(c);
      if (!room) return cb && cb({ ok: false, error: 'Nincs ilyen szobakód!' });
      if (room.players.length >= 30) return cb && cb({ ok: false, error: 'A szoba megtelt!' });
      const cleanName = String(name || '').trim().slice(0, 18) || 'Vendég';
      const tc = room.settings.teamCount || 2;
      let best = 0, min = Infinity;
      for (let i = 0; i < tc; i++) {
        const cnt = room.players.filter(p => p.teamId === i).length;
        if (cnt < min) { min = cnt; best = i; }
      }
      room.players.push({ id: socket.id, name: cleanName, teamId: best });
      currentRoom = room;
      socket.join(c);
      if (cb) cb({ ok: true, code: room.code, playerId: socket.id });
      broadcast(room);
    });

    socket.on('fd:settings', (patch = {}) => {
      if (!currentRoom || currentRoom.hostId !== socket.id || currentRoom.phase !== 'lobby') return;
      if ([2, 3, 4].includes(Number(patch.teamCount))) {
        currentRoom.settings.teamCount = Number(patch.teamCount);
        currentRoom.teams = TEAM_DEFS.slice(0, currentRoom.settings.teamCount).map(td => ({ ...td, active: true, score: 0 }));
        currentRoom.players.forEach((p, i) => { if (p.teamId >= currentRoom.settings.teamCount) p.teamId = i % currentRoom.settings.teamCount; });
      }
      if ([3, 4, 6].includes(Number(patch.totalRounds))) currentRoom.settings.totalRounds = Number(patch.totalRounds);
      broadcast(currentRoom);
    });

    socket.on('fd:pick_team', ({ teamId } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'lobby') return;
      const p = currentRoom.players.find(x => x.id === socket.id);
      const tid = Number(teamId);
      if (!p || isNaN(tid) || tid < 0 || tid >= currentRoom.settings.teamCount) return;
      p.teamId = tid;
      broadcast(currentRoom);
    });

    socket.on('fd:randomize_teams', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id || currentRoom.phase !== 'lobby') return;
      const tc = currentRoom.settings.teamCount || 2;
      shuffle(currentRoom.players).forEach((p, i) => { p.teamId = i % tc; });
      broadcast(currentRoom);
    });

    socket.on('fd:start', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      if (!currentRoom.settings.solo) {
        currentRoom.teams.forEach(t => { t.active = currentRoom.players.some(p => p.teamId === t.id); t.score = 0; });
      } else {
        currentRoom.teams.forEach(t => { t.score = 0; });
      }
      currentRoom.deck = shuffle(FEUD_SURVEYS);
      currentRoom.round = 0;
      currentRoom.turnIdx = 0;
      startRound(currentRoom);
    });

    socket.on('fd:guess', ({ text } = {}, cb) => {
      if (!currentRoom || (currentRoom.phase !== 'playing' && currentRoom.phase !== 'steal')) return;
      if (!canAct(currentRoom, socket.id)) return;
      const g = normHu(text);
      if (g.length < 2) return cb && cb({ ok: false });

      let hitIdx = -1;
      currentRoom.survey.answers.forEach((ans, idx) => {
        if (hitIdx !== -1 || currentRoom.revealed.has(idx)) return;
        const ansNorm = normHu(ans.text);
        if (ansNorm.includes(g) || g.includes(ansNorm) || ans.keys.some(k => g.includes(k) || k.includes(g))) {
          hitIdx = idx;
        }
      });

      const ct = currentTeam(currentRoom);
      if (hitIdx !== -1) {
        currentRoom.revealed.add(hitIdx);
        const ans = currentRoom.survey.answers[hitIdx];
        currentRoom.roundPot += ans.pts;
        if (currentRoom.phase === 'steal') {
          ct.score += currentRoom.roundPot;
          currentRoom.phase = currentRoom.round >= currentRoom.settings.totalRounds ? 'gameover' : 'round_over';
          currentRoom.lastBanner = `🔥 SIKERES RABLÁS! ${ct.name} elvitte a(z) ${currentRoom.roundPot} pontot! („${ans.text}”)`;
        } else if (currentRoom.revealed.size >= currentRoom.survey.answers.length) {
          ct.score += currentRoom.roundPot;
          currentRoom.phase = currentRoom.round >= currentRoom.settings.totalRounds ? 'gameover' : 'round_over';
          currentRoom.lastBanner = `🎉 TÖKÉLETES KÖR! ${ct.name} kipucolta a táblát (+${currentRoom.roundPot} pont)!`;
        } else {
          currentRoom.lastBanner = `✅ TALÁLAT #${hitIdx + 1}: ${ans.text} (+${ans.pts} pont)!`;
        }
        if (cb) cb({ ok: true, hit: true });
      } else {
        if (currentRoom.phase === 'steal') {
          // Steal failed -> previous team gets the pot!
          const ts = activeTeams(currentRoom);
          const prevIdx = (currentRoom.turnIdx - 1 + ts.length) % ts.length;
          const prevTeam = ts[prevIdx];
          if (prevTeam) prevTeam.score += currentRoom.roundPot;
          currentRoom.phase = currentRoom.round >= currentRoom.settings.totalRounds ? 'gameover' : 'round_over';
          currentRoom.lastBanner = `❌ NEM SIKERÜLT A RABLÁS! ${prevTeam?.name} megtartotta a(z) ${currentRoom.roundPot} pontot!`;
        } else {
          currentRoom.strikes++;
          if (currentRoom.strikes >= 3) {
            const ts = activeTeams(currentRoom);
            if (ts.length > 1) {
              currentRoom.turnIdx = (currentRoom.turnIdx + 1) % ts.length;
              currentRoom.phase = 'steal';
              currentRoom.lastBanner = `❌❌❌ 3 HIBA! ${currentTeam(currentRoom)?.name} RABLÁSI ESÉLYT KAP ${currentRoom.roundPot} pontért!`;
            } else {
              ct.score += currentRoom.roundPot;
              currentRoom.phase = currentRoom.round >= currentRoom.settings.totalRounds ? 'gameover' : 'round_over';
              currentRoom.lastBanner = `❌❌❌ 3 HIBA! Összegyűjtöttél ${currentRoom.roundPot} pontot ebben a körben!`;
            }
          } else {
            currentRoom.lastBanner = `❌ X (${currentRoom.strikes} / 3 hiba) — „${String(text).trim()}” nincs a táblán!`;
          }
        }
        if (cb) cb({ ok: true, hit: false });
      }
      broadcast(currentRoom);
    });

    socket.on('fd:next_round', () => {
      if (!currentRoom || currentRoom.phase !== 'round_over') return;
      if (currentRoom.hostId !== socket.id && !currentRoom.settings.solo) return;
      const ts = activeTeams(currentRoom);
      if (ts.length > 1) currentRoom.turnIdx = (currentRoom.turnIdx + 1) % ts.length;
      startRound(currentRoom);
    });

    socket.on('fd:back_lobby', () => {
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
      if (!r.settings.solo) {
        r.teams.forEach(t => { t.active = r.players.some(p => p.teamId === t.id); });
        const ts = activeTeams(r);
        if (ts.length) r.turnIdx = r.turnIdx % ts.length;
      }
      broadcast(r);
    }
    socket.on('fd:leave', leave);
    socket.on('disconnect', leave);
  });
}

// ============================================================================
// 2. 🧩 KOCKÁZAT / JEOPARDY! -> /jeopardy
// ============================================================================
const JEOPARDY_BOARD = [
  {
    cat: '🇭🇺 Magyarország',
    items: [
      { pts: 100, q: 'Melyik a leghosszabb folyónk, amely Magyarországon áthalad?', a: ['Duna', 'Tisza', 'Dráva', 'Rába'] },
      { pts: 200, q: 'Melyik városban található a híres Zsolnay Kulturális Negyed?', a: ['Pécs', 'Szeged', 'Győr', 'Debrecen'] },
      { pts: 300, q: 'Hány vármegyéje van Magyarországnak (Budapest nélkül)?', a: ['19', '18', '20', '21'] },
      { pts: 400, q: 'Melyik évben alapították a Magyar Tudományos Akadémiát?', a: ['1825', '1848', '1867', '1802'] },
      { pts: 500, q: 'Melyik magyar feltaláló nevéhez fűződik a holográfia?', a: ['Gábor Dénes', 'Neumann János', 'Jedlik Ányos', 'Bíró László'] }
    ]
  },
  {
    cat: '🎬 Film & Zene',
    items: [
      { pts: 100, q: 'Ki alakította a Keresztapa című filmben Don Vito Corleonét?', a: ['Marlon Brando', 'Al Pacino', 'Robert De Niro', 'Joe Pesci'] },
      { pts: 200, q: 'Melyik együttes slágere a „Gyöngyhajú lány”?', a: ['Omega', 'Illés', 'LGT', 'Edda'] },
      { pts: 300, q: 'Melyik magyar film nyert Oscar-díjat 2016-ban?', a: ['Saul fia', 'Mephisto', 'Testről és lélekről', 'Kincsem'] },
      { pts: 400, q: 'Melyik évben mutatták be az első Star Wars filmet?', a: ['1977', '1975', '1980', '1983'] },
      { pts: 500, q: 'Ki szerezte a „Négy évszak” hegedűverseny-sorozatot?', a: ['Antonio Vivaldi', 'J. S. Bach', 'W. A. Mozart', 'L. van Beethoven'] }
    ]
  },
  {
    cat: '🌍 Világ & Utazás',
    items: [
      { pts: 100, q: 'Melyik városban áll az Eiffel-torony?', a: ['Párizs', 'London', 'Brüsszel', 'Róma'] },
      { pts: 200, q: 'Mi Ausztrália fővárosa?', a: ['Canberra', 'Sydney', 'Melbourne', 'Perth'] },
      { pts: 300, q: 'Melyik országban található a Machu Picchu?', a: ['Peru', 'Chile', 'Mexikó', 'Kolumbia'] },
      { pts: 400, q: 'Melyik a világ legmélyebb tava?', a: ['Bajkál-tó', 'Tanganyika-tó', 'Kaszpi-tenger', 'Viktória-tó'] },
      { pts: 500, q: 'Mi Kazahsztán fővárosa?', a: ['Asztana', 'Almati', 'Taskent', 'Baku'] }
    ]
  },
  {
    cat: '🔬 Tudomány',
    items: [
      { pts: 100, q: 'Mi a víz vegyjele?', a: ['H2O', 'CO2', 'O2', 'H2SO4'] },
      { pts: 200, q: 'Hány csontja van egy felnőtt embernek?', a: ['206', '186', '224', '250'] },
      { pts: 300, q: 'Mi az arany vegyjele?', a: ['Au', 'Ag', 'Fe', 'Cu'] },
      { pts: 400, q: 'Melyik fém folyékony szobahőmérsékleten?', a: ['Higany', 'Ólom', 'Cink', 'Réz'] },
      { pts: 500, q: 'Melyik kémiai elem vegyjele a „W”?', a: ['Volfrám', 'Vanádium', 'Bizmut', 'Xenon'] }
    ]
  },
  {
    cat: '🍻 Gasztro & Sport',
    items: [
      { pts: 100, q: 'Hány játékos van egyszerre egy focicsapatban a pályán?', a: ['11', '10', '9', '12'] },
      { pts: 200, q: 'Melyik országból származik a paella?', a: ['Spanyolország', 'Olaszország', 'Portugália', 'Mexikó'] },
      { pts: 300, q: 'Melyik városban volt a 2024-es nyári olimpia?', a: ['Párizs', 'Tokió', 'London', 'Rió'] },
      { pts: 400, q: 'Hány aranyat nyert Hosszú Katinka a 2016-os olimpián?', a: ['3', '2', '4', '1'] },
      { pts: 500, q: 'Melyik évben nyerte Hajós Alfréd az első magyar olimpiai aranyat?', a: ['1896', '1900', '1904', '1908'] }
    ]
  }
];

function attachJeopardyServer(io) {
  const nsp = io.of('/jeopardy');
  const rooms = new Map();

  function activeTeams(room) {
    return room.teams.filter(t => t.active);
  }

  function currentTeam(room) {
    const ts = activeTeams(room);
    if (!ts.length) return null;
    room.turnIdx = room.turnIdx % ts.length;
    return ts[room.turnIdx];
  }

  function buildBoard() {
    const ddCat = Math.floor(Math.random() * JEOPARDY_BOARD.length);
    const ddRow = 1 + Math.floor(Math.random() * 4);
    return JEOPARDY_BOARD.map((col, ci) => ({
      cat: col.cat,
      cells: col.items.map((it, ri) => {
        const mixed = shuffle(it.a.map((t, i) => ({ t, ok: i === 0 })));
        return {
          ci, ri, pts: it.pts, q: it.q,
          options: mixed.map(x => x.t),
          correctIdx: mixed.findIndex(x => x.ok),
          used: false,
          dailyDouble: ci === ddCat && ri === ddRow
        };
      })
    }));
  }

  function buildState(room) {
    const ct = currentTeam(room);
    const cell = room.activeCell;
    const isRev = room.phase === 'reveal';
    return {
      code: room.code,
      phase: room.phase, // 'lobby' | 'board' | 'question' | 'reveal' | 'gameover'
      settings: room.settings,
      turnTeamId: ct ? ct.id : null,
      turnTeamName: ct ? ct.name : '',
      board: room.board.map(col => ({
        cat: col.cat,
        cells: col.cells.map(c => ({ ci: c.ci, ri: c.ri, pts: c.pts, used: c.used }))
      })),
      activeCell: cell ? {
        cat: room.board[cell.ci].cat,
        pts: cell.dailyDouble ? cell.pts * 2 : cell.pts,
        dailyDouble: cell.dailyDouble,
        q: cell.q,
        options: cell.options,
        correctIdx: isRev ? cell.correctIdx : null,
        pickedIdx: isRev ? room.pickedIdx : null
      } : null,
      lastBanner: room.lastBanner || '',
      players: room.players.map(p => ({ id: p.id, name: p.name, isHost: p.id === room.hostId, teamId: p.teamId })),
      teams: room.teams.map(t => ({
        id: t.id, name: t.name, icon: t.icon, color: t.color, active: t.active, score: t.score,
        memberCount: room.players.filter(p => p.teamId === t.id).length
      }))
    };
  }

  function broadcast(room) {
    nsp.to(room.code).emit('jp:state', buildState(room));
  }

  nsp.on('connection', (socket) => {
    let currentRoom = null;

    socket.on('jp:create', ({ name, solo } = {}, cb) => {
      const cleanName = String(name || '').trim().slice(0, 18) || 'Játékos';
      const code = genCode(rooms);
      const room = {
        code, hostId: socket.id, phase: 'lobby',
        settings: { teamCount: 2, solo: Boolean(solo) },
        players: [{ id: socket.id, name: cleanName, teamId: 0 }],
        teams: TEAM_DEFS.slice(0, 2).map(td => ({ ...td, active: true, score: 0 })),
        board: buildBoard(), activeCell: null, pickedIdx: null, turnIdx: 0, lastBanner: ''
      };
      rooms.set(code, room);
      currentRoom = room;
      socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id });
      if (solo) {
        room.teams = [{ ...TEAM_DEFS[0], name: cleanName, active: true, score: 0 }];
        room.phase = 'board';
        room.lastBanner = '🧩 Válassz egy témakört és pontértéket!';
        broadcast(room);
      } else {
        broadcast(room);
      }
    });

    socket.on('jp:join', ({ code, name } = {}, cb) => {
      const c = String(code || '').trim().toUpperCase();
      const room = rooms.get(c);
      if (!room) return cb && cb({ ok: false, error: 'Nincs ilyen szobakód!' });
      if (room.players.length >= 30) return cb && cb({ ok: false, error: 'A szoba megtelt!' });
      const cleanName = String(name || '').trim().slice(0, 18) || 'Vendég';
      const tc = room.settings.teamCount || 2;
      let best = 0, min = Infinity;
      for (let i = 0; i < tc; i++) {
        const cnt = room.players.filter(p => p.teamId === i).length;
        if (cnt < min) { min = cnt; best = i; }
      }
      room.players.push({ id: socket.id, name: cleanName, teamId: best });
      currentRoom = room;
      socket.join(c);
      if (cb) cb({ ok: true, code: room.code, playerId: socket.id });
      broadcast(room);
    });

    socket.on('jp:settings', (patch = {}) => {
      if (!currentRoom || currentRoom.hostId !== socket.id || currentRoom.phase !== 'lobby') return;
      if ([2, 3, 4].includes(Number(patch.teamCount))) {
        currentRoom.settings.teamCount = Number(patch.teamCount);
        currentRoom.teams = TEAM_DEFS.slice(0, currentRoom.settings.teamCount).map(td => ({ ...td, active: true, score: 0 }));
        currentRoom.players.forEach((p, i) => { if (p.teamId >= currentRoom.settings.teamCount) p.teamId = i % currentRoom.settings.teamCount; });
      }
      broadcast(currentRoom);
    });

    socket.on('jp:pick_team', ({ teamId } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'lobby') return;
      const p = currentRoom.players.find(x => x.id === socket.id);
      const tid = Number(teamId);
      if (!p || isNaN(tid) || tid < 0 || tid >= currentRoom.settings.teamCount) return;
      p.teamId = tid;
      broadcast(currentRoom);
    });

    socket.on('jp:randomize_teams', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id || currentRoom.phase !== 'lobby') return;
      const tc = currentRoom.settings.teamCount || 2;
      shuffle(currentRoom.players).forEach((p, i) => { p.teamId = i % tc; });
      broadcast(currentRoom);
    });

    socket.on('jp:start', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      if (!currentRoom.settings.solo) {
        currentRoom.teams.forEach(t => { t.active = currentRoom.players.some(p => p.teamId === t.id); t.score = 0; });
      } else {
        currentRoom.teams.forEach(t => { t.score = 0; });
      }
      currentRoom.board = buildBoard();
      currentRoom.activeCell = null;
      currentRoom.turnIdx = 0;
      currentRoom.phase = 'board';
      currentRoom.lastBanner = `🧩 ${currentTeam(currentRoom)?.name} választ mezőt!`;
      broadcast(currentRoom);
    });

    socket.on('jp:pick_cell', ({ ci, ri } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'board') return;
      const ct = currentTeam(currentRoom);
      const p = currentRoom.players.find(x => x.id === socket.id);
      if (!currentRoom.settings.solo && p?.teamId !== ct?.id && socket.id !== currentRoom.hostId) return;
      const cell = currentRoom.board[Number(ci)]?.cells[Number(ri)];
      if (!cell || cell.used) return;
      cell.used = true;
      currentRoom.activeCell = cell;
      currentRoom.pickedIdx = null;
      currentRoom.phase = 'question';
      currentRoom.lastBanner = cell.dailyDouble
        ? `🌟 NAPI DUPLÁZÓ! ${ct?.name} DUPLA PONTÉRT (${cell.pts * 2} pt) játszik!`
        : `🧩 ${currentRoom.board[cell.ci].cat} — ${cell.pts} pont (${ct?.name})`;
      broadcast(currentRoom);
    });

    socket.on('jp:answer', ({ opt } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'question' || !currentRoom.activeCell) return;
      const ct = currentTeam(currentRoom);
      const p = currentRoom.players.find(x => x.id === socket.id);
      if (!currentRoom.settings.solo && p?.teamId !== ct?.id && socket.id !== currentRoom.hostId) return;
      const o = Number(opt);
      const cell = currentRoom.activeCell;
      const pts = cell.dailyDouble ? cell.pts * 2 : cell.pts;
      currentRoom.pickedIdx = o;
      currentRoom.phase = 'reveal';
      if (o === cell.correctIdx) {
        ct.score += pts;
        currentRoom.lastBanner = `✅ HELYES! ${ct.name} +${pts} pont!`;
      } else {
        ct.score = Math.max(0, ct.score - Math.floor(pts / 2));
        currentRoom.lastBanner = `❌ HIBÁS! Helyes válasz: ${cell.options[cell.correctIdx]} (-${Math.floor(pts / 2)} pont)`;
      }
      broadcast(currentRoom);
    });

    socket.on('jp:next_board', () => {
      if (!currentRoom || currentRoom.phase !== 'reveal') return;
      if (currentRoom.hostId !== socket.id && !currentRoom.settings.solo) return;
      const anyLeft = currentRoom.board.some(col => col.cells.some(c => !c.used));
      if (!anyLeft) {
        currentRoom.phase = 'gameover';
        currentRoom.activeCell = null;
        currentRoom.lastBanner = '🏆 MINDEN MEZŐ ELFOGYOTT — VÉGEREDMÉNY!';
      } else {
        const ts = activeTeams(currentRoom);
        if (ts.length > 1) currentRoom.turnIdx = (currentRoom.turnIdx + 1) % ts.length;
        currentRoom.activeCell = null;
        currentRoom.phase = 'board';
        currentRoom.lastBanner = `🧩 ${currentTeam(currentRoom)?.name} választ mezőt!`;
      }
      broadcast(currentRoom);
    });

    socket.on('jp:back_lobby', () => {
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
      if (!r.settings.solo) {
        r.teams.forEach(t => { t.active = r.players.some(p => p.teamId === t.id); });
        const ts = activeTeams(r);
        if (ts.length) r.turnIdx = r.turnIdx % ts.length;
      }
      broadcast(r);
    }
    socket.on('jp:leave', leave);
    socket.on('disconnect', leave);
  });
}

// ============================================================================
// 3. 🎶 ÉNEKELD TOVÁBB! (FINISH THE LYRIC) -> /lyrics
// ============================================================================
const LYRIC_QUESTIONS = [
  { artist: 'Korda György — Reptér', line: '„Reptér, lobog a szélben a szélzsák...”', a: ['Villognak egyre a lámpák, repülni hív a magas ég!', 'Felszáll a gép, indulunk tovább a felhők fölé!', 'Csillog a szárny, integet a kapitány!', 'Zúg a motor, irány a távoli nyár!'] },
  { artist: 'Omega — Gyöngyhajú lány', line: '„Egyszer a Nap úgy elfáradt, elaludt mély, zöld tó ölén...”', a: ['Az embereknek fájt a sötét, ő megsajnált, eljött közénk.', 'És minden csillag lehullott a földre csendesen.', 'De hajnalban felkelt újra és mosolygott felénk.', 'A szél elhozta álmát a hegyek mögül ide.'] },
  { artist: 'Soho Party — Az éjjel soha nem érhet véget', line: '„Az éjjel soha nem érhet véget...”', a: ['Varázsolj nekünk valami szépet!', 'Táncolj velem, míg felkel a hajnal!', 'Énekelj hangosan, szóljon a zene!', 'Fogd meg a kezem és ne engedd el!'] },
  { artist: 'Hungária — Csavard fel a szőnyeget', line: '„A bútorokat gyorsan told szerteszéjjel...”', a: ['Ne félj, baj nem lehet!', 'Táncolj a parketten hajnalig velem!', 'Hívd át a haverokat, indul a buli!', 'Szóljon a rock and roll egész éjjel!'] },
  { artist: 'Edda Művek — A kör', line: '„Kör közepén állok, körbevesznek jó barátok...”', a: ['Körbevesznek jó barátok és rosszak.', 'És együtt énekeljük ezt a dalt.', 'De senki nem tudja, merre induljak.', 'Csak a gitár szól az éjszakában.'] },
  { artist: 'Republic — Szállj el kismadár', line: '„Szállj el kismadár, nézd meg, hogy merre jár...”', a: ['Mondd el, hogy merre járhat ő!', 'Hozd vissza nékem a nyarat!', 'Várj meg a felhők felett!', 'Repülj át a tengeren túl!'] },
  { artist: 'Wellhello — Apuveddmeg', line: '„Apu, vedd meg nekem a várost...”', a: ['Automata váltós kocsival szelném a dombokat!', 'Vedd meg a folyót, meg a hidat is!', 'Vedd meg a nyarat, meg a Balatont!', 'Vedd meg az összes kocsit is!'] },
  { artist: 'Demjén Ferenc — Szerelemvonat', line: '„A vonat nem vár, elindult már...”', a: ['És a szerelemvonatból nincs kiszállás!', 'Nincs rajta fék, csak előre halad!', 'Vár rám az állomás messze már!', 'Felszállunk ketten az éjszakába!'] },
  { artist: 'Majka, Curtis & BLR — Belehalok', line: '„Kicsikét szűk a világ nekem, keresem benne még a helyem...”', a: ['Nem látom tisztán a holnapot, lehet, hogy ebbe én ma még belehalok.', 'Mert belehalok, ha véget ér ez az álom ma este.', 'Félig telt poharak az asztalon, már nem érdekel semmi.', 'Nem tudom, merre visz az út, de megyek tovább.'] },
  { artist: 'Charlie — Jég dupla whiskyvel', line: '„Én akkor se hívlak, ha darabokra hullok szét...”', a: ['Régóta megvan a gyógyszer, ha valami ég.', 'Csak egy pohárral kérek még ma éjjel.', 'Már rég elfelejtettem a telefonszámodat.', 'A város fényei kihunytak az ablakom alatt.'] },
  { artist: 'Neoton Família — 220 felett', line: '„Kétszázhúsz felett észre sem veszed...”', a: ['És elhagyod a valóságot!', 'Hogy milyen gyorsan múlik az idő!', 'Már messze jársz a várostól!', 'Csak a szél zúg melletted!'] },
  { artist: 'Quimby — Most múlik pontosan', line: '„Vágtatnék tovább veled az éjben...”', a: ['Az álmok foltos indián lován.', 'A csillagok fénye alatt tovább.', 'Míg el nem éri hajnal az eget.', 'A szél szárnyán messzire el.'] },
  { artist: 'Beatrice — 8 óra munka', line: '„8 óra munka, 8 óra pihenés...”', a: ['8 óra szórakozás!', '8 óra alvás, ennyi az élet!', '8 óra szabadság végre!', '8 óra buli hajnalig!'] },
  { artist: 'Máté Péter — Elmegyek', line: '„Elmegyek, elmegyek, milyen úton indulok, még nem tudom...”', a: ['Elhagyom otthonom, még a jóbarátoktól sem búcsúzom.', 'Nem nézek vissza már, csak előre visz a szívem.', 'Vár rám a messzeség, ahol talán újra rád találok.', 'Elviszem magammal az összes szép emlékünket.'] },
  { artist: 'R-GO — Ballag a katona', line: '„Akkor csak ballag a katona, még ő sem tudja, hova...”', a: ['Egy fénykép a zsebében, és egy könnycsepp a szemében.', 'Fáj a lába, de a szíve mégis dalol.', 'Megy hazafelé, várja már a kedvese.', 'Csillagok világítanak a hosszú útján.'] },
  { artist: 'Bikini — Adj helyet', line: '„Adj helyet magad mellett...”', a: ['Az ablakhoz én is odaférjek!', 'Hadd üljek melléd ezen a vonaton!', 'Ne hagyj egyedül az éjszakában!', 'Oszd meg velem az utolsó kortyot!'] },
  { artist: 'Bódi Guszti — Aranyeső', line: '„Drága Isten, arra kérlek...”', a: ['Aranyeső hulljon nékem!', 'Add meg nékem a boldogságot!', 'Vigyázz mindig a családomra!', 'Hozd el nékem a szebb holnapot!'] },
  { artist: 'Queen — Bohemian Rhapsody', line: '„Mama, just killed a man, put a gun against his head...”', a: ['Pulled my trigger, now he\'s dead.', 'I didn\'t mean to make you cry.', 'Life had just begun for me.', 'Carry on as if nothing really matters.'] },
  { artist: 'ABBA — Dancing Queen', line: '„You can dance, you can jive...”', a: ['Having the time of your life!', 'Under the neon lights tonight!', 'Feeling the music inside!', 'Moving your feet to the beat!'] },
  { artist: 'Bon Jovi — Livin\' on a Prayer', line: '„Whoa, we\'re half way there...”', a: ['Whoa-oh, livin\' on a prayer!', 'Whoa-oh, take my hand tonight!', 'Whoa-oh, never gonna stop!', 'Whoa-oh, dancing in the dark!'] }
];

function attachLyricsServer(io) {
  const nsp = io.of('/lyrics');
  const rooms = new Map();

  function clearTimer(room) {
    if (room.timer) { clearTimeout(room.timer); room.timer = null; }
  }

  function buildState(room, viewerId) {
    const q = room.questions[room.qIdx] || null;
    const isRev = room.phase === 'reveal' || room.phase === 'gameover';
    const me = room.players.find(p => p.id === viewerId);
    return {
      code: room.code,
      phase: room.phase, // 'lobby' | 'question' | 'reveal' | 'gameover'
      settings: room.settings,
      qNum: room.qIdx + 1,
      totalQ: room.questions.length,
      timeEndsAt: room.timeEndsAt,
      question: q ? {
        artist: q.artist,
        line: q.line,
        options: q.options,
        correctIdx: isRev ? q.correctIdx : null
      } : null,
      myPick: me ? me.pick : null,
      lastBanner: room.lastBanner || '',
      players: room.players.map(p => ({
        id: p.id, name: p.name, isHost: p.id === room.hostId,
        score: p.score, streak: p.streak, answered: p.pick !== null,
        lastOk: isRev ? p.lastOk : null
      }))
    };
  }

  function broadcast(room) {
    for (const p of room.players) {
      const s = nsp.sockets.get(p.id);
      if (s) s.emit('ly:state', buildState(room, p.id));
    }
  }

  function startQ(room) {
    clearTimer(room);
    if (room.qIdx >= room.questions.length) {
      room.phase = 'gameover';
      room.lastBanner = '🏆 SLÁGERBAJNOK VÉGEREDMÉNY!';
      broadcast(room);
      return;
    }
    room.phase = 'question';
    room.players.forEach(p => { p.pick = null; p.pickAt = 0; p.lastOk = null; });
    const secs = Number(room.settings.timeLimit) || 20;
    room.timeEndsAt = Date.now() + secs * 1000;
    room.lastBanner = `🎶 ${room.qIdx + 1} / ${room.questions.length}. dal — Fejezd be a sort!`;
    room.timer = setTimeout(() => revealQ(room), secs * 1000 + 250);
    broadcast(room);
  }

  function revealQ(room) {
    if (room.phase !== 'question') return;
    clearTimer(room);
    room.phase = 'reveal';
    room.timeEndsAt = null;
    const q = room.questions[room.qIdx];
    room.players.forEach(p => {
      const ok = p.pick === q.correctIdx;
      p.lastOk = ok;
      if (ok) {
        p.streak++;
        const speedBonus = Math.max(0, Math.min(50, Math.round((room.settings.timeLimit * 1000 - (p.pickAt - room.qStartAt)) / 400)));
        p.score += 100 + speedBonus + (p.streak >= 3 ? 30 : 0);
      } else {
        p.streak = 0;
      }
    });
    room.lastBanner = `✅ Helyes sor: „${q.options[q.correctIdx]}”`;
    broadcast(room);
  }

  nsp.on('connection', (socket) => {
    let currentRoom = null;

    socket.on('ly:create', ({ name, solo } = {}, cb) => {
      const cleanName = String(name || '').trim().slice(0, 18) || 'Játékos';
      const code = genCode(rooms);
      const room = {
        code, hostId: socket.id, phase: 'lobby',
        settings: { totalQ: 10, timeLimit: 20, solo: Boolean(solo) },
        players: [{ id: socket.id, name: cleanName, score: 0, streak: 0, pick: null, pickAt: 0, lastOk: null }],
        questions: [], qIdx: 0, qStartAt: 0, timeEndsAt: null, timer: null, lastBanner: ''
      };
      rooms.set(code, room);
      currentRoom = room;
      if (cb) cb({ ok: true, code, playerId: socket.id });
      if (solo) {
        room.questions = shuffle(LYRIC_QUESTIONS).slice(0, room.settings.totalQ).map(q => {
          const m = shuffle(q.a.map((t, i) => ({ t, ok: i === 0 })));
          return { artist: q.artist, line: q.line, options: m.map(x => x.t), correctIdx: m.findIndex(x => x.ok) };
        });
        room.qIdx = 0;
        room.qStartAt = Date.now();
        startQ(room);
      } else {
        broadcast(room);
      }
    });

    socket.on('ly:join', ({ code, name } = {}, cb) => {
      const c = String(code || '').trim().toUpperCase();
      const room = rooms.get(c);
      if (!room) return cb && cb({ ok: false, error: 'Nincs ilyen szobakód!' });
      if (room.players.length >= 30) return cb && cb({ ok: false, error: 'A szoba megtelt!' });
      const cleanName = String(name || '').trim().slice(0, 18) || 'Vendég';
      room.players.push({ id: socket.id, name: cleanName, score: 0, streak: 0, pick: null, pickAt: 0, lastOk: null });
      currentRoom = room;
      if (cb) cb({ ok: true, code: room.code, playerId: socket.id });
      broadcast(room);
    });

    socket.on('ly:settings', (patch = {}) => {
      if (!currentRoom || currentRoom.hostId !== socket.id || currentRoom.phase !== 'lobby') return;
      if ([8, 10, 15].includes(Number(patch.totalQ))) currentRoom.settings.totalQ = Number(patch.totalQ);
      if ([15, 20, 30].includes(Number(patch.timeLimit))) currentRoom.settings.timeLimit = Number(patch.timeLimit);
      broadcast(currentRoom);
    });

    socket.on('ly:start', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      currentRoom.players.forEach(p => { p.score = 0; p.streak = 0; });
      currentRoom.questions = shuffle(LYRIC_QUESTIONS).slice(0, currentRoom.settings.totalQ).map(q => {
        const m = shuffle(q.a.map((t, i) => ({ t, ok: i === 0 })));
        return { artist: q.artist, line: q.line, options: m.map(x => x.t), correctIdx: m.findIndex(x => x.ok) };
      });
      currentRoom.qIdx = 0;
      currentRoom.qStartAt = Date.now();
      startQ(currentRoom);
    });

    socket.on('ly:pick', ({ opt } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'question') return;
      const p = currentRoom.players.find(x => x.id === socket.id);
      if (!p || p.pick !== null) return;
      p.pick = Number(opt);
      p.pickAt = Date.now();
      broadcast(currentRoom);
      if (currentRoom.players.every(x => x.pick !== null)) revealQ(currentRoom);
    });

    socket.on('ly:next', () => {
      if (!currentRoom || currentRoom.phase !== 'reveal') return;
      if (currentRoom.hostId !== socket.id && !currentRoom.settings.solo) return;
      currentRoom.qIdx++;
      currentRoom.qStartAt = Date.now();
      startQ(currentRoom);
    });

    socket.on('ly:back_lobby', () => {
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
      if (!r.players.length) { clearTimer(r); rooms.delete(r.code); return; }
      if (r.hostId === socket.id) r.hostId = r.players[0].id;
      broadcast(r);
    }
    socket.on('ly:leave', leave);
    socket.on('disconnect', leave);
  });
}

module.exports = function attachTvShows2Server(io) {
  attachFeudServer(io);
  attachJeopardyServer(io);
  attachLyricsServer(io);
};
