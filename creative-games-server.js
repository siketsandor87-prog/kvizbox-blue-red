// ============================================================================
// CREATIVE & WORD PARTY GAMES SERVER (6 games!)
//   1. /meme       - 🃏 Memekirály (What Do You Meme)
//   2. /cah        - ⚫ Fekete Lapok (Cards Against Humanity, Normál + 18+)
//   3. /tabu       - 🤐 Tabu (Tiltott Szavak, 2 csapat + 🎲 Sorsolás)
//   4. /chameleon  - 🎭 Kaméleon (16 szavas titkos tábla)
//   5. /wavelength - 📈 Hullámhossz (Skála tippelő, 2 csapat + 🎲 Sorsolás)
//   6. /quiplash   - 🔥 Poénpárbaj (1v1 poénok + 30 fős közönségszavazás)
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

// ---------------- 1. 🃏 MEMEKIRÁLY DATA ----------------
const MEME_TEMPLATES = [
  { emoji: '😳🔥☕', bg: 'linear-gradient(135deg,#dc2626,#7c2d12)', caption: 'Amikor minden lángol körülötted, de te nyugodtan kortyolod a kávét...' },
  { emoji: '🤡💅✨', bg: 'linear-gradient(135deg,#ec4899,#6d28d9)', caption: 'Én, miután megfogadtam, hogy ma korán lefekszem...' },
  { emoji: '👀📱💨', bg: 'linear-gradient(135deg,#0284c7,#1e1b4b)', caption: 'Amikor véletlenül lájkolsz egy 4 éves képet éjjel 2-kor...' },
  { emoji: '😎💸😭', bg: 'linear-gradient(135deg,#16a34a,#064e3b)', caption: 'Fizetésnap este vs. Fizetésnap másnap reggel...' },
  { emoji: '🧠⚡🛌', bg: 'linear-gradient(135deg,#4f46e5,#1e1b4b)', caption: 'Az agyam hajnali 3-kor, amikor végre aludnom kéne...' },
  { emoji: '🐶🦴😈', bg: 'linear-gradient(135deg,#f59e0b,#78350f)', caption: 'Amikor a társaság csendes tagja megissza a 3. rövidet...' },
  { emoji: '🥂🕛🎆', bg: 'linear-gradient(135deg,#9333ea,#be185d)', caption: 'Szilveszter éjfélkor vs. Január 1. délelőtt 11-kor...' },
  { emoji: '🕵️‍♂️🔍🤨', bg: 'linear-gradient(135deg,#334155,#0f172a)', caption: 'Amikor a barátod azt mondja: „5 perc és ott vagyok!”...' },
  { emoji: '🏃‍♂️💨🚪', bg: 'linear-gradient(135deg,#ef4444,#991b1b)', caption: 'Amikor meghallod, hogy „Ingyen kaja van a konyhában!”...' },
  { emoji: '😤💻🔨', bg: 'linear-gradient(135deg,#0ea5e9,#0c4a6e)', caption: 'Hétfő reggel 8:01-kor, amikor az első e-mail megérkezik...' },
  { emoji: '🐱👑🛋️', bg: 'linear-gradient(135deg,#a855f7,#4c1d95)', caption: 'Amikor végre te nyersz egy társasjátékot a társaságban...' },
  { emoji: '🥵🌶️🥛', bg: 'linear-gradient(135deg,#ea580c,#7c2d12)', caption: '„Áh, ez egyáltalán nem csípős, bírom én!” – 10 másodperccel később...' },
  { emoji: '🚗⛽😱', bg: 'linear-gradient(135deg,#059669,#064e3b)', caption: 'Amikor kigyullad a sárga lámpa a műszerfalon, de még 40 km van hazáig...' },
  { emoji: '🎤🎶🙉', bg: 'linear-gradient(135deg,#db2777,#500724)', caption: 'Ahogy én hallom magam karaokén vs. ahogy a többiek hallják...' },
  { emoji: '🍕🤝❤️', bg: 'linear-gradient(135deg,#d97706,#78350f)', caption: 'Amikor az utolsó szelet pizzára ketten nyúltok egyszerre...' },
  { emoji: '🧊🥶🚿', bg: 'linear-gradient(135deg,#06b6d4,#164e63)', caption: 'Amikor télen 1 millimétert elfordítod a csapot hideg felé...' }
];

// ---------------- 2. ⚫ FEKETE LAPOK (CAH) DATA ----------------
const CAH_BLACK = [
  'A szilveszteri buli akkor fajult el igazán, amikor előkerült ____.',
  'Az újévi fogadalmam idén egyszerű: kevesebb stressz, több ____.',
  'A rendőr csak pislogott, amikor a csomagtartómban megtalálta: ____.',
  'A nagyi titkos húslevesének legfontosabb összetevője valójában ____.',
  'Ha megnyerném a lottót, az első dolgom az lenne, hogy veszek ____.',
  'Az első randi ott ért véget, amikor kiderült, hogy a másik gyűjti: ____.',
  'A főnököm azért adott fizetésemelést, mert végre megoldottam: ____.',
  'Mi a legjobb gyógymód másnaposság ellen? Egy jó adag ____.',
  'A pszichológusom szerint minden problémám gyökere ____.',
  'Az esküvőn mindenki elhallgatott, amikor a vőlegény megköszönte: ____.',
  'Mivel lehet a leggyorsabban elrontani egy családi ebédet? ____.',
  'A tudósok végre felfedezték, mitől lesz boldog a magyar ember: ____.',
  'Amikor éjfélkor lekapcsolták a villanyt, valaki hangosan felkiáltott: ____!',
  'A szomszédom már megint átjött panaszkodni amiatt, hogy nálam ____.',
  'Egy lakatlan szigetre csak egyetlen dolgot vinnék magammal: ____.',
  'Az idei év legabszurdabb híre: betiltották ____.'
];

