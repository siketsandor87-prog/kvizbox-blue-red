// ==================== 5 PARTY GAMES MULTIPLAYER SERVER ====================
// Namespaces: /spy, /bluff, /chain, /mostlikely, /bomb

function makeCode(map) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)];
  return map.has(c) ? makeCode(map) : c;
}

// ==================== 1. SPY (KÉM A TÁRSASÁGBAN) DATA ====================
const SPY_LOCATIONS = [
  { name: 'Tengeralattjáró', roles: ['Kapitány', 'Szonárkezelő', 'Gépész', 'Szakács', 'Matróz', 'Navigátor'] },
  { name: 'Űrállomás', roles: ['Parancsnok', 'Űrhajós', 'Tudós', 'Űrturista', 'Mérnök', 'Orvos'] },
  { name: 'Nudista strand', roles: ['Napozó', 'Úszómester', 'Fagyis', 'Fotós', 'Röplabdázó', 'Turista'] },
  { name: 'Szilveszteri kocsma', roles: ['Pultos', 'DJ', 'Törzsvendég', 'Kidobó', 'Pincér', 'Énekes'] },
  { name: 'Fodrászat', roles: ['Fodrász', 'Vendég', 'Tanuló', 'Recepciós', 'Takarító', 'Szakállvágó'] },
  { name: 'Kórház', roles: ['Sebész', 'Ápoló', 'Beteg', 'Látogató', 'Mentős', 'Gyógyszerész'] },
  { name: 'Börtön', roles: ['Rab', 'Börtönőr', 'Igazgató', 'Ügyvéd', 'Szakács', 'Szökött rab'] },
  { name: 'Cirkusz', roles: ['Bohóc', 'Akrobata', 'Idomár', 'Bűvész', 'Konferanszié', 'Néző'] },
  { name: 'Repülőgép', roles: ['Pilóta', 'Stewardess', 'Utas', 'VIP utas', 'Légi marsall', 'Másodpilóta'] },
  { name: 'Kalózhajó', roles: ['Kapitány', 'Kormányos', 'Ágyús', 'Szakács', 'Fogoly', 'Papagáj-idomár'] },
  { name: 'Bank', roles: ['Bankigazgató', 'Pénztáros', 'Biztonsági őr', 'Ügyfél', 'Bankrabló', 'Takarító'] },
  { name: 'Kaszinó', roles: ['Krupié', 'Szerencsejátékos', 'Biztonsági őr', 'Pincér', 'VIP vendég', 'Bűvész'] },
  { name: 'Szupermarket', roles: ['Pénztáros', 'Vásárló', 'Árufeltöltő', 'Biztonsági őr', 'Hentes', 'Üzletvezető'] },
  { name: 'Iskola', roles: ['Igazgató', 'Matektanár', 'Diák', 'Portás', 'Tornatanár', 'Konyhás néni'] },
  { name: 'Állatkert', roles: ['Gondozó', 'Állatorvos', 'Látogató', 'Pénztáros', 'Idegenvezető', 'Fotós'] },
  { name: 'Mozi', roles: ['Jegykezelő', 'Gépész', 'Popcorn-árus', 'Néző', 'Takarító', 'Filmkritikus'] },
  { name: 'Étterem', roles: ['Séf', 'Pincér', 'Vendég', 'Ételkritikus', 'Mosogató', 'Sommelier'] },
  { name: 'Esküvő', roles: ['Vőlegény', 'Menyasszony', 'Anyakönyvvezető', 'Fotós', 'Vőfély', 'Vendég'] },
  { name: 'Síparadicsom', roles: ['Síoktató', 'Kezdő síelő', 'Hegyimentő', 'Felvonókezelő', 'Forraltbor-árus', 'Snowboardos'] },
  { name: 'Edzőterem', roles: ['Személyi edző', 'Testépítő', 'Recepciós', 'Jógaoktató', 'Kezdő vendég', 'Takarító'] },
  { name: 'Rendőrőrs', roles: ['Nyomozó', 'Járőr', 'Gyanúsított', 'Ügyvéd', 'Tanú', 'Rendőrfőnök'] },
  { name: 'Filmstúdió', roles: ['Rendező', 'Főszereplő', 'Operatőr', 'Kaszkadőr', 'Sminkes', 'Statiszta'] },
  { name: 'Színház', roles: ['Színész', 'Súgó', 'Rendező', 'Néző', 'Ruhatáros', 'Jelmeztervező'] },
  { name: 'Tengerparti szálloda', roles: ['Recepciós', 'Szobalány', 'Turista', 'Úszómester', 'Animátor', 'Szállodaigazgató'] },
  { name: 'Vonat (InterCity)', roles: ['Kalauz', 'Mozdonyvezető', 'Utas', 'Büfés', 'Bliccelő', 'Turista'] },
  { name: 'Tűzoltóság', roles: ['Tűzoltóparancsnok', 'Sofőr', 'Létrakezelő', 'Újonc', 'Diszpécser', 'Látogató'] },
  { name: 'Autószerelő műhely', roles: ['Főszerelő', 'Gumicsere-mester', 'Ügyfél', 'Tanuló', 'Fényező', 'Műhelyfőnök'] },
  { name: 'Múzeum', roles: ['Idegenvezető', 'Teremőr', 'Látogató', 'Műkincstolvaj', 'Restaurátor', 'Igazgató'] },
  { name: 'Sarki kutatóállomás', roles: ['Meteorológus', 'Biológus', 'Pilóta', 'Szakács', 'Orvos', 'Rádiós'] },
  { name: 'Zenei fesztivál (Sziget)', roles: ['Énekes', 'Fesztiválozó', 'Biztonsági őr', 'Hangtechnikus', 'Pultos', 'Fotós'] },
  { name: 'Vidámpark', roles: ['Körhinta-kezelő', 'Vattacukor-árus', 'Látogató', 'Céllövöldés', 'Bohóc', 'Jegyszedő'] },
  { name: 'Szabadulószoba', roles: ['Játékmester', 'Nyomozó csapattag', 'Pánikoló játékos', 'Kód-feltörő', 'Vezető', 'Kezdő'] },
  { name: 'Középkori vár', roles: ['Király', 'Lovag', 'Udvari bolond', 'Kovács', 'Őr', 'Szakács'] },
  { name: 'Szauna / Wellness', roles: ['Szaunamester', 'Masszőr', 'Vendég', 'Úszómester', 'Recepciós', 'Büfés'] },
  { name: 'Bíróság', roles: ['Bíró', 'Ügyész', 'Védőügyvéd', 'Vádlott', 'Tanú', 'Jegyzőkönyvvezető'] },
  { name: 'Házibuli', roles: ['Házigazda', 'Hívatlan vendég', 'DJ', 'Szomszéd', 'Pizza-rendelő', 'Tánckirály'] }
];

