// ============================================================================
// 🎉 PARTY GAMES PART 2 SERVER
//   4. 💰 Mennyibe kerül? (The Price is Right)  -> /price
//   5. 🔍 Titkos Kancellár (Secret Hitler)      -> /kancellar
//   6. 🧠 Csak egy szó! (Just One)              -> /justone
// All 3 support 1-player Solo (with Bots) AND 2-30 player Party modes!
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

// ============================================================================
// 4. 💰 MENNYIBE KERÜL? (THE PRICE IS RIGHT) -> /price
// ============================================================================
const PRICE_ITEMS = [
  { icon: '🍾', name: 'Dom Pérignon Vintage pezsgő (0,75 l)', hint: 'Prémium francia szilveszteri pezsgő', price: 115000 },
  { icon: '📱', name: 'Apple iPhone 16 Pro Max (256 GB)', hint: 'Csúcskategóriás okostelefon', price: 599990 },
  { icon: '☕', name: 'Automata DeLonghi eszpresszó kávéfőző', hint: 'Középkategóriás darálós gép', price: 189900 },
  { icon: '🧱', name: 'LEGO Star Wars Millennium Falcon (UCS)', hint: '7 541 darabos óriás gyűjtői készlet', price: 349990 },
  { icon: '🥩', name: '1 kg japán A5 Wagyu marha hátszín', hint: 'A világ egyik legdrágább steak húsa', price: 165000 },
  { icon: '⌚', name: 'Rolex Submariner acél karóra', hint: 'Ikonikus svájci luxusóra (új ár)', price: 4200000 },
  { icon: '🎮', name: 'PlayStation 5 Slim konzol (lemezes)', hint: 'Játékkonzol 1 kontrollerrel', price: 219990 },
  { icon: '🚲', name: 'Középkategóriás elektromos városi kerékpár', hint: 'E-bike 250W motorral', price: 540000 },
  { icon: '🧀', name: '1 egész kerék (38 kg) 24 hónapos Parmezán sajt', hint: 'Eredeti Parmigiano Reggiano', price: 320000 },
  { icon: '🎸', name: 'Fender American Professional II Stratocaster', hint: 'Amerikai elektromos gitár', price: 780000 },
  { icon: '🧹', name: 'Dyson V15 Detect vezeték nélküli porszívó', hint: 'Lézeres csúcsporszívó', price: 299900 },
  { icon: '🍕', name: 'Kerti fatüzelésű Ooni pizzasütő kemence', hint: '500 °C-os hordozható kemence', price: 159900 },
  { icon: '🍷', name: 'Tokaji Eszencia (0,375 l, neves pincészet)', hint: 'Folyékony arany, több évtizedes érlelés', price: 145000 },
  { icon: '🕶️', name: 'Ray-Ban Aviator Classic napszemüveg', hint: 'Eredeti pilótaszemüveg', price: 62900 },
  { icon: '🛏️', name: '1 éjszaka a budapesti Four Seasons elnöki lakosztályában', hint: 'Gresham-palota, dunai panoráma', price: 1850000 },
  { icon: '🎧', name: 'Apple AirPods Max fejhallgató', hint: 'Zajszűrős prémium fejhallgató', price: 239990 },
  { icon: '🌶️', name: '1 kg valódi iráni sáfrány fűszer', hint: 'A világ legdrágább fűszere', price: 2600000 },
  { icon: '🖥️', name: '65 colos LG OLED 4K okos TV', hint: 'Nappali mozitévé', price: 649900 },
  { icon: '👟', name: 'Limitált Nike Air Jordan 1 Retro High Chicago', hint: 'Gyűjtői sneaker (piaci ár)', price: 380000 },
  { icon: '🛴', name: 'Xiaomi Electric Scooter 4 Pro elektromos roller', hint: 'Városi e-roller', price: 249900 },
  { icon: '📸', name: 'Sony Alpha 7 IV tükör nélküli fényképezőgép (váz)', hint: 'Profi full-frame kamera', price: 949900 },
  { icon: '💻', name: 'Apple MacBook Pro 14" (M4 chip, 16 GB RAM)', hint: 'Prémium laptop', price: 799990 },
  { icon: '🔊', name: 'JBL PartyBox 310 hordozható bulihangfal', hint: 'LED-fényes, akkus party hangszóró', price: 199990 },
  { icon: '🍳', name: 'KitchenAid Artisan konyhai robotgép (4,8 l)', hint: 'Ikonikus fémházas dagasztógép', price: 259900 },
  { icon: '🧴', name: 'Dior Sauvage Elixir parfüm (100 ml)', hint: 'Luxus férfi parfüm', price: 89900 },
  { icon: '👜', name: 'Louis Vuitton Neverfull MM bőr válltáska', hint: 'Eredeti francia luxustáska', price: 760000 },
  { icon: '🚁', name: 'DJI Mini 4 Pro kamerás drón (Fly More csomag)', hint: '4K HDR összecsukható drón', price: 429900 },
  { icon: '🕶️', name: 'Apple Vision Pro VR/AR szemüveg', hint: 'Térbeli számítógép-szemüveg', price: 1450000 },
  { icon: '🍖', name: '1 egész (7 kg) spanyol Jamón Ibérico de Bellota sonka', hint: 'Makkos fekete sertésből érlelt sonka', price: 280000 },
  { icon: '🥃', name: 'Johnnie Walker Blue Label skót whisky (0,7 l)', hint: 'Prémium díszdobozos whisky', price: 84900 },
  { icon: '🛋️', name: 'Eredeti Eames Lounge Chair bőr dizájnfotel', hint: 'Világhírű ikonikus dizájnfotel', price: 3200000 },
  { icon: '🛁', name: 'Kerti 6 személyes kültéri jakuzzi (masszázsmedence)', hint: 'Fűthető, LED-es wellness jakuzzi', price: 2450000 },
  { icon: '🔥', name: 'Weber Genesis E-325s gázgrill', hint: 'Prémium 3 égős kerti grillsütő', price: 499900 },
  { icon: '🎹', name: 'Yamaha P-225 digitális zongora (88 billentyű)', hint: 'Kalapácsmechanikás színpadi zongora', price: 279900 },
  { icon: '⌚', name: 'Apple Watch Ultra 2 titán okosóra', hint: 'Strapabíró sport okosóra', price: 379990 },
  { icon: '🧸', name: 'LEGO Titanic óceánjáró (9 090 darab)', hint: '135 cm hosszú gyűjtői LEGO makett', price: 279990 },
  { icon: '🚲', name: 'Kézzel készített karbon országúti versenykerékpár', hint: 'Profi ultrakönnyű bicikli', price: 1650000 },
  { icon: '🎿', name: '1 hetes osztrák síbérlet (St. Anton / Arlberg, felnőtt)', hint: '6 napos főszezoni síbérlet', price: 158000 },
  { icon: '✈️', name: 'Retúr repülőjegy Budapest–Tokió (turistaosztály)', hint: 'Átlagos főszezoni ár csomaggal', price: 340000 },
  { icon: '🎟️', name: '3 napos VIP bérlet a Magyar Nagydíjra (Hungaroring)', hint: 'Főlelátó + VIP vendéglátás', price: 650000 },
  { icon: '💎', name: '100 gramm 999,9-es befektetési színarany tömb', hint: 'Valódi aranyrúd', price: 3650000 },
  { icon: '🪑', name: 'Herman Miller Aeron ergonomikus irodai szék', hint: 'Prémium hálós forgószék', price: 620000 },
  { icon: '🖨️', name: 'Bambu Lab X1-Carbon profi 3D nyomtató', hint: 'Többszínes, villámgyors 3D nyomtató', price: 549900 },
  { icon: '🏕️', name: 'Felfújható 6 személyes családi luxussátor', hint: 'Vízálló, állómagasságú kemping sátor', price: 289900 },
  { icon: '🚤', name: 'Felfújható SUP deszka (evezővel és pumpával)', hint: 'Középkategóriás túra SUP szett', price: 129900 },
  { icon: '🍷', name: 'Château Margaux francia prémium vörösbor (0,75 l)', hint: 'Világhírű bordeaux-i évjáratos bor', price: 310000 },
  { icon: '🤖', name: 'Roborock S8 MaxV Ultra önürítős robotporszívó', hint: 'Felmosós, önmagát tisztító robot', price: 529900 },
  { icon: '🎬', name: '4K lézerprojektor otthoni házimozihoz', hint: '120 colos képet vetítő okosprojektor', price: 699900 }
];
{
  const seenP = new Set(PRICE_ITEMS.map(p => p.name.toLowerCase()));
  for (const extra of readJsonSafe('price_extra.json', [])) {
    if (extra?.name && extra?.price > 0 && !seenP.has(extra.name.toLowerCase())) {
      seenP.add(extra.name.toLowerCase());
      PRICE_ITEMS.push(extra);
    }
  }
}