const CAH_WHITE_NORMAL = [
  'egy 3 napos hideg lángos', 'a szomszéd fúrógépe vasárnap reggel 7-kor', 'egy meglepően agresszív kacsa',
  'három deci házi pálinka', 'a Wi-Fi jelszó elfelejtése', 'egy üres pezsgősüveg', 'két bal lábas gumicsizma',
  'a főnök nyaralási fotói', 'egy végtelen Excel táblázat', 'egy fél pár lyukas zokni', 'túlfőzött szilveszteri virsli',
  'egy 1998-as Suzuki Swift', 'két óra dugó az M7-esen', 'egy túl lelkes karaoke énekes', 'egy kiló fokhagymás tejföl',
  'a MÁV 45 perces késése', 'egy titkos mém-mappa', 'egy csomag lejárt ropi', 'egy elszabadult robotporszívó',
  'a nagyi kötött mellénye', 'egy véletlenül elküldött hangüzenet', 'három liter olcsó energiaital', 'egy elveszett lakáskulcs',
  'egy nagyon magabiztos amatőr DJ', 'egy műanyag kerti szék', 'egy megkérdőjelezhető tetoválás', 'egy tál hideg lencsefőzelék',
  'a társaság legrosszabb sofőrje', 'egy váratlan adóellenőrzés', 'egy szelfibot', 'egy elromlott lift',
  'egy 2000-es évekbeli csengőhang', 'egy félresikerült frizura', 'egy gyanúsan olcsó gyros', 'egy láthatatlan kerékpárút',
  'egy alvó macska a billentyűzeten', 'a szilveszteri petárda', 'egy 1000 darabos kirakó 1 hiányzó darabbal'
];

const CAH_WHITE_ADULT = [
  'egy hajnali 3-as üzenet az exnek', 'egy kínos Tinder-találkozó', 'a keresési előzményeim',
  'egy félresikerült részeg vallomás', 'a szégyenséta vasárnap reggel', 'egy pikáns fotó rossz chatbe küldve',
  'egy titkos irodai románc', 'a másnapi filmszakadás', 'egy gyanúsan üres ágy', 'egy túl őszinte felelsz vagy mersz',
  'egy meztelen fürdőzés a Balatonban', 'egy hirtelen betoppanó anyós', 'egy eltűnt alsónadrág a kanapé mögött',
  'egy 40%-os akciós pezsgő hatása', 'egy kínos csend a hálószobában'
];

// ---------------- 3. 🤐 TABU CARDS ----------------
const TABU_CARDS = [
  { word: 'BALATON', bad: ['tó', 'víz', 'nyár', 'Siófok', 'Magyarország'] },
  { word: 'SZILVESZTER', bad: ['éjfél', 'pezsgő', 'virsli', 'december', 'újév'] },
  { word: 'PIZZA', bad: ['olasz', 'sajt', 'paradicsom', 'tészta', 'szelet'] },
  { word: 'FOCI', bad: ['labda', 'kapu', 'gól', 'meccs', 'játékos'] },
  { word: 'KÁVÉ', bad: ['reggel', 'koffein', 'fekete', 'tej', 'csésze'] },
  { word: 'TELEFON', bad: ['hívás', 'képernyő', 'mobil', 'üzenet', 'internet'] },
  { word: 'REPÜLŐGÉP', bad: ['szárny', 'ég', 'pilóta', 'utazás', 'reptér'] },
  { word: 'KUTYA', bad: ['ugat', 'állat', 'póráz', 'csont', 'háziállat'] },
  { word: 'MOZI', bad: ['film', 'popcorn', 'vászon', 'jegy', 'sötét'] },
  { word: 'LÁNGOS', bad: ['sajt', 'tejföl', 'fokhagyma', 'strand', 'olaj'] },
  { word: 'KARÁCSONY', bad: ['fa', 'ajándék', 'Jézuska', 'december', 'tél'] },
  { word: 'PÁLINKA', bad: ['alkohol', 'gyümölcs', 'rövid', 'feles', 'magyar'] },
  { word: 'BICYKLI / BICIKLI', bad: ['két', 'kerék', 'pedál', 'kormány', 'teker'] },
  { word: 'FOGORVOS', bad: ['fúr', 'fáj', 'száj', 'fehér', 'szék'] },
  { word: 'NAPSZEMÜVEG', bad: ['nyár', 'fény', 'szem', 'sötét', 'visel'] },
  { word: 'KÓRHÁZ', bad: ['orvos', 'beteg', 'ágy', 'mentő', 'nővér'] },
  { word: 'VÁMPÍR', bad: ['vér', 'fokhagyma', 'éjszaka', 'fog', 'Drakula'] },
  { word: 'ESKÜVŐ', bad: ['menyasszony', 'vőlegény', 'gyűrű', 'ruha', 'igen'] },
  { word: 'TÉVÉ / TELEVÍZIÓ', bad: ['néz', 'távirányító', 'csatorna', 'képernyő', 'film'] },
  { word: 'HÓEMBER', bad: ['tél', 'fehér', 'répa', 'orr', 'hideg'] },
  { word: 'SÖR', bad: ['alkohol', 'hab', 'korsó', 'kocsma', 'komló'] },
  { word: 'GITÁR', bad: ['húr', 'zene', 'hangszer', 'rock', 'penget'] },
  { word: 'PARLAMENT', bad: ['Budapest', 'Duna', 'épület', 'politika', 'kupola'] },
  { word: 'MÁSNAPOSSÁG', bad: ['alkohol', 'fejfájás', 'reggel', 'buli', 'részeg'] },
  { word: 'KÖNYVTÁR', bad: ['könyv', 'csend', 'olvas', 'kölcsönöz', 'polc'] },
  { word: 'SZUPERHŐS', bad: ['köpeny', 'erő', 'megment', 'Batman', 'Pókember'] },
  { word: 'HŰTŐSZEKRÉNY', bad: ['hideg', 'étel', 'konyha', 'ajtó', 'fagyasztó'] },
  { word: 'VONAT', bad: ['sín', 'MÁV', 'állomás', 'késik', 'kalauz'] },
  { word: 'PALACSINTA', bad: ['lekvár', 'kakaó', 'tészta', 'serpenyő', 'felteker'] },
  { word: 'DISZKÓ / BULI', bad: ['zene', 'tánc', 'DJ', 'éjszaka', 'fény'] }
];