// ==================== 2. BLUFF (BLÖFFMESTER / FIBBAGE) DATA ====================
const BLUFF_PROMPTS = [
  { q: 'Egy olasz kisvárosban (Monza) 2004-ben betiltották, hogy a lakók ___ tartsanak kerek üveggömbben.', a: 'aranyhalat' },
  { q: 'Svájcban törvény tiltja, hogy valaki csak egyetlen ___ tartson otthon, mert magányos lenne.', a: 'tengerimalacot' },
  { q: 'Az 1900-as párizsi olimpián még hivatalos versenyszám volt az élő ___ lövészete.', a: 'galambok' },
  { q: 'A világ legrövidebb háborúja (Anglia és Zanzibár között 1896-ban) mindössze ___ percig tartott.', a: '38' },
  { q: 'A ketchupon régen, az 1830-as években még ___ árulták a patikákban.', a: 'gyógyszerként' },
  { q: 'Japánban létezik egy cég, amelynél hivatásos ___ lehet bérelni, hogy megtörjék a csendet.', a: 'bocsánatkérőket' },
  { q: 'A polipok néha ok nélkül megütnek ___ a tengerben, csak mert rossz kedvük van.', a: 'halakat' },
  { q: 'A NASA 2006-ban véletlenül felülírta és letörölte az eredeti ___ felvételeit.', a: 'Holdra szállás' },
  { q: 'Az ókori Rómában a vizeletet gyakran használták ___ tisztítására és fehérítésére.', a: 'fogak' },
  { q: 'A világ legdrágább kávéját (Kopi Luwak) egy állat ___ szedik ki.', a: 'ürülékéből' },
  { q: 'Egy amerikai városban (Talkeetna, Alaszka) 20 évig egy ___ volt a tiszteletbeli polgármester.', a: 'macska' },
  { q: 'A pringles chips feltalálójának hamvait kérésére egy ___ temették el.', a: 'Pringles dobozban' },
  { q: 'A McDonald’s egyszer kipróbálta a ___ ízű brokkolit, hogy a gyerekek megegyék.', a: 'rágógumi' },
  { q: 'Az Eiffel-torony nyáron a melegtől akár ___ centiméterrel is magasabb lehet.', a: '15' },
  { q: 'A tehenek több tejet adnak, ha fejés közben ___ hallgatnak.', a: 'lassú zenét' },
  { q: 'A világ leghosszabb ideig égő villanykörtéje már több mint ___ éve világít egy tűzoltóságon.', a: '120' },
  { q: 'Skócia hivatalos nemzeti állata nem egy valódi élőlény, hanem az ___.', a: 'egyszarvú' },
  { q: 'A flamingók eredetileg szürkék, és csak azért rózsaszínűek, mert sok ___ esznek.', a: 'rákot' },
  { q: 'A vombatok ürüléke a természetben egyedülálló módon ___ alakú.', a: 'kocka' },
  { q: 'Az űrhajósok az űrben nem tudnak ___, mert nincs gravitáció.', a: 'böfögni' },
  { q: 'Franciaországban egészen 2013-ig egy régi törvény szerint tilos volt nőknek ___ viselni Párizsban.', a: 'nadrágot' },
  { q: 'A banánok enyhén ___ a magas káliumtartalmuk miatt.', a: 'radioaktívak' },
  { q: 'A tengeri vidrák alvás közben fogják egymás ___, hogy ne sodródjanak el.', a: 'kezét' },
  { q: 'A világ első webkameráját azért szerelték fel Cambridge-ben, hogy lássák, van-e még ___.', a: 'kávé' },
  { q: 'Egy átlagos felhő súlya körülbelül ___ tonna.', a: '500' },
  { q: 'Az ókori görög sportolók az olimpián teljesen ___ versenyeztek.', a: 'meztelenül' },
  { q: 'A méz az egyetlen olyan természetes élelmiszer, amely soha nem ___.', a: 'romlik meg' },
  { q: 'Az Egyesült Államokban van egy város, amelynek a hivatalos neve egyszerűen ___.', a: 'Boring (Unalmas)' },
  { q: 'A pingvinek gyakran egy szép ___ ajándékozásával kérnek meg egy másik pingvint.', a: 'kavics' },
  { q: 'A sakkban az első két lépés után több mint ___ különböző állás lehetséges.', a: '72 ezer' },
  { q: 'A kacsák hápogása a közhiedelemmel ellentétben valójában ___.', a: 'visszhangzik' },
  { q: 'A világ legnagyobb pizzájának átmérője több mint ___ méter volt.', a: '40' },
  { q: 'Az elefántok az egyetlen olyan emlősök, amelyek nem tudnak ___.', a: 'ugrani' },
  { q: 'Egy svéd szálloda minden évben teljes egészében ___ épül fel újra.', a: 'jégből' },
  { q: 'A Rubik-kockát feltalálójának, Rubik Ernőnek először ___ hónapba telt kiraknia.', a: '1' }
];

// ==================== 3. DRAW CHAIN RANDOM IDEAS ====================
const CHAIN_IDEAS = [
  'Pókember lángost süt a Balatonon',
  'Egy részeg pingvin táncol az asztalon',
  'Űrhajós kutyát sétáltat a Holdon',
  'Dinoszaurusz biciklizik a parlament előtt',
  'Mikulás napozik a strandon',
  'Egy macska DJ-zik a szilveszteri buliban',
  'Zsiráf próbál belépni egy kis ajtón',
  'Kalóz főz bográcsgulyást',
  'Robot vasal egy inget',
  'Medve eszik óriási fagyit'
];