function attachPriceServer(io) {
  const nsp = io.of('/price');
  const rooms = new Map();

  function clearTimer(room) {
    if (room.timer) { clearTimeout(room.timer); room.timer = null; }
  }

  function buildState(room, viewerId) {
    const item = room.items[room.idx] || null;
    const isRev = room.phase === 'reveal' || room.phase === 'gameover';
    const me = room.players.find(p => p.id === viewerId);
    return {
      code: room.code,
      phase: room.phase, // 'lobby' | 'guessing' | 'reveal' | 'gameover'
      settings: room.settings,
      round: room.idx + 1,
      totalRounds: room.items.length,
      timeEndsAt: room.timeEndsAt,
      item: item ? {
        icon: item.icon,
        name: item.name,
        hint: item.hint,
        price: isRev ? item.price : null
      } : null,
      myGuess: me ? me.guess : null,
      lastBanner: room.lastBanner || '',
      players: room.players.map(p => ({
        id: p.id, name: p.name, isHost: p.id === room.hostId, isBot: Boolean(p.isBot),
        score: p.score, guessed: p.guess !== null,
        guess: isRev ? p.guess : null,
        over: isRev ? p.lastOver : false,
        wonRound: isRev ? p.wonRound : false
      }))
    };
  }

  function broadcast(room) {
    for (const p of room.players) {
      if (p.isBot) continue;
      const s = nsp.sockets.get(p.id);
      if (s) s.emit('pr:state', buildState(room, p.id));
    }
  }

  function startRound(room) {
    clearTimer(room);
    if (room.idx >= room.items.length) {
      room.phase = 'gameover';
      room.lastBanner = '🏆 ÁRSZAKÉRTŐ VÉGEREDMÉNY!';
      broadcast(room);
      return;
    }
    room.phase = 'guessing';
    const item = room.items[room.idx];
    room.players.forEach(p => {
      p.guess = null; p.lastOver = false; p.wonRound = false;
      if (p.isBot) {
        const mult = 0.62 + Math.random() * 0.56; // bots guess 62%-118%
        p.guess = Math.max(100, Math.round((item.price * mult) / 500) * 500);
      }
    });
    const secs = Number(room.settings.timeLimit) || 25;
    room.timeEndsAt = Date.now() + secs * 1000;
    room.lastBanner = `💰 ${room.idx + 1} / ${room.items.length}. tárgy — Tippelj Ft-ban, DE NE LŐJ FÖLÉ!`;
    room.timer = setTimeout(() => revealRound(room), secs * 1000 + 250);
    broadcast(room);
  }

  function revealRound(room) {
    if (room.phase !== 'guessing') return;
    clearTimer(room);
    room.phase = 'reveal';
    room.timeEndsAt = null;
    const price = room.items[room.idx].price;

    let bestDiff = Infinity;
    let winners = [];
    room.players.forEach(p => {
      if (p.guess === null) { p.lastOver = true; return; }
      if (p.guess > price) {
        p.lastOver = true;
      } else {
        const diff = price - p.guess;
        if (diff < bestDiff) { bestDiff = diff; winners = [p]; }
        else if (diff === bestDiff) { winners.push(p); }
      }
    });

    if (winners.length) {
      winners.forEach(w => {
        w.wonRound = true;
        const bullseye = (price - w.guess) / price <= 0.05;
        w.score += bullseye ? 200 : 100;
      });
      const names = winners.map(w => w.name).join(', ');
      room.lastBanner = `✅ Valódi ár: ${price.toLocaleString('hu-HU')} Ft! Nyertes: ${names}!`;
    } else {
      room.lastBanner = `😱 Mindenki fölé lőtt! A valódi ár: ${price.toLocaleString('hu-HU')} Ft volt!`;
    }
    broadcast(room);
  }

  nsp.on('connection', (socket) => {
    let currentRoom = null;

    socket.on('pr:create', ({ name, solo } = {}, cb) => {
      const cleanName = String(name || '').trim().slice(0, 18) || 'Játékos';
      const code = genCode(rooms);
      const players = [{ id: socket.id, name: cleanName, score: 0, guess: null, lastOver: false, wonRound: false, isBot: false }];
      if (solo) {
        ['Bot Zoli', 'Bot Kata', 'Bot Laci'].forEach((bn, i) => {
          players.push({ id: `bot_${i}`, name: bn, score: 0, guess: null, lastOver: false, wonRound: false, isBot: true });
        });
      }
      const room = {
        code, hostId: socket.id, phase: 'lobby',
        settings: { totalRounds: 8, timeLimit: 25, solo: Boolean(solo) },
        players, items: shuffle(PRICE_ITEMS).slice(0, 8), idx: 0, timeEndsAt: null, timer: null, lastBanner: ''
      };
      rooms.set(code, room);
      currentRoom = room;
      if (cb) cb({ ok: true, code, playerId: socket.id });
      if (solo) startRound(room);
      else broadcast(room);
    });

    socket.on('pr:join', ({ code, name } = {}, cb) => {
      const c = String(code || '').trim().toUpperCase();
      const room = rooms.get(c);
      if (!room) return cb && cb({ ok: false, error: 'Nincs ilyen szobakód!' });
      if (room.players.length >= 30) return cb && cb({ ok: false, error: 'A szoba megtelt!' });
      const cleanName = String(name || '').trim().slice(0, 18) || 'Vendég';
      room.players.push({ id: socket.id, name: cleanName, score: 0, guess: null, lastOver: false, wonRound: false, isBot: false });
      currentRoom = room;
      if (cb) cb({ ok: true, code: room.code, playerId: socket.id });
      broadcast(room);
    });

    socket.on('pr:settings', (patch = {}) => {
      if (!currentRoom || currentRoom.hostId !== socket.id || currentRoom.phase !== 'lobby') return;
      if ([6, 8, 12].includes(Number(patch.totalRounds))) currentRoom.settings.totalRounds = Number(patch.totalRounds);
      if ([15, 25, 40].includes(Number(patch.timeLimit))) currentRoom.settings.timeLimit = Number(patch.timeLimit);
      broadcast(currentRoom);
    });

    socket.on('pr:start', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      currentRoom.players.forEach(p => { p.score = 0; });
      currentRoom.items = shuffle(PRICE_ITEMS).slice(0, currentRoom.settings.totalRounds);
      currentRoom.idx = 0;
      startRound(currentRoom);
    });

    socket.on('pr:guess', ({ amount } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'guessing') return;
      const p = currentRoom.players.find(x => x.id === socket.id);
      const val = Math.max(1, Math.round(Number(amount) || 0));
      if (!p || !val) return;
      p.guess = val;
      broadcast(currentRoom);
      if (currentRoom.players.every(x => x.guess !== null)) revealRound(currentRoom);
    });

    socket.on('pr:next', () => {
      if (!currentRoom || currentRoom.phase !== 'reveal') return;
      if (currentRoom.hostId !== socket.id && !currentRoom.settings.solo) return;
      currentRoom.idx++;
      startRound(currentRoom);
    });

    socket.on('pr:back_lobby', () => {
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
      broadcast(r);
    }
    socket.on('pr:leave', leave);
    socket.on('disconnect', leave);
  });
}