// ---------------- 4. 🎭 KAMÉLEON GRIDS ----------------
const CHAMELEON_GRIDS = [
  { topic: 'Állatok', words: ['Kutya', 'Macska', 'Oroszlán', 'Elefánt', 'Pingvin', 'Delfin', 'Zsiráf', 'Medve', 'Farkas', 'Róka', 'Bagoly', 'Cápa', 'Kenguru', 'Panda', 'Majom', 'Krokodil'] },
  { topic: 'Ételek', words: ['Pizza', 'Hamburger', 'Gulyás', 'Lángos', 'Sushi', 'Palacsinta', 'Töltött káposzta', 'Gyros', 'Rántott hús', 'Spagetti', 'Hot-dog', 'Taco', 'Lecsó', 'Somlói', 'Rizottó', 'Pörkölt'] },
  { topic: 'Italok', words: ['Sör', 'Bor', 'Pezsgő', 'Pálinka', 'Kávé', 'Tea', 'Kóla', 'Limonádé', 'Gin-Tonic', 'Mojito', 'Whisky', 'Vodka', 'Kakaó', 'Narancslé', 'Fröccs', 'Energiaital'] },
  { topic: 'Városok', words: ['Budapest', 'Párizs', 'London', 'Róma', 'New York', 'Tokió', 'Bécs', 'Prága', 'Barcelona', 'Berlin', 'Amszterdam', 'Dubai', 'Siófok', 'Eger', 'Velence', 'Athén'] },
  { topic: 'Sportok', words: ['Foci', 'Kosárlabda', 'Tenisz', 'Úszás', 'Forma-1', 'Kézilabda', 'Boksz', 'Síelés', 'Jégkorong', 'Röplabda', 'Golf', 'Vívás', 'Kajak', 'Kerékpár', 'Darts', 'Bowling'] },
  { topic: 'Szakmák', words: ['Orvos', 'Rendőr', 'Tűzoltó', 'Tanár', 'Szakács', 'Pilóta', 'DJ', 'Ügyvéd', 'Programozó', 'Fodrász', 'Pék', 'Autószerelő', 'Színész', 'Űrhajós', 'Pincér', 'Építész'] },
  { topic: 'Filmek & Sorozatok', words: ['Harry Potter', 'Star Wars', 'Titanic', 'Mátrix', 'Shrek', 'Gyűrűk Ura', 'Jóbarátok', 'Trónok Harca', 'Reszkessetek betörők', 'Avatar', 'Batman', 'Pókember', 'Jurassic Park', 'Keresztapa', 'Stranger Things', 'Üvegtigris'] },
  { topic: 'Helyszínek', words: ['Strand', 'Kocsma', 'Repülőtér', 'Kórház', 'Iskola', 'Mozi', 'Edzőterem', 'Templom', 'Állatkert', 'Kaszino', 'Cirkusz', 'Múzeum', 'Szálloda', 'Piac', 'Benzinkút', 'Fesztivál'] }
];

// ---------------- 5. 📈 HULLÁMHOSSZ SPECTRUMS ----------------
const WAVELENGTH_PAIRS = [
  ['Hideg ❄️', 'Forró 🔥'], ['Olcsó 🪙', 'Luxus 💎'], ['Unalmas 😴', 'Izgalmas 🎢'],
  ['Egészséges 🥗', 'Egészségtelen 🍔'], ['Kicsi 🐜', 'Óriási 🐋'], ['Csendes 🤫', 'Hangos 📢'],
  ['Régi 🏛️', 'Modern 🚀'], ['Könnyű 🪶', 'Nehéz 🏋️'], ['Biztonságos 🛡️', 'Veszélyes ☠️'],
  ['Alulértékelt 📉', 'Túlértékelt 📈'], ['Komoly 🧐', 'Vicces 😂'], ['Békés 🕊️', 'Káosz 🌪️'],
  ['Romantikus ❤️', 'Kínos 😬'], ['Haszontalan 🗑️', 'Nélkülözhetetlen 🔑'], ['Lassú 🐢', 'Gyors ⚡'],
  ['Rossz ajándék 🧦', 'Szuper ajándék 🎁'], ['Gyerekeknek 🧸', 'Felnőtteknek 🍷'],
  ['Édes 🍰', 'Savanyú / Csípős 🌶️'], ['Bátor 🦁', 'Gyáva 🐔'], ['Kicsit fura 🤨', 'Teljesen őrült 🤪']
];

// ---------------- 6. 🔥 POÉNPÁRBAJ (QUIPLASH) PROMPTS ----------------
const QUIPLASH_PROMPTS = [
  'Mi a legrosszabb dolog, amit éjfélkor a szilveszteri visszaszámlálásnál kiálthatsz?',
  'Ha a kutyád tudna beszélni, mi lenne az első mondata hozzád?',
  'Milyen nevet adnál egy olyan kocsmának, ahova csak félénk emberek járnak?',
  'Mi a legrosszabb kifogás, ha 2 órát késel a saját esküvődről?',
  'Mit találna egy régész a szobádban 1000 év múlva?',
  'Mi lenne a legrosszabb szupererő a világon?',
  'Milyen szöveget ne írj soha a társkereső profilodba?',
  'Mi a legrosszabb ajándék, amit az anyósodnak adhatsz?',
  'Ha Magyarországon új nemzeti ünnepet vezetnének be, miről szólna?',
  'Mit mondana a hűtőd, ha éjjel 2-kor kinyitod?',
  'Milyen címe lenne az életedről szóló vígjátéknak?',
  'Mi a legrosszabb dolog, amit egy fogorvos mondhat munka közben?',
  'Mivel lehet 3 másodperc alatt kiüríteni egy bulit?',
  'Mit írjon a sírkövedre az utókor?',
  'Mi az a szabály, amit azonnal bevezetnél, ha 1 napra te lennél a főnök?',
  'Mi a legfurcsább dolog, amit egy liftben valaki mondhat neked?'
];

