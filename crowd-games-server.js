// ============================================================================
// CROWD PARTY GAMES SERVER (20-50+ players ready!)
//   1. /bingo     - 🎱 Szilveszteri Bingó (unique 5x5 cards, auto/manual draw)
//   2. /majority  - 🐮 Többség Nyer! (Herd Mentality crowd voting)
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

function generateBingoCard() {
  const cols = [];
  for (let c = 0; c < 5; c++) {
    const pool = [];
    for (let n = c * 15 + 1; n <= (c + 1) * 15; n++) pool.push(n);
    cols.push(shuffle(pool).slice(0, 5));
  }
  // Transpose to 5x5 rows[r][c], center [2][2] = 0 (FREE)
  const grid = [];
  for (let r = 0; r < 5; r++) {
    const row = [];
    for (let c = 0; c < 5; c++) {
      row.push(r === 2 && c === 2 ? 0 : cols[c][r]);
    }
    grid.push(row);
  }
  return grid;
}

function checkBingoWin(card, drawnSet, mode) {
  const hit = (r, c) => card[r][c] === 0 || drawnSet.has(card[r][c]);
  if (mode === 'full') {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (!hit(r, c)) return false;
      }
    }
    return true;
  }
  // Rows
  for (let r = 0; r < 5; r++) {
    if ([0, 1, 2, 3, 4].every(c => hit(r, c))) return true;
  }
  // Cols
  for (let c = 0; c < 5; c++) {
    if ([0, 1, 2, 3, 4].every(r => hit(r, c))) return true;
  }
  // Diagonals
  if ([0, 1, 2, 3, 4].every(i => hit(i, i))) return true;
  if ([0, 1, 2, 3, 4].every(i => hit(i, 4 - i))) return true;
  return false;
}

function ballLabel(n) {
  if (n <= 15) return `B-${n}`;
  if (n <= 30) return `I-${n}`;
  if (n <= 45) return `N-${n}`;
  if (n <= 60) return `G-${n}`;
  return `O-${n}`;
}