// ============================================================================
// 5. 🔍 TITKOS KANCELLÁR (SECRET HITLER) -> /kancellar
// ============================================================================
function attachKancellarServer(io) {
  const nsp = io.of('/kancellar');
  const rooms = new Map();

  function buildDeck() {
    // 6 Reform (blue) + 11 Sabotage (red) policies = 17 cards
    return shuffle([
      ...Array(6).fill('reform'),
      ...Array(11).fill('sabotage')
    ]);
  }

  function ensureDeck(room) {
    if (room.deck.length < 3) {
      room.deck = shuffle([...room.deck, ...room.discard]);
      room.discard = [];
    }
  }

  function assignRoles(room) {
    const n = room.players.length;
    const sabCount = n <= 6 ? 1 : n <= 8 ? 2 : 3; // plus 1 Chancellor = 2, 3, or 4 total bad guys
    const roles = ['kancellar', ...Array(sabCount).fill('saboteur')];
    while (roles.length < n) roles.push('reform');
    const mixed = shuffle(roles);
    room.players.forEach((p, i) => {
      p.role = mixed[i]; // 'reform' | 'saboteur' | 'kancellar'
      p.vote = null;
    });
  }

  function buildState(room, viewerId) {
    const me = room.players.find(p => p.id === viewerId);
    const isOver = room.phase === 'gameover';
    const pres = room.players[room.presIdx] || null;
    const chanc = room.players.find(p => p.id === room.chancId) || null;
    const canSeeBad = me && (me.role === 'saboteur' || (me.role === 'kancellar' && room.players.length <= 6));

    return {
      code: room.code,
      phase: room.phase, // 'lobby' | 'nominate' | 'vote' | 'pres_pick' | 'chanc_pick' | 'gameover'
      settings: room.settings,
      reformLaws: room.reformLaws,
      sabotageLaws: room.sabotageLaws,
      chaosTracker: room.chaosTracker,
      presId: pres ? pres.id : null,
      presName: pres ? pres.name : '',
      chancId: chanc ? chanc.id : null,
      chancName: chanc ? chanc.name : '',
      myRole: me ? me.role : null,
      myVote: me ? me.vote : null,
      hand: (room.phase === 'pres_pick' && pres?.id === viewerId) ? room.presHand
        : (room.phase === 'chanc_pick' && chanc?.id === viewerId) ? room.chancHand : null,
      winner: room.winner,
      lastBanner: room.lastBanner || '',
      players: room.players.map(p => ({
        id: p.id, name: p.name, isHost: p.id === room.hostId, isBot: Boolean(p.isBot),
        voted: p.vote !== null,
        vote: (room.phase !== 'vote' && room.lastVotes) ? room.lastVotes[p.id] : null,
        knownRole: isOver ? p.role : (p.id === viewerId ? p.role : (canSeeBad && p.role !== 'reform' ? p.role : null))
      }))
    };
  }

  function broadcast(room) {
    for (const p of room.players) {
      if (p.isBot) continue;
      const s = nsp.sockets.get(p.id);
      if (s) s.emit('kc:state', buildState(room, p.id));
    }
  }

  function advancePresident(room) {
    room.presIdx = (room.presIdx + 1) % room.players.length;
    room.chancId = null;
    room.phase = 'nominate';
    const pres = room.players[room.presIdx];
    room.lastBanner = `🏛️ ${pres.name} az Elnök — válasszon Kancellár-jelöltet!`;
    broadcast(room);
    if (pres.isBot) {
      setTimeout(() => {
        if (room.phase !== 'nominate') return;
        const cands = room.players.filter(p => p.id !== pres.id);
        const pick = cands[Math.floor(Math.random() * cands.length)];
        nominate(room, pick.id);
      }, 1500);
    }
  }

  function nominate(room, targetId) {
    room.chancId = targetId;
    room.phase = 'vote';
    room.players.forEach(p => { p.vote = p.isBot ? (Math.random() < 0.72 ? 'ja' : 'nein') : null; });
    const chanc = room.players.find(p => p.id === targetId);
    room.lastBanner = `🗳️ Szavazás: Elfogadjátok ${chanc?.name} kancellári jelölését?`;
    broadcast(room);
    checkVotes(room);
  }

  function checkVotes(room) {
    if (room.phase !== 'vote') return;
    if (!room.players.every(p => p.vote !== null)) return;
    const yes = room.players.filter(p => p.vote === 'ja').length;
    const no = room.players.length - yes;
    room.lastVotes = Object.fromEntries(room.players.map(p => [p.id, p.vote]));

    if (yes > no) {
      room.chaosTracker = 0;
      const chanc = room.players.find(p => p.id === room.chancId);
      if (room.sabotageLaws >= 3 && chanc?.role === 'kancellar') {
        room.phase = 'gameover';
        room.winner = 'sabotage';
        room.lastBanner = `👑 A TITKOS KANCELLÁRT (${chanc.name}) MEGVÁLASZTOTTÁTOK! A Szabotőrök győztek!`;
        broadcast(room);
        return;
      }
      ensureDeck(room);
      room.presHand = [room.deck.pop(), room.deck.pop(), room.deck.pop()];
      room.phase = 'pres_pick';
      const pres = room.players[room.presIdx];
      room.lastBanner = `✅ Kormány megalakult (${yes}-${no})! ${pres.name} eldob 1 törvényt a 3-ból...`;
      broadcast(room);
      if (pres.isBot) {
        setTimeout(() => {
          if (room.phase !== 'pres_pick') return;
          const idx = pres.role === 'reform'
            ? (room.presHand.indexOf('sabotage') !== -1 ? room.presHand.indexOf('sabotage') : 0)
            : (room.presHand.indexOf('reform') !== -1 ? room.presHand.indexOf('reform') : 0);
          presDiscard(room, idx);
        }, 1600);
      }
    } else {
      room.chaosTracker++;
      if (room.chaosTracker >= 3) {
        room.chaosTracker = 0;
        ensureDeck(room);
        const top = room.deck.pop();
        enactLaw(room, top, '⚡ KÁOSZ! 3 sikertelen szavazás — a pakli felső törvénye lépett életbe!');
      } else {
        room.lastBanner = `❌ Elutasítva (${yes}-${no})! Következő Elnök jön (Káosz: ${room.chaosTracker}/3).`;
        advancePresident(room);
      }
    }
  }

  function presDiscard(room, idx) {
    if (room.phase !== 'pres_pick') return;
    const disc = room.presHand.splice(idx, 1)[0];
    if (disc) room.discard.push(disc);
    room.chancHand = room.presHand;
    room.presHand = [];
    room.phase = 'chanc_pick';
    const chanc = room.players.find(p => p.id === room.chancId);
    room.lastBanner = `📜 ${chanc?.name} (Kancellár) kiválasztja, melyik törvényt fogadja el!`;
    broadcast(room);
    if (chanc?.isBot) {
      setTimeout(() => {
        if (room.phase !== 'chanc_pick') return;
        const pick = chanc.role === 'reform'
          ? (room.chancHand.indexOf('reform') !== -1 ? room.chancHand.indexOf('reform') : 0)
          : (room.chancHand.indexOf('sabotage') !== -1 ? room.chancHand.indexOf('sabotage') : 0);
        chancEnact(room, pick);
      }, 1600);
    }
  }

  function chancEnact(room, idx) {
    if (room.phase !== 'chanc_pick') return;
    const chosen = room.chancHand.splice(idx, 1)[0];
    if (room.chancHand[0]) room.discard.push(room.chancHand[0]);
    room.chancHand = [];
    enactLaw(room, chosen, chosen === 'reform' ? '🔵 REFORM TÖRVÉNY ELFOGADVA!' : '🔴 SZABOTÁZS TÖRVÉNY ELFOGADVA!');
  }

  function enactLaw(room, law, msg) {
    if (law === 'reform') room.reformLaws++;
    else room.sabotageLaws++;

    if (room.reformLaws >= 5) {
      room.phase = 'gameover';
      room.winner = 'reform';
      room.lastBanner = '🔵 5 REFORM TÖRVÉNY — A REFORMEREK GYŐZTEK!';
      broadcast(room);
    } else if (room.sabotageLaws >= 6) {
      room.phase = 'gameover';
      room.winner = 'sabotage';
      room.lastBanner = '🔴 6 SZABOTÁZS TÖRVÉNY — A SZABOTŐRÖK GYŐZTEK!';
      broadcast(room);
    } else {
      room.lastBanner = msg;
      advancePresident(room);
    }
  }

  nsp.on('connection', (socket) => {
    let currentRoom = null;

    socket.on('kc:create', ({ name, solo } = {}, cb) => {
      const cleanName = String(name || '').trim().slice(0, 18) || 'Játékos';
      const code = genCode(rooms);
      const players = [{ id: socket.id, name: cleanName, role: null, vote: null, isBot: false }];
      if (solo) {
        ['Bot Anna', 'Bot Márk', 'Bot Dóra', 'Bot Gergő'].forEach((bn, i) => {
          players.push({ id: `bot_${i}`, name: bn, role: null, vote: null, isBot: true });
        });
      }
      const room = {
        code, hostId: socket.id, phase: 'lobby', settings: { solo: Boolean(solo) },
        players, deck: buildDeck(), discard: [],
        reformLaws: 0, sabotageLaws: 0, chaosTracker: 0,
        presIdx: 0, chancId: null, presHand: [], chancHand: [],
        lastVotes: null, winner: null, lastBanner: ''
      };
      rooms.set(code, room);
      currentRoom = room;
      if (cb) cb({ ok: true, code, playerId: socket.id });
      if (solo) {
        assignRoles(room);
        room.presIdx = 0;
        room.phase = 'nominate';
        room.lastBanner = `🏛️ Te vagy az első Elnök! Válassz Kancellár-jelöltet!`;
        broadcast(room);
      } else {
        broadcast(room);
      }
    });

    socket.on('kc:join', ({ code, name } = {}, cb) => {
      const c = String(code || '').trim().toUpperCase();
      const room = rooms.get(c);
      if (!room) return cb && cb({ ok: false, error: 'Nincs ilyen szobakód!' });
      if (room.players.length >= 12) return cb && cb({ ok: false, error: 'Max. 12 játékos!' });
      const cleanName = String(name || '').trim().slice(0, 18) || 'Vendég';
      room.players.push({ id: socket.id, name: cleanName, role: null, vote: null, isBot: false });
      currentRoom = room;
      if (cb) cb({ ok: true, code: room.code, playerId: socket.id });
      broadcast(room);
    });

    socket.on('kc:start', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      if (currentRoom.players.length < 5) return;
      currentRoom.deck = buildDeck();
      currentRoom.discard = [];
      currentRoom.reformLaws = 0;
      currentRoom.sabotageLaws = 0;
      currentRoom.chaosTracker = 0;
      currentRoom.lastVotes = null;
      currentRoom.winner = null;
      assignRoles(currentRoom);
      currentRoom.presIdx = 0;
      currentRoom.chancId = null;
      currentRoom.phase = 'nominate';
      currentRoom.lastBanner = `🏛️ ${currentRoom.players[0].name} az Elnök — válasszon Kancellárt!`;
      broadcast(currentRoom);
    });

    socket.on('kc:nominate', ({ targetId } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'nominate') return;
      const pres = currentRoom.players[currentRoom.presIdx];
      if (!pres || pres.id !== socket.id || targetId === pres.id) return;
      if (!currentRoom.players.some(p => p.id === targetId)) return;
      nominate(currentRoom, targetId);
    });

    socket.on('kc:vote', ({ choice } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'vote') return;
      if (choice !== 'ja' && choice !== 'nein') return;
      const p = currentRoom.players.find(x => x.id === socket.id);
      if (!p) return;
      p.vote = choice;
      broadcast(currentRoom);
      checkVotes(currentRoom);
    });

    socket.on('kc:pres_discard', ({ idx } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'pres_pick') return;
      const pres = currentRoom.players[currentRoom.presIdx];
      if (!pres || pres.id !== socket.id) return;
      presDiscard(currentRoom, Number(idx));
    });

    socket.on('kc:chanc_enact', ({ idx } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'chanc_pick') return;
      if (currentRoom.chancId !== socket.id) return;
      chancEnact(currentRoom, Number(idx));
    });

    socket.on('kc:back_lobby', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      currentRoom.phase = 'lobby';
      broadcast(currentRoom);
    });

    function leave() {
      if (!currentRoom) return;
      const r = currentRoom;
      currentRoom = null;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.some(p => !p.isBot)) { rooms.delete(r.code); return; }
      if (r.hostId === socket.id) r.hostId = r.players.find(p => !p.isBot)?.id || r.players[0].id;
      if (r.players.length) r.presIdx = r.presIdx % r.players.length;
      broadcast(r);
    }
    socket.on('kc:leave', leave);
    socket.on('disconnect', leave);
  });
}