module.exports = function attachCreativeGames(io) {
  // ==========================================================================
  // 1. 🃏 MEMEKIRÁLY (/meme)
  // ==========================================================================
  const memeNsp = io.of('/meme');
  const memeRooms = new Map();

  function emitMeme(room) {
    memeNsp.to(room.code).emit('mm:state', {
      code: room.code,
      phase: room.phase, // lobby, write, vote, reveal
      round: room.round,
      template: room.template,
      options: room.phase === 'vote' || room.phase === 'reveal' ? room.options : [],
      winnerTxt: room.winnerTxt,
      players: room.players.map(p => ({
        id: p.id, name: p.name, isHost: p.id === room.hostId, score: p.score,
        hasWritten: Boolean(p.text), hasVoted: p.vote !== null
      }))
    });
  }

  function startMemeRound(room) {
    if (!room.deck.length) room.deck = shuffle(MEME_TEMPLATES);
    room.round++;
    room.template = room.deck.pop();
    room.phase = 'write';
    room.options = [];
    room.winnerTxt = '';
    room.players.forEach(p => { p.text = ''; p.vote = null; });
    emitMeme(room);
  }

  function startMemeVote(room) {
    const subs = room.players.filter(p => p.text).map(p => ({ id: p.id, author: p.name, text: p.text, votes: 0 }));
    if (!subs.length) { startMemeRound(room); return; }
    room.options = shuffle(subs).slice(0, 8);
    room.phase = 'vote';
    room.players.forEach(p => { p.vote = null; });
    emitMeme(room);
  }

  function revealMeme(room) {
    room.options.forEach(o => { o.votes = 0; });
    room.players.forEach(p => {
      if (p.vote) {
        const o = room.options.find(x => x.id === p.vote);
        if (o) o.votes++;
      }
    });
    room.options.sort((a, b) => b.votes - a.votes);
    const maxV = room.options[0]?.votes || 0;
    const winners = maxV > 0 ? room.options.filter(o => o.votes === maxV) : [];
    winners.forEach(w => {
      const pl = room.players.find(p => p.id === w.id);
      if (pl) pl.score += 2;
    });
    room.winnerTxt = winners.length
      ? `👑 A KÖR MEMEKIRÁLYA: ${winners.map(w => w.author).join(', ')} (+2 pont)!`
      : '😅 Nem érkezett szavazat!';
    room.phase = 'reveal';
    emitMeme(room);
  }

  memeNsp.on('connection', socket => {
    let cur = null;
    socket.on('mm:create', ({ name }, cb) => {
      const code = genCode(memeRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', round: 0, deck: shuffle(MEME_TEMPLATES), template: null, options: [], winnerTxt: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), score: 0, text: '', vote: null }] };
      memeRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitMeme(room);
    });
    socket.on('mm:join', ({ code, name }, cb) => {
      const r = memeRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), score: 0, text: '', vote: null });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitMeme(r);
    });
    socket.on('mm:start', () => {
      const r = memeRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.round = 0; r.players.forEach(p => { p.score = 0; }); startMemeRound(r);
    });
    socket.on('mm:submit', ({ text }) => {
      const r = memeRooms.get(cur); if (!r || r.phase !== 'write') return;
      const p = r.players.find(x => x.id === socket.id); if (!p || p.text) return;
      const clean = String(text || '').trim().slice(0, 120); if (!clean) return;
      p.text = clean;
      if (r.players.every(x => x.text)) startMemeVote(r); else emitMeme(r);
    });
    socket.on('mm:vote', ({ targetId }) => {
      const r = memeRooms.get(cur); if (!r || r.phase !== 'vote') return;
      const p = r.players.find(x => x.id === socket.id); if (!p || p.vote !== null || targetId === socket.id) return;
      p.vote = targetId;
      if (r.players.every(x => x.vote !== null)) revealMeme(r); else emitMeme(r);
    });
    socket.on('mm:force_next', () => {
      const r = memeRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      if (r.phase === 'write') startMemeVote(r);
      else if (r.phase === 'vote') revealMeme(r);
      else if (r.phase === 'reveal') startMemeRound(r);
    });
    function leave() {
      if (!cur) return; const r = memeRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { memeRooms.delete(r.code); return; }
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitMeme(r);
    }
    socket.on('mm:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 2. ⚫ FEKETE LAPOK (CAH) (/cah)
  // ==========================================================================
  const cahNsp = io.of('/cah');
  const cahRooms = new Map();

  function drawWhite(room, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      if (!room.whiteDeck.length) {
        const pool = room.settings.adult ? [...CAH_WHITE_NORMAL, ...CAH_WHITE_ADULT] : [...CAH_WHITE_NORMAL];
        room.whiteDeck = shuffle(pool);
      }
      out.push(room.whiteDeck.pop());
    }
    return out;
  }

  function emitCAH(room) {
    const judge = room.players[room.judgeIdx % Math.max(1, room.players.length)];
    cahNsp.to(room.code).emit('cah:state', {
      code: room.code, phase: room.phase, round: room.round, settings: room.settings,
      judgeId: judge?.id || null, judgeName: judge?.name || '',
      blackCard: room.blackCard,
      submissions: room.phase === 'judge' || room.phase === 'reveal' ? room.submissions : [],
      winnerMsg: room.winnerMsg,
      players: room.players.map(p => ({
        id: p.id, name: p.name, isHost: p.id === room.hostId, score: p.score, hasPicked: Boolean(p.picked)
      }))
    });
  }

  function startCAHRound(room) {
    if (!room.blackDeck.length) room.blackDeck = shuffle(CAH_BLACK);
    room.round++;
    room.judgeIdx = room.judgeIdx % Math.max(1, room.players.length);
    room.blackCard = room.blackDeck.pop();
    room.phase = 'pick';
    room.submissions = [];
    room.winnerMsg = '';
    room.players.forEach(p => {
      p.picked = null;
      while (p.hand.length < 7) p.hand.push(...drawWhite(room, 1));
      cahNsp.to(p.id).emit('cah:hand', { hand: p.hand });
    });
    emitCAH(room);
  }

  function startCAHJudge(room) {
    const judge = room.players[room.judgeIdx % Math.max(1, room.players.length)];
    const subs = room.players.filter(p => p.id !== judge?.id && p.picked).map(p => ({ id: p.id, author: p.name, text: p.picked }));
    if (!subs.length) { room.judgeIdx++; startCAHRound(room); return; }
    room.submissions = shuffle(subs).slice(0, 8);
    room.phase = 'judge';
    emitCAH(room);
  }

  cahNsp.on('connection', socket => {
    let cur = null;
    socket.on('cah:create', ({ name }, cb) => {
      const code = genCode(cahRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', round: 0, judgeIdx: 0, settings: { adult: false }, blackDeck: shuffle(CAH_BLACK), whiteDeck: shuffle(CAH_WHITE_NORMAL), blackCard: '', submissions: [], winnerMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), score: 0, hand: [], picked: null }] };
      cahRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitCAH(room);
    });
    socket.on('cah:join', ({ code, name }, cb) => {
      const r = cahRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      const hand = r.phase !== 'lobby' ? drawWhite(r, 7) : [];
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), score: 0, hand, picked: null });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id });
      if (hand.length) socket.emit('cah:hand', { hand });
      emitCAH(r);
    });
    socket.on('cah:settings', ({ adult }) => {
      const r = cahRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      if (typeof adult === 'boolean') {
        r.settings.adult = adult;
        r.whiteDeck = shuffle(adult ? [...CAH_WHITE_NORMAL, ...CAH_WHITE_ADULT] : [...CAH_WHITE_NORMAL]);
      }
      emitCAH(r);
    });
    socket.on('cah:start', () => {
      const r = cahRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 3) return;
      r.round = 0; r.judgeIdx = 0; r.players.forEach(p => { p.score = 0; p.hand = drawWhite(r, 7); });
      startCAHRound(r);
    });
    socket.on('cah:pick', ({ idx }) => {
      const r = cahRooms.get(cur); if (!r || r.phase !== 'pick') return;
      const judge = r.players[r.judgeIdx % r.players.length];
      if (socket.id === judge?.id) return;
      const p = r.players.find(x => x.id === socket.id); if (!p || p.picked) return;
      const i = Number(idx); if (!Number.isInteger(i) || i < 0 || i >= p.hand.length) return;
      p.picked = p.hand.splice(i, 1)[0];
      const others = r.players.filter(x => x.id !== judge?.id);
      if (others.every(x => x.picked)) startCAHJudge(r); else emitCAH(r);
    });
    socket.on('cah:judge_pick', ({ targetId }) => {
      const r = cahRooms.get(cur); if (!r || r.phase !== 'judge') return;
      const judge = r.players[r.judgeIdx % r.players.length];
      if (socket.id !== judge?.id && socket.id !== r.hostId) return;
      const sub = r.submissions.find(s => s.id === targetId); if (!sub) return;
      const winP = r.players.find(p => p.id === targetId);
      if (winP) winP.score += 1;
      r.winnerMsg = `🏆 GYŐZTES POÉN (${sub.author}): „${r.blackCard.replace('____', sub.text)}” (+1 pont)`;
      r.phase = 'reveal';
      emitCAH(r);
    });
    socket.on('cah:force_next', () => {
      const r = cahRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      if (r.phase === 'pick') startCAHJudge(r);
      else if (r.phase === 'reveal') { r.judgeIdx++; startCAHRound(r); }
    });
    function leave() {
      if (!cur) return; const r = cahRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { cahRooms.delete(r.code); return; }
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitCAH(r);
    }
    socket.on('cah:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 3. 🤐 TABU (/tabu)
  // ==========================================================================
  const tabuNsp = io.of('/tabu');
  const tabuRooms = new Map();

  function stopTabuTimer(r) { if (r.timer) { clearInterval(r.timer); r.timer = null; } }

  function emitTabu(room) {
    const actor = room.players.find(p => p.id === room.actorId);
    tabuNsp.to(room.code).emit('tb:state', {
      code: room.code, phase: room.phase, round: room.round, timeLeft: room.timeLeft,
      activeTeam: room.activeTeam, actorId: room.actorId, actorName: actor?.name || '',
      redScore: room.redScore, blueScore: room.blueScore, roundDelta: room.roundDelta,
      players: room.players.map(p => ({ id: p.id, name: p.name, team: p.team, isHost: p.id === room.hostId }))
    });
  }

  function sendTabuCard(room) {
    if (!room.deck.length) room.deck = shuffle(TABU_CARDS);
    room.card = room.deck.pop();
    // Send card ONLY to actor AND opposing team (who buzzes!)
    room.players.forEach(p => {
      if (p.id === room.actorId || p.team !== room.activeTeam) {
        tabuNsp.to(p.id).emit('tb:card', { card: room.card });
      } else {
        tabuNsp.to(p.id).emit('tb:card', { card: null });
      }
    });
  }

  function startTabuTurn(room) {
    stopTabuTimer(room);
    room.round++;
    room.activeTeam = room.round % 2 === 1 ? 'red' : 'blue';
    const members = room.players.filter(p => p.team === room.activeTeam);
    const pool = members.length ? members : room.players;
    const idx = (room.teamTurnIdx[room.activeTeam] || 0) % pool.length;
    room.teamTurnIdx[room.activeTeam] = idx + 1;
    room.actorId = pool[idx].id;
    room.roundDelta = 0;
    room.timeLeft = 60;
    room.phase = 'playing';
    sendTabuCard(room);
    emitTabu(room);
    room.timer = setInterval(() => {
      room.timeLeft--;
      if (room.timeLeft <= 0) {
        stopTabuTimer(room);
        room.phase = 'round_over';
      }
      emitTabu(room);
    }, 1000);
  }

  tabuNsp.on('connection', socket => {
    let cur = null;
    socket.on('tb:create', ({ name }, cb) => {
      const code = genCode(tabuRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', round: 0, timeLeft: 60, activeTeam: 'red', actorId: null, redScore: 0, blueScore: 0, roundDelta: 0, teamTurnIdx: { red: 0, blue: 0 }, deck: shuffle(TABU_CARDS), card: null, timer: null, players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), team: 'red' }] };
      tabuRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitTabu(room);
    });
    socket.on('tb:join', ({ code, name }, cb) => {
      const r = tabuRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      const rc = r.players.filter(p => p.team === 'red').length;
      const bc = r.players.filter(p => p.team === 'blue').length;
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), team: rc <= bc ? 'red' : 'blue' });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitTabu(r);
    });
    socket.on('tb:switch_team', ({ team }) => {
      const r = tabuRooms.get(cur); if (!r || !['red', 'blue'].includes(team)) return;
      const p = r.players.find(x => x.id === socket.id); if (p) { p.team = team; emitTabu(r); }
    });
    socket.on('tb:shuffle_teams', () => {
      const r = tabuRooms.get(cur); if (!r || r.phase !== 'lobby' || r.hostId !== socket.id) return;
      shuffle(r.players).forEach((p, i) => { p.team = i % 2 === 0 ? 'red' : 'blue'; });
      emitTabu(r);
    });
    socket.on('tb:start', () => {
      const r = tabuRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      startTabuTurn(r);
    });
    socket.on('tb:action', ({ type }) => {
      const r = tabuRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players.find(x => x.id === socket.id); if (!p) return;
      if (type === 'correct' && (p.id === r.actorId || p.id === r.hostId)) {
        if (r.activeTeam === 'red') r.redScore++; else r.blueScore++;
        r.roundDelta++;
        sendTabuCard(r); emitTabu(r);
      } else if (type === 'buzz' && (p.team !== r.activeTeam || p.id === r.hostId)) {
        if (r.activeTeam === 'red') r.redScore = Math.max(0, r.redScore - 1); else r.blueScore = Math.max(0, r.blueScore - 1);
        r.roundDelta--;
        sendTabuCard(r); emitTabu(r);
      } else if (type === 'skip' && (p.id === r.actorId || p.id === r.hostId)) {
        sendTabuCard(r); emitTabu(r);
      }
    });
    socket.on('tb:back_lobby', () => {
      const r = tabuRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      stopTabuTimer(r); r.phase = 'lobby'; emitTabu(r);
    });
    function leave() {
      if (!cur) return; const r = tabuRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { stopTabuTimer(r); tabuRooms.delete(r.code); return; }
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitTabu(r);
    }
    socket.on('tb:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 4. 🎭 KAMÉLEON (/chameleon)
  // ==========================================================================
  const chamNsp = io.of('/chameleon');
  const chamRooms = new Map();

  function emitCham(room) {
    chamNsp.to(room.code).emit('cm:state', {
      code: room.code, phase: room.phase, round: room.round,
      grid: room.grid,
      chameleonId: room.phase === 'guess' || room.phase === 'result' ? room.chameleonId : null,
      secretWord: room.phase === 'result' ? room.secretWord : null,
      resultTxt: room.resultTxt,
      players: room.players.map(p => ({
        id: p.id, name: p.name, isHost: p.id === room.hostId, score: p.score, hasVoted: p.vote !== null
      }))
    });
  }

  function startChamRound(room) {
    if (!room.deck.length) room.deck = shuffle(CHAMELEON_GRIDS);
    room.round++;
    room.grid = room.deck.pop();
    room.secretWord = room.grid.words[Math.floor(Math.random() * room.grid.words.length)];
    room.chameleonId = room.players[Math.floor(Math.random() * room.players.length)].id;
    room.phase = 'clues';
    room.resultTxt = '';
    room.players.forEach(p => {
      p.vote = null;
      chamNsp.to(p.id).emit('cm:secret', {
        isChameleon: p.id === room.chameleonId,
        word: p.id === room.chameleonId ? null : room.secretWord
      });
    });
    emitCham(room);
  }

  function finishChamVote(room) {
    const counts = {};
    room.players.forEach(p => { if (p.vote) counts[p.vote] = (counts[p.vote] || 0) + 1; });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const accusedId = sorted[0]?.[0];
    const cham = room.players.find(p => p.id === room.chameleonId);
    if (accusedId === room.chameleonId) {
      room.phase = 'guess';
      room.resultTxt = `🔍 LEBUKOTT A KAMÉLEON (${cham?.name})! De még 1 utolsó esélye van: ha eltalálja a titkos szót, mégis ő nyer!`;
      emitCham(room);
    } else {
      if (cham) cham.score += 2;
      room.phase = 'result';
      room.resultTxt = `🎭 A KAMÉLEON (${cham?.name}) MEGSZÖKÖTT (+2 pont)! A titkos szó: ${room.secretWord}`;
      emitCham(room);
    }
  }

  chamNsp.on('connection', socket => {
    let cur = null;
    socket.on('cm:create', ({ name }, cb) => {
      const code = genCode(chamRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', round: 0, deck: shuffle(CHAMELEON_GRIDS), grid: null, secretWord: '', chameleonId: null, resultTxt: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), score: 0, vote: null }] };
      chamRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitCham(room);
    });
    socket.on('cm:join', ({ code, name }, cb) => {
      const r = chamRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), score: 0, vote: null });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitCham(r);
    });
    socket.on('cm:start', () => {
      const r = chamRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 3) return;
      startChamRound(r);
    });
    socket.on('cm:open_vote', () => {
      const r = chamRooms.get(cur); if (!r || r.hostId !== socket.id || r.phase !== 'clues') return;
      r.phase = 'vote'; emitCham(r);
    });
    socket.on('cm:vote', ({ targetId }) => {
      const r = chamRooms.get(cur); if (!r || r.phase !== 'vote') return;
      const p = r.players.find(x => x.id === socket.id); if (!p || p.vote) return;
      p.vote = targetId;
      if (r.players.every(x => x.vote !== null)) finishChamVote(r); else emitCham(r);
    });
    socket.on('cm:force_vote', () => {
      const r = chamRooms.get(cur); if (!r || r.hostId !== socket.id || r.phase !== 'vote') return;
      finishChamVote(r);
    });
    socket.on('cm:guess', ({ word }) => {
      const r = chamRooms.get(cur); if (!r || r.phase !== 'guess') return;
      if (socket.id !== r.chameleonId && socket.id !== r.hostId) return;
      const cham = r.players.find(p => p.id === r.chameleonId);
      if (word === r.secretWord) {
        if (cham) cham.score += 2;
        r.resultTxt = `🤯 A KAMÉLEON (${cham?.name}) KITALÁLTA A SZÓT (${r.secretWord})! (+2 pont)`;
      } else {
        r.players.filter(p => p.id !== r.chameleonId).forEach(p => { p.score += 1; });
        r.resultTxt = `🎉 A TÖBBIEK NYERTEK (+1 pont)! ${cham?.name} mellélőtt (${word}), a szó: ${r.secretWord}`;
      }
      r.phase = 'result'; emitCham(r);
    });
    function leave() {
      if (!cur) return; const r = chamRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { chamRooms.delete(r.code); return; }
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitCham(r);
    }
    socket.on('cm:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 5. 📈 HULLÁMHOSSZ (/wavelength)
  // ==========================================================================
  const wlNsp = io.of('/wavelength');
  const wlRooms = new Map();

  function emitWL(room) {
    const psy = room.players.find(p => p.id === room.psychicId);
    wlNsp.to(room.code).emit('wl:state', {
      code: room.code, phase: room.phase, round: room.round,
      activeTeam: room.activeTeam, psychicId: room.psychicId, psychicName: psy?.name || '',
      pair: room.pair, clue: room.clue, dial: room.dial,
      target: room.phase === 'reveal' ? room.target : null,
      redScore: room.redScore, blueScore: room.blueScore, lastResult: room.lastResult,
      players: room.players.map(p => ({ id: p.id, name: p.name, team: p.team, isHost: p.id === room.hostId }))
    });
  }

  function startWLRound(room) {
    if (!room.deck.length) room.deck = shuffle(WAVELENGTH_PAIRS);
    room.round++;
    room.activeTeam = room.round % 2 === 1 ? 'red' : 'blue';
    const members = room.players.filter(p => p.team === room.activeTeam);
    const pool = members.length ? members : room.players;
    const idx = (room.teamTurnIdx[room.activeTeam] || 0) % pool.length;
    room.teamTurnIdx[room.activeTeam] = idx + 1;
    room.psychicId = pool[idx].id;
    room.pair = room.deck.pop();
    room.target = Math.floor(Math.random() * 86) + 7; // 7..92
    room.clue = '';
    room.dial = 50;
    room.lastResult = '';
    room.phase = 'clue';
    wlNsp.to(room.psychicId).emit('wl:secret', { target: room.target });
    emitWL(room);
  }

  wlNsp.on('connection', socket => {
    let cur = null;
    socket.on('wl:create', ({ name }, cb) => {
      const code = genCode(wlRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', round: 0, activeTeam: 'red', psychicId: null, pair: ['', ''], target: 50, clue: '', dial: 50, redScore: 0, blueScore: 0, teamTurnIdx: { red: 0, blue: 0 }, deck: shuffle(WAVELENGTH_PAIRS), lastResult: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), team: 'red' }] };
      wlRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitWL(room);
    });
    socket.on('wl:join', ({ code, name }, cb) => {
      const r = wlRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      const rc = r.players.filter(p => p.team === 'red').length;
      const bc = r.players.filter(p => p.team === 'blue').length;
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), team: rc <= bc ? 'red' : 'blue' });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitWL(r);
    });
    socket.on('wl:switch_team', ({ team }) => {
      const r = wlRooms.get(cur); if (!r || !['red', 'blue'].includes(team)) return;
      const p = r.players.find(x => x.id === socket.id); if (p) { p.team = team; emitWL(r); }
    });
    socket.on('wl:shuffle_teams', () => {
      const r = wlRooms.get(cur); if (!r || r.phase !== 'lobby' || r.hostId !== socket.id) return;
      shuffle(r.players).forEach((p, i) => { p.team = i % 2 === 0 ? 'red' : 'blue'; });
      emitWL(r);
    });
    socket.on('wl:start', () => {
      const r = wlRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      startWLRound(r);
    });
    socket.on('wl:send_clue', ({ clue }) => {
      const r = wlRooms.get(cur); if (!r || r.phase !== 'clue') return;
      if (socket.id !== r.psychicId && socket.id !== r.hostId) return;
      const clean = String(clue || '').trim().slice(0, 60); if (!clean) return;
      r.clue = clean; r.phase = 'dial'; emitWL(r);
    });
    socket.on('wl:move_dial', ({ val }) => {
      const r = wlRooms.get(cur); if (!r || r.phase !== 'dial') return;
      if (socket.id === r.psychicId) return;
      r.dial = Math.max(0, Math.min(100, Number(val) || 50));
      emitWL(r);
    });
    socket.on('wl:lock_dial', () => {
      const r = wlRooms.get(cur); if (!r || r.phase !== 'dial') return;
      const diff = Math.abs(r.dial - r.target);
      const pts = diff <= 4 ? 4 : diff <= 11 ? 3 : diff <= 18 ? 2 : 0;
      if (r.activeTeam === 'red') r.redScore += pts; else r.blueScore += pts;
      r.lastResult = pts === 4
        ? `🎯 TELITALÁLAT! (Cél: ${r.target}%, Tipp: ${r.dial}%) — +4 PONT!`
        : pts > 0
          ? `🔥 SZÉP TIPP! (Cél: ${r.target}%, Tipp: ${r.dial}%) — +${pts} PONT!`
          : `😅 MELLÉ! (Cél: ${r.target}%, Tipp: ${r.dial}%) — 0 pont!`;
      r.phase = 'reveal'; emitWL(r);
    });
    function leave() {
      if (!cur) return; const r = wlRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { wlRooms.delete(r.code); return; }
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitWL(r);
    }
    socket.on('wl:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 6. 🔥 POÉNPÁRBAJ / QUIPLASH (/quiplash)
  // ==========================================================================
  const qpNsp = io.of('/quiplash');
  const qpRooms = new Map();

  function emitQP(room) {
    qpNsp.to(room.code).emit('qp:state', {
      code: room.code, phase: room.phase, round: room.round,
      prompt: room.prompt,
      duel: room.phase === 'vote' || room.phase === 'reveal' ? room.duel : null,
      resultTxt: room.resultTxt,
      players: room.players.map(p => ({
        id: p.id, name: p.name, isHost: p.id === room.hostId, score: p.score,
        isDuelist: room.duelists.includes(p.id),
        hasWritten: Boolean(p.answer), hasVoted: p.vote !== null
      }))
    });
  }

  function startQPRound(room) {
    if (!room.deck.length) room.deck = shuffle(QUIPLASH_PROMPTS);
    room.round++;
    room.prompt = room.deck.pop();
    const sh = shuffle(room.players);
    room.duelists = [sh[0].id, sh[1 % sh.length].id];
    room.duel = null;
    room.resultTxt = '';
    room.phase = 'write';
    room.players.forEach(p => { p.answer = ''; p.vote = null; });
    emitQP(room);
  }

  function startQPVote(room) {
    const a = room.players.find(p => p.id === room.duelists[0]);
    const b = room.players.find(p => p.id === room.duelists[1]);
    room.duel = {
      a: { id: a?.id, name: a?.name || 'A', text: a?.answer || '(nem írt semmit)', votes: 0 },
      b: { id: b?.id, name: b?.name || 'B', text: b?.answer || '(nem írt semmit)', votes: 0 }
    };
    room.phase = 'vote';
    room.players.forEach(p => { p.vote = null; });
    emitQP(room);
  }

  function revealQP(room) {
    room.duel.a.votes = 0; room.duel.b.votes = 0;
    room.players.forEach(p => {
      if (p.vote === 'a') room.duel.a.votes++;
      if (p.vote === 'b') room.duel.b.votes++;
    });
    const pa = room.players.find(p => p.id === room.duel.a.id);
    const pb = room.players.find(p => p.id === room.duel.b.id);
    if (pa) pa.score += room.duel.a.votes;
    if (pb) pb.score += room.duel.b.votes;
    if (room.duel.a.votes > room.duel.b.votes) room.resultTxt = `🏆 ${room.duel.a.name} NYERTE A PÁRBAJT (${room.duel.a.votes}–${room.duel.b.votes})!`;
    else if (room.duel.b.votes > room.duel.a.votes) room.resultTxt = `🏆 ${room.duel.b.name} NYERTE A PÁRBAJT (${room.duel.b.votes}–${room.duel.a.votes})!`;
    else room.resultTxt = `🤝 DÖNTETLEN (${room.duel.a.votes}–${room.duel.b.votes})!`;
    room.phase = 'reveal'; emitQP(room);
  }

  qpNsp.on('connection', socket => {
    let cur = null;
    socket.on('qp:create', ({ name }, cb) => {
      const code = genCode(qpRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', round: 0, deck: shuffle(QUIPLASH_PROMPTS), prompt: '', duelists: [], duel: null, resultTxt: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), score: 0, answer: '', vote: null }] };
      qpRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitQP(room);
    });
    socket.on('qp:join', ({ code, name }, cb) => {
      const r = qpRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), score: 0, answer: '', vote: null });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitQP(r);
    });
    socket.on('qp:start', () => {
      const r = qpRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 3) return;
      r.round = 0; r.players.forEach(p => { p.score = 0; }); startQPRound(r);
    });
    socket.on('qp:submit', ({ text }) => {
      const r = qpRooms.get(cur); if (!r || r.phase !== 'write' || !r.duelists.includes(socket.id)) return;
      const p = r.players.find(x => x.id === socket.id); if (!p || p.answer) return;
      p.answer = String(text || '').trim().slice(0, 120);
      if (!p.answer) return;
      const bothDone = r.duelists.every(id => r.players.find(x => x.id === id)?.answer);
      if (bothDone) startQPVote(r); else emitQP(r);
    });
    socket.on('qp:vote', ({ side }) => {
      const r = qpRooms.get(cur); if (!r || r.phase !== 'vote' || r.duelists.includes(socket.id)) return;
      if (!['a', 'b'].includes(side)) return;
      const p = r.players.find(x => x.id === socket.id); if (!p || p.vote) return;
      p.vote = side;
      const crowd = r.players.filter(x => !r.duelists.includes(x.id));
      if (crowd.every(x => x.vote !== null)) revealQP(r); else emitQP(r);
    });
    socket.on('qp:force_next', () => {
      const r = qpRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      if (r.phase === 'write') startQPVote(r);
      else if (r.phase === 'vote') revealQP(r);
      else if (r.phase === 'reveal') startQPRound(r);
    });
    function leave() {
      if (!cur) return; const r = qpRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { qpRooms.delete(r.code); return; }
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitQP(r);
    }
    socket.on('qp:leave', leave); socket.on('disconnect', leave);
  });
};