const MAJORITY_QUESTIONS = [
  { q: 'Melyik a legjobb szilveszteri éjféli kaja?', opts: ['🌭 Virsli mustárral', '🥣 Lencsefőzelék', '🥪 Kaszinótojás / hidegtál', '🍕 Pizza rendelés'] },
  { q: 'Mit iszol legszívesebben egy jó házibuliban?', opts: ['🥂 Pezsgő / Prosecco', '🍺 Sör / Fröccs', '🍸 Koktél / Gin-Tonic', '🥃 Pálinka / Rövidital'] },
  { q: 'Melyik szupererőt választanád?', opts: ['✈️ Repülés', '👻 Láthatatlanság', '⏱️ Időutazás', '🧠 Gondolatolvasás'] },
  { q: 'Hova utaznál el most azonnal ingyen?', opts: ['🏝️ Maldív-szigetek', '🗽 New York', '🗼 Párizs / Róma', '🗾 Japán'] },
  { q: 'Melyik a legjobb magyar étel?', opts: ['🍲 Gulyásleves', '🫓 Lángos (sajtos-tejfölös)', '🍗 Töltött káposzta', '🥞 Palacsinta'] },
  { q: 'Mi a legjobb gyógymód másnaposság ellen?', opts: ['🍲 Forró húsleves', '🥤 Sok víz + alvás', '🍔 Zsíros kaja / Burger', '🍺 Kutyaharapást szőrével'] },
  { q: 'Melyik évszak a legjobb?', opts: ['☀️ Nyár', '🌸 Tavasz', '🍂 Ősz', '❄️ Tél'] },
  { q: 'Melyik a legjobb pizza feltét?', opts: ['🍕 Sonka-kukorica / Songoku', '🧀 Négysajtos', '🌶️ Magyaros / Csípős', '🍍 Hawaii (ananászos)'] },
  { q: 'Melyik bulizene indítja be legjobban a társaságot?', opts: ['🪩 90-es / 2000-es évek retró', '🎸 Magyar rock / mulatós', '🎧 Mai slágerek / EDM', '🎤 Karaoke klasszikusok'] },
  { q: 'Mi nélkül nem indulsz el otthonról?', opts: ['📱 Telefon', '🔑 Kulcs', '💳 Pénztárca', '🎧 Fülhallgató'] },
  { q: 'Melyik háziállatot választanád?', opts: ['🐶 Kutya', '🐱 Macska', '🐰 Nyúl / Hörcsög', '🐠 Hal / Teki'] },
  { q: 'Hogyan töltöd a tökéletes vasárnapot?', opts: ['🛋️ Filmezés a kanapén', '🌲 Kirándulás a természetben', '🍽️ Családi ebéd', '😴 Alvás délig'] },
  { q: 'Melyik a legjobb desszert?', opts: ['🍫 Csokoládétorta', '🍮 Somlói galuska', '🍨 Fagylalt', '🥐 Kürtőskalács'] },
  { q: 'Mi a leggyakoribb újévi fogadalom?', opts: ['🏋️ Több sport / edzés', '🥗 Egészségesebb étkezés', '💰 Több spórolás', '✈️ Több utazás'] },
  { q: 'Melyik filmtípust nézed legszívesebben?', opts: ['😂 Vígjáték', '💥 Akció / Sci-fi', '🔍 Krimi / Thriller', '❤️ Romantikus'] },
  { q: 'Mivel iszod a kávét?', opts: ['🥛 Tejjel / Cappuccino', '☕ Feketén, cukor nélkül', '🍬 Sok cukorral / édesen', '🍵 Nem iszom kávét'] },
  { q: 'Melyik a legjobb gyümölcs?', opts: ['🍓 Eper', '🍉 Görögdinnye', '🍌 Banán', '🍎 Alma'] },
  { q: 'Melyik a legidegesítőbb dolog a közlekedésben?', opts: ['🚗 Dugó', '📱 Telefonozó sofőrök', '🅿️ Nincs parkolóhely', '🚦 Piros hullám'] },
  { q: 'Melyik játékot választanád egy lakatlan szigetre?', opts: ['🃏 Egy pakli kártya', '⚽ Focilabda', '🎸 Gitár', '📚 Végtelen könyv'] },
  { q: 'Melyik a legjobb reggeli?', opts: ['🍳 Rántotta / tükörtojás', '🥐 Kakaós csiga / péksüti', '🥪 Melegszendvics', '🥣 Müzli / zabkása'] },
  { q: 'Mi a legjobb ajándék születésnapra?', opts: ['🎟️ Élmény / koncertjegy', '💶 Boríték (pénz)', '🎁 Meglepetés tárgy', '🍽️ Közös vacsora'] },
  { q: 'Melyik a kedvenc üdítőd?', opts: ['🥤 Kóla', '🍊 Narancslé', '🍋 Limonádé', '💧 Szénsavas víz'] },
  { q: 'Hány órakor fekszel le szilveszter éjjel?', opts: ['🕛 Éjfél után rögtön', '🕑 Hajnali 2 körül', '🕓 Hajnali 4-ig bírom', '🌅 Reggelig bulizok!'] },
  { q: 'Melyik magyar város a legszebb?', opts: ['🌉 Budapest', '🏰 Eger', '🌊 Siófok / Balaton', '🏛️ Pécs / Szeged'] },
  { q: 'Mi a legrosszabb házimunka?', opts: ['🧺 Vasalás', '🍽️ Mosogatás', '🧹 Porszívózás', '🪟 Ablakpucolás'] },
  { q: 'Melyik sportot nézed legszívesebben?', opts: ['⚽ Foci', '🏎️ Forma-1', '🏊 Úszás / Olimpia', '🏀 Kosárlabda / Kézilabda'] },
  { q: 'Melyik szín áll neked a legjobban?', opts: ['🖤 Fekete', '💙 Kék', '❤️ Piros', '💚 Zöld'] },
  { q: 'Melyik a legjobb gyorsétel?', opts: ['🍔 Hamburger', '🥙 Gyros', '🍕 Pizza', '🌮 Taco / Hot-dog'] },
  { q: 'Ha nyernél 100 millió Ft-ot, mi lenne az első dolgod?', opts: ['🏠 Lakás / ház vétel', '✈️ Világ körüli út', '🚗 Álomautó', '📈 Befektetés / félretétel'] },
  { q: 'Melyik nassolnivaló fogy el leghamarabb a buliban?', opts: ['🥔 Chips', '🥨 Sós ropi / perec', '🍿 Popcorn', '🍫 Csoki / gumicukor'] },
  { q: 'Melyik a legjobb karácsonyi / téli film?', opts: ['🏠 Reszkessetek, betörők!', '❤️ Igazából szerelem', '🎄 Grincs', '🔫 Drágán add az életed'] },
  { q: 'Mivel mész legszívesebben nyaralni?', opts: ['✈️ Repülővel', '🚗 Autóval', '🚆 Vonattal', '🚢 Hajóval'] }
];

