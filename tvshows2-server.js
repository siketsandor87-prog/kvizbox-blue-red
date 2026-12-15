// ============================================================================
// 📺 HUNGARIAN TV SHOWS PART 2 SERVER
//   1. 👨‍👩‍👧‍👦 100-ból 1 / Családi Viszály (Family Feud) -> /feud
//   2. 🧩 Kockázat / Jeopardy!                      -> /jeopardy
//   3. 🎶 Énekeld tovább! (Finish the Lyric)        -> /lyrics
// All 3 support 1-player Solo AND 2-30 player Team / Party modes!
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
  },
  {
    q: 'Megkérdeztünk 100 embert: Mit csinálnak az emberek dugóban ülve az autóban?',
    answers: [
      { text: 'Zenét / rádiót hallgatnak', pts: 32, keys: ['zene', 'radio', 'enekel', 'hallgat'] },
      { text: 'Idegeskednek / káromkodnak', pts: 24, keys: ['ideges', 'karomkod', 'szid', 'duhos', 'duda'] },
      { text: 'Telefonoznak / üzenetet írnak', pts: 18, keys: ['telefon', 'mobil', 'sms', 'chat'] },
      { text: 'Énekelnek', pts: 12, keys: ['enek'] },
      { text: 'Nézik a többi autóst', pts: 8, keys: ['nez', 'bamul', 'masik'] },
      { text: 'Isznak / esznek / sminkelnek', pts: 6, keys: ['iszik', 'eszik', 'kave', 'smink', 'orr'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Melyik gyümölcs a legnépszerűbb nyáron?',
    answers: [
      { text: 'Görögdinnye', pts: 35, keys: ['dinnye', 'gorogdinnye'] },
      { text: 'Eper', pts: 22, keys: ['eper', 'szamoca'] },
      { text: 'Cseresznye / Meggy', pts: 16, keys: ['cseresznye', 'meggy'] },
      { text: 'Őszibarack / Sárgabarack', pts: 13, keys: ['barack', 'oszibarack', 'sargabarack'] },
      { text: 'Málna', pts: 8, keys: ['malna'] },
      { text: 'Szőlő / Sárgadinnye', pts: 6, keys: ['szolo', 'sargadinnye', 'szilva'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Mi az első dolog, amit reggel ébredés után csinálsz?',
    answers: [
      { text: 'Megnézed a telefonod / kikapcsolod az ébresztőt', pts: 31, keys: ['telefon', 'ebreszto', 'mobil', 'ora'] },
      { text: 'WC-re mész / mosdóba mész', pts: 25, keys: ['wc', 'mosdo', 'pisil', 'furdo'] },
      { text: 'Kávét főzöl / iszol', pts: 19, keys: ['kave'] },
      { text: 'Fogat mosol / arcot mosol', pts: 12, keys: ['fog', 'arc', 'mos', 'zuhany'] },
      { text: 'Visszafekszel / szundi', pts: 8, keys: ['szundi', 'alszik', 'visszafek'] },
      { text: 'Iszol egy pohár vizet / nyújtózkodsz', pts: 5, keys: ['viz', 'nyujtoz', 'reggeli'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Melyik a legnépszerűbb pizza feltét?',
    answers: [
      { text: 'Sonka', pts: 29, keys: ['sonka'] },
      { text: 'Sajt / Mozzarella', pts: 24, keys: ['sajt', 'mozzarella', 'parmezan'] },
      { text: 'Szalámi / Pepperoni', pts: 18, keys: ['szalami', 'pepperoni', 'kolbasz'] },
      { text: 'Kukorica', pts: 13, keys: ['kukorica'] },
      { text: 'Gomba', pts: 10, keys: ['gomba'] },
      { text: 'Ananász / Bacon / Olívabogyó', pts: 6, keys: ['ananasz', 'bacon', 'oliva', 'paradicsom', 'jalapeno'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Melyik háziállatot tartják a legtöbben otthon?',
    answers: [
      { text: 'Kutya', pts: 42, keys: ['kutya', 'eb'] },
      { text: 'Macska / Cica', pts: 34, keys: ['macska', 'cica'] },
      { text: 'Hal / Akváriumi hal', pts: 9, keys: ['hal', 'akvarium'] },
      { text: 'Papagáj / Madár', pts: 6, keys: ['papagaj', 'madar', 'kanari'] },
      { text: 'Hörcsög / Tengerimalac', pts: 5, keys: ['horcsog', 'tengerimalac', 'nyul'] },
      { text: 'Teknős / Nyúl', pts: 4, keys: ['teknos', 'nyuszi', 'nyul'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Mit viszel magaddal egy hosszú repülőútra?',
    answers: [
      { text: 'Útlevél / Igazolvány / Repjegy', pts: 30, keys: ['utlevel', 'jegy', 'igazolvany', 'iratok'] },
      { text: 'Fülhallgató / Fejhallgató', pts: 24, keys: ['fulhallgato', 'fejhallgato', 'airpods'] },
      { text: 'Nyakpárna', pts: 16, keys: ['nyakparna', 'parna'] },
      { text: 'Telefon / Powerbank / Töltő', pts: 13, keys: ['telefon', 'tolto', 'powerbank'] },
      { text: 'Könyv / Magazin', pts: 10, keys: ['konyv', 'ujsag', 'magazin'] },
      { text: 'Rágó / Pulóver / Víz', pts: 7, keys: ['rago', 'pulover', 'viz', 'kaja', 'szemmaszk'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Mi az, amitől sokan félnek (fóbia)?',
    answers: [
      { text: 'Pók', pts: 33, keys: ['pok'] },
      { text: 'Magasság / Tériszony', pts: 24, keys: ['magas', 'teriszony'] },
      { text: 'Kígyó', pts: 16, keys: ['kigyo'] },
      { text: 'Bezártság / Klausztrofóbia', pts: 12, keys: ['bezart', 'klausztro', 'lift'] },
      { text: 'Fogorvos / Tű / Vér', pts: 9, keys: ['fogorvos', 'orvos', 'tu', 'ver', 'injekcio'] },
      { text: 'Sötétség / Repülés / Bohóc', pts: 6, keys: ['sotet', 'repul', 'bohoc', 'viz'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Melyik a legnépszerűbb sütemény egy magyar cukrászdában?',
    answers: [
      { text: 'Krémes', pts: 29, keys: ['kremes'] },
      { text: 'Somlói galuska', pts: 22, keys: ['somloi'] },
      { text: 'Dobos torta', pts: 17, keys: ['dobos'] },
      { text: 'Eszterházy torta', pts: 13, keys: ['eszterhazy'] },
      { text: 'Sajttorta / Csokitorta', pts: 11, keys: ['sajttorta', 'csoki', 'torta', 'zserbo'] },
      { text: 'Isler / Rigó Jancsi / Puncstorta', pts: 8, keys: ['isler', 'rigo', 'puncs', 'zserbo', 'mignon'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Mi az, ami egy jó házibuliból NEM hiányozhat?',
    answers: [
      { text: 'Zene / Hangszóró', pts: 31, keys: ['zene', 'hangszoro', 'dj', 'slager'] },
      { text: 'Italok / Alkohol / Pezsgő', pts: 27, keys: ['ital', 'alkohol', 'sor', 'bor', 'pezsgo', 'pia', 'palinka'] },
      { text: 'Jó társaság / Barátok', pts: 18, keys: ['tarsasag', 'barat', 'haver', 'ember'] },
      { text: 'Kaja / Pogácsa / Chips / Pizza', pts: 13, keys: ['kaja', 'etel', 'pogacsa', 'chips', 'pizza', 'rago', 'szendvics'] },
      { text: 'Társasjáték / Kvíz', pts: 7, keys: ['jatek', 'tarsas', 'kviz', 'partybox'] },
      { text: 'Tánc / Fények', pts: 4, keys: ['tanc', 'feny', 'diszko'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Melyik sportot nézik a legtöbben a TV-ben?',
    answers: [
      { text: 'Foci / Labdarúgás', pts: 40, keys: ['foci', 'labdarug', 'futball'] },
      { text: 'Forma–1 / Autóverseny', pts: 21, keys: ['forma', 'f1', 'auto'] },
      { text: 'Kézilabda', pts: 14, keys: ['kezilabda', 'kezi'] },
      { text: 'Vízilabda / Úszás', pts: 11, keys: ['vizilabda', 'uszas'] },
      { text: 'Tenisz', pts: 8, keys: ['tenisz'] },
      { text: 'Kosárlabda / Boksz / Atlétika', pts: 6, keys: ['kosar', 'boksz', 'atletika', 'olimpia'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Melyik országba utaznak a magyarok legtöbbször nyaralni?',
    answers: [
      { text: 'Horvátország', pts: 38, keys: ['horvat'] },
      { text: 'Olaszország', pts: 22, keys: ['olasz'] },
      { text: 'Görögország', pts: 18, keys: ['gorog'] },
      { text: 'Spanyolország', pts: 10, keys: ['spanyol'] },
      { text: 'Törökország', pts: 7, keys: ['torok'] },
      { text: 'Ausztria / Egyiptom / Ciprus', pts: 5, keys: ['ausztria', 'egyiptom', 'ciprus', 'montenegro'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Milyen italt rendelnek leggyakrabban egy kávézóban?',
    answers: [
      { text: 'Cappuccino', pts: 30, keys: ['cappuccino', 'kapucsino'] },
      { text: 'Eszpresszó / Hosszú kávé', pts: 26, keys: ['eszpresszo', 'espresso', 'hosszu', 'kave', 'fekete'] },
      { text: 'Latte / Tejeskávé', pts: 20, keys: ['latte', 'tejeskave', 'melange'] },
      { text: 'Limonádé', pts: 11, keys: ['limonade'] },
      { text: 'Forró csoki / Tea', pts: 8, keys: ['csoki', 'tea'] },
      { text: 'Jegeskávé / Americano', pts: 5, keys: ['jeges', 'americano', 'flat'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Mi az, amit mindenki csinál, ha egyedül van otthon?',
    answers: [
      { text: 'Hangosan énekel / táncol', pts: 28, keys: ['enek', 'tanc', 'zene'] },
      { text: 'Filmet / sorozatot néz', pts: 24, keys: ['film', 'sorozat', 'netflix', 'tv'] },
      { text: 'Meztelenül / pizsamában mászkál', pts: 20, keys: ['meztelen', 'pizsama', 'alsogaty', 'ruha'] },
      { text: 'Magában beszél', pts: 12, keys: ['beszel', 'maga'] },
      { text: 'Ágyban eszik / rendel valamit', pts: 10, keys: ['eszik', 'agyban', 'rendel', 'kaja'] },
      { text: 'Alszik / telefonozik / játszik', pts: 6, keys: ['alszik', 'telefon', 'jatszik', 'wc'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Melyik tárgyat visszük magunkkal szinte bárhová, ha elmegyünk otthonról?',
    answers: [
      { text: 'Telefon', pts: 38, keys: ['telefon', 'mobil'] },
      { text: 'Kulcs', pts: 25, keys: ['kulcs'] },
      { text: 'Pénztárca / Bankkártya', pts: 20, keys: ['penztarca', 'kartya', 'penz', 'iratok'] },
      { text: 'Papír zsebkendő', pts: 8, keys: ['zsebkendo', 'zsepi'] },
      { text: 'Fülhallgató / Napszemüveg', pts: 5, keys: ['fulhallgato', 'szemuveg', 'napszemuveg'] },
      { text: 'Víz / Táska / Rágó', pts: 4, keys: ['viz', 'taska', 'rago', 'ajakir'] }
    ]
  },
  {
    q: 'Megkérdeztünk 100 embert: Melyik magyar város jut eszedbe legelőször Budapesten kívül?',
    answers: [
      { text: 'Debrecen', pts: 26, keys: ['debrecen'] },
      { text: 'Szeged', pts: 23, keys: ['szeged'] },
      { text: 'Pécs', pts: 19, keys: ['pecs'] },
      { text: 'Győr', pts: 14, keys: ['gyor'] },
      { text: 'Eger', pts: 10, keys: ['eger'] },
      { text: 'Sopron / Miskolc / Siófok', pts: 8, keys: ['sopron', 'miskolc', 'siofok', 'szekesfehervar'] }
    ]
  }
];
{
  const seenF = new Set(FEUD_SURVEYS.map(s => s.q.toLowerCase()));
  for (const extra of readJsonSafe('feud_extra.json', [])) {
    if (extra?.q && Array.isArray(extra.answers) && extra.answers.length === 6 && !seenF.has(extra.q.toLowerCase())) {
      seenF.add(extra.q.toLowerCase());
      FEUD_SURVEYS.push(extra);
    }
  }
}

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
  },
  {
    cat: '🏛️ Történelem',
    items: [
      { pts: 100, q: 'Ki volt Magyarország első királya?', a: ['Szent István', 'Mátyás király', 'Árpád fejedelem', 'Szent László'] },
      { pts: 200, q: 'Melyik évben volt a mohácsi csata?', a: ['1526', '1541', '1456', '1552'] },
      { pts: 300, q: 'Melyik évben lépett először ember a Holdra?', a: ['1969', '1965', '1971', '1961'] },
      { pts: 400, q: 'Melyik évben dőlt le a berlini fal?', a: ['1989', '1991', '1987', '1990'] },
      { pts: 500, q: 'Melyik évben adta ki II. András az Aranybullát?', a: ['1222', '1241', '1301', '1196'] }
    ]
  },
  {
    cat: '🐾 Állatvilág',
    items: [
      { pts: 100, q: 'Melyik a leggyorsabb szárazföldi emlős?', a: ['Gepárd', 'Oroszlán', 'Antilop', 'Agár'] },
      { pts: 200, q: 'Hány lába van egy póknak?', a: ['8', '6', '10', '4'] },
      { pts: 300, q: 'Hány szíve van egy polipnak?', a: ['3', '1', '2', '4'] },
      { pts: 400, q: 'Melyik a világ legnagyobb ma élő emlősállata?', a: ['Kék bálna', 'Afrikai elefánt', 'Kardszárnyú delfin', 'Zsiráf'] },
      { pts: 500, q: 'Melyik az egyetlen emlős, amely aktív repülésre képes?', a: ['Denevér', 'Repülő mókus', 'Repülő maki', 'Cukormókus'] }
    ]
  },
  {
    cat: '📚 Irodalom & Művészet',
    items: [
      { pts: 100, q: 'Ki írta a Nemzeti dalt?', a: ['Petőfi Sándor', 'Arany János', 'Vörösmarty Mihály', 'Ady Endre'] },
      { pts: 200, q: 'Ki festette a Mona Lisát?', a: ['Leonardo da Vinci', 'Michelangelo', 'Raffaello', 'Botticelli'] },
      { pts: 300, q: 'Ki írta A Pál utcai fiúk című regényt?', a: ['Molnár Ferenc', 'Gárdonyi Géza', 'Móra Ferenc', 'Jókai Mór'] },
      { pts: 400, q: 'Ki festette a Csillagos éj című világhírű képet?', a: ['Vincent van Gogh', 'Claude Monet', 'Pablo Picasso', 'Salvador Dalí'] },
      { pts: 500, q: 'Melyik magyar író kapott irodalmi Nobel-díjat 2002-ben?', a: ['Kertész Imre', 'Nádas Péter', 'Esterházy Péter', 'Márai Sándor'] }
    ]
  },
  {
    cat: '💻 Tech & Találmányok',
    items: [
      { pts: 100, q: 'Melyik magyar feltaláló alkotta meg a bűvös kockát?', a: ['Rubik Ernő', 'Bíró László', 'Neumann János', 'Jedlik Ányos'] },
      { pts: 200, q: 'Ki találta fel a golyóstollat?', a: ['Bíró László József', 'Puskás Tivadar', 'Teller Ede', 'Gábor Dénes'] },
      { pts: 300, q: 'Melyik bolygó forog a tengelye körül ellentétes irányban?', a: ['Vénusz', 'Mars', 'Merkúr', 'Jupiter'] },
      { pts: 400, q: 'Mi a fény sebessége vákuumban megközelítőleg?', a: ['300 000 km/s', '150 000 km/s', '30 000 km/s', '1 000 000 km/s'] },
      { pts: 500, q: 'Melyik évben kapott Nobel-díjat Karikó Katalin és Krausz Ferenc?', a: ['2023', '2022', '2024', '2021'] }
    ]
  },
  {
    cat: '🥂 Buli & Szilveszter',
    items: [
      { pts: 100, q: 'Melyik főzelék hoz a hagyomány szerint sok pénzt újévkor?', a: ['Lencsefőzelék', 'Borsófőzelék', 'Babfőzelék', 'Tökfőzelék'] },
      { pts: 200, q: 'Melyik állat túrja ki a szerencsét a magyar szilveszteri hagyomány szerint?', a: ['Malac', 'Csirke', 'Kacsa', 'Pulyka'] },
      { pts: 300, q: 'Melyik magyar borvidék világhírű az aszúboráról?', a: ['Tokaj', 'Villány', 'Eger', 'Badacsony'] },
      { pts: 400, q: 'Melyik országból származik a Champagne (pezsgő) eredeti neve?', a: ['Franciaország', 'Olaszország', 'Spanyolország', 'Németország'] },
      { pts: 500, q: 'Melyik szigetország ünnepli elsőként az újévet a Földön?', a: ['Kiribati', 'Japán', 'Ausztrália', 'Fidzsi-szigetek'] }
    ]
  }
];
{
  // Dynamically add extra verified 5-question Jeopardy categories from data/questions.json
  const byCat = {};
  const seenJ = new Set(JEOPARDY_BOARD.flatMap(c => c.items.map(i => i.q.toLowerCase())));
  for (const extra of buildDerivedBanks().fourChoice) {
    if (seenJ.has(extra.q.toLowerCase())) continue;
    seenJ.add(extra.q.toLowerCase());
    if (!byCat[extra.c]) byCat[extra.c] = [];
    byCat[extra.c].push(extra);
  }
  for (const [catName, list] of Object.entries(byCat)) {
    for (let i = 0; i + 5 <= list.length && i < 25; i += 5) {
      const slice = list.slice(i, i + 5);
      const num = Math.floor(i / 5) + 1;
      JEOPARDY_BOARD.push({
        cat: num === 1 ? `🎯 ${catName}` : `🎯 ${catName} ${num}`,
        items: slice.map((q, idx) => ({ pts: (idx + 1) * 100, q: q.q, a: q.a }))
      });
    }
  }
}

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
    const pickedCols = shuffle(JEOPARDY_BOARD).slice(0, 5);
    const ddCat = Math.floor(Math.random() * pickedCols.length);
    const ddRow = 1 + Math.floor(Math.random() * 4);
    return pickedCols.map((col, ci) => ({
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
  { artist: 'Bon Jovi — Livin\' on a Prayer', line: '„Whoa, we\'re half way there...”', a: ['Whoa-oh, livin\' on a prayer!', 'Whoa-oh, take my hand tonight!', 'Whoa-oh, never gonna stop!', 'Whoa-oh, dancing in the dark!'] },
  { artist: 'Ákos — Ilyenek voltunk', line: '„Ilyenek voltunk, vadak és jók...”', a: ['Bűnösök közt is ártatlanok.', 'Örökre fiatalok és szabadok.', 'Nem féltünk semmitől ezen a világon.', 'Csak a szél hallotta a dalunkat.'] },
  { artist: 'Takáts Tamás — Pocsolyába léptem', line: '„Pocsolyába léptem, sáros lett az új cipőm...”', a: ['Hiába keféltem, elhagyott a nőm!', 'De nem bánom én, mert ma bulizni jöttem!', 'A barátaim csak nevettek rajtam egész este!', 'Haza kellett mennem száraz zokniért!'] },
  { artist: 'Koncz Zsuzsa — Ha én rózsa volnék', line: '„Ha én rózsa volnék, nemcsak egyszer nyílnék...”', a: ['Minden évben négyszer virágba borulnék.', 'Minden reggel újra illatot árasztanék.', 'Soha el nem hervadnék a téli fagyban.', 'Egész nyáron át csak neked ragyognék.'] },
  { artist: 'Magna Cum Laude — Pálinka dal', line: '„Álmaim kéklő egén, gyümölcsfáim tetején...”', a: ['Pálinka, szerelmem, légy az enyém!', 'Érik már a szilva a nyári napsütésben!', 'Töltsd tele a poharam még egyszer!', 'Szóljon a zene egész éjszaka!'] },
  { artist: 'Kovács Kati — Úgy szeretném meghálálni', line: '„Úgy szeretném meghálálni, vagy legalább megpróbálni...”', a: ['Mind, mind azt a jót, mit értem tett az én anyám.', 'Azt a sok szeretetet, amit tőled kaptam régen.', 'Hogy mindig mellettem álltál a nehéz napokon.', 'Minden szép emléket, amit együtt átéltünk.'] },
  { artist: 'LGT — Neked írom a dalt', line: '„Neked szól a gitár, neked zörög a dob, neked gyúlnak a fények...”', a: ['És csak neked írom a dalt, neked énekelek!', 'Mert ma este te vagy a színpad királynője!', 'Hogy soha ne felejtsd el ezt a szép nyarat!', 'És együtt táncolunk majd a hajnal fényében!'] },
  { artist: 'Neoton Família — Holnap hajnalig', line: '„Holnap hajnalig ébren őrizzük álmunk...”', a: ['Holnap hajnalig mindent rendben találunk.', 'Holnap hajnalig együtt táncolunk még.', 'Holnap hajnalig szól a zene a szívünkben.', 'Holnap hajnalig nem engedem el a kezed.'] },
  { artist: 'Balázs Fecó (Korál) — Maradj velem', line: '„Maradj velem, segíts nekem, vigyél haza, fogd a kezem...”', a: ['Szeress nagyon, fáradt vagyok, s nehéz a szívem.', 'Ne menj el még, mert hideg van odakint.', 'Mondd, hogy minden jó lesz majd holnap reggel.', 'Csak téged vártalak egész hosszú éjszaka.'] },
  { artist: 'Zoltán Erika — Szerelemre születtem', line: '„Szerelemre születtem, sokan mondták már nekem...”', a: ['Nem is tudtam mit jelent, csak játék volt még.', 'De én csak nevettem és táncoltam tovább.', 'Hogy egyszer majd megtalálom az igazit.', 'És a szívem mindig a zenére dobogott.'] },
  { artist: 'Magna Cum Laude — Vidéki sanzon', line: '„S ha utad egyszer a végéhez ér...”', a: ['Ne felejtsd el, hogy honnan jöttél!', 'Nézz vissza még egyszer mosolyogva!', 'Tudd, hogy mindig hazavárnak téged!', 'Maradj mindig ugyanaz, aki voltál!'] },
  { artist: 'Republic — 67-es út', line: '„Csillagok, csillagok, mondjátok el nekem...”', a: ['Merre jár, hol lehet most a kedvesem!', 'Mikor ér véget ez a hosszú éjszaka!', 'Merre visz tovább a hatvanhetes út!', 'Hova tűnt el a régi szép nyár!'] },
  { artist: 'Republic — Erdő közepében', line: '„Erdő közepében járok, egyszer majd rád találok...”', a: ['Csillagom, vezess! Én utánad megyek.', 'Sötét van már, de nem félek egyedül.', 'A fák között fúj az őszi szél.', 'Hazafelé tartok az éjszakában.'] },
  { artist: 'Hungária — Csókkirály', line: '„Ha feltűnik az ismerősök között...”', a: ['A lányok összesúgnak a háta mögött!', 'Mindenki tapsolni kezd a parketten!', 'Megáll a zene és ránéz mindenki!', 'Felhangzik a taps az egész utcában!'] },
  { artist: 'Majka — Mindenki táncol /90\'/', line: '„Régebben más volt, a 90-es években mindenki táncolt...”', a: ['És micsoda tánc volt, adtuk a szépet!', 'Egész éjjel szólt a kazetta a magnóban!', 'Nem volt még mobil, csak a házibuli!', 'Minden hétvégén telt ház volt a diszkóban!'] },
  { artist: 'Hungária — Hotel Menthol', line: '„Menthol, Hotel Menthol, Menthol, Hotel Menthol...”', a: ['Óóó, a dolce vita tombol!', 'Óóó, vár ránk a tengerparton!', 'Óóó, szóljon a zene éjjel!', 'Óóó, táncolunk reggelig itt!'] },
  { artist: 'Hungária — Limbó-hintó', line: '„Gyerünk, gyerünk, indul a hathengeres limbó-hintó...”', a: ['Aki átbújik a léc alatt, velünk jöhet!', 'Mindenki szálljon be, vár a nyári buli!', 'Szóljon a rock and roll egész éjszaka!', 'Táncolj velünk, míg felkel a nap!'] },
  { artist: 'Kovács Kati — Most kéne abbahagyni', line: '„Most kéne abbahagyni, elfutni, elrohanni...”', a: ['Érzem, hogy holnap már többé nem lehet.', 'Mert már túl késő visszafordulni.', 'De a szívem még mindig visszahúz.', 'Elfelejteni minden régi szép szót.'] },
  { artist: 'Omega — Petróleumlámpa', line: '„Petróleumlámpa...”', a: ['Milyen szép a lángja!', 'Világít az éjben!', 'Fénye messze látszik!', 'Ég az asztalomon!'] }
];
{
  const seenL = new Set(LYRIC_QUESTIONS.map(l => `${l.artist}::${l.line}`.toLowerCase()));
  const seenArtist = new Set(LYRIC_QUESTIONS.map(l => String(l.artist || '').toLowerCase().trim()));
  const extraFiles = [
    'lyrics_extra.json',
    'lyrics_extra_2.json',
    'lyrics_hu_pack1.json',
    'lyrics_hu_pack2.json',
    'lyrics_hu_pack3.json',
    'lyrics_hu_pack4.json',
    'lyrics_hu_pack5.json',
    'lyrics_hu_pack6.json',
    'lyrics_hu_pack7.json',
    'lyrics_hu_pack8.json',
    'lyrics_hu_pack9.json',
    'lyrics_hu_pack10.json',
    'lyrics_hu_pack11.json',
    'lyrics_hu_pack12.json'
  ];
  for (const fn of extraFiles) {
    for (const extra of readJsonSafe(fn, [])) {
      const k = `${extra?.artist || ''}::${extra?.line || ''}`.toLowerCase();
      const ak = String(extra?.artist || '').toLowerCase().trim();
      if (extra?.artist && extra?.line && Array.isArray(extra.a) && extra.a.length === 4 && !seenL.has(k) && !seenArtist.has(ak)) {
        seenL.add(k);
        seenArtist.add(ak);
        LYRIC_QUESTIONS.push(extra);
      }
    }
  }
  const HU_UNIQUE_RE = /[őűŐŰ]|(\b(és|hogy|nem|egy|vagy|már|még|csak|minden|szív|szerelem|éjjel|reggel|világ|élet|fény|szél|boldog|örök|téged|nekem|veled|hozzád|kérlek|mondd|látom|érzem|tudom|vagyok|leszek|voltam)\b)/i;
  const HU_CHARS_RE = /[áéíóöőúüűÁÉÍÓÖŐÚÜŰ]/;
  const INTL_FORCE_RE = /\b(Luis Fonsi|Daddy Yankee|Despacito|Beyonc|Stromae|Shakira|Enrique Iglesias|Ricky Martin|Celine Dion|Céline Dion|Gipsy Kings|Manu Chao|Rammstein|Nena|Falco|Måneskin|Edith Piaf|Édith Piaf|Andrea Bocelli|Eros Ramazzotti|Al Bano)\b/i;
  for (const item of LYRIC_QUESTIONS) {
    if (!item.lang) {
      if (INTL_FORCE_RE.test(item.artist)) {
        item.lang = 'intl';
      } else if (HU_UNIQUE_RE.test(item.line + ' ' + item.a[0])) {
        item.lang = 'hu';
      } else if (HU_CHARS_RE.test(item.line) || HU_CHARS_RE.test(item.a[0])) {
        item.lang = 'hu';
      } else {
        item.lang = 'intl';
      }
    }
  }
}

function getLyricsPool(lang) {
  if (lang === 'hu') return LYRIC_QUESTIONS.filter(x => x.lang === 'hu');
  if (lang === 'intl') return LYRIC_QUESTIONS.filter(x => x.lang === 'intl');
  return LYRIC_QUESTIONS;
}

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

    socket.on('ly:create', ({ name, solo, lang } = {}, cb) => {
      const cleanName = String(name || '').trim().slice(0, 18) || 'Játékos';
      const cleanLang = ['hu', 'mixed', 'intl'].includes(lang) ? lang : 'hu';
      const code = genCode(rooms);
      const room = {
        code, hostId: socket.id, phase: 'lobby',
        settings: { totalQ: 10, timeLimit: 20, lang: cleanLang, solo: Boolean(solo) },
        players: [{ id: socket.id, name: cleanName, score: 0, streak: 0, pick: null, pickAt: 0, lastOk: null }],
        questions: [], qIdx: 0, qStartAt: 0, timeEndsAt: null, timer: null, lastBanner: ''
      };
      rooms.set(code, room);
      currentRoom = room;
      if (cb) cb({ ok: true, code, playerId: socket.id });
      if (solo) {
        const pool = getLyricsPool(room.settings.lang);
        room.questions = shuffle(pool).slice(0, room.settings.totalQ).map(q => {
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
      if ([8, 10, 15, 20, 30].includes(Number(patch.totalQ))) currentRoom.settings.totalQ = Number(patch.totalQ);
      if ([15, 20, 30].includes(Number(patch.timeLimit))) currentRoom.settings.timeLimit = Number(patch.timeLimit);
      if (['hu', 'mixed', 'intl'].includes(patch.lang)) currentRoom.settings.lang = patch.lang;
      broadcast(currentRoom);
    });

    socket.on('ly:start', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      currentRoom.players.forEach(p => { p.score = 0; p.streak = 0; });
      const pool = getLyricsPool(currentRoom.settings.lang);
      currentRoom.questions = shuffle(pool).slice(0, currentRoom.settings.totalQ).map(q => {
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
