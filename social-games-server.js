// ============================================================================
// SOCIAL & FUNNY PARTY GAMES SERVER (3-30+ players!)
//   1. /badchoices - 💩 Sz@r Döntések (card hand, target, YES/NO + crowd bet!)
//   2. /mafia      - 🐺 Maffia / Vérfarkas (Maffia, Orvos, Nyomozó, Civil)
//   3. /truth      - 🎤 Igaz vagy Kamu? (Hot seat secret truth/lie bluffing)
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

// ---------------- 1. 💩 SZ@R DÖNTÉSEK CARDS ----------------
const BAD_CHOICES_NORMAL = [
  'Kaptál már valaha olyan ajándékot, amit később továbbadtál másnak?',
  'Lógtál már meg munkából vagy suliból kamu betegséggel?',
  'Írtál már részegen üzenetet valakinek, amit másnap halálosan megbántál?',
  'Ettél már meg valamit a földről, miután letelt az 5 másodperces szabály?',
  'Puskáztál már fontos vizsgán vagy dolgozaton?',
  'Stalkoltál már valakit Instagramon/Facebookon és véletlenül lájkoltál egy 3 éves képet?',
  'Hazudtál már arról, hogy „már úton vagyok”, miközben még otthon ültél?',
  'Előfordult már, hogy nem emlékeztél valaki nevére, akivel hónapok óta beszélgetsz?',
  'Beleszagoltál már a saját zoknidba, hogy eldöntsd, felvehető-e még egyszer?',
  'Tettél már úgy, mintha nem hallottad volna, hogy csörög a telefonod, csak mert nem volt kedved beszélni?',
  'Vettél már le valamit a polcról a boltban, majd később teljesen máshol hagytad ott?',
  'Sírtál már rajzfilmen vagy reklámon felnőttként?',
  'Mondtál már le találkozót kamu kifogással, csak hogy otthon pizsamában maradhass?',
  'Büszkélkedtél már egy olyan sztorival, amit kicsit (vagy nagyon) kiszíneztél?',
  'Nyomtál már rá a liftben a „csukás” gombra gyorsan, amikor láttad, hogy valaki fut felé?',
  'Elfelejtetted már egy nagyon közeli barátod vagy rokonod születésnapját?',
  'Kipróbálnád a bungee jumpingot, ha valaki fizetné?',
  'Kibírnál 1 teljes hónapot okostelefon és internet nélkül 500 ezer Ft-ért?',
  'Gugliztál már rá a saját nevedre, hogy megnézd, mit dob ki rólad?',
  'Bűnös élvezetként hallgatsz néha olyan zenét, amit mások előtt sosem vallanál be?',
  'Törtél már el valamit vendégségben úgy, hogy megpróbáltad eltitkolni?',
  'Hívtál már fel valakit véletlenül zsebből kínos pillanatban?',
  'Kaptál már röhögőgörcsöt egy teljesen komoly helyzetben?',
  'Mondtál már igent valamire, amit valójában nem is hallottál rendesen?',
  'Loptál már el tollat, öngyújtót vagy poharat egy buliból / kocsmából?',
  'Állítottad már át az ébresztődet legalább 5-ször egyetlen reggelen?',
  'Beszéltél már magadban hangosan az utcán?',
  'Nézted már meg valakinek a nyitva hagyott telefonját vagy gépét kíváncsiságból?',
  'Előfordult már, hogy egy buliban teljesen elvesztetted a fonalat, hogyan jutottál haza?',
  'Vállalnál egy tetoválást, amit a többiek választhatnak ki, 1 millió Ft-ért?',
  'Beugrottál már ruhástól medencébe vagy a Balatonba?',
  'Énekeltél már teli torokból karaokét vagy kocsiban úgy, hogy mások is látták?',
  'Sértődtél már meg egy társasjátékon annyira, hogy majdnem abbahagytad?',
  'Etetted már meg másnak a hűtőben hagyott kajáját titokban?',
  'Bántad már meg másnap a szilveszteri éjféli fogadalmadat?'
];

const BAD_CHOICES_ADULT = [
  'Csókolóztál már valakivel úgy, hogy másnap a nevére sem emlékeztél?',
  'Flörtöltél már valakivel csak azért, hogy ingyen italt vagy kedvezményt kapj?',
  'Írtál már az exednek hajnali 2 után?',
  'Használtál már társkereső appot (Tinder/Bumble) csak unalomból?',
  'Küldtél már valaha merész / pikáns képet valakinek?',
  'Képzeltél már el valakit ebből a szobából egy romantikus filmben?',
  'Szöktél már ki valakitől reggel köszönés nélkül?',
  'Voltak már olyan bulis éjszakáid, amikről inkább nem mesélnél a szüleidnek?',
  'Mennél el egy randira vakon egy idegennel, akit a barátaid választanak?',
  'Titkoltál már el egy kapcsolatodat vagy kalandodat a baráti köröd elől?',
  'Kipróbáltad már a meztelen fürdőzést éjszaka?',
  'Hazudtál már az első randin, hogy jobb színben tűnj fel?',
  'Voltál már egyszerre két emberbe is belehabarodva?',
  'Előfordult már, hogy rossz embernek küldtél el egy kínos vagy pikáns üzenetet?',
  'Szakítottál már valakivel üzenetben / chaten?',
  'Táncoltál már asztalon vagy pulton egy átmulatott éjszakán?',
  'Lenne bátorságod elolvasni hangosan az utolsó 3 elküldött üzenetedet?',
  'Tettél már úgy, mintha részegebb lennél, mint valójában, hogy megússz valamit?',
  'Kaptak már rajta valaha igazán kínos helyzetben?',
  'Belemennél egy 1 hetes „csere-telefon” kihívásba a pároddal vagy legjobb barátoddal?'
];

// ---------------- 3. 🎤 IGAZ VAGY KAMU PROMPTS ----------------
const TRUTH_PROMPTS = [
  'Mesélj el egy olyan kínos szilveszteri vagy bulis sztorit, ami veled történt!',
  'Mi volt a legfurcsább vagy legundorítóbb dolog, amit valaha megettél?',
  'Milyen őrült kifogással lógtál már meg munkából, suliból vagy egy találkozóról?',
  'Mesélj el egy esetet, amikor majdnem bajba kerültél (rendőr, biztonsági őr, tanár stb.)!',
  'Mi volt a legdrágább vagy legostobább dolog, amire valaha pénzt költöttél?',
  'Mesélj el egy hihetetlen véletlent vagy találkozást egy híres emberrel!',
  'Mi volt a legrosszabb randi vagy ismerkedős élményed?',
  'Mesélj el egy gyerekkori csínyt, amit a szüleid talán a mai napig nem tudnak!',
  'Melyik nyaralásodon történt a legnagyobb katasztrófa?',
  'Mesélj el egy olyan tehetségedet vagy furcsa szokásodat, amiről itt szinte senki nem tud!',
  'Mi volt a legnagyobb félreértés, amibe valaha keveredtél?',
  'Mesélj el egy sztorit, amikor teljesen rossz helyen vagy rossz időben voltál!',
  'Mi volt a legviccesebb sérülésed vagy baleseted?',
  'Mesélj el egy olyan alkalmat, amikor valaki másnak néztek és beleálltál a szerepbe!',
  'Mi volt a legváratlanabb ajándék, amit valaha kaptál?'
];