module.exports = function attachCrowdGames(io) {
  // ==========================================================================
  // 1. 🎱 SZILVESZTERI BINGÓ (/bingo)
  // ==========================================================================
  const bingoNsp = io.of('/bingo');
  const bingoRooms = new Map();

  function stopBingoAuto(room) {
    if (room.autoTimer) {
      clearInterval(room.autoTimer);
      room.autoTimer = null;
    }
    room.autoDraw = false;
  }

  function emitBingo(room) {
    const drawnArr = room.drawn;
    const current = drawnArr.length ? drawnArr[drawnArr.length - 1] : null;
    bingoNsp.to(room.code).emit('bingo:state', {
      code: room.code,
      phase: room.phase,
      settings: room.settings,
      autoDraw: room.autoDraw,
      drawn: drawnArr,
      current,
      currentLabel: current ? ballLabel(current) : null,
      remaining: room.pool.length,
      winner: room.winner,
      lastNotice: room.lastNotice,
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        isHost: p.id === room.hostId,
        wins: p.wins
      }))
    });
  }

  function drawOneBall(room) {
    if (room.phase !== 'playing') return;
    if (room.pool.length === 0) {
      stopBingoAuto(room);
      room.lastNotice = '🎱 Minden szám kihúzva (75/75)!';
      emitBingo(room);
      return;
    }
    const num = room.pool.pop();
    room.drawn.push(num);
    room.lastNotice = '';
    emitBingo(room);
  }

  function startBingoRound(room) {
    stopBingoAuto(room);
    room.phase = 'playing';
    room.pool = shuffle(Array.from({ length: 75 }, (_, i) => i + 1));
    room.drawn = [];
    room.winner = null;
    room.lastNotice = '';
    room.players.forEach(p => {
      p.card = generateBingoCard();
      bingoNsp.to(p.id).emit('bingo:card', { card: p.card });
    });
    emitBingo(room);
  }

  bingoNsp.on('connection', socket => {
    let cur = null;

    socket.on('bingo:create', ({ name }, cb) => {
      const code = genCode(bingoRooms);
      const room = {
        code,
        hostId: socket.id,
        phase: 'lobby',
        settings: { mode: 'line' }, // 'line' or 'full'
        pool: [],
        drawn: [],
        autoDraw: false,
        autoTimer: null,
        winner: null,
        lastNotice: '',
        players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), wins: 0, card: null }]
      };
      bingoRooms.set(code, room);
      cur = code;
      socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id });
      emitBingo(room);
    });

    socket.on('bingo:join', ({ code, name }, cb) => {
      const r = bingoRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      const card = r.phase === 'playing' ? generateBingoCard() : null;
      const p = { id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), wins: 0, card };
      r.players.push(p);
      cur = r.code;
      socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id });
      if (card) socket.emit('bingo:card', { card });
      emitBingo(r);
    });

    socket.on('bingo:settings', ({ mode }) => {
      const r = bingoRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      if (['line', 'full'].includes(mode)) r.settings.mode = mode;
      emitBingo(r);
    });

    socket.on('bingo:start', () => {
      const r = bingoRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      startBingoRound(r);
    });

    socket.on('bingo:draw', () => {
      const r = bingoRooms.get(cur);
      if (!r || r.hostId !== socket.id || r.phase !== 'playing') return;
      drawOneBall(r);
    });

    socket.on('bingo:toggle_auto', () => {
      const r = bingoRooms.get(cur);
      if (!r || r.hostId !== socket.id || r.phase !== 'playing') return;
      if (r.autoDraw) {
        stopBingoAuto(r);
        emitBingo(r);
      } else {
        r.autoDraw = true;
        drawOneBall(r);
        r.autoTimer = setInterval(() => {
          if (r.phase !== 'playing' || r.pool.length === 0) {
            stopBingoAuto(r);
            emitBingo(r);
            return;
          }
          drawOneBall(r);
        }, 4000);
        emitBingo(r);
      }
    });

    socket.on('bingo:claim', () => {
      const r = bingoRooms.get(cur);
      if (!r || r.phase !== 'playing') return;
      const p = r.players.find(x => x.id === socket.id);
      if (!p || !p.card) return;
      const drawnSet = new Set(r.drawn);
      if (checkBingoWin(p.card, drawnSet, r.settings.mode)) {
        stopBingoAuto(r);
        p.wins++;
        r.phase = 'winner';
        r.winner = { id: p.id, name: p.name, drawnCount: r.drawn.length };
        r.lastNotice = `🎉 BINGÓ! ${p.name} megnyerte a kört ${r.drawn.length} kihúzott számból!`;
        emitBingo(r);
      } else {
        r.lastNotice = `😅 ${p.name} tévesen kiáltott Bingót! Még nincs meg a teljes sor!`;
        socket.emit('bingo:false', { msg: 'Még nincs meg a nyerő sor a kihúzott számok alapján!' });
        emitBingo(r);
      }
    });

    socket.on('bingo:back_lobby', () => {
      const r = bingoRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      stopBingoAuto(r);
      r.phase = 'lobby';
      emitBingo(r);
    });

    function leave() {
      if (!cur) return;
      const r = bingoRooms.get(cur);
      socket.leave(cur);
      cur = null;
      if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) {
        stopBingoAuto(r);
        bingoRooms.delete(r.code);
        return;
      }
      if (r.hostId === socket.id) r.hostId = r.players[0].id;
      emitBingo(r);
    }

    socket.on('bingo:leave', leave);
    socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 2. 🐮 TÖBBSÉG NYER! (/majority)
  // ==========================================================================
  const majNsp = io.of('/majority');
  const majRooms = new Map();

  function emitMaj(room) {
    majNsp.to(room.code).emit('maj:state', {
      code: room.code,
      phase: room.phase,
      round: room.round,
      settings: room.settings,
      question: room.currentQ ? room.currentQ.q : '',
      options: room.currentQ ? room.currentQ.opts : [],
      results: room.results,
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        isHost: p.id === room.hostId,
        score: p.score,
        cows: p.cows,
        hasVoted: p.vote !== null
      }))
    });
  }

  function nextMajRound(room) {
    if (!room.deck.length) room.deck = shuffle(MAJORITY_QUESTIONS);
    room.currentQ = room.deck.pop();
    room.round++;
    room.phase = 'voting';
    room.results = null;
    room.players.forEach(p => { p.vote = null; });
    emitMaj(room);
  }

  function revealMaj(room) {
    if (room.phase !== 'voting') return;
    const opts = room.currentQ.opts;
    const counts = opts.map(() => 0);
    const votersByOpt = opts.map(() => []);

    room.players.forEach(p => {
      if (p.vote !== null && p.vote >= 0 && p.vote < opts.length) {
        counts[p.vote]++;
        votersByOpt[p.vote].push(p);
      }
    });

    const total = counts.reduce((a, b) => a + b, 0) || 1;
    const maxCount = Math.max(...counts);
    const nonZero = counts.filter(c => c > 0);
    const minNonZero = nonZero.length ? Math.min(...nonZero) : 0;

    const majorityWinners = [];
    const cowReceivers = [];

    counts.forEach((cnt, idx) => {
      if (cnt > 0 && cnt === maxCount) {
        votersByOpt[idx].forEach(p => {
          p.score += 1;
          majorityWinners.push(p.name);
        });
      } else if (cnt > 0 && cnt === minNonZero && minNonZero < maxCount) {
        votersByOpt[idx].forEach(p => {
          p.cows += 1;
          cowReceivers.push(p.name);
        });
      }
    });

    room.results = {
      bars: opts.map((label, idx) => ({
        label,
        count: counts[idx],
        pct: Math.round((counts[idx] / total) * 100),
        isMajority: counts[idx] > 0 && counts[idx] === maxCount,
        isCow: counts[idx] > 0 && counts[idx] === minNonZero && minNonZero < maxCount
      })),
      majorityWinners,
      cowReceivers
    };
    room.phase = 'reveal';
    emitMaj(room);
  }

  majNsp.on('connection', socket => {
    let cur = null;

    socket.on('maj:create', ({ name }, cb) => {
      const code = genCode(majRooms);
      const room = {
        code,
        hostId: socket.id,
        phase: 'lobby',
        round: 0,
        settings: { drinks: true },
        deck: shuffle(MAJORITY_QUESTIONS),
        currentQ: null,
        results: null,
        players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), score: 0, cows: 0, vote: null }]
      };
      majRooms.set(code, room);
      cur = code;
      socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id });
      emitMaj(room);
    });

    socket.on('maj:join', ({ code, name }, cb) => {
      const r = majRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), score: 0, cows: 0, vote: null });
      cur = r.code;
      socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id });
      emitMaj(r);
    });

    socket.on('maj:settings', ({ drinks }) => {
      const r = majRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      if (typeof drinks === 'boolean') r.settings.drinks = drinks;
      emitMaj(r);
    });

    socket.on('maj:start', () => {
      const r = majRooms.get(cur);
      if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      r.round = 0;
      r.players.forEach(p => { p.score = 0; p.cows = 0; });
      nextMajRound(r);
    });

    socket.on('maj:vote', ({ idx }) => {
      const r = majRooms.get(cur);
      if (!r || r.phase !== 'voting') return;
      const p = r.players.find(x => x.id === socket.id);
      if (!p || p.vote !== null) return;
      const i = Number(idx);
      if (Number.isInteger(i) && i >= 0 && i < 4) {
        p.vote = i;
        if (r.players.every(x => x.vote !== null)) revealMaj(r);
        else emitMaj(r);
      }
    });

    socket.on('maj:force_reveal', () => {
      const r = majRooms.get(cur);
      if (!r || r.hostId !== socket.id || r.phase !== 'voting') return;
      revealMaj(r);
    });

    socket.on('maj:next', () => {
      const r = majRooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      nextMajRound(r);
    });

    function leave() {
      if (!cur) return;
      const r = majRooms.get(cur);
      socket.leave(cur);
      cur = null;
      if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) {
        majRooms.delete(r.code);
        return;
      }
      if (r.hostId === socket.id) r.hostId = r.players[0].id;
      if (r.phase === 'voting' && r.players.every(x => x.vote !== null)) revealMaj(r);
      else emitMaj(r);
    }

    socket.on('maj:leave', leave);
    socket.on('disconnect', leave);
  });
};
