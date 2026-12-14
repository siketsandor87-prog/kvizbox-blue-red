// ============================================================================
// CLASSIC & RAPID-FIRE PARTY GAMES SERVER (4 games!)
//   12. /uno         - 🌈 UNO / SOLO (2-10 fő, +2, +4, Irányváltó, Kimaradsz, UNO!)
//   13. /yahtzee     - 🎲 Kockapóker / Yahtzee (1-30 fő egyidejű bajnokság!)
//   14. /orszagvaros - 🔤 Ország-Város Villámkiadás (2-30 fő, 60 mp, auto pontozás)
//   15. /timeline    - 🎵 Sláger-Idővonal / Tippeld meg az Évet (2-30 fő)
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

const TIMELINE_EVENTS = [
  { title: '🎵 Queen – Bohemian Rhapsody megjelenése', year: 1975 },
  { title: '🎵 Michael Jackson – Thriller album', year: 1982 },
  { title: '🎬 Titanic premierje a mozikban', year: 1997 },
  { title: '🎵 Psy – Gangnam Style világsiker', year: 2012 },
  { title: '🎬 Star Wars – Egy új remény premier', year: 1977 },
  { title: '🎵 ABBA – Dancing Queen', year: 1976 },
  { title: '🎬 Mátrix (The Matrix) premier', year: 1999 },
  { title: '🎵 Nirvana – Smells Like Teen Spirit', year: 1991 },
  { title: '🎬 Reszkessetek, betörők! (Home Alone)', year: 1990 },
  { title: '🎵 Republic – Szállj el kismadár', year: 1995 },
  { title: '🎵 Omega – Gyöngyhajú lány', year: 1969 },
  { title: '🎵 Luis Fonsi – Despacito', year: 2017 },
  { title: '🎬 Avatar premierje', year: 2009 },
  { title: '🎬 Harry Potter és a Bölcsek köve film', year: 2001 },
  { title: '🎵 Eiffel 65 – Blue (Da Ba Dee)', year: 1998 },
  { title: '🎵 Rick Astley – Never Gonna Give You Up', year: 1987 },
  { title: '🎬 Jurassic Park premier', year: 1993 },
  { title: '🎵 Ákos – Ilyenek voltunk', year: 1997 },
  { title: '🎵 Azahriah – 3× Puskás Aréna koncert', year: 2024 },
  { title: '🎬 Üvegtigris magyar vígjáték', year: 2001 },
  { title: '🎵 The Weeknd – Blinding Lights', year: 2019 },
  { title: '🎵 Whitney Houston – I Will Always Love You', year: 1992 },
  { title: '🎬 Gyűrűk Ura – A Gyűrű Szövetsége', year: 2001 },
  { title: '🎵 Haddaway – What Is Love', year: 1993 },
  { title: '🎬 Shrek első rész premier', year: 2001 },
  { title: '🎵 Avicii – Wake Me Up', year: 2013 },
  { title: '🎵 Neoton Família – Santa Maria', year: 1979 },
  { title: '🎬 Trónok Harca 1. évad indulása', year: 2011 },
  { title: '🎵 Ed Sheeran – Shape of You', year: 2017 },
  { title: '🎬 Forrest Gump premier', year: 1994 },
  { title: '🎵 Bon Jovi – Livin’ on a Prayer', year: 1986 },
  { title: '🎵 Wellhello – Apuveddmeg', year: 2014 }
];