module.exports = function attachSocialGames(io) {
  // ==========================================================================
  // 1. 💩 SZ@R DÖNTÉSEK (/badchoices)
  // ==========================================================================
  const bcNsp = io.of('/badchoices');
  const bcRooms = new Map();

  function drawCards(room, count) {
    const res = [];
    for (let i = 0; i < count; i++) {
      if (!room.deck.length) {
        const pool = room.settings.adult ? [...BAD_CHOICES_NORMAL, ...BAD_CHOICES_ADULT] : [...BAD_CHOICES_NORMAL];
        room.deck = shuffle(pool);
      }
      res.push(room.deck.pop());
    }
    return res;
  }

  function emitBC(room) {
    const qPlayer = room.players[room.turnIdx % Math.max(1, room.players.length)];
    const targetPlayer = room.players.find(p => p.id === room.targetId);
    bcNsp.to(room.code).emit('bc:state', {
      code: room.code,
      phase: room.phase,
      round: room.round,
      settings: room.settings,
      questionerId: qPlayer?.id || null,
      questionerName: qPlayer?.name || '',
      targetId: room.targetId,
      targetName: targetPlayer?.name || '',
      activeCard: room.activeCard,
      isDouble: room.isDouble,
      targetAnswer: room.targetAnswer, // 'yes' | 'no' | 'pass'
      lastResult: room.lastResult,
      betCounts: {
        yes: room.players.filter(p => p.bet === 'yes').length,
        no: room.players.filter(p => p.bet === 'no').length
      },
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        isHost: p.id === room.hostId,
        score: p.score,
        passLeft: p.passLeft,
        hasBet: p.bet !== null
      }))
    });
  }

  function startBCTurn(room) {
    if (!room.players.length) return;
    room.turnIdx = room.turnIdx % room.players.length;
    const qPlayer = room.players[room.turnIdx];
    while (qPlayer.hand.length < 4) {
      qPlayer.hand.push(...drawCards(room, 1));
    }
    room.round++;
    room.phase = 'choose';
    room.targetId = null;
    room.activeCard = '';
    room.isDouble = false;
    room.targetAnswer = null;
    room.lastResult = '';
    room.players.forEach(p => { p.bet = null; });
    bcNsp.to(qPlayer.id).emit('bc:hand', { hand: qPlayer.hand });
    emitBC(room);
  }

  bcNsp.on('connection', socket => {
    let cur = null;

    socket.on('bc:create', ({ name }, cb) => {
      const code = genCode(bcRooms);
      const room = {
        code,
        hostId: socket.id,
        phase: 'lobby',
        round: 0,
        turnIdx: 0,
        settings: { adult: false, drinks: true },
        deck: shuffle(BAD_CHOICES_NORMAL),
        targetId: null,
        activeCard: '',
        isDouble: false,
        targetAnswer: null,
        lastResult: '',
        players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), score: 0, passLeft: 1, hand: [], bet: null }]
      };
      bcRooms.set(code, room);
      cur = code;
      socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id });
      emitBC(room);
    });

    socket.on('bc:join', ({ code, name }, cb) => {
      const r = bcRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), score: 0, passLeft: 1, hand: [], bet: null });
      cur = r.code;
      socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id });
      emitBC(r);
    });

    socket.on('bc:settings', ({ adult, drinks }) => {
      const r = bcRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      if (typeof adult === 'boolean') {
        r.settings.adult = adult;
        const custom = (global.PARTYBOX_CUSTOM_QUESTIONS?.badchoices || []).map(x => `⭐ ${x.text}`);
        r.deck = shuffle(adult ? [...custom, ...BAD_CHOICES_NORMAL, ...BAD_CHOICES_ADULT] : [...custom, ...BAD_CHOICES_NORMAL]);
      }
      if (typeof drinks === 'boolean') r.settings.drinks = drinks;
      emitBC(r);
    });

    socket.on('bc:start', () => {
      const r = bcRooms.get(cur);
      if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      const custom = (global.PARTYBOX_CUSTOM_QUESTIONS?.badchoices || []).map(x => `⭐ ${x.text}`);
      r.deck = shuffle(r.settings.adult ? [...custom, ...BAD_CHOICES_NORMAL, ...BAD_CHOICES_ADULT] : [...custom, ...BAD_CHOICES_NORMAL]);
      r.round = 0;
      r.turnIdx = 0;
      r.players.forEach(p => { p.score = 0; p.passLeft = 1; p.hand = drawCards(r, 4); });
      startBCTurn(r);
    });

    socket.on('bc:ask', ({ cardIdx, targetId, isDouble }) => {
      const r = bcRooms.get(cur);
      if (!r || r.phase !== 'choose') return;
      const qPlayer = r.players[r.turnIdx % r.players.length];
      if (!qPlayer || (qPlayer.id !== socket.id && r.hostId !== socket.id)) return;
      const idx = Number(cardIdx);
      if (!Number.isInteger(idx) || idx < 0 || idx >= qPlayer.hand.length) return;
      const target = r.players.find(p => p.id === targetId && p.id !== qPlayer.id);
      if (!target) return;

      r.activeCard = qPlayer.hand.splice(idx, 1)[0];
      r.targetId = target.id;
      r.isDouble = Boolean(isDouble);
      r.phase = 'answer';
      r.players.forEach(p => { p.bet = null; });
      emitBC(r);
    });

    socket.on('bc:bet', ({ guess }) => {
      const r = bcRooms.get(cur);
      if (!r || r.phase !== 'answer') return;
      if (!['yes', 'no'].includes(guess)) return;
      const qPlayer = r.players[r.turnIdx % r.players.length];
      if (socket.id === r.targetId || socket.id === qPlayer?.id) return;
      const p = r.players.find(x => x.id === socket.id);
      if (p && p.bet === null) {
        p.bet = guess;
        emitBC(r);
      }
    });

    socket.on('bc:answer', ({ answer }) => {
      const r = bcRooms.get(cur);
      if (!r || r.phase !== 'answer') return;
      if (socket.id !== r.targetId && socket.id !== r.hostId) return;
      if (!['yes', 'no', 'pass'].includes(answer)) return;
      const qPlayer = r.players[r.turnIdx % r.players.length];
      const target = r.players.find(p => p.id === r.targetId);
      if (!qPlayer || !target) return;

      if (answer === 'pass') {
        if (target.passLeft <= 0 && socket.id !== r.hostId) return;
        target.passLeft = Math.max(0, target.passLeft - 1);
        r.targetAnswer = 'pass';
        r.lastResult = `🙈 ${target.name} PASSZOLT!${r.settings.drinks ? ' (🍻 2 korty a titkolózásért!)' : ''}`;
      } else if (answer === 'yes') {
        const pts = r.isDouble ? 2 : 1;
        qPlayer.score += pts;
        r.targetAnswer = 'yes';
        // Crowd bettors who guessed 'yes' get +1
        r.players.forEach(p => { if (p.bet === 'yes') p.score += 1; });
        r.lastResult = `🔥 ${target.name} BEISMERTE (IGEN)! ${qPlayer.name} +${pts} pontot kap!`;
      } else {
        r.targetAnswer = 'no';
        r.players.forEach(p => { if (p.bet === 'no') p.score += 1; });
        r.lastResult = `😇 ${target.name} szerint NEM! ${qPlayer.name} mellélőtt${r.isDouble && r.settings.drinks ? ' — 🍻 DUPLÁZÓ BUKTA, 2 korty!' : r.settings.drinks ? ' — 🍻 1 korty!' : '!'}`;
      }
      r.phase = 'reveal';
      emitBC(r);
    });

    socket.on('bc:next', () => {
      const r = bcRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      r.turnIdx = (r.turnIdx + 1) % Math.max(1, r.players.length);
      startBCTurn(r);
    });

    function leave() {
      if (!cur) return;
      const r = bcRooms.get(cur);
      socket.leave(cur);
      cur = null;
      if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { bcRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id;
      emitBC(r);
    }
    socket.on('bc:leave', leave);
    socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 2. 🐺 MAFFIA / VÉRFARKAS (/mafia)
  // ==========================================================================
  const mfNsp = io.of('/mafia');
  const mfRooms = new Map();

  function emitMF(room) {
    mfNsp.to(room.code).emit('mf:state', {
      code: room.code,
      phase: room.phase, // lobby, night, day, gameover
      dayNum: room.dayNum,
      story: room.story,
      winner: room.winner,
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        isHost: p.id === room.hostId,
        alive: p.alive,
        role: room.phase === 'gameover' || !p.alive ? p.role : null,
        hasActed: p.actionTarget !== null,
        hasVoted: p.vote !== null
      }))
    });
  }

  function checkMafiaWin(room) {
    const alive = room.players.filter(p => p.alive);
    const mafias = alive.filter(p => p.role === 'mafia');
    const citizens = alive.filter(p => p.role !== 'mafia');
    if (mafias.length === 0) {
      room.phase = 'gameover';
      room.winner = 'civils';
      room.story = '🎉 A VÁROS GYŐZÖTT! Minden Maffiózót lelepleztetek!';
      emitMF(room);
      return true;
    }
    if (mafias.length >= citizens.length) {
      room.phase = 'gameover';
      room.winner = 'mafia';
      room.story = '🐺 A MAFFIA GYŐZÖTT! Átvették az uralmat a város felett!';
      emitMF(room);
      return true;
    }
    return false;
  }

  function startNight(room) {
    room.dayNum++;
    room.phase = 'night';
    room.players.forEach(p => { p.actionTarget = null; p.vote = null; });
    room.story = `🌙 ${room.dayNum}. ÉJSZAKA — Alszik a város! A Maffia, az Orvos és a Nyomozó titokban cselekszik...`;
    emitMF(room);
  }

  function resolveNight(room) {
    if (room.phase !== 'night') return;
    const alive = room.players.filter(p => p.alive);
    // Mafia majority kill target
    const killVotes = {};
    alive.filter(p => p.role === 'mafia' && p.actionTarget).forEach(p => {
      killVotes[p.actionTarget] = (killVotes[p.actionTarget] || 0) + 1;
    });
    const killSorted = Object.entries(killVotes).sort((a, b) => b[1] - a[1]);
    const killId = killSorted[0]?.[0] || null;

    // Doctor save target
    const doc = alive.find(p => p.role === 'doctor' && p.actionTarget);
    const saveId = doc?.actionTarget || null;

    // Detective inspection result (private!)
    const det = alive.find(p => p.role === 'detective' && p.actionTarget);
    if (det) {
      const inspected = room.players.find(p => p.id === det.actionTarget);
      if (inspected) {
        mfNsp.to(det.id).emit('mf:clue', {
          msg: `🔍 Nyomozás eredménye: ${inspected.name} ${inspected.role === 'mafia' ? '🐺 MAFFIÓZÓ!' : '✅ Ártatlan civil!'}`
        });
      }
    }

    let morningMsg = '☀️ REGGEL VAN! ';
    if (killId && killId !== saveId) {
      const victim = room.players.find(p => p.id === killId);
      if (victim) {
        victim.alive = false;
        morningMsg += `💀 Éjjel a Maffia elkapta: ${victim.name}!`;
      }
    } else if (killId && killId === saveId) {
      morningMsg += '💉 Az Orvos csodával határos módon MEGMENTETTE a Maffia áldozatát! Senki sem halt meg!';
    } else {
      morningMsg += '🕊️ Békés éjszaka volt, senki sem esett áldozatul!';
    }

    if (checkMafiaWin(room)) return;
    room.phase = 'day';
    room.story = morningMsg + ' Vitassátok meg és szavazzátok ki a gyanúsítottat!';
    room.players.forEach(p => { p.vote = null; });
    emitMF(room);
  }

  function resolveDay(room) {
    if (room.phase !== 'day') return;
    const alive = room.players.filter(p => p.alive);
    const counts = {};
    alive.forEach(p => { if (p.vote) counts[p.vote] = (counts[p.vote] || 0) + 1; });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    if (sorted[0]) {
      const target = room.players.find(p => p.id === sorted[0][0]);
      if (target) {
        target.alive = false;
        room.story = `⚖️ A város kiszavazta: ${target.name} (${target.role === 'mafia' ? '🐺 MAFFIÓZÓ volt!' : '😇 Ártatlan volt!'})`;
      }
    }
    if (checkMafiaWin(room)) return;
    startNight(room);
  }

  mfNsp.on('connection', socket => {
    let cur = null;

    socket.on('mf:create', ({ name }, cb) => {
      const code = genCode(mfRooms);
      const room = {
        code,
        hostId: socket.id,
        phase: 'lobby',
        dayNum: 0,
        story: '',
        winner: null,
        players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), alive: true, role: 'civil', actionTarget: null, vote: null }]
      };
      mfRooms.set(code, room);
      cur = code;
      socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id });
      emitMF(room);
    });

    socket.on('mf:join', ({ code, name }, cb) => {
      const r = mfRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      if (r.phase !== 'lobby') return cb && cb({ ok: false, error: 'A játék már elindult!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), alive: true, role: 'civil', actionTarget: null, vote: null });
      cur = r.code;
      socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id });
      emitMF(r);
    });

    socket.on('mf:start', () => {
      const r = mfRooms.get(cur);
      if (!r || r.hostId !== socket.id || r.players.length < 4) return;
      const n = r.players.length;
      const mafiaCount = n >= 16 ? 4 : n >= 11 ? 3 : n >= 7 ? 2 : 1;
      const shuffled = shuffle(r.players);
      shuffled.forEach((p, i) => {
        p.alive = true;
        p.actionTarget = null;
        p.vote = null;
        if (i < mafiaCount) p.role = 'mafia';
        else if (i === mafiaCount) p.role = 'doctor';
        else if (i === mafiaCount + 1 && n >= 5) p.role = 'detective';
        else p.role = 'civil';
      });
      const mafiaNames = r.players.filter(p => p.role === 'mafia').map(p => p.name);
      r.players.forEach(p => {
        mfNsp.to(p.id).emit('mf:role', {
          role: p.role,
          fellowMafia: p.role === 'mafia' ? mafiaNames : []
        });
      });
      r.dayNum = 0;
      r.winner = null;
      startNight(r);
    });

    socket.on('mf:night_action', ({ targetId }) => {
      const r = mfRooms.get(cur);
      if (!r || r.phase !== 'night') return;
      const p = r.players.find(x => x.id === socket.id && x.alive);
      if (!p || p.role === 'civil' || p.actionTarget) return;
      p.actionTarget = targetId;
      const actors = r.players.filter(x => x.alive && x.role !== 'civil');
      if (actors.every(x => x.actionTarget !== null)) resolveNight(r);
      else emitMF(r);
    });

    socket.on('mf:vote', ({ targetId }) => {
      const r = mfRooms.get(cur);
      if (!r || r.phase !== 'day') return;
      const p = r.players.find(x => x.id === socket.id && x.alive);
      if (!p || p.vote) return;
      p.vote = targetId;
      const alive = r.players.filter(x => x.alive);
      if (alive.every(x => x.vote !== null)) resolveDay(r);
      else emitMF(r);
    });

    socket.on('mf:force_next', () => {
      const r = mfRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      if (r.phase === 'night') resolveNight(r);
      else if (r.phase === 'day') resolveDay(r);
    });

    socket.on('mf:back_lobby', () => {
      const r = mfRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      r.phase = 'lobby';
      emitMF(r);
    });

    function leave() {
      if (!cur) return;
      const r = mfRooms.get(cur);
      socket.leave(cur);
      cur = null;
      if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { mfRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id;
      emitMF(r);
    }
    socket.on('mf:leave', leave);
    socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 3. 🎤 IGAZ VAGY KAMU? (/truth)
  // ==========================================================================
  const trNsp = io.of('/truth');
  const trRooms = new Map();

  function emitTR(room) {
    const speaker = room.players[room.turnIdx % Math.max(1, room.players.length)];
    trNsp.to(room.code).emit('tr:state', {
      code: room.code,
      phase: room.phase, // lobby, story, voting, reveal
      round: room.round,
      prompt: room.prompt,
      speakerId: speaker?.id || null,
      speakerName: speaker?.name || '',
      actualTruth: room.phase === 'reveal' ? room.isTruth : null,
      summary: room.summary,
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        isHost: p.id === room.hostId,
        score: p.score,
        hasVoted: p.vote !== null
      }))
    });
  }

  function startTRRound(room) {
    if (!room.players.length) return;
    if (!room.deck.length) {
      const custom = (global.PARTYBOX_CUSTOM_QUESTIONS?.truth || []).map(x => `⭐ ${x.text}`);
      room.deck = shuffle([...custom, ...TRUTH_PROMPTS]);
    }
    room.turnIdx = room.turnIdx % room.players.length;
    const speaker = room.players[room.turnIdx];
    room.round++;
    room.prompt = room.deck.pop();
    room.isTruth = Math.random() < 0.5;
    room.phase = 'story';
    room.summary = '';
    room.players.forEach(p => { p.vote = null; });
    trNsp.to(speaker.id).emit('tr:secret', { isTruth: room.isTruth });
    emitTR(room);
  }

  function revealTR(room) {
    if (room.phase !== 'voting') return;
    const speaker = room.players[room.turnIdx % room.players.length];
    const voters = room.players.filter(p => p.id !== speaker?.id && p.vote !== null);
    let rightCnt = 0, wrongCnt = 0;
    voters.forEach(p => {
      const guessedTruth = p.vote === 'truth';
      if (guessedTruth === room.isTruth) {
        p.score += 1;
        rightCnt++;
      } else {
        wrongCnt++;
      }
    });
    if (speaker && wrongCnt >= rightCnt && voters.length > 0) {
      speaker.score += 2;
      room.summary = `🎭 ${speaker.name} ÁTVERTE A TÖBBSÉGET! (+2 pont) • A sztori ${room.isTruth ? '✅ TELJESEN IGAZ' : '🤥 KAMU'} volt! (${wrongCnt} bedőlt, ${rightCnt} eltalálta)`;
    } else {
      room.summary = `🔍 LEBUKOTT / ÁTLÁTOTT RAJTA A TÁRSASÁG! • A sztori ${room.isTruth ? '✅ IGAZ' : '🤥 KAMU'} volt! (${rightCnt} eltalálta, ${wrongCnt} mellélőtt)`;
    }
    room.phase = 'reveal';
    emitTR(room);
  }

  trNsp.on('connection', socket => {
    let cur = null;

    socket.on('tr:create', ({ name }, cb) => {
      const code = genCode(trRooms);
      const room = {
        code,
        hostId: socket.id,
        phase: 'lobby',
        round: 0,
        turnIdx: 0,
        deck: shuffle(TRUTH_PROMPTS),
        prompt: '',
        isTruth: true,
        summary: '',
        players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), score: 0, vote: null }]
      };
      trRooms.set(code, room);
      cur = code;
      socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id });
      emitTR(room);
    });

    socket.on('tr:join', ({ code, name }, cb) => {
      const r = trRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), score: 0, vote: null });
      cur = r.code;
      socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id });
      emitTR(r);
    });

    socket.on('tr:start', () => {
      const r = trRooms.get(cur);
      if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.round = 0;
      r.turnIdx = 0;
      r.players.forEach(p => { p.score = 0; });
      startTRRound(r);
    });

    socket.on('tr:open_vote', () => {
      const r = trRooms.get(cur);
      if (!r || r.phase !== 'story') return;
      const speaker = r.players[r.turnIdx % r.players.length];
      if (socket.id !== r.hostId && socket.id !== speaker?.id) return;
      r.phase = 'voting';
      emitTR(r);
    });

    socket.on('tr:vote', ({ vote }) => {
      const r = trRooms.get(cur);
      if (!r || r.phase !== 'voting') return;
      if (!['truth', 'lie'].includes(vote)) return;
      const speaker = r.players[r.turnIdx % r.players.length];
      if (socket.id === speaker?.id) return;
      const p = r.players.find(x => x.id === socket.id);
      if (!p || p.vote !== null) return;
      p.vote = vote;
      const voters = r.players.filter(x => x.id !== speaker?.id);
      if (voters.every(x => x.vote !== null)) revealTR(r);
      else emitTR(r);
    });

    socket.on('tr:force_reveal', () => {
      const r = trRooms.get(cur);
      if (!r || r.hostId !== socket.id || r.phase !== 'voting') return;
      revealTR(r);
    });

    socket.on('tr:next', () => {
      const r = trRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      r.turnIdx = (r.turnIdx + 1) % Math.max(1, r.players.length);
      startTRRound(r);
    });

    function leave() {
      if (!cur) return;
      const r = trRooms.get(cur);
      socket.leave(cur);
      cur = null;
      if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { trRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id;
      emitTR(r);
    }
    socket.on('tr:leave', leave);
    socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 4. 💀 AKI HÜLYE, HALJON MEG! (/dumbdeath)
  // ==========================================================================
  const DUMB_SCENARIOS = [
    'Zombiapokalipszis tört ki a szilveszteri buli közepén, és csak egy rozsdás kanál meg egy flakon hajlakk van nálad. Mit csinálsz?',
    'Lezuhant a repülőtök egy lakatlan szigeten, elfogyott a víz, és a dzsungelből egy mérges gorilla ront feléd. Mi a terved?',
    'Ufók szálltak le a kertben, és 10 másodperced van meggyőzni a parancsnokukat, hogy ne tegyenek kísérleti nyúlnak. Mit mondasz?',
    'Egy sötét erdőben eltévedtél, lemerült a telefonod, és egy medve szimatolja a hátizsákodat. Hogyan menekülsz meg?',
    'Véletlenül bezártak éjszakára egy elátkozott múzeumba, ahol a szobrok életre keltek. Mi a túlélési stratégiád?',
    'A Titanic fedélzetén vagy, elfogytak a mentőcsónakok, a víz jeges. Hogyan éled túl?',
    'A párod vagy főnököd éppen most nyitotta meg a titkos mém-mappádat a gépeden. Hogyan mented meg az életed?',
    'Egy hatalmas krokodil áll az ajtód előtt, és 5 perc múlva indul a buszod. Mit lépsz?',
    'Időgéppel visszakerültél a középkorba, és boszorkánynak néznek a világító telefonod miatt. Hogyan vágod ki magad?',
    'Egy bankrablás közepén vagy, és a rablók téged választottak ki túsznak, mert túl hangosan köhögtél. Mit csinálsz?',
    'Elromlott a lift egy 40 emeletes házban 6 idegennel, és valaki elkezdett pánikolni. Hogyan kezeled?',
    'Egy sivatag közepén lerobbant a kocsid, csak 1 liter meleg kóla és egy strandpapucs van nálad. Mi a terv?',
    'Egy kísértetjárta kastélyban ébredsz, és egy hang azt suttogja a hátad mögött: „Játsszunk!”. Mit teszel?',
    'Megszólalt a tűzriadó a szilveszteri buliban, de még bent van a sült virsli és a pezsgő is. Hogyan mented a helyzetet?',
    'Egy mérges vámpír beszorított egy sikátorba, és nincs nálad fokhagyma. Mivel védekezel?',
    'Felfedeztél egy ketyegő bombát a szekrényben: piros, kék vagy sárga drót — de te színvak vagy. Mit csinálsz?',
    'Egy kannibál törzs foglyul ejtett, és éppen melegítik a kondért. Mivel győzöd meg őket, hogy ne egyenek meg?',
    'Hajnali 3-kor idegen zajt hallasz a konyhából, és csak egy plüssmackó van a kezed ügyében. Hogyan jársz el?'
  ];

  const ddNsp = io.of('/dumbdeath');
  const ddRooms = new Map();

  function emitDD(room) {
    ddNsp.to(room.code).emit('dd:state', {
      code: room.code,
      phase: room.phase, // lobby, write, vote, reveal, gameover
      round: room.round,
      settings: room.settings,
      scenario: room.scenario,
      options: room.phase === 'vote' || room.phase === 'reveal' ? room.options : [],
      lastResult: room.lastResult,
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        isHost: p.id === room.hostId,
        lives: p.lives,
        hasWritten: Boolean(p.plan),
        hasVoted: p.vote !== null
      }))
    });
  }

  function startDDRound(room) {
    const alive = room.players.filter(p => p.lives > 0);
    if (alive.length <= 1 && room.players.length > 1) {
      room.phase = 'gameover';
      room.lastResult = alive[0]
        ? `👑 TÚLÉLŐ GYŐZTES: ${alive[0].name} (maradt ${alive[0].lives} ❤️)! A többiek hülyeségbe haltak bele!`
        : '💀 MINDENKI ELHULLOTT! Egyikőtök sem élte túl!';
      emitDD(room);
      return;
    }
    if (!room.deck.length) room.deck = shuffle(DUMB_SCENARIOS);
    room.round++;
    room.scenario = room.deck.pop();
    room.phase = 'write';
    room.options = [];
    room.lastResult = '';
    room.players.forEach(p => { p.plan = ''; p.vote = null; });
    emitDD(room);
  }

  function startDDVote(room) {
    if (room.phase !== 'write') return;
    const subs = room.players
      .filter(p => p.lives > 0 && p.plan)
      .map(p => ({ id: p.id, author: p.name, text: p.plan, votes: 0 }));
    if (!subs.length) {
      room.lastResult = '😅 Senki sem írt tervet — új helyzet jön!';
      startDDRound(room);
      return;
    }
    // Cap to 8 random plans so 20-30 player rooms stay readable
    room.options = shuffle(subs).slice(0, 8);
    room.phase = 'vote';
    room.players.forEach(p => { p.vote = null; });
    emitDD(room);
  }

  function revealDD(room) {
    if (room.phase !== 'vote') return;
    room.options.forEach(o => { o.votes = 0; });
    room.players.forEach(p => {
      if (p.vote) {
        const opt = room.options.find(o => o.id === p.vote);
        if (opt) opt.votes++;
      }
    });
    room.options.sort((a, b) => b.votes - a.votes);
    const maxV = room.options[0]?.votes || 0;
    const doomed = maxV > 0 ? room.options.filter(o => o.votes === maxV) : [];
    const doomedNames = [];
    doomed.forEach(d => {
      const pl = room.players.find(p => p.id === d.id);
      if (pl && pl.lives > 0) {
        pl.lives--;
        doomedNames.push(pl.name + (pl.lives === 0 ? ' (💀 KIESETT!)' : ` (${pl.lives} ❤️)`));
      }
    });
    room.lastResult = doomedNames.length
      ? `💀 A LEGHÜLYÉBB ÖTLET: ${doomedNames.join(', ')} — -1 élet!${room.settings.drinks ? ' 🍻 1 korty!' : ''}`
      : '😇 Senki sem kapott szavazatot, mindenki megúszta!';
    room.phase = 'reveal';
    emitDD(room);
  }

  ddNsp.on('connection', socket => {
    let cur = null;

    socket.on('dd:create', ({ name }, cb) => {
      const code = genCode(ddRooms);
      const room = {
        code,
        hostId: socket.id,
        phase: 'lobby',
        round: 0,
        settings: { lives: 3, drinks: true },
        deck: shuffle(DUMB_SCENARIOS),
        scenario: '',
        options: [],
        lastResult: '',
        players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), lives: 3, plan: '', vote: null }]
      };
      ddRooms.set(code, room);
      cur = code;
      socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id });
      emitDD(room);
    });

    socket.on('dd:join', ({ code, name }, cb) => {
      const r = ddRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), lives: r.settings.lives, plan: '', vote: null });
      cur = r.code;
      socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id });
      emitDD(r);
    });

    socket.on('dd:settings', ({ lives, drinks }) => {
      const r = ddRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      if (lives !== undefined) r.settings.lives = Math.max(1, Math.min(5, Number(lives) || 3));
      if (typeof drinks === 'boolean') r.settings.drinks = drinks;
      emitDD(r);
    });

    socket.on('dd:start', () => {
      const r = ddRooms.get(cur);
      if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.round = 0;
      r.players.forEach(p => { p.lives = r.settings.lives; });
      startDDRound(r);
    });

    socket.on('dd:submit_plan', ({ text }) => {
      const r = ddRooms.get(cur);
      if (!r || r.phase !== 'write') return;
      const p = r.players.find(x => x.id === socket.id && x.lives > 0);
      if (!p || p.plan) return;
      const clean = String(text || '').trim().slice(0, 140);
      if (!clean) return;
      p.plan = clean;
      const alive = r.players.filter(x => x.lives > 0);
      if (alive.every(x => x.plan)) startDDVote(r);
      else emitDD(r);
    });

    socket.on('dd:vote', ({ targetId }) => {
      const r = ddRooms.get(cur);
      if (!r || r.phase !== 'vote') return;
      const p = r.players.find(x => x.id === socket.id);
      if (!p || p.vote !== null) return;
      if (!r.options.some(o => o.id === targetId)) return;
      p.vote = targetId;
      if (r.players.every(x => x.vote !== null)) revealDD(r);
      else emitDD(r);
    });

    socket.on('dd:force_next', () => {
      const r = ddRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      if (r.phase === 'write') startDDVote(r);
      else if (r.phase === 'vote') revealDD(r);
      else if (r.phase === 'reveal') startDDRound(r);
    });

    socket.on('dd:back_lobby', () => {
      const r = ddRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      r.phase = 'lobby';
      emitDD(r);
    });

    function leave() {
      if (!cur) return;
      const r = ddRooms.get(cur);
      socket.leave(cur);
      cur = null;
      if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { ddRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id;
      emitDD(r);
    }
    socket.on('dd:leave', leave);
    socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 5. 🚓 MUTYIBÓL A DUTYIBA (/mutyi)
  // ==========================================================================
  const MUTYI_DEALS = [
    { title: '40 cm magas EU-s kilátó a sík pusztában', reward: 80, risk: 30 },
    { title: 'Láthatatlan kerékpárút átadása szalagvágással', reward: 60, risk: 25 },
    { title: 'Fűthető díszburkolat a polgármester nyaralójáig', reward: 120, risk: 45 },
    { title: 'Lombkoronasétány – fák nélkül, csak deszkából', reward: 140, risk: 55 },
    { title: 'Közbeszerzés: 1 db irodai golyóstoll 45 millióért', reward: 100, risk: 40 },
    { title: 'Stadion építése egy 180 fős faluban', reward: 160, risk: 60 },
    { title: 'Pályázat „űrkutatási tanulmányra” Wordben, 2 oldalban', reward: 90, risk: 35 },
    { title: 'Kátyúmentesítés: 3 vödör hideg aszfalt számlázása 100M-ért', reward: 110, risk: 45 },
    { title: 'Okospad telepítése – ami nem tölt és nincs rajta wifi', reward: 70, risk: 25 },
    { title: 'Digitális szuper-rendszer fejlesztése Excel táblában', reward: 130, risk: 50 },
    { title: 'Nemzetközi díszkivilágítás 1 db LED-izzóval', reward: 65, risk: 20 },
    { title: 'Luxusjacht bérlése „vízgazdálkodási terepszemlére”', reward: 180, risk: 65 },
    { title: 'Kültéri kondipark telepítése egy mocsár közepére', reward: 85, risk: 30 },
    { title: '3 milliárdos tanácsadói szerződés a szomszéd unokaöccsével', reward: 150, risk: 55 },
    { title: 'Szupergyors kisvasút, ami körbejárja a falut 12 km/h-val', reward: 115, risk: 40 },
    { title: 'Műfüves focipálya a meredek hegyoldalon', reward: 95, risk: 35 }
  ];

  const mtNsp = io.of('/mutyi');
  const mtRooms = new Map();

  function emitMT(room) {
    mtNsp.to(room.code).emit('mt:state', {
      code: room.code,
      phase: room.phase, // lobby, choose, reveal, gameover
      round: room.round,
      maxRounds: room.settings.maxRounds,
      settings: room.settings,
      deal: room.deal,
      lastResult: room.lastResult,
      raidHappened: room.raidHappened,
      effectiveRisk: room.effectiveRisk,
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        isHost: p.id === room.hostId,
        money: p.money,
        strikes: p.strikes,
        hasChosen: p.choice !== null,
        choice: room.phase === 'reveal' ? p.choice : null
      }))
    });
  }

  function nextMTRound(room) {
    if (room.round >= room.settings.maxRounds) {
      room.phase = 'gameover';
      const sorted = [...room.players].sort((a, b) => b.money - a.money);
      room.lastResult = `🏆 FŐMUTYISTA GYŐZTES: ${sorted[0]?.name} (${sorted[0]?.money} M Ft)!`;
      emitMT(room);
      return;
    }
    if (!room.deck.length) room.deck = shuffle(MUTYI_DEALS);
    room.round++;
    room.deal = room.deck.pop();
    room.phase = 'choose';
    room.raidHappened = false;
    room.effectiveRisk = room.deal.risk;
    room.lastResult = '';
    room.players.forEach(p => { p.choice = null; });
    emitMT(room);
  }

  function resolveMTRound(room) {
    if (room.phase !== 'choose') return;
    const mutyis = room.players.filter(p => p.choice === 'mutyi');
    const snitches = room.players.filter(p => p.choice === 'snitch');
    const cleans = room.players.filter(p => p.choice === 'clean');

    const risk = Math.min(92, room.deal.risk + snitches.length * 12);
    room.effectiveRisk = risk;
    const roll = Math.floor(Math.random() * 100) + 1;
    const raided = mutyis.length > 0 && roll <= risk;
    room.raidHappened = raided;

    cleans.forEach(p => { p.money += 15; });

    if (mutyis.length === 0) {
      snitches.forEach(p => { p.money = Math.max(0, p.money - 20); });
      room.lastResult = `😇 Senki sem merte bevállalni a mutyit! A tiszták +15M-et kaptak${snitches.length ? ', a spiclik -20M vaklárma bírságot!' : '.'}`;
    } else if (raided) {
      mutyis.forEach(p => {
        p.strikes++;
        if (p.strikes >= 3) {
          p.money = Math.floor(p.money * 0.5);
          p.strikes = 0; // paid bail and released
        } else {
          p.money = Math.max(0, p.money - 35);
        }
      });
      snitches.forEach(p => { p.money += 50; });
      room.lastResult = `🚓 RAZZIÁZÁS! (${risk}% esély) A mutyizók lebuktak (${mutyis.map(p => p.name).join(', ')}) — bírság & +1 priusz!${room.settings.drinks ? ' 🍻 1 korty!' : ''}${snitches.length ? ` A spiclik +50M nyomravezetői díjat kaptak!` : ''}`;
    } else {
      mutyis.forEach(p => { p.money += room.deal.reward; });
      snitches.forEach(p => { p.money = Math.max(0, p.money - 15); });
      room.lastResult = `💰 ÁTMENT A MUTYI! (${risk}% kockázat ellenére!) ${mutyis.map(p => p.name).join(', ')} zsebre vágott +${room.deal.reward} M Ft-ot!`;
    }

    room.phase = 'reveal';
    emitMT(room);
  }

  mtNsp.on('connection', socket => {
    let cur = null;

    socket.on('mt:create', ({ name }, cb) => {
      const code = genCode(mtRooms);
      const room = {
        code,
        hostId: socket.id,
        phase: 'lobby',
        round: 0,
        settings: { maxRounds: 8, drinks: true },
        deck: shuffle(MUTYI_DEALS),
        deal: null,
        raidHappened: false,
        effectiveRisk: 0,
        lastResult: '',
        players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), money: 100, strikes: 0, choice: null }]
      };
      mtRooms.set(code, room);
      cur = code;
      socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id });
      emitMT(room);
    });

    socket.on('mt:join', ({ code, name }, cb) => {
      const r = mtRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), money: 100, strikes: 0, choice: null });
      cur = r.code;
      socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id });
      emitMT(r);
    });

    socket.on('mt:settings', ({ maxRounds, drinks }) => {
      const r = mtRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      if (maxRounds !== undefined) r.settings.maxRounds = Math.max(4, Math.min(15, Number(maxRounds) || 8));
      if (typeof drinks === 'boolean') r.settings.drinks = drinks;
      emitMT(r);
    });

    socket.on('mt:start', () => {
      const r = mtRooms.get(cur);
      if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.round = 0;
      r.players.forEach(p => { p.money = 100; p.strikes = 0; p.choice = null; });
      nextMTRound(r);
    });

    socket.on('mt:choose', ({ choice }) => {
      const r = mtRooms.get(cur);
      if (!r || r.phase !== 'choose') return;
      if (!['mutyi', 'snitch', 'clean'].includes(choice)) return;
      const p = r.players.find(x => x.id === socket.id);
      if (!p || p.choice !== null) return;
      p.choice = choice;
      if (r.players.every(x => x.choice !== null)) resolveMTRound(r);
      else emitMT(r);
    });

    socket.on('mt:force_next', () => {
      const r = mtRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      if (r.phase === 'choose') resolveMTRound(r);
      else if (r.phase === 'reveal') nextMTRound(r);
    });

    socket.on('mt:back_lobby', () => {
      const r = mtRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      r.phase = 'lobby';
      emitMT(r);
    });

    function leave() {
      if (!cur) return;
      const r = mtRooms.get(cur);
      socket.leave(cur);
      cur = null;
      if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { mtRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id;
      emitMT(r);
    }
    socket.on('mt:leave', leave);
    socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 6. ⚡ 20 MÁSODPERC TOTÁLKÁOSZ (/chaos)
  // ==========================================================================
  const CHAOS_CHALLENGES = [
    'Sorolj fel 4 magyar várost, ami „B” vagy „S” betűvel kezdődik!',
    'Pacsizz le 3 csapattársaddal, majd kiáltsátok együtt, hogy BÚÉK!',
    'Állj fél lábra, csukd be a szemed és számolj el visszafelé 5-től 1-ig!',
    'Mondj 4 pizzafeltétet 5 másodperc alatt!',
    'Mutass fel a szobából 1 piros ÉS 1 kék tárgyat!',
    'Énekelj el legalább 1 sort egy közismert magyar slágerből!',
    'Sorolj fel 4 állatot, ami vízben él!',
    'Csinálj 5 guggolást, miközben minden guggolásnál mondasz egy gyümölcsöt!',
    'Mutogasd el némán, hogy „részeg pingvin”, amíg a csapatod ki nem találja!',
    'Mondj 4 autómárkát!',
    'Ölelj meg egy csapattársadat, majd pörögj körbe kétszer!',
    'Sorolj fel 3 filmet vagy sorozatot, amiben van szuperhős!',
    'Mondj 4 italt, amit egy kocsmában lehet kérni!',
    'Csinálj 3 vicces grimaszt, a csapatodnak nevetnie kell rajta!',
    'Mondj 4 európai fővárost!',
    'Tapsolj 10-et a hátad mögött!',
    'Sorolj fel 4 dolgot, ami általában egy hűtőben van!',
    'Mondj 3 magyar énekesnőt vagy zenekart!',
    'Utánozz egy kakast vagy kutyát olyan hangosan, hogy mindenki hallja!',
    'Mondj 4 szót, ami rímel arra, hogy „BULI” vagy „KÉK”!',
    'Állítsátok fel a csapatból a legmagasabb és legalacsonyabb embert egymás mellé!',
    'Mondj 4 sportágat, amiben labdát használnak!',
    'Sorolj fel 3 dolgot, amit szilveszter éjjel szoktak csinálni!',
    'Mutogasd el némán, hogy „tűzoltó”, amíg a csapatod ki nem találja!',
    'Mondj 4 színt angolul!',
    'Koccints képzeletben 3 emberrel és mondj egy rövid tósztot!',
    'Sorolj fel 4 dolgot, ami a zsebedben vagy táskádban szokott lenni!',
    'Mondj 3 híres focistát vagy olimpikont!',
    'Táncolj 3 másodpercig úgy, mint egy robot!',
    'Sorolj fel 4 évszakhoz kapcsolódó ruhadarabot!',
    'Mondj 4 desszertet vagy süteményt!',
    'Csinálj úgy, mintha láthatatlan kötélen húznál valamit 3 másodpercig!',
    'Mondj 3 bolygót a Naprendszerben (a Földön kívül)!',
    'Sorolj fel 4 dolgot, ami kerek alakú!',
    'Mondj 3 magyar ételt, ami paprikás!',
    'Készíts egy villámgyors csoportos szelfi-pózt a csapatoddal!'
  ];

  const chNsp = io.of('/chaos');
  const chRooms = new Map();

  function stopChaosTimer(room) {
    if (room.timer) { clearInterval(room.timer); room.timer = null; }
  }

  function emitCH(room) {
    chNsp.to(room.code).emit('ch:state', {
      code: room.code,
      phase: room.phase, // lobby, playing, round_over
      round: room.round,
      activeTeam: room.activeTeam, // 'red' | 'blue'
      redTime: Math.max(0, Math.round(room.redTime * 10) / 10),
      blueTime: Math.max(0, Math.round(room.blueTime * 10) / 10),
      redScore: room.redScore,
      blueScore: room.blueScore,
      challenge: room.challenge,
      lastResult: room.lastResult,
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        team: p.team,
        isHost: p.id === room.hostId
      }))
    });
  }

  function nextChaosChallenge(room) {
    if (!room.deck.length) room.deck = shuffle(CHAOS_CHALLENGES);
    room.challenge = room.deck.pop();
  }

  function startChaosRound(room) {
    stopChaosTimer(room);
    room.round++;
    const sec = room.clockSec || 20.0;
    room.redTime = sec;
    room.blueTime = sec;
    room.activeTeam = room.round % 2 === 1 ? 'red' : 'blue';
    room.phase = 'playing';
    room.lastResult = '';
    nextChaosChallenge(room);
    emitCH(room);

    room.timer = setInterval(() => {
      if (room.phase !== 'playing') { stopChaosTimer(room); return; }
      if (room.activeTeam === 'red') {
        room.redTime = Math.max(0, room.redTime - 0.2);
        if (room.redTime <= 0) {
          stopChaosTimer(room);
          room.blueScore++;
          room.phase = 'round_over';
          room.lastResult = '💥 LEJÁRT A PIROS CSAPAT 20 MÁSODPERCE! A 🔵 KÉK CSAPAT NYERTE A KÖRT! (+1)';
        }
      } else {
        room.blueTime = Math.max(0, room.blueTime - 0.2);
        if (room.blueTime <= 0) {
          stopChaosTimer(room);
          room.redScore++;
          room.phase = 'round_over';
          room.lastResult = '💥 LEJÁRT A KÉK CSAPAT 20 MÁSODPERCE! A 🔴 PIROS CSAPAT NYERTE A KÖRT! (+1)';
        }
      }
      emitCH(room);
    }, 200);
  }

  chNsp.on('connection', socket => {
    let cur = null;

    socket.on('ch:create', ({ name }, cb) => {
      const code = genCode(chRooms);
      const room = {
        code,
        hostId: socket.id,
        phase: 'lobby',
        round: 0,
        activeTeam: 'red',
        redTime: 20,
        blueTime: 20,
        redScore: 0,
        blueScore: 0,
        deck: shuffle(CHAOS_CHALLENGES),
        challenge: '',
        lastResult: '',
        timer: null,
        players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), team: 'red' }]
      };
      chRooms.set(code, room);
      cur = code;
      socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id });
      emitCH(room);
    });

    socket.on('ch:join', ({ code, name }, cb) => {
      const r = chRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      const redCnt = r.players.filter(p => p.team === 'red').length;
      const blueCnt = r.players.filter(p => p.team === 'blue').length;
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), team: redCnt <= blueCnt ? 'red' : 'blue' });
      cur = r.code;
      socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id });
      emitCH(r);
    });

    socket.on('ch:switch_team', ({ team }) => {
      const r = chRooms.get(cur);
      if (!r || !['red', 'blue'].includes(team)) return;
      const p = r.players.find(x => x.id === socket.id);
      if (p) { p.team = team; emitCH(r); }
    });

    socket.on('ch:shuffle_teams', () => {
      const r = chRooms.get(cur);
      if (!r || r.phase !== 'lobby' || r.hostId !== socket.id) return;
      const shuffled = shuffle(r.players);
      shuffled.forEach((p, idx) => { p.team = idx % 2 === 0 ? 'red' : 'blue'; });
      emitCH(r);
    });

    socket.on('ch:start', ({ clockSec } = {}) => {
      const r = chRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      if ([15, 20, 30].includes(Number(clockSec))) r.clockSec = Number(clockSec);
      startChaosRound(r);
    });

    socket.on('ch:pass', () => {
      const r = chRooms.get(cur);
      if (!r || r.phase !== 'playing') return;
      // Host or active team can trigger pass!
      const p = r.players.find(x => x.id === socket.id);
      if (!p) return;
      if (r.hostId !== socket.id && p.team !== r.activeTeam) return;
      r.activeTeam = r.activeTeam === 'red' ? 'blue' : 'red';
      nextChaosChallenge(r);
      emitCH(r);
    });

    socket.on('ch:back_lobby', () => {
      const r = chRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      stopChaosTimer(r);
      r.phase = 'lobby';
      emitCH(r);
    });

    function leave() {
      if (!cur) return;
      const r = chRooms.get(cur);
      socket.leave(cur);
      cur = null;
      if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { stopChaosTimer(r); chRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id;
      emitCH(r);
    }
    socket.on('ch:leave', leave);
    socket.on('disconnect', leave);
  });
};