// ============================================================================
// 6. 🧠 CSAK EGY SZÓ! (JUST ONE) -> /justone
// ============================================================================
const JUSTONE_WORDS = [
  { word: 'BALATON', botClues: ['Tó', 'Nyár', 'Lángos', 'Siófok', 'Víz', 'Strand'] },
  { word: 'PEZSGŐ', botClues: ['Szilveszter', 'Buborék', 'Dugó', 'Koccintás', 'Éjfél', 'Pohár'] },
  { word: 'GULYÁS', botClues: ['Leves', 'Paprika', 'Bogrács', 'Marha', 'Magyar', 'Csípős'] },
  { word: 'PIZZA', botClues: ['Olasz', 'Sajt', 'Kerek', 'Szelet', 'Nápoly', 'Kemence'] },
  { word: 'SAKK', botClues: ['Király', 'Tábla', 'Bábu', 'Matt', 'Huszár', 'Fekete'] },
  { word: 'VÁMPÍR', botClues: ['Vér', 'Drakula', 'Fokhagyma', 'Éjszaka', 'Fog', 'Denevér'] },
  { word: 'PIRAMIS', botClues: ['Egyiptom', 'Fáraó', 'Sivatag', 'Háromszög', 'Múmia', 'Gíza'] },
  { word: 'TITANIC', botClues: ['Hajó', 'Jéghegy', 'Óceán', 'Film', 'Elsüllyedt', 'DiCaprio'] },
  { word: 'KÁVÉ', botClues: ['Reggel', 'Koffein', 'Fekete', 'Csésze', 'Eszpresszó', 'Ébresztő'] },
  { word: 'HOLD', botClues: ['Éjszaka', 'Föld', 'Űrhajós', 'Kráter', 'Árapály', 'Ezüst'] },
  { word: 'PINGVIN', botClues: ['Antarktisz', 'Madár', 'Fekete', 'Jég', 'Frakk', 'Úszik'] },
  { word: 'GITÁR', botClues: ['Húr', 'Zene', 'Rock', 'Hangszer', 'Pengető', 'Koncert'] },
  { word: 'KAKTUSZ', botClues: ['Sivatag', 'Tüske', 'Zöld', 'Növény', 'Mexikó', 'Szúrós'] },
  { word: 'KÁRTYA', botClues: ['Póker', 'Pakli', 'Ász', 'Joker', 'Römi', 'Osztás'] },
  { word: 'TŰZIJÁTÉK', botClues: ['Éjfél', 'Rakéta', 'Színes', 'Durran', 'Égbolt', 'Augusztus'] },
  { word: 'HÓEMBER', botClues: ['Tél', 'Répa', 'Gombóc', 'Hideg', 'Seprű', 'Fehér'] },
  { word: 'KALÓZ', botClues: ['Hajó', 'Kincs', 'Szemkötő', 'Papagáj', 'Tenger', 'Kampó'] },
  { word: 'ZONGORA', botClues: ['Billentyű', 'Fehér', 'Hangszer', 'Mozart', 'Koncert', 'Fekete'] },
  { word: 'MÉZ', botClues: ['Méh', 'Édes', 'Arany', 'Tea', 'Kaptár', 'Micimackó'] },
  { word: 'SZAUNA', botClues: ['Finn', 'Forró', 'Gőz', 'Izzad', 'Fa', 'Wellness'] },
  { word: 'LÁNGOS', botClues: ['Strand', 'Tejföl', 'Sajt', 'Fokhagyma', 'Olaj', 'Balaton'] },
  { word: 'KARÁCSONY', botClues: ['Fenyőfa', 'Ajándék', 'December', 'Bejgli', 'Jézuska', 'Csillagszóró'] },
  { word: 'HÚSVÉT', botClues: ['Nyúl', 'Tojás', 'Locsolás', 'Sonka', 'Tavasz', 'Kalács'] },
  { word: 'FOCI', botClues: ['Labda', 'Gól', 'Kapu', 'Puskás', 'Bíró', 'Stadion'] },
  { word: 'VULKÁN', botClues: ['Láva', 'Hegy', 'Kitörés', 'Hamu', 'Forró', 'Pompeii'] },
  { word: 'SZIVÁRVÁNY', botClues: ['Eső', 'Napfény', 'Színes', 'Ív', 'Égbolt', 'Hét'] },
  { word: 'CSOKOLÁDÉ', botClues: ['Kakaó', 'Édes', 'Tábla', 'Barna', 'Tej', 'Desszert'] },
  { word: 'OROSZLÁN', botClues: ['Sörény', 'Szavanna', 'Király', 'Afrika', 'Ordít', 'Ragadozó'] },
  { word: 'ELEFÁNT', botClues: ['Ormány', 'Agyar', 'Szürke', 'Nagy', 'Afrika', 'Fül'] },
  { word: 'DELFIN', botClues: ['Óceán', 'Okos', 'Ugrál', 'Emlős', 'Szonár', 'Uszony'] },
  { word: 'KENGURU', botClues: ['Ausztrália', 'Erszény', 'Ugrál', 'Farok', 'Boksz', 'Állat'] },
  { word: 'BAGOLY', botClues: ['Éjszaka', 'Bölcs', 'Madár', 'Huhog', 'Szem', 'Harry'] },
  { word: 'HŐLÉGBALLON', botClues: ['Kosár', 'Repül', 'Láng', 'Égbolt', 'Színes', 'Magas'] },
  { word: 'TENGERALATTJÁRÓ', botClues: ['Periszkóp', 'Mély', 'Óceán', 'Sárga', 'Hajó', 'Merül'] },
  { word: 'ŰRHAJÓS', botClues: ['Hold', 'Rakéta', 'Szkafander', 'NASA', 'Súlytalanság', 'Csillag'] },
  { word: 'DINOSZAURUSZ', botClues: ['Kihalt', 'Őslény', 'Jurassic', 'Csontváz', 'Meteor', 'Óriás'] },
  { word: 'SZELLEM', botClues: ['Fehér', 'Lepedő', 'Kísértet', 'Félelmetes', 'Átlátszó', 'Kastély'] },
  { word: 'BOSZORKÁNY', botClues: ['Seprű', 'Üst', 'Kalap', 'Varázslat', 'Fekete', 'Macska'] },
  { word: 'SÁRKÁNY', botClues: ['Tűz', 'Szárny', 'Mese', 'Kincs', 'Hétfejű', 'Lovag'] },
  { word: 'LOVAG', botClues: ['Páncél', 'Kard', 'Ló', 'Vár', 'Középkor', 'Pajzs'] },
  { word: 'KÖNYVTÁR', botClues: ['Csend', 'Polc', 'Olvasás', 'Kölcsönzés', 'Regény', 'Papír'] },
  { word: 'MOZI', botClues: ['Popcorn', 'Vászon', 'Film', 'Jegy', 'Sötét', '3D'] },
  { word: 'CIRKUSZ', botClues: ['Bohóc', 'Sátor', 'Akrobata', 'Zsonglőr', 'Porond', 'Elefánt'] },
  { word: 'VIDÁMPARK', botClues: ['Hullámvasút', 'Óriáskerék', 'Vattacukor', 'Körhinta', 'Sikítás', 'Játék'] },
  { word: 'ESERNYŐ', botClues: ['Eső', 'Víz', 'Nyit', 'Nyél', 'Szél', 'Véd'] },
  { word: 'TÁVCSŐ', botClues: ['Csillag', 'Messze', 'Lencse', 'Kalóz', 'Nézelődik', 'Égbolt'] },
  { word: 'IRÁNYTŰ', botClues: ['Észak', 'Mágnes', 'Térkép', 'Túrázás', 'Mutató', 'Hajó'] },
  { word: 'HOMOKÓRA', botClues: ['Idő', 'Üveg', 'Szemcse', 'Megfordít', 'Társasjáték', 'Pergő'] },
  { word: 'TÜKÖR', botClues: ['Tükörkép', 'Üveg', 'Hófehérke', 'Fürdőszoba', 'Fésülködik', 'Fény'] },
  { word: 'KULCS', botClues: ['Zár', 'Ajtó', 'Fém', 'Lakás', 'Autó', 'Csomó'] },
  { word: 'BŐRÖND', botClues: ['Utazás', 'Repülőtér', 'Kerék', 'Ruha', 'Pakolás', 'Nyaralás'] },
  { word: 'SÁTOR', botClues: ['Kemping', 'Fesztivál', 'Erdő', 'Hálózsák', 'Cövek', 'Alvás'] },
  { word: 'TÁBORTŰZ', botClues: ['Szalonna', 'Gitár', 'Este', 'Parázs', 'Füst', 'Erdő'] },
  { word: 'PALACSINTA', botClues: ['Lekvár', 'Nutella', 'Serpenyő', 'Tészta', 'Felteker', 'Kakaó'] },
  { word: 'FAGYLALT', botClues: ['Tölcsér', 'Gombóc', 'Hideg', 'Nyár', 'Vanília', 'Nyal'] },
  { word: 'POPCORN', botClues: ['Kukorica', 'Mozi', 'Sós', 'Pattog', 'Vajas', 'Vödör'] },
  { word: 'PÁLINKA', botClues: ['Gyümölcs', 'Barack', 'Feles', 'Magyar', 'Erős', 'Szilva'] },
  { word: 'KÜRTŐSKALÁCS', botClues: ['Fahéj', 'Erdély', 'Parázs', 'Cukor', 'Henger', 'Illat'] },
  { word: 'SÍELÉS', botClues: ['Hó', 'Hegy', 'Léc', 'Ausztria', 'Felvonó', 'Tél'] },
  { word: 'VITORLÁS', botClues: ['Szél', 'Balaton', 'Hajó', 'Árboc', 'Víz', 'Kikötő'] },
  { word: 'KERÉKPÁR', botClues: ['Pedál', 'Kormány', 'Kétkerék', 'Lánc', 'Sisak', 'Csengő'] },
  { word: 'METRÓ', botClues: ['Földalatti', 'Alagút', 'Állomás', 'Budapest', 'Mozgólépcső', 'Vonat'] },
  { word: 'VILÁGÍTÓTORONY', botClues: ['Tenger', 'Fény', 'Hajó', 'Part', 'Torony', 'Éjszaka'] }
];
{
  const seenJ = new Set(JUSTONE_WORDS.map(w => w.word.toUpperCase()));
  for (const extra of buildDerivedBanks().justOneExtra) {
    if (!seenJ.has(extra.word.toUpperCase())) {
      seenJ.add(extra.word.toUpperCase());
      JUSTONE_WORDS.push(extra);
    }
  }
}