// ==================== 4. MOST LIKELY TO DATA ====================
const MOST_LIKELY_CLASSIC = [
  'Ki aludna el először éjfél előtt szilveszterkor?',
  'Ki nyerné meg a lottót, majd veszítené el a szelvényt másnap?',
  'Ki énekelne karaokét hajnali 3-kor az asztal tetején?',
  'Ki késne el a saját esküvőjéről?',
  'Ki rendelne pizzát még akkor is, ha tele van a hűtő?',
  'Ki élne túl legtovább egy lakatlan szigeten?',
  'Ki sírna el magát egy megható reklámon?',
  'Ki felejtené el a saját születésnapját?',
  'Ki költene el egy vagyont teljesen felesleges kütyükre?',
  'Ki próbálna meg összebarátkozni egy vadmedvével?',
  'Ki küldene véletlenül üzenetet a főnökének a haverja helyett?',
  'Ki lenne a legjobb titkos ügynök a társaságból?',
  'Ki esne el sima, teljesen egyenes járdán?',
  'Ki beszélne a legtöbbet egy 5 órás autóúton?',
  'Ki maradna utoljára a buliban, amikor már mindenki hazament?',
  'Ki válna híressé egy véletlen vicces videó miatt?',
  'Ki nem bírná ki 24 óráig a telefonja nélkül?',
  'Ki főzne véletlenül ehetetlen vacsorát, de büszkén tálalná?',
  'Ki felejtené el 5 percen belül egy új ismerős nevét?',
  'Ki indulna el nyaralni úgy, hogy otthon hagyja az útlevelét?',
  'Ki nevetne el egy viccet a legkínosabb, legcsendesebb pillanatban?',
  'Ki tartana be az újévi fogadalmát legfeljebb január 2-ig?',
  'Ki nyerné meg a legtöbb vitát akkor is, ha nincs igaza?',
  'Ki lenne a legjobb milliárdos, aki mindenkit meghív nyaralni?',
  'Ki ébredne fel holnap úgy, hogy fogalma sincs, mi történt éjfél után?'
];

const MOST_LIKELY_ADULT = [
  'Ki hívna fel részegen egy exet éjfél után?',
  'Ki menne el egy teljesen ismeretlennel vakrandira még ma este?',
  'Ki táncolna a legvadabbul 3 pohár pezsgő után?',
  'Ki flörtölne a pultossal csak egy ingyen italért?',
  'Ki csókolózna először valakivel a buliban?',
  'Ki mondaná azt, hogy „csak egy pohárral iszom”, majd hajnalig maradna?',
  'Ki vállalna be egy merész szilveszteri fogadást?',
  'Ki bukna le a leghamarabb egy hazugsággal?',
  'Ki csinálna a legvadabb dolgot egy legény- vagy leánybúcsún?',
  'Ki küldene félreérthető SMS-t hajnali 2-kor?',
  'Ki lenne képes vetkőzős pókert javasolni a társaságban?',
  'Ki őrzi a legtöbb szaftos titkot a többiekről?'
];

// ==================== 5. TICKING BOMB TOPICS ====================
const BOMB_TOPICS = [
  'Dolgok, amiket egy hűtőszekrényben találsz',
  'Magyar városok',
  'Autómárkák',
  'Állatok, amik nagyobbak egy kutyánál',
  'Gyümölcsök és zöldségek',
  'Dolgok, amiket egy fürdőszobában találsz',
  'Kifogások, ha elkésel a munkából',
  'Híres filmek vagy sorozatok',
  'Európai országok',
  'Italok (alkoholos vagy mentes)',
  'Sportágak',
  'Szilveszteri és bulis dolgok',
  'Dolgok, amiket elviszel egy strandra',
  'Foglalkozások / szakmák',
  'Hangszerek',
  'Magyar ételek és sütemények',
  'Dolgok, amik piros színűek',
  'Szó, ami „K” betűvel kezdődik',
  'Szó, ami „S” betűvel kezdődik',
  'Szó, ami „P” betűvel kezdődik',
  'Szó, amiben benne van a „KAR” szótag',
  'Szó, amiben benne van a „BOR” szótag',
  'Szó, amiben benne van a „TŰZ” szótag',
  'Híres zenekarok vagy énekesek',
  'Dolgok, amiket egy kocsmában látsz',
  'Tárgyak egy íróasztalon',
  'Kutyafajták',
  'Ruhadarabok',
  'Dolgok, amik árammal működnek',
  'Szuperhősök vagy mesefigurák'
];