module.exports = function attachClassicGames(io) {
  // ==========================================================================
  // 12. 🌈 UNO / SOLO (/uno)
  // ==========================================================================
  const unoNsp = io.of('/uno');
  const unoRooms = new Map();

  function buildUnoDeck() {
    const colors = ['red', 'blue', 'green', 'yellow'];
    const deck = [];
    colors.forEach(c => {
      deck.push({ color: c, val: '0' });
      for (let n = 1; n <= 9; n++) {
        deck.push({ color: c, val: String(n) }, { color: c, val: String(n) });
      }
      ['skip', 'reverse', '+2'].forEach(a => {
        deck.push({ color: c, val: a }, { color: c, val: a });
      });
    });
    for (let i = 0; i < 4; i++) {
      deck.push({ color: 'wild', val: 'wild' }, { color: 'wild', val: '+4' });
    }
    return shuffle(deck);
  }

  function drawUno(room, count) {
    const out = [];
    for (let i = 0; i < count; i++) {
      if (!room.deck.length) {
        const top = room.discard.pop();
        room.deck = shuffle(room.discard);
        room.discard = top ? [top] : [];
      }
      if (room.deck.length) out.push(room.deck.pop());
    }
    return out;
  }

  function canPlayUno(card, top, activeColor) {
    if (card.color === 'wild') return true;
    return card.color === activeColor || card.val === top.val;
  }

  function emitUno(room) {
    const curP = room.players[room.turnIdx % Math.max(1, room.players.length)];
    const top = room.discard[room.discard.length - 1] || null;
    room.players.forEach(p => {
      unoNsp.to(p.id).emit('uno:state', {
        code: room.code, phase: room.phase, turnId: curP?.id || null, turnName: curP?.name || '',
        top, activeColor: room.activeColor, dir: room.dir, lastMsg: room.lastMsg,
        hand: p.hand,
        players: room.players.map(x => ({ id: x.id, name: x.name, cards: x.hand.length, isHost: x.id === room.hostId }))
      });
    });
  }

  function stepUno(room, steps = 1) {
    const n = room.players.length;
    room.turnIdx = (room.turnIdx + room.dir * steps + n * 10) % n;
  }

  unoNsp.on('connection', socket => {
    let cur = null;
    socket.on('uno:create', ({ name }, cb) => {
      const code = genCode(unoRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', deck: [], discard: [], activeColor: 'red', turnIdx: 0, dir: 1, lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), hand: [] }] };
      unoRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitUno(room);
    });
    socket.on('uno:join', ({ code, name }, cb) => {
      const r = unoRooms.get(String(code || '').toUpperCase().trim());
      if (!r || r.phase !== 'lobby' || r.players.length >= 10) return cb && cb({ ok: false, error: 'Nem lehet csatlakozni (max 10 fő)!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), hand: [] });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitUno(r);
    });
    socket.on('uno:start', ({ handSize } = {}) => {
      const r = unoRooms.get(cur); if (!r || r.hostId !== socket.id || r.players.length < 2) return;
      const cnt = [5, 7, 10].includes(Number(handSize)) ? Number(handSize) : (r.handSize || 7);
      r.handSize = cnt;
      r.deck = buildUnoDeck();
      r.discard = [];
      r.players.forEach(p => { p.hand = drawUno(r, cnt); });
      let first = r.deck.pop();
      while (first.color === 'wild') { r.deck.unshift(first); first = r.deck.pop(); }
      r.discard.push(first);
      r.activeColor = first.color;
      r.turnIdx = 0; r.dir = 1; r.phase = 'playing';
      r.lastMsg = `🌈 UNO elindult (${cnt} kezdő lap)! ${r.players[0].name} kezd!`;
      emitUno(r);
    });
    socket.on('uno:play', ({ idx, chosenColor }) => {
      const r = unoRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx % r.players.length];
      if (!p || p.id !== socket.id) return;
      const card = p.hand[Number(idx)];
      const top = r.discard[r.discard.length - 1];
      if (!card || !canPlayUno(card, top, r.activeColor)) return;
      p.hand.splice(Number(idx), 1);
      r.discard.push(card);
      r.activeColor = card.color === 'wild' ? (['red', 'blue', 'green', 'yellow'].includes(chosenColor) ? chosenColor : 'red') : card.color;

      if (p.hand.length === 0) {
        r.phase = 'gameover';
        r.lastMsg = `🏆 UNO GYŐZTES: ${p.name}! Elfogyott az összes lapja!`;
        emitUno(r); return;
      }

      const unoNote = p.hand.length === 1 ? ' 🚨 UNO!!' : '';
      if (card.val === 'reverse') {
        if (r.players.length === 2) { stepUno(r, 2); } else { r.dir *= -1; stepUno(r, 1); }
        r.lastMsg = `🔄 ${p.name} irányt váltott!${unoNote}`;
      } else if (card.val === 'skip') {
        stepUno(r, 2);
        r.lastMsg = `🚫 ${p.name} kihagyta a következőt!${unoNote}`;
      } else if (card.val === '+2') {
        stepUno(r, 1);
        const vic = r.players[r.turnIdx];
        vic.hand.push(...drawUno(r, 2));
        r.lastMsg = `💥 ${p.name} +2 lapot adott ${vic.name}-nak!${unoNote}`;
        stepUno(r, 1);
      } else if (card.val === '+4') {
        stepUno(r, 1);
        const vic = r.players[r.turnIdx];
        vic.hand.push(...drawUno(r, 4));
        r.lastMsg = `💣 ${p.name} +4 lapot adott ${vic.name}-nak! Új szín: ${r.activeColor.toUpperCase()}!${unoNote}`;
        stepUno(r, 1);
      } else {
        r.lastMsg = `🃏 ${p.name} lerakta: ${card.val.toUpperCase()}${unoNote}`;
        stepUno(r, 1);
      }
      emitUno(r);
    });
    socket.on('uno:draw', () => {
      const r = unoRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players[r.turnIdx % r.players.length];
      if (!p || (p.id !== socket.id && r.hostId !== socket.id)) return;
      p.hand.push(...drawUno(r, 1));
      r.lastMsg = `🃏 ${p.name} húzott egy lapot.`;
      stepUno(r, 1);
      emitUno(r);
    });
    function leave() {
      if (!cur) return; const r = unoRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { unoRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitUno(r);
    }
    socket.on('uno:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 13. 🎲 KOCKAPÓKER / YAHTZEE (/yahtzee)
  // ==========================================================================
  const yzNsp = io.of('/yahtzee');
  const yzRooms = new Map();

  function emitYZ(room) {
    yzNsp.to(room.code).emit('yz:state', {
      code: room.code, phase: room.phase,
      players: room.players.map(p => ({
        id: p.id, name: p.name, isHost: p.id === room.hostId,
        total: p.total, filled: p.filled
      })).sort((a, b) => b.total - a.total)
    });
  }

  yzNsp.on('connection', socket => {
    let cur = null;
    socket.on('yz:create', ({ name }, cb) => {
      const code = genCode(yzRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), total: 0, filled: 0 }] };
      yzRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitYZ(room);
    });
    socket.on('yz:join', ({ code, name }, cb) => {
      const r = yzRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), total: 0, filled: 0 });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitYZ(r);
    });
    socket.on('yz:start', () => {
      const r = yzRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      r.phase = 'playing';
      r.players.forEach(p => { p.total = 0; p.filled = 0; });
      yzNsp.to(r.code).emit('yz:reset');
      emitYZ(r);
    });
    socket.on('yz:update', ({ total, filled }) => {
      const r = yzRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players.find(x => x.id === socket.id); if (!p) return;
      p.total = Math.max(0, Math.min(500, Number(total) || 0));
      p.filled = Math.max(0, Math.min(13, Number(filled) || 0));
      emitYZ(r);
    });
    function leave() {
      if (!cur) return; const r = yzRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { yzRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitYZ(r);
    }
    socket.on('yz:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 14. 🔤 ORSZÁG-VÁROS VILLÁMKIADÁS (/orszagvaros)
  // ==========================================================================
  const ovNsp = io.of('/orszagvaros');
  const ovRooms = new Map();
  const OV_LETTERS = ['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','R','S','T','V','Z'];
  const OV_CATS = ['Ország', 'Város', 'Fiú név', 'Lány név', 'Állat', 'Növény', 'Tárgy'];

  function stopOVTimer(r) { if (r.timer) { clearInterval(r.timer); r.timer = null; } }

  function emitOV(room) {
    ovNsp.to(room.code).emit('ov:state', {
      code: room.code, phase: room.phase, round: room.round, letter: room.letter,
      timeLeft: room.timeLeft, cats: OV_CATS,
      results: room.phase === 'reveal' ? room.results : [],
      players: room.players.map(p => ({
        id: p.id, name: p.name, isHost: p.id === room.hostId, score: p.score, hasSent: Boolean(p.answers)
      }))
    });
  }

  function normOV(s) {
    return String(s || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function scoreOV(room) {
    stopOVTimer(room);
    const L = normOV(room.letter);
    const freq = OV_CATS.map(() => ({}));
    room.players.forEach(p => {
      const ans = p.answers || [];
      OV_CATS.forEach((_, i) => {
        const v = normOV(ans[i]);
        if (v && v.startsWith(L) && v.length >= 2) {
          freq[i][v] = (freq[i][v] || 0) + 1;
        }
      });
    });

    room.results = room.players.map(p => {
      const ans = p.answers || [];
      let roundPts = 0;
      const items = OV_CATS.map((_, i) => {
        const raw = String(ans[i] || '').trim().slice(0, 26);
        const v = normOV(raw);
        let pts = 0;
        if (v && v.startsWith(L) && v.length >= 2) {
          pts = freq[i][v] === 1 ? 10 : 5;
        }
        roundPts += pts;
        return { raw, pts };
      });
      p.score += roundPts;
      return { name: p.name, roundPts, items };
    }).sort((a, b) => b.roundPts - a.roundPts);

    room.phase = 'reveal';
    emitOV(room);
  }

  function startOVRound(room) {
    stopOVTimer(room);
    room.round++;
    room.letter = OV_LETTERS[Math.floor(Math.random() * OV_LETTERS.length)];
    room.timeLeft = room.roundSec || 60;
    room.phase = 'playing';
    room.results = [];
    room.players.forEach(p => { p.answers = null; });
    emitOV(room);
    room.timer = setInterval(() => {
      room.timeLeft--;
      if (room.timeLeft <= 0) scoreOV(room);
      else emitOV(room);
    }, 1000);
  }

  ovNsp.on('connection', socket => {
    let cur = null;
    socket.on('ov:create', ({ name }, cb) => {
      const code = genCode(ovRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', round: 0, letter: 'A', timeLeft: 60, timer: null, results: [], players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), score: 0, answers: null }] };
      ovRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitOV(room);
    });
    socket.on('ov:join', ({ code, name }, cb) => {
      const r = ovRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), score: 0, answers: null });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitOV(r);
    });
    socket.on('ov:start', ({ roundSec } = {}) => {
      const r = ovRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      if ([45, 60, 90].includes(Number(roundSec))) r.roundSec = Number(roundSec);
      startOVRound(r);
    });
    socket.on('ov:submit', ({ answers }) => {
      const r = ovRooms.get(cur); if (!r || r.phase !== 'playing') return;
      const p = r.players.find(x => x.id === socket.id); if (!p || p.answers) return;
      p.answers = Array.isArray(answers) ? answers.slice(0, 7) : [];
      if (r.players.every(x => x.answers !== null)) scoreOV(r); else emitOV(r);
    });
    socket.on('ov:force_next', () => {
      const r = ovRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      if (r.phase === 'playing') scoreOV(r);
      else if (r.phase === 'reveal') startOVRound(r);
    });
    function leave() {
      if (!cur) return; const r = ovRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { stopOVTimer(r); ovRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitOV(r);
    }
    socket.on('ov:leave', leave); socket.on('disconnect', leave);
  });

  // ==========================================================================
  // 15. 🎵 SLÁGER-IDŐVONAL / TIPPELD MEG AZ ÉVET (/timeline)
  // ==========================================================================
  const tlNsp = io.of('/timeline');
  const tlRooms = new Map();

  function emitTL(room) {
    tlNsp.to(room.code).emit('tl:state', {
      code: room.code, phase: room.phase, round: room.round, maxRounds: 10,
      event: room.event ? { title: room.event.title, year: room.phase === 'reveal' ? room.event.year : null } : null,
      lastMsg: room.lastMsg,
      players: room.players.map(p => ({
        id: p.id, name: p.name, isHost: p.id === room.hostId, score: p.score,
        hasGuessed: p.guess !== null, lastGuess: room.phase === 'reveal' ? p.guess : null, lastPts: p.lastPts || 0
      }))
    });
  }

  function nextTLRound(room) {
    if (room.round >= 10) {
      room.phase = 'gameover';
      const top = [...room.players].sort((a, b) => b.score - a.score);
      room.lastMsg = `🏆 IDŐVONAL BAJNOK: ${top[0]?.name} (${top[0]?.score} pont)!`;
      emitTL(room); return;
    }
    if (!room.deck.length) room.deck = shuffle(TIMELINE_EVENTS);
    room.round++;
    room.event = room.deck.pop();
    room.phase = 'guess';
    room.lastMsg = '';
    room.players.forEach(p => { p.guess = null; p.lastPts = 0; });
    emitTL(room);
  }

  function revealTL(room) {
    const y = room.event.year;
    room.players.forEach(p => {
      if (p.guess !== null) {
        const diff = Math.abs(p.guess - y);
        const pts = diff === 0 ? 10 : diff <= 1 ? 7 : diff <= 3 ? 4 : diff <= 6 ? 2 : 0;
        p.lastPts = pts;
        p.score += pts;
      }
    });
    room.lastMsg = `📅 A HELYES ÉVSZÁM: ${y}! (Telitalálat +10, ±1 év +7, ±3 év +4, ±6 év +2)`;
    room.phase = 'reveal';
    emitTL(room);
  }

  tlNsp.on('connection', socket => {
    let cur = null;
    socket.on('tl:create', ({ name }, cb) => {
      const code = genCode(tlRooms);
      const room = { code, hostId: socket.id, phase: 'lobby', round: 0, deck: shuffle(TIMELINE_EVENTS), event: null, lastMsg: '', players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), score: 0, guess: null, lastPts: 0 }] };
      tlRooms.set(code, room); cur = code; socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id }); emitTL(room);
    });
    socket.on('tl:join', ({ code, name }, cb) => {
      const r = tlRooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), score: 0, guess: null, lastPts: 0 });
      cur = r.code; socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id }); emitTL(r);
    });
    socket.on('tl:start', () => {
      const r = tlRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      r.round = 0; r.players.forEach(p => { p.score = 0; }); nextTLRound(r);
    });
    socket.on('tl:guess', ({ year }) => {
      const r = tlRooms.get(cur); if (!r || r.phase !== 'guess') return;
      const p = r.players.find(x => x.id === socket.id); if (!p || p.guess !== null) return;
      const y = Math.max(1950, Math.min(2026, Math.floor(Number(year) || 2000)));
      p.guess = y;
      if (r.players.every(x => x.guess !== null)) revealTL(r); else emitTL(r);
    });
    socket.on('tl:force_next', () => {
      const r = tlRooms.get(cur); if (!r || r.hostId !== socket.id) return;
      if (r.phase === 'guess') revealTL(r);
      else if (r.phase === 'reveal') nextTLRound(r);
    });
    function leave() {
      if (!cur) return; const r = tlRooms.get(cur); socket.leave(cur); cur = null; if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) { tlRooms.delete(r.code); return; }
      if (typeof r.turnIdx === 'number') r.turnIdx = r.turnIdx % r.players.length;
      if (r.hostId === socket.id) r.hostId = r.players[0].id; emitTL(r);
    }
    socket.on('tl:leave', leave); socket.on('disconnect', leave);
  });
};