function attachJustOneServer(io) {
  const nsp = io.of('/justone');
  const rooms = new Map();

  function buildState(room, viewerId) {
    const guesser = room.players[room.guesserIdx] || null;
    const isGuesser = guesser && guesser.id === viewerId;
    const showWord = !isGuesser || room.phase === 'reveal' || room.phase === 'gameover';

    return {
      code: room.code,
      phase: room.phase, // 'lobby' | 'clues' | 'guess' | 'reveal' | 'gameover'
      settings: room.settings,
      round: room.round,
      totalRounds: room.settings.totalRounds,
      teamScore: room.teamScore,
      guesserId: guesser ? guesser.id : null,
      guesserName: guesser ? guesser.name : '',
      secretWord: showWord && room.currentItem ? room.currentItem.word : null,
      clues: (room.phase === 'guess' || room.phase === 'reveal' || room.phase === 'gameover') ? room.processedClues : [],
      submittedCount: Object.keys(room.rawClues).length,
      expectedCount: room.players.length - 1,
      mySubmitted: Boolean(room.rawClues[viewerId]),
      lastGuess: room.lastGuess || '',
      lastBanner: room.lastBanner || '',
      players: room.players.map(p => ({ id: p.id, name: p.name, isHost: p.id === room.hostId, isBot: Boolean(p.isBot) }))
    };
  }

  function broadcast(room) {
    for (const p of room.players) {
      if (p.isBot) continue;
      const s = nsp.sockets.get(p.id);
      if (s) s.emit('jo:state', buildState(room, p.id));
    }
  }

  function processClues(room) {
    const entries = Object.entries(room.rawClues).map(([pid, word]) => {
      const p = room.players.find(x => x.id === pid);
      const clean = String(word || '').trim().split(/\s+/)[0].slice(0, 20);
      return { pid, author: p?.name || 'Játékos', word: clean, norm: normHu(clean) };
    });
    const freq = {};
    entries.forEach(e => { freq[e.norm] = (freq[e.norm] || 0) + 1; });
    const secretNorm = normHu(room.currentItem.word);

    room.processedClues = entries.map(e => ({
      author: e.author,
      word: e.word,
      cancelled: !e.norm || freq[e.norm] > 1 || e.norm === secretNorm || e.norm.includes(secretNorm)
    }));
    room.phase = 'guess';
    const validCnt = room.processedClues.filter(c => !c.cancelled).length;
    const g = room.players[room.guesserIdx];
    room.lastBanner = `🧠 ${validCnt} egyedi segítő szó maradt! ${g?.name} tippel!`;
    broadcast(room);
  }

  function startRound(room) {
    if (room.round >= room.settings.totalRounds) {
      room.phase = 'gameover';
      room.lastBanner = `🏆 VÉGEREDMÉNY: ${room.teamScore} / ${room.settings.totalRounds} eltalált szó!`;
      broadcast(room);
      return;
    }
    room.round++;
    room.currentItem = room.deck.pop() || shuffle(JUSTONE_WORDS)[0];
    room.rawClues = {};
    room.processedClues = [];
    room.lastGuess = '';
    room.phase = 'clues';

    // Fill bot clues automatically in solo mode (with realistic chance of duplicate!)
    const botPool = shuffle(room.currentItem.botClues);
    room.players.forEach((p, idx) => {
      if (p.isBot && idx !== room.guesserIdx) {
        const pick = Math.random() < 0.22 ? botPool[0] : (botPool[idx % botPool.length] || botPool[0]);
        room.rawClues[p.id] = pick;
      }
    });

    const g = room.players[room.guesserIdx];
    room.lastBanner = `✍️ ${room.round} / ${room.settings.totalRounds}. kör — ${g?.name} a kitaláló! Írjatok 1-1 egyedi segítő szót!`;

    if (Object.keys(room.rawClues).length >= room.players.length - 1) {
      processClues(room);
    } else {
      broadcast(room);
    }
  }

  nsp.on('connection', (socket) => {
    let currentRoom = null;

    socket.on('jo:create', ({ name, solo } = {}, cb) => {
      const cleanName = String(name || '').trim().slice(0, 18) || 'Játékos';
      const code = genCode(rooms);
      const players = [{ id: socket.id, name: cleanName, isBot: false }];
      if (solo) {
        ['Bot Eszter', 'Bot Dani', 'Bot Lili', 'Bot Peti'].forEach((bn, i) => {
          players.push({ id: `bot_${i}`, name: bn, isBot: true });
        });
      }
      const room = {
        code, hostId: socket.id, phase: 'lobby',
        settings: { totalRounds: 8, solo: Boolean(solo) },
        players, deck: shuffle(JUSTONE_WORDS), currentItem: null,
        round: 0, teamScore: 0, guesserIdx: 0,
        rawClues: {}, processedClues: [], lastGuess: '', lastBanner: ''
      };
      rooms.set(code, room);
      currentRoom = room;
      if (cb) cb({ ok: true, code, playerId: socket.id });
      if (solo) startRound(room);
      else broadcast(room);
    });

    socket.on('jo:join', ({ code, name } = {}, cb) => {
      const c = String(code || '').trim().toUpperCase();
      const room = rooms.get(c);
      if (!room) return cb && cb({ ok: false, error: 'Nincs ilyen szobakód!' });
      if (room.players.length >= 25) return cb && cb({ ok: false, error: 'A szoba megtelt!' });
      const cleanName = String(name || '').trim().slice(0, 18) || 'Vendég';
      room.players.push({ id: socket.id, name: cleanName, isBot: false });
      currentRoom = room;
      if (cb) cb({ ok: true, code: room.code, playerId: socket.id });
      broadcast(room);
    });

    socket.on('jo:settings', (patch = {}) => {
      if (!currentRoom || currentRoom.hostId !== socket.id || currentRoom.phase !== 'lobby') return;
      if ([6, 8, 12].includes(Number(patch.totalRounds))) currentRoom.settings.totalRounds = Number(patch.totalRounds);
      broadcast(currentRoom);
    });

    socket.on('jo:start', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      if (currentRoom.players.length < 2) return;
      currentRoom.deck = shuffle(JUSTONE_WORDS);
      currentRoom.round = 0;
      currentRoom.teamScore = 0;
      currentRoom.guesserIdx = 0;
      startRound(currentRoom);
    });

    socket.on('jo:clue', ({ word } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'clues') return;
      const g = currentRoom.players[currentRoom.guesserIdx];
      if (g && g.id === socket.id) return;
      const w = String(word || '').trim().split(/\s+/)[0].slice(0, 20);
      if (!w) return;
      currentRoom.rawClues[socket.id] = w;
      if (Object.keys(currentRoom.rawClues).length >= currentRoom.players.length - 1) {
        processClues(currentRoom);
      } else {
        broadcast(currentRoom);
      }
    });

    socket.on('jo:force_clues', () => {
      if (!currentRoom || currentRoom.phase !== 'clues' || currentRoom.hostId !== socket.id) return;
      processClues(currentRoom);
    });

    socket.on('jo:guess', ({ word } = {}) => {
      if (!currentRoom || currentRoom.phase !== 'guess') return;
      const g = currentRoom.players[currentRoom.guesserIdx];
      if (!g || g.id !== socket.id) return;
      currentRoom.lastGuess = String(word || '').trim();
      const ok = normHu(currentRoom.lastGuess) === normHu(currentRoom.currentItem.word);
      currentRoom.phase = 'reveal';
      if (ok) {
        currentRoom.teamScore++;
        currentRoom.lastBanner = `🎉 TELITALÁLAT! A titkos szó valóban „${currentRoom.currentItem.word}” volt!`;
      } else {
        currentRoom.lastBanner = `❌ Nem talált („${currentRoom.lastGuess}”) — A szó: „${currentRoom.currentItem.word}”`;
      }
      broadcast(currentRoom);
    });

    socket.on('jo:next', () => {
      if (!currentRoom || currentRoom.phase !== 'reveal') return;
      if (currentRoom.hostId !== socket.id && !currentRoom.settings.solo) return;
      if (!currentRoom.settings.solo) {
        currentRoom.guesserIdx = (currentRoom.guesserIdx + 1) % currentRoom.players.length;
      }
      startRound(currentRoom);
    });

    socket.on('jo:back_lobby', () => {
      if (!currentRoom || currentRoom.hostId !== socket.id) return;
      currentRoom.phase = 'lobby';
      broadcast(currentRoom);
    });

    function leave() {
      if (!currentRoom) return;
      const r = currentRoom;
      currentRoom = null;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.some(p => !p.isBot)) { rooms.delete(r.code); return; }
      if (r.hostId === socket.id) r.hostId = r.players.find(p => !p.isBot)?.id || r.players[0].id;
      if (r.players.length) r.guesserIdx = r.guesserIdx % r.players.length;
      broadcast(r);
    }
    socket.on('jo:leave', leave);
    socket.on('disconnect', leave);
  });
}

module.exports = function attachParty2Server(io) {
  attachPriceServer(io);
  attachKancellarServer(io);
  attachJustOneServer(io);
};