module.exports = function attachPartyGames(io) {
  // =========================================================================
  // 1. SPY (/spy)
  // =========================================================================
  const spyNsp = io.of('/spy');
  const spyRooms = new Map();

  function emitSpy(room) {
    spyNsp.to(room.code).emit('spy:state', {
      code: room.code,
      phase: room.phase, // 'lobby' | 'playing' | 'voting' | 'result'
      settings: room.settings,
      timeLeft: room.timeLeft,
      players: [...room.players.values()].map(p => ({
        id: p.id, name: p.name, isHost: p.isHost, hasVoted: Boolean(p.vote)
      })),
      locations: SPY_LOCATIONS.map(l => l.name),
      result: room.phase === 'result' ? room.result : null
    });
  }

  function clearSpyTimer(room) {
    if (room.timer) { clearInterval(room.timer); room.timer = null; }
  }

  spyNsp.on('connection', (socket) => {
    let code = null;
    socket.on('spy:create', ({ name } = {}, cb) => {
      const c = makeCode(spyRooms);
      const room = {
        code: c, phase: 'lobby', timeLeft: 0, timer: null,
        settings: { spyCount: 1, minutes: 5 },
        players: new Map(), spyIds: new Set(), location: null, result: null
      };
      room.players.set(socket.id, { id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), isHost: true, vote: null });
      spyRooms.set(c, room); code = c; socket.join(c);
      cb?.({ ok: true, code: c, playerId: socket.id });
      emitSpy(room);
    });

    socket.on('spy:join', ({ code: joinCode, name } = {}, cb) => {
      const c = String(joinCode || '').trim().toUpperCase();
      const room = spyRooms.get(c);
      if (!room) return cb?.({ ok: false, error: 'Nem található ilyen szobakód!' });
      if (room.phase !== 'lobby') return cb?.({ ok: false, error: 'A kör már elindult!' });
      room.players.set(socket.id, { id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), isHost: false, vote: null });
      code = c; socket.join(c);
      cb?.({ ok: true, code: c, playerId: socket.id });
      emitSpy(room);
    });

    socket.on('spy:settings', (patch = {}) => {
      const room = spyRooms.get(code);
      if (!room || !room.players.get(socket.id)?.isHost) return;
      if ([1, 2, 3, 4].includes(Number(patch.spyCount))) room.settings.spyCount = Number(patch.spyCount);
      if ([3, 5, 8].includes(Number(patch.minutes))) room.settings.minutes = Number(patch.minutes);
      emitSpy(room);
    });

    socket.on('spy:start', () => {
      const room = spyRooms.get(code);
      if (!room || !room.players.get(socket.id)?.isHost || room.players.size < 3) return;
      clearSpyTimer(room);
      const list = [...room.players.values()];
      for (const p of list) p.vote = null;
      const loc = SPY_LOCATIONS[Math.floor(Math.random() * SPY_LOCATIONS.length)];
      room.location = loc;
      const shuffled = [...list].sort(() => Math.random() - 0.5);
      const sCnt = Math.min(room.settings.spyCount || 1, Math.max(1, Math.floor(list.length / 3)));
      room.spyIds = new Set(shuffled.slice(0, sCnt).map(p => p.id));

      let rIdx = 0;
      for (const p of list) {
        const sock = spyNsp.sockets.get(p.id);
        if (!sock) continue;
        if (room.spyIds.has(p.id)) {
          sock.emit('spy:secret', { isSpy: true, location: null, role: 'KÉM' });
        } else {
          const role = loc.roles[rIdx % loc.roles.length];
          rIdx++;
          sock.emit('spy:secret', { isSpy: false, location: loc.name, role });
        }
      }

      room.phase = 'playing';
      room.timeLeft = (room.settings.minutes || 5) * 60;
      room.result = null;
      emitSpy(room);
      room.timer = setInterval(() => {
        room.timeLeft--;
        if (room.timeLeft <= 0) {
          clearSpyTimer(room);
          room.phase = 'voting';
          emitSpy(room);
        } else {
          emitSpy(room);
        }
      }, 1000);
    });

    socket.on('spy:start_vote', () => {
      const room = spyRooms.get(code);
      if (!room || room.phase !== 'playing') return;
      clearSpyTimer(room);
      room.phase = 'voting';
      emitSpy(room);
    });

    socket.on('spy:vote', ({ targetId } = {}) => {
      const room = spyRooms.get(code);
      if (!room || room.phase !== 'voting') return;
      const p = room.players.get(socket.id);
      if (!p || !room.players.has(targetId)) return;
      p.vote = targetId;
      const list = [...room.players.values()];
      if (list.every(x => x.vote)) {
        const tallies = {};
        for (const x of list) tallies[x.vote] = (tallies[x.vote] || 0) + 1;
        const sorted = Object.entries(tallies).sort((a, b) => b[1] - a[1]);
        const accusedId = sorted[0]?.[0];
        const accused = room.players.get(accusedId);
        const caught = room.spyIds.has(accusedId);
        const spyNames = [...room.spyIds].map(id => room.players.get(id)?.name || 'Kém');
        room.result = {
          caught,
          accusedName: accused?.name || '?',
          spyNames,
          location: room.location.name,
          reason: caught ? `🎉 LEBUKOTT! ${accused?.name} valóban Kém volt!` : `😈 A KÉM NYERT! ${accused?.name} ártatlan volt!`
        };
        room.phase = 'result';
      }
      emitSpy(room);
    });

    socket.on('spy:guess_location', ({ location } = {}) => {
      const room = spyRooms.get(code);
      if (!room || !['playing', 'voting'].includes(room.phase)) return;
      if (!room.spyIds.has(socket.id)) return;
      clearSpyTimer(room);
      const correct = location === room.location.name;
      const spyNames = [...room.spyIds].map(id => room.players.get(id)?.name || 'Kém');
      room.result = {
        caught: !correct,
        spyNames,
        location: room.location.name,
        reason: correct
          ? `😈 A KÉM KITALÁLTA A HELYSZÍNT (${location}) ÉS NYERT!`
          : `🎉 A KÉM ROSSZUL TIPPELT (${location})! A TÁRSASÁG NYERT!`
      };
      room.phase = 'result';
      emitSpy(room);
    });

    socket.on('spy:force_finish_vote', () => {
      const room = spyRooms.get(code);
      if (!room || room.phase !== 'voting' || !room.players.get(socket.id)?.isHost) return;
      const list = [...room.players.values()].filter(x => x.vote);
      const tallies = {};
      for (const x of list) tallies[x.vote] = (tallies[x.vote] || 0) + 1;
      const sorted = Object.entries(tallies).sort((a, b) => b[1] - a[1]);
      const accusedId = sorted[0]?.[0];
      const accused = room.players.get(accusedId);
      const caught = accusedId ? room.spyIds.has(accusedId) : false;
      const spyNames = [...room.spyIds].map(id => room.players.get(id)?.name || 'Kém');
      room.result = {
        caught,
        accusedName: accused?.name || 'Senki',
        spyNames,
        location: room.location.name,
        reason: caught ? `🎉 LEBUKOTT! ${accused?.name} valóban Kém volt!` : `😈 A KÉM NYERT! (${accused ? accused.name + ' ártatlan volt' : 'nem érkezett szavazat'})`
      };
      room.phase = 'result';
      emitSpy(room);
    });

    socket.on('spy:back_lobby', () => {
      const room = spyRooms.get(code);
      if (!room || !room.players.get(socket.id)?.isHost) return;
      clearSpyTimer(room);
      room.phase = 'lobby';
      emitSpy(room);
    });

    function leave() {
      if (!code) return;
      const room = spyRooms.get(code);
      if (!room) { code = null; return; }
      const leaving = room.players.get(socket.id);
      room.players.delete(socket.id);
      socket.leave(code); code = null;
      if (room.players.size === 0) { clearSpyTimer(room); spyRooms.delete(room.code); return; }
      if (leaving?.isHost) { const nh = room.players.values().next().value; if (nh) nh.isHost = true; }
      emitSpy(room);
    }
    socket.on('spy:leave', leave);
    socket.on('disconnect', leave);
  });

  // =========================================================================
  // 2. BLUFF (/bluff – Blöffmester / Fibbage)
  // =========================================================================
  const bluffNsp = io.of('/bluff');
  const bluffRooms = new Map();

  function clearBluffTimer(room) {
    if (room.timer) { clearInterval(room.timer); room.timer = null; }
  }

  function emitBluff(room) {
    bluffNsp.to(room.code).emit('bluff:state', {
      code: room.code,
      phase: room.phase, // 'lobby' | 'write' | 'vote' | 'reveal' | 'gameover'
      round: room.round,
      totalRounds: room.totalRounds,
      timeLeft: room.timeLeft,
      prompt: room.currentPrompt?.q || null,
      options: (room.phase === 'vote' || room.phase === 'reveal')
        ? room.options.map(o => ({
            id: o.id,
            text: o.text,
            isTruth: room.phase === 'reveal' ? o.isTruth : undefined,
            authorName: room.phase === 'reveal' ? o.authorName : undefined,
            voters: room.phase === 'reveal' ? o.voters : undefined
          }))
        : null,
      players: [...room.players.values()].map(p => ({
        id: p.id, name: p.name, isHost: p.isHost, score: p.score,
        hasWritten: Boolean(p.bluffText), hasVoted: Boolean(p.voteId)
      })).sort((a, b) => b.score - a.score)
    });
  }

  function startBluffRound(room) {
    clearBluffTimer(room);
    if (room.round >= room.totalRounds) {
      room.phase = 'gameover';
      emitBluff(room);
      return;
    }
    room.round++;
    let pool = BLUFF_PROMPTS.filter((_, idx) => !room.usedIdx.has(idx));
    if (pool.length === 0) { room.usedIdx.clear(); pool = BLUFF_PROMPTS; }
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    room.usedIdx.add(BLUFF_PROMPTS.indexOf(chosen));
    room.currentPrompt = chosen;
    room.options = [];
    for (const p of room.players.values()) { p.bluffText = null; p.voteId = null; }

    room.phase = 'write';
    room.timeLeft = 45;
    emitBluff(room);
    room.timer = setInterval(() => {
      room.timeLeft--;
      if (room.timeLeft <= 0) startBluffVote(room);
      else emitBluff(room);
    }, 1000);
  }

  function startBluffVote(room) {
    clearBluffTimer(room);
    // Cap displayed bluffs at 7 + truth (8 total) so 20-30 player rooms stay readable!
    const playerBluffs = [];
    const seen = new Set([room.currentPrompt.a.toLowerCase().trim()]);
    for (const p of room.players.values()) {
      if (p.bluffText) {
        const clean = p.bluffText.trim();
        if (!seen.has(clean.toLowerCase())) {
          seen.add(clean.toLowerCase());
          playerBluffs.push({ id: `p_${p.id}`, text: clean, isTruth: false, authorId: p.id, authorName: p.name, voters: [] });
        }
      }
    }
    const cappedBluffs = playerBluffs.sort(() => Math.random() - 0.5).slice(0, 7);
    const opts = [{ id: 'truth', text: room.currentPrompt.a, isTruth: true, authorId: null, authorName: 'IGAZI VÁLASZ', voters: [] }, ...cappedBluffs];
    room.options = opts.sort(() => Math.random() - 0.5);
    room.phase = 'vote';
    room.timeLeft = 30;
    emitBluff(room);
    room.timer = setInterval(() => {
      room.timeLeft--;
      if (room.timeLeft <= 0) revealBluff(room);
      else emitBluff(room);
    }, 1000);
  }

  function revealBluff(room) {
    clearBluffTimer(room);
    for (const p of room.players.values()) {
      if (!p.voteId) continue;
      const opt = room.options.find(o => o.id === p.voteId);
      if (!opt) continue;
      opt.voters.push(p.name);
      if (opt.isTruth) {
        p.score += 1000;
      } else if (opt.authorId && opt.authorId !== p.id) {
        const author = room.players.get(opt.authorId);
        if (author) author.score += 500;
      }
    }
    room.phase = 'reveal';
    room.timeLeft = 8;
    emitBluff(room);
    room.timer = setInterval(() => {
      room.timeLeft--;
      if (room.timeLeft <= 0) startBluffRound(room);
      else emitBluff(room);
    }, 1000);
  }

  bluffNsp.on('connection', (socket) => {
    let code = null;
    socket.on('bluff:create', ({ name } = {}, cb) => {
      const c = makeCode(bluffRooms);
      const room = { code: c, phase: 'lobby', round: 0, totalRounds: 7, timeLeft: 0, timer: null, players: new Map(), usedIdx: new Set(), currentPrompt: null, options: [] };
      room.players.set(socket.id, { id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), isHost: true, score: 0, bluffText: null, voteId: null });
      bluffRooms.set(c, room); code = c; socket.join(c);
      cb?.({ ok: true, code: c, playerId: socket.id });
      emitBluff(room);
    });

    socket.on('bluff:join', ({ code: joinCode, name } = {}, cb) => {
      const c = String(joinCode || '').trim().toUpperCase();
      const room = bluffRooms.get(c);
      if (!room) return cb?.({ ok: false, error: 'Nem található ilyen szobakód!' });
      if (room.phase !== 'lobby') return cb?.({ ok: false, error: 'A játék már elindult!' });
      room.players.set(socket.id, { id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), isHost: false, score: 0, bluffText: null, voteId: null });
      code = c; socket.join(c);
      cb?.({ ok: true, code: c, playerId: socket.id });
      emitBluff(room);
    });

    socket.on('bluff:start', ({ rounds } = {}) => {
      const room = bluffRooms.get(code);
      if (!room || !room.players.get(socket.id)?.isHost || room.players.size < 2) return;
      room.totalRounds = [5, 7, 10].includes(Number(rounds)) ? Number(rounds) : 7;
      room.round = 0;
      for (const p of room.players.values()) p.score = 0;
      startBluffRound(room);
    });

    socket.on('bluff:submit', ({ text } = {}, cb) => {
      const room = bluffRooms.get(code);
      if (!room || room.phase !== 'write') return;
      const p = room.players.get(socket.id);
      const clean = String(text || '').trim().slice(0, 48);
      if (!p || !clean) return cb?.({ ok: false, error: 'Írj be egy kamuválaszt!' });
      if (clean.toLowerCase() === room.currentPrompt.a.toLowerCase().trim()) {
        return cb?.({ ok: false, error: 'Ez túl közel van az igazi válaszhoz! Találj ki egy blöfföt!' });
      }
      p.bluffText = clean;
      cb?.({ ok: true });
      if ([...room.players.values()].every(x => x.bluffText)) startBluffVote(room);
      else emitBluff(room);
    });

    socket.on('bluff:vote', ({ optionId } = {}) => {
      const room = bluffRooms.get(code);
      if (!room || room.phase !== 'vote') return;
      const p = room.players.get(socket.id);
      if (!p || p.voteId) return;
      const opt = room.options.find(o => o.id === optionId);
      if (!opt || opt.authorId === p.id) return;
      p.voteId = optionId;
      if ([...room.players.values()].every(x => x.voteId)) revealBluff(room);
      else emitBluff(room);
    });

    socket.on('bluff:next', () => {
      const room = bluffRooms.get(code);
      if (!room || !room.players.get(socket.id)?.isHost) return;
      if (room.phase === 'reveal') startBluffRound(room);
      else if (room.phase === 'gameover') { room.phase = 'lobby'; emitBluff(room); }
    });

    function leave() {
      if (!code) return;
      const room = bluffRooms.get(code);
      if (!room) { code = null; return; }
      const leaving = room.players.get(socket.id);
      room.players.delete(socket.id);
      socket.leave(code); code = null;
      if (room.players.size === 0) { clearBluffTimer(room); bluffRooms.delete(room.code); return; }
      if (leaving?.isHost) { const nh = room.players.values().next().value; if (nh) nh.isHost = true; }
      emitBluff(room);
    }
    socket.on('bluff:leave', leave);
    socket.on('disconnect', leave);
  });

  // =========================================================================
  // 3. DRAW CHAIN (/chain – Telefonos Rajzlánc / Gartic Phone)
  // =========================================================================
  const chainNsp = io.of('/chain');
  const chainRooms = new Map();

  function clearChainTimer(room) {
    if (room.timer) { clearInterval(room.timer); room.timer = null; }
  }

  function emitChain(room) {
    chainNsp.to(room.code).emit('chain:state', {
      code: room.code,
      phase: room.phase, // 'lobby' | 'prompt' | 'draw' | 'guess' | 'showcase'
      step: room.step,
      totalSteps: room.totalSteps,
      timeLeft: room.timeLeft,
      players: [...room.players.values()].map(p => ({
        id: p.id, name: p.name, isHost: p.isHost, done: Boolean(p.done)
      })),
      showcaseIndex: room.showcaseIndex,
      books: room.phase === 'showcase' ? room.books : null
    });
  }

  function sendChainTasks(room) {
    const ids = room.order;
    const n = ids.length;
    for (let i = 0; i < n; i++) {
      const pid = ids[i];
      const bookIdx = (i + room.step) % n;
      const book = room.books[bookIdx];
      const lastEntry = book.entries[book.entries.length - 1] || null;
      const sock = chainNsp.sockets.get(pid);
      if (sock) {
        sock.emit('chain:task', {
          step: room.step,
          phase: room.phase,
          bookIdx,
          prev: lastEntry,
          randomIdea: CHAIN_IDEAS[Math.floor(Math.random() * CHAIN_IDEAS.length)]
        });
      }
    }
  }

  function advanceChainStep(room) {
    clearChainTimer(room);
    // Fill missing submissions
    const ids = room.order;
    const n = ids.length;
    if (room.step >= 0) {
      for (let i = 0; i < n; i++) {
        const pid = ids[i];
        const p = room.players.get(pid);
        if (p && !p.done) {
          const bookIdx = (i + room.step) % n;
          room.books[bookIdx].entries.push({
            type: room.phase === 'draw' ? 'draw' : 'text',
            author: p.name,
            content: room.phase === 'draw' ? '' : (room.phase === 'prompt' ? CHAIN_IDEAS[i % CHAIN_IDEAS.length] : '???')
          });
        }
      }
    }

    room.step++;
    if (room.step >= room.totalSteps) {
      room.phase = 'showcase';
      room.showcaseIndex = 0;
      emitChain(room);
      return;
    }

    for (const p of room.players.values()) p.done = false;
    room.phase = room.step === 0 ? 'prompt' : (room.step % 2 === 1 ? 'draw' : 'guess');
    room.timeLeft = room.phase === 'draw' ? 65 : 40;
    emitChain(room);
    sendChainTasks(room);

    room.timer = setInterval(() => {
      room.timeLeft--;
      if (room.timeLeft <= 0) advanceChainStep(room);
      else emitChain(room);
    }, 1000);
  }

  chainNsp.on('connection', (socket) => {
    let code = null;
    socket.on('chain:create', ({ name } = {}, cb) => {
      const c = makeCode(chainRooms);
      const room = { code: c, phase: 'lobby', step: -1, totalSteps: 3, timeLeft: 0, timer: null, players: new Map(), order: [], books: [], showcaseIndex: 0 };
      room.players.set(socket.id, { id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), isHost: true, done: false });
      chainRooms.set(c, room); code = c; socket.join(c);
      cb?.({ ok: true, code: c, playerId: socket.id });
      emitChain(room);
    });

    socket.on('chain:join', ({ code: joinCode, name } = {}, cb) => {
      const c = String(joinCode || '').trim().toUpperCase();
      const room = chainRooms.get(c);
      if (!room) return cb?.({ ok: false, error: 'Nem található ilyen szobakód!' });
      if (room.phase !== 'lobby') return cb?.({ ok: false, error: 'A kör már elindult!' });
      room.players.set(socket.id, { id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), isHost: false, done: false });
      code = c; socket.join(c);
      cb?.({ ok: true, code: c, playerId: socket.id });
      emitChain(room);
    });

    socket.on('chain:start', () => {
      const room = chainRooms.get(code);
      if (!room || !room.players.get(socket.id)?.isHost || room.players.size < 2) return;
      room.order = [...room.players.keys()];
      room.totalSteps = Math.min(5, Math.max(3, room.order.length));
      room.books = room.order.map(pid => ({ owner: room.players.get(pid).name, entries: [] }));
      room.step = -1;
      advanceChainStep(room);
    });

    socket.on('chain:submit', ({ content } = {}) => {
      const room = chainRooms.get(code);
      if (!room || !['prompt', 'draw', 'guess'].includes(room.phase)) return;
      const p = room.players.get(socket.id);
      if (!p || p.done) return;
      const i = room.order.indexOf(socket.id);
      if (i === -1) return;
      const bookIdx = (i + room.step) % room.order.length;
      const safeContent = room.phase === 'draw' ? String(content || '') : String(content || '???').trim().slice(0, 90);
      room.books[bookIdx].entries.push({
        type: room.phase === 'draw' ? 'draw' : 'text',
        author: p.name,
        content: safeContent
      });
      p.done = true;
      if ([...room.players.values()].every(x => x.done)) advanceChainStep(room);
      else emitChain(room);
    });

    socket.on('chain:showcase_nav', ({ delta } = {}) => {
      const room = chainRooms.get(code);
      if (!room || room.phase !== 'showcase' || !room.players.get(socket.id)?.isHost) return;
      const len = room.books.length || 1;
      room.showcaseIndex = (room.showcaseIndex + (Number(delta) || 1) + len) % len;
      emitChain(room);
    });

    socket.on('chain:back_lobby', () => {
      const room = chainRooms.get(code);
      if (!room || !room.players.get(socket.id)?.isHost) return;
      clearChainTimer(room);
      room.phase = 'lobby';
      emitChain(room);
    });

    function leave() {
      if (!code) return;
      const room = chainRooms.get(code);
      if (!room) { code = null; return; }
      const leaving = room.players.get(socket.id);
      room.players.delete(socket.id);
      socket.leave(code); code = null;
      if (room.players.size === 0) { clearChainTimer(room); chainRooms.delete(room.code); return; }
      if (leaving?.isHost) { const nh = room.players.values().next().value; if (nh) nh.isHost = true; }
      emitChain(room);
    }
    socket.on('chain:leave', leave);
    socket.on('disconnect', leave);
  });

  // =========================================================================
  // 4. MOST LIKELY TO (/mostlikely – Ki tenné meg leginkább?)
  // =========================================================================
  const mlNsp = io.of('/mostlikely');
  const mlRooms = new Map();

  function emitML(room) {
    mlNsp.to(room.code).emit('ml:state', {
      code: room.code,
      phase: room.phase, // 'lobby' | 'voting' | 'reveal'
      round: room.round,
      settings: room.settings,
      question: room.question,
      players: [...room.players.values()].map(p => ({
        id: p.id, name: p.name, isHost: p.isHost, hasVoted: Boolean(p.vote), wins: p.wins
      })),
      tallies: room.phase === 'reveal' ? room.tallies : null
    });
  }

  function nextMLRound(room) {
    const custom = (global.PARTYBOX_CUSTOM_QUESTIONS?.mostlikely || []).map(x => `⭐ ${x.text}`);
    const pool = [...custom, ...MOST_LIKELY_CLASSIC, ...(room.settings.adult ? MOST_LIKELY_ADULT : [])];
    let avail = pool.filter(q => !room.used.has(q));
    if (avail.length === 0) { room.used.clear(); avail = pool; }
    const q = avail[Math.floor(Math.random() * avail.length)];
    room.used.add(q);
    room.round++;
    room.question = q;
    room.tallies = null;
    for (const p of room.players.values()) p.vote = null;
    room.phase = 'voting';
    emitML(room);
  }

  mlNsp.on('connection', (socket) => {
    let code = null;
    socket.on('ml:create', ({ name } = {}, cb) => {
      const c = makeCode(mlRooms);
      const room = { code: c, phase: 'lobby', round: 0, settings: { adult: false, drinks: true }, question: '', players: new Map(), used: new Set(), tallies: null };
      room.players.set(socket.id, { id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), isHost: true, vote: null, wins: 0 });
      mlRooms.set(c, room); code = c; socket.join(c);
      cb?.({ ok: true, code: c, playerId: socket.id });
      emitML(room);
    });

    socket.on('ml:join', ({ code: joinCode, name } = {}, cb) => {
      const c = String(joinCode || '').trim().toUpperCase();
      const room = mlRooms.get(c);
      if (!room) return cb?.({ ok: false, error: 'Nem található ilyen szobakód!' });
      room.players.set(socket.id, { id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), isHost: false, vote: null, wins: 0 });
      code = c; socket.join(c);
      cb?.({ ok: true, code: c, playerId: socket.id });
      emitML(room);
    });

    socket.on('ml:settings', (patch = {}) => {
      const room = mlRooms.get(code);
      if (!room || !room.players.get(socket.id)?.isHost) return;
      if (typeof patch.adult === 'boolean') room.settings.adult = patch.adult;
      if (typeof patch.drinks === 'boolean') room.settings.drinks = patch.drinks;
      emitML(room);
    });

    socket.on('ml:start', () => {
      const room = mlRooms.get(code);
      if (!room || !room.players.get(socket.id)?.isHost || room.players.size < 2) return;
      nextMLRound(room);
    });

    socket.on('ml:vote', ({ targetId } = {}) => {
      const room = mlRooms.get(code);
      if (!room || room.phase !== 'voting') return;
      const p = room.players.get(socket.id);
      if (!p || !room.players.has(targetId)) return;
      p.vote = targetId;
      const list = [...room.players.values()];
      if (list.every(x => x.vote)) {
        const counts = {};
        for (const x of list) counts[x.vote] = (counts[x.vote] || 0) + 1;
        const total = list.length;
        room.tallies = Object.entries(counts)
          .map(([id, cnt]) => ({ id, name: room.players.get(id)?.name || '?', count: cnt, pct: Math.round((cnt / total) * 100) }))
          .sort((a, b) => b.count - a.count);
        if (room.tallies[0]) {
          const w = room.players.get(room.tallies[0].id);
          if (w) w.wins++;
        }
        room.phase = 'reveal';
      }
      emitML(room);
    });

    socket.on('ml:force_reveal', () => {
      const room = mlRooms.get(code);
      if (!room || room.phase !== 'voting' || !room.players.get(socket.id)?.isHost) return;
      const voters = [...room.players.values()].filter(x => x.vote);
      const counts = {};
      for (const x of voters) counts[x.vote] = (counts[x.vote] || 0) + 1;
      const total = Math.max(1, voters.length);
      room.tallies = Object.entries(counts)
        .map(([id, cnt]) => ({ id, name: room.players.get(id)?.name || '?', count: cnt, pct: Math.round((cnt / total) * 100) }))
        .sort((a, b) => b.count - a.count);
      if (room.tallies[0]) {
        const w = room.players.get(room.tallies[0].id);
        if (w) w.wins++;
      }
      room.phase = 'reveal';
      emitML(room);
    });

    socket.on('ml:next', () => {
      const room = mlRooms.get(code);
      if (!room || !room.players.get(socket.id)?.isHost) return;
      nextMLRound(room);
    });

    function leave() {
      if (!code) return;
      const room = mlRooms.get(code);
      if (!room) { code = null; return; }
      const leaving = room.players.get(socket.id);
      room.players.delete(socket.id);
      socket.leave(code); code = null;
      if (room.players.size === 0) { mlRooms.delete(room.code); return; }
      if (leaving?.isHost) { const nh = room.players.values().next().value; if (nh) nh.isHost = true; }
      emitML(room);
    }
    socket.on('ml:leave', leave);
    socket.on('disconnect', leave);
  });

  // =========================================================================
  // 5. TICKING BOMB (/bomb – Ketyegő Bomba)
  // =========================================================================
  const bombNsp = io.of('/bomb');
  const bombRooms = new Map();

  function clearBombTimer(room) {
    if (room.timer) { clearTimeout(room.timer); room.timer = null; }
  }

  function emitBomb(room) {
    bombNsp.to(room.code).emit('bomb:state', {
      code: room.code,
      phase: room.phase, // 'lobby' | 'playing' | 'exploded'
      round: room.round,
      topic: room.topic,
      holderId: room.holderId,
      holderName: room.players.get(room.holderId)?.name || '',
      explodedName: room.explodedName || '',
      settings: room.settings,
      players: [...room.players.values()].map(p => ({
        id: p.id, name: p.name, isHost: p.isHost, booms: p.booms
      })).sort((a, b) => a.booms - b.booms)
    });
  }

  function startBombRound(room) {
    clearBombTimer(room);
    const list = [...room.players.values()];
    if (list.length < 2) { room.phase = 'lobby'; emitBomb(room); return; }
    room.round++;
    room.topic = BOMB_TOPICS[Math.floor(Math.random() * BOMB_TOPICS.length)];
    room.holderIndex = Math.floor(Math.random() * list.length);
    room.holderId = list[room.holderIndex].id;
    room.explodedName = '';
    room.phase = 'playing';
    emitBomb(room);

    // Random hidden fuse between 12 and 32 seconds!
    const fuseMs = (12 + Math.floor(Math.random() * 21)) * 1000;
    room.timer = setTimeout(() => {
      const victim = room.players.get(room.holderId);
      if (victim) {
        victim.booms++;
        room.explodedName = victim.name;
      }
      room.phase = 'exploded';
      emitBomb(room);
    }, fuseMs);
  }

  bombNsp.on('connection', (socket) => {
    let code = null;
    socket.on('bomb:create', ({ name } = {}, cb) => {
      const c = makeCode(bombRooms);
      const room = { code: c, phase: 'lobby', round: 0, topic: '', holderId: null, holderIndex: 0, explodedName: '', timer: null, settings: { drinks: true }, players: new Map() };
      room.players.set(socket.id, { id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), isHost: true, booms: 0 });
      bombRooms.set(c, room); code = c; socket.join(c);
      cb?.({ ok: true, code: c, playerId: socket.id });
      emitBomb(room);
    });

    socket.on('bomb:join', ({ code: joinCode, name } = {}, cb) => {
      const c = String(joinCode || '').trim().toUpperCase();
      const room = bombRooms.get(c);
      if (!room) return cb?.({ ok: false, error: 'Nem található ilyen szobakód!' });
      room.players.set(socket.id, { id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), isHost: false, booms: 0 });
      code = c; socket.join(c);
      cb?.({ ok: true, code: c, playerId: socket.id });
      emitBomb(room);
    });

    socket.on('bomb:settings', (patch = {}) => {
      const room = bombRooms.get(code);
      if (!room || !room.players.get(socket.id)?.isHost) return;
      if (typeof patch.drinks === 'boolean') room.settings.drinks = patch.drinks;
      emitBomb(room);
    });

    socket.on('bomb:start', () => {
      const room = bombRooms.get(code);
      if (!room || !room.players.get(socket.id)?.isHost || room.players.size < 2) return;
      startBombRound(room);
    });

    socket.on('bomb:pass', () => {
      const room = bombRooms.get(code);
      if (!room || room.phase !== 'playing') return;
      const p = room.players.get(socket.id);
      if (room.holderId !== socket.id && !p?.isHost) return;
      const list = [...room.players.values()];
      if (list.length < 2) return;
      room.holderIndex = (room.holderIndex + 1) % list.length;
      room.holderId = list[room.holderIndex].id;
      emitBomb(room);
    });

    function leave() {
      if (!code) return;
      const room = bombRooms.get(code);
      if (!room) { code = null; return; }
      const leaving = room.players.get(socket.id);
      room.players.delete(socket.id);
      socket.leave(code); code = null;
      if (room.players.size === 0) { clearBombTimer(room); bombRooms.delete(room.code); return; }
      if (leaving?.isHost) { const nh = room.players.values().next().value; if (nh) nh.isHost = true; }
      if (room.phase === 'playing' && room.holderId === socket.id) {
        const list = [...room.players.values()];
        if (list.length < 2) { clearBombTimer(room); room.phase = 'lobby'; }
        else { room.holderIndex = 0; room.holderId = list[0].id; }
      }
      emitBomb(room);
    }
    socket.on('bomb:leave', leave);
    socket.on('disconnect', leave);
  });
};
