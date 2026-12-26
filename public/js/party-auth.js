/* ============================================================================
 * PARTYBOX Shared Auth, Telemetry & Universal 1-Player Bot Mode Helper
 * - Google Sign-In + optional Guest play across all 40 games
 * - Automatic Open & Playtime tracking for Popularity Ranking
 * - Universal "🤖 1 JÁTÉKOS PRÓBA (BOTOKKAL)" mode on all multiplayer games!
 * ============================================================================ */
(function () {
  const TOKEN_KEY = 'kvizbox_auth_token';
  const NAME_KEY = 'kvizbox_player_name';
  const PIC_KEY = 'kvizbox_auth_picture';
  const GOOGLE_KEY = 'kvizbox_auth_is_google';
  const AVATAR_KEY = 'partybox_avatar_emoji';
  const AVATARS = ['🦊', '🦁', '👽', '🦄', '🦖', '👑', '🍺', '🔥', '😎', '🐼', '🐙', '🤖'];

  const INPUT_SELECTORS = [
    '#in-name',
    '#act-input-name',
    '#pk-input-name',
    '#rm-input-name',
    '#input-player-name'
  ];

  function getGameId() {
    const m = location.pathname.match(/\/([a-z0-9_-]+)\.html$/i);
    return m ? m[1].toLowerCase() : null;
  }

  // ==================== 1. PLAYTIME & OPEN TELEMETRY ====================
  function initTelemetry() {
    const gameId = getGameId();
    if (!gameId || gameId === 'index') return;
    fetch('/api/games/open', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId })
    }).catch(() => {});

    let lastFlush = Date.now();
    function flushTime(useBeacon) {
      const now = Date.now();
      const secs = Math.floor((now - lastFlush) / 1000);
      if (secs < 3) return;
      lastFlush = now;
      const payload = JSON.stringify({ gameId, seconds: Math.min(300, secs) });
      if (useBeacon && navigator.sendBeacon) {
        navigator.sendBeacon('/api/games/time', new Blob([payload], { type: 'application/json' }));
      } else {
        fetch('/api/games/time', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload
        }).catch(() => {});
      }
    }

    setInterval(() => {
      if (document.visibilityState === 'visible') flushTime(false);
      else lastFlush = Date.now();
    }, 30000);
    window.addEventListener('pagehide', () => flushTime(true));
  }

  // ==================== 2. AUTH & AUTO-NAME ====================
  function getStored() {
    return {
      token: localStorage.getItem(TOKEN_KEY) || '',
      name: (localStorage.getItem(NAME_KEY) || '').trim(),
      picture: localStorage.getItem(PIC_KEY) || '',
      avatar: localStorage.getItem(AVATAR_KEY) || '🦊',
      isGoogle: localStorage.getItem(GOOGLE_KEY) === '1'
    };
  }

  function saveAvatar(emoji) {
    if (emoji) localStorage.setItem(AVATAR_KEY, emoji);
  }

  function saveGoogleUser(token, user) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    const shortName = String(user?.name || 'Játékos').trim().slice(0, 18);
    localStorage.setItem(NAME_KEY, shortName);
    if (user?.picture) localStorage.setItem(PIC_KEY, user.picture);
    else localStorage.removeItem(PIC_KEY);
    localStorage.setItem(GOOGLE_KEY, '1');
  }

  function saveGuestName(name) {
    const clean = String(name || '').trim().slice(0, 18);
    if (clean) localStorage.setItem(NAME_KEY, clean);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(PIC_KEY);
    localStorage.removeItem(GOOGLE_KEY);
    localStorage.removeItem(NAME_KEY);
  }

  async function verifySession() {
    const st = getStored();
    if (!st.token) return st;
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: 'Bearer ' + st.token }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.user) {
          saveGoogleUser(st.token, data.user);
          return getStored();
        }
      } else if (res.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(GOOGLE_KEY);
        localStorage.removeItem(PIC_KEY);
      }
    } catch { /* ignore */ }
    return getStored();
  }

  async function exchangeGoogleCredential(credential) {
    const localBest = Number(localStorage.getItem('kvizbox_solo_best') || 0);
    const res = await fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential, localBestScore: localBest })
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Sikertelen Google bejelentkezés.');
    saveGoogleUser(data.token, data.user);
    return data;
  }

  function loadGsiScript() {
    return new Promise(resolve => {
      if (window.google?.accounts?.id) return resolve(true);
      const existing = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
      if (existing) {
        const check = setInterval(() => {
          if (window.google?.accounts?.id) { clearInterval(check); resolve(true); }
        }, 250);
        setTimeout(() => { clearInterval(check); resolve(Boolean(window.google?.accounts?.id)); }, 6000);
        return;
      }
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.defer = true;
      s.onload = () => {
        const check = setInterval(() => {
          if (window.google?.accounts?.id) { clearInterval(check); resolve(true); }
        }, 200);
        setTimeout(() => { clearInterval(check); resolve(Boolean(window.google?.accounts?.id)); }, 5000);
      };
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  async function renderGoogleButton(containerEl, onSuccess, onError) {
    if (!containerEl) return false;
    try {
      const cfgRes = await fetch('/api/auth/config');
      const cfg = await cfgRes.json();
      if (!cfg.googleClientId) return false;
      const loaded = await loadGsiScript();
      if (!loaded || !window.google?.accounts?.id) return false;

      window.google.accounts.id.initialize({
        client_id: cfg.googleClientId,
        callback: async resp => {
          if (!resp?.credential) return;
          try {
            const data = await exchangeGoogleCredential(resp.credential);
            if (onSuccess) onSuccess(data);
          } catch (err) {
            if (onError) onError(err.message);
          }
        }
      });
      containerEl.innerHTML = '';
      window.google.accounts.id.renderButton(containerEl, {
        theme: 'filled_black',
        size: 'medium',
        shape: 'pill',
        text: 'signin_with',
        locale: 'hu'
      });
      return true;
    } catch {
      return false;
    }
  }

  // ==================== 3. UNIVERSAL 1-PLAYER SOLO BOT MODE ====================
  const BOT_NAMES = ['🤖 Béla', '🤖 Kata', '🤖 Peti', '🤖 Laci', '🤖 Anna'];
  let botSpeedMult = 1; // 1.6 = slow, 1 = normal, 0.45 = fast
  let customBotCount = null;
  let botSeq = 0;
  const BOT_LINES = [
    'Elbújok a hűtő mögé és várom a csodát!',
    'Megpróbálok alkudni velük egy hideg lángossal.',
    'Úgy teszek, mintha csak takarítani jöttem volna.',
    'Felhívom a szomszédot, hátha tud egy jó kifogást!',
    'Elkezdek hangosan karaokézni, attól mindenki elmenekül.'
  ];
  const rand = arr => arr[Math.floor(Math.random() * arr.length)];
  const activeBots = [];

  // Map gameId -> { nsp, joinEv, stateEv, count, codeEl, createBtn }
  const SOLO_CONFIG = {
    bingo:       { nsp: '/bingo',       joinEv: 'bingo:join', stateEv: 'bingo:state', count: 2 },
    majority:    { nsp: '/majority',    joinEv: 'maj:join',   stateEv: 'maj:state',   count: 3 },
    spy:         { nsp: '/spy',         joinEv: 'spy:join',   stateEv: 'spy:state',   count: 3 },
    bluff:       { nsp: '/bluff',       joinEv: 'bluff:join', stateEv: 'bluff:state', count: 2 },
    chain:       { nsp: '/chain',       joinEv: 'chain:join', stateEv: 'chain:state', count: 2 },
    mostlikely:  { nsp: '/mostlikely',  joinEv: 'ml:join',    stateEv: 'ml:state',    count: 3 },
    bomb:        { nsp: '/bomb',        joinEv: 'bomb:join',  stateEv: 'bomb:state',  count: 2 },
    honfoglalo:  { nsp: '/honfoglalo',  joinEv: 'hf:join',    stateEv: 'hf:state',    count: 2 },
    badchoices:  { nsp: '/badchoices',  joinEv: 'bc:join',    stateEv: 'bc:state',    count: 2 },
    dumbdeath:   { nsp: '/dumbdeath',   joinEv: 'dd:join',    stateEv: 'dd:state',    count: 2 },
    mutyi:       { nsp: '/mutyi',       joinEv: 'mt:join',    stateEv: 'mt:state',    count: 2 },
    chaos:       { nsp: '/chaos',       joinEv: 'ch:join',    stateEv: 'ch:state',    count: 2 },
    mafia:       { nsp: '/mafia',       joinEv: 'mf:join',    stateEv: 'mf:state',    count: 3 },
    truth:       { nsp: '/truth',       joinEv: 'tr:join',    stateEv: 'tr:state',    count: 2 },
    meme:        { nsp: '/meme',        joinEv: 'mm:join',    stateEv: 'mm:state',    count: 2 },
    cah:         { nsp: '/cah',         joinEv: 'cah:join',   stateEv: 'cah:state',   count: 2 },
    tabu:        { nsp: '/tabu',        joinEv: 'tb:join',    stateEv: 'tb:state',    count: 2 },
    chameleon:   { nsp: '/chameleon',   joinEv: 'cm:join',    stateEv: 'cm:state',    count: 2 },
    wavelength:  { nsp: '/wavelength',  joinEv: 'wl:join',    stateEv: 'wl:state',    count: 2 },
    quiplash:    { nsp: '/quiplash',    joinEv: 'qp:join',    stateEv: 'qp:state',    count: 2 },
    codenames:   { nsp: '/codenames',   joinEv: 'cn:join',    stateEv: 'cn:state',    count: 3 },
    kittens:     { nsp: '/kittens',     joinEv: 'ek:join',    stateEv: 'ek:state',    count: 2 },
    perudo:      { nsp: '/perudo',      joinEv: 'pr:join',    stateEv: 'pr:state',    count: 2 },
    saboteur:    { nsp: '/saboteur',    joinEv: 'sb:join',    stateEv: 'sb:state',    count: 3 },
    auction:     { nsp: '/auction',     joinEv: 'au:join',    stateEv: 'au:state',    count: 2 },
    uno:         { nsp: '/uno',         joinEv: 'uno:join',   stateEv: 'uno:state',   count: 2 },
    yahtzee:     { nsp: '/yahtzee',     joinEv: 'yz:join',    stateEv: 'yz:state',    count: 2 },
    orszagvaros: { nsp: '/orszagvaros', joinEv: 'ov:join',    stateEv: 'ov:state',    count: 2 },
    timeline:    { nsp: '/timeline',    joinEv: 'tl:join',    stateEv: 'tl:state',    count: 2 },
    monopoly:    { nsp: '/monopoly',    joinEv: 'mn:join',    stateEv: 'mn:state',    count: 2 },
    catan:       { nsp: '/catan',       joinEv: 'ct:join',    stateEv: 'ct:state',    count: 2 },
    ttr:         { nsp: '/ttr',         joinEv: 'ttr:join',   stateEv: 'ttr:state',   count: 2 },
    risk:        { nsp: '/risk',        joinEv: 'rk:join',    stateEv: 'rk:state',    count: 2 },
    bang:        { nsp: '/bang',        joinEv: 'bg:join',    stateEv: 'bg:state',    count: 3 },
    tokyo:       { nsp: '/tokyo',       joinEv: 'tk:join',    stateEv: 'tk:state',    count: 2 },
    battleship:  { nsp: '/battleship',  joinEv: 'bs:join',    stateEv: 'bs:state',    count: 1 },
    ludo:        { nsp: '/ludo',        joinEv: 'ld:join',    stateEv: 'ld:state',    count: 2 },
    cluedo:      { nsp: '/cluedo',      joinEv: 'cl:join',    stateEv: 'cl:state',    count: 2 },
    scrabble:    { nsp: '/scrabble',    joinEv: 'sc:join',    stateEv: 'sc:state',    count: 1 },
    chess:       { nsp: '/chess',       joinEv: 'chs:join',   stateEv: 'chs:state',   count: 1 },
    connect4:    { nsp: '/connect4',    joinEv: 'c4:join',    stateEv: 'c4:state',    count: 1 },
    mastermind:  { nsp: '/mastermind',  joinEv: 'mm2:join',   stateEv: 'mm2:state',   count: 2 },
    splendor:    { nsp: '/splendor',    joinEv: 'sp:join',    stateEv: 'sp:state',    count: 2 },
    azul:        { nsp: '/azul',        joinEv: 'az:join',    stateEv: 'az:state',    count: 2 },
    carcassonne: { nsp: '/carcassonne', joinEv: 'cc:join',    stateEv: 'cc:state',    count: 2 },
    dobble:      { nsp: '/dobble',      joinEv: 'db:join',    stateEv: 'db:state',    count: 2 },
    blackjack:   { nsp: '/blackjack',   joinEv: 'bj:join',    stateEv: 'bj:state',    count: 2 },
    farao:       { nsp: '/farao',       joinEv: 'fr:join',    stateEv: 'fr:state',    count: 2 },
    activity:    { nsp: '/activity',    joinEv: 'act:join',   stateEv: 'act:state',   count: 3, codeEl: '#act-lobby-code', createBtn: '#act-btn-create' },
    poker:       { nsp: '/poker',       joinEv: 'poker:join', stateEv: 'poker:state', count: 2, codeEl: '#pk-lobby-code',  createBtn: '#pk-btn-create' },
    rummy:       { nsp: '/rummy',       joinEv: 'rummy:join', stateEv: 'rummy:state', count: 1, codeEl: '#rm-lobby-code',  createBtn: '#rm-btn-create' }
  };

  function attachBotBrain(gameId, sock, botId) {
    let busy = false;
    let lastKey = '';
    const act = (key, fn, delay = 1100) => {
      if (busy || lastKey === key) return;
      lastKey = key;
      busy = true;
      const ms = Math.max(250, Math.round((delay + Math.floor(Math.random() * 450)) * botSpeedMult));
      setTimeout(() => { busy = false; try { fn(); } catch {} }, ms);
    };

    const cfg = SOLO_CONFIG[gameId];
    if (!cfg) return;

    let botRummyHand = [];
    if (gameId === 'rummy') {
      sock.on('rummy:hand', d => { botRummyHand = d?.hand || []; });
    }

    sock.on(cfg.stateEv, st => {
      if (!st || st.phase === 'lobby' || st.phase === 'gameover') return;
      const me = (st.players || []).find(p => p.id === botId);
      const k = `${st.phase}-${st.round || 0}-${st.turnId || ''}-${st.holderId || ''}-${st.dayNum || 0}-${st.subPhase || ''}`;

      // Crowd / Voting / Writing games
      if (gameId === 'majority' && st.phase === 'voting' && !me?.hasVoted)
        act(k, () => sock.emit('maj:vote', { idx: Math.floor(Math.random() * 4) }));
      else if (gameId === 'mostlikely' && st.phase === 'voting' && !me?.hasVoted)
        act(k, () => sock.emit('ml:vote', { targetId: rand(st.players).id }));
      else if (gameId === 'spy' && st.phase === 'voting' && !me?.hasVoted)
        act(k, () => sock.emit('spy:vote', { targetId: rand(st.players).id }));
      else if (gameId === 'bomb' && st.phase === 'playing' && st.holderId === botId)
        act(k + Math.random(), () => sock.emit('bomb:pass'), 1300);
      else if (gameId === 'bluff' && st.phase === 'write' && !me?.hasSubmitted)
        act(k, () => sock.emit('bluff:submit', { text: rand(BOT_LINES).slice(0, 60) }));
      else if (gameId === 'bluff' && st.phase === 'vote' && !me?.hasVoted && st.options?.length)
        act(k, () => sock.emit('bluff:vote', { optionId: rand(st.options).id }));
      else if (gameId === 'honfoglalo') {
        if ((st.phase === 'expand_q' || st.phase === 'battle_tiebreak') && !me?.hasAnswered)
          act(k, () => sock.emit('hf:submit_est', { value: Math.floor(Math.random() * 2000) }));
        else if (st.phase === 'expand_pick' && me?.team === st.pickTeam && st.validTargets?.length)
          act(k + st.validTargets.length, () => sock.emit('hf:pick_county', { countyId: rand(st.validTargets) }));
        else if (st.phase === 'battle_select' && me?.team === st.attackerTeam && st.validTargets?.length)
          act(k, () => sock.emit('hf:pick_county', { countyId: rand(st.validTargets) }));
        else if (st.phase === 'battle_quiz' && !me?.hasAnswered && (me?.team === st.attackerTeam || me?.team === st.defenderTeam))
          act(k, () => sock.emit('hf:submit_quiz', { choice: Math.random() < 0.5 ? 'red' : 'blue' }));
      }
      else if (gameId === 'badchoices') {
        if (st.phase === 'choose' && st.questionerId === botId) {
          const others = st.players.filter(p => p.id !== botId);
          if (others.length) act(k, () => sock.emit('bc:ask', { cardIdx: 0, targetId: rand(others).id, isDouble: false }));
        } else if (st.phase === 'answer' && st.targetId === botId) {
          act(k, () => sock.emit('bc:answer', { answer: Math.random() < 0.55 ? 'yes' : 'no' }));
        } else if (st.phase === 'answer' && !me?.hasBet && st.targetId !== botId && st.questionerId !== botId) {
          act(k, () => sock.emit('bc:bet', { guess: Math.random() < 0.5 ? 'yes' : 'no' }));
        }
      }
      else if (gameId === 'dumbdeath') {
        if (st.phase === 'write' && me?.lives > 0 && !me?.hasWritten) act(k, () => sock.emit('dd:submit_plan', { text: rand(BOT_LINES) }));
        else if (st.phase === 'vote' && !me?.hasVoted && st.options?.length) act(k, () => sock.emit('dd:vote', { targetId: rand(st.options).id }));
      }
      else if (gameId === 'mutyi' && st.phase === 'choose' && !me?.hasChosen)
        act(k, () => sock.emit('mt:choose', { choice: rand(['mutyi', 'mutyi', 'snitch', 'clean']) }));
      else if (gameId === 'mafia') {
        const alive = st.players.filter(p => p.alive);
        if (st.phase === 'night' && me?.alive && !me?.hasActed && alive.length)
          act(k, () => sock.emit('mf:night_action', { targetId: rand(alive).id }));
        else if (st.phase === 'day' && me?.alive && !me?.hasVoted && alive.length)
          act(k, () => sock.emit('mf:vote', { targetId: rand(alive).id }));
      }
      else if (gameId === 'truth') {
        if (st.phase === 'story' && st.speakerId === botId) act(k, () => sock.emit('tr:open_vote'), 2000);
        else if (st.phase === 'voting' && st.speakerId !== botId && !me?.hasVoted)
          act(k, () => sock.emit('tr:vote', { vote: Math.random() < 0.5 ? 'truth' : 'lie' }));
      }
      else if (gameId === 'meme') {
        if (st.phase === 'write' && !me?.hasWritten) act(k, () => sock.emit('mm:submit', { text: rand(BOT_LINES) }));
        else if (st.phase === 'vote' && !me?.hasVoted) {
          const opts = (st.options || []).filter(o => o.id !== botId);
          if (opts.length) act(k, () => sock.emit('mm:vote', { targetId: rand(opts).id }));
        }
      }
      else if (gameId === 'cah') {
        if (st.phase === 'pick' && st.judgeId !== botId && !me?.hasPicked) act(k, () => sock.emit('cah:pick', { idx: 0 }));
        else if (st.phase === 'judge' && st.judgeId === botId && st.submissions?.length)
          act(k, () => sock.emit('cah:judge_pick', { targetId: rand(st.submissions).id }));
      }
      else if (gameId === 'chameleon') {
        if (st.phase === 'vote' && !me?.hasVoted) act(k, () => sock.emit('cm:vote', { targetId: rand(st.players).id }));
        else if (st.phase === 'guess' && st.chameleonId === botId && st.grid?.words?.length)
          act(k, () => sock.emit('cm:guess', { word: rand(st.grid.words) }));
      }
      else if (gameId === 'wavelength' && st.phase === 'clue' && st.psychicId === botId)
        act(k, () => sock.emit('wl:send_clue', { clue: 'Pezsgő szilveszterkor' }));
      else if (gameId === 'quiplash') {
        if (st.phase === 'write' && me?.isDuelist && !me?.hasWritten) act(k, () => sock.emit('qp:submit', { text: rand(BOT_LINES) }));
        else if (st.phase === 'vote' && !me?.isDuelist && !me?.hasVoted) act(k, () => sock.emit('qp:vote', { side: Math.random() < 0.5 ? 'a' : 'b' }));
      }
      else if (gameId === 'kittens' && st.phase === 'playing' && st.turnId === botId)
        act(k + st.deckCount, () => sock.emit('ek:draw'), 1200);
      else if (gameId === 'perudo' && st.phase === 'playing' && st.turnId === botId) {
        act(k + (st.bid?.count || 0), () => {
          if (st.bid && Math.random() < 0.4) sock.emit('pr:call');
          else sock.emit('pr:bid', { count: (st.bid?.count || 1) + 1, face: Math.floor(Math.random() * 5) + 2 });
        });
      }
      else if (gameId === 'saboteur') {
        if (st.phase === 'nominate' && st.presId === botId) {
          const others = st.players.filter(p => p.id !== botId);
          if (others.length) act(k, () => sock.emit('sb:nominate', { targetId: rand(others).id }));
        } else if (st.phase === 'vote' && !me?.hasVoted) act(k, () => sock.emit('sb:vote', { yes: Math.random() < 0.7 }));
        else if (st.phase === 'enact' && st.chanId === botId) act(k, () => sock.emit('sb:enact', { idx: 0 }));
      }
      else if (gameId === 'auction' && st.phase === 'bid' && !me?.hasBid)
        act(k, () => sock.emit('au:bid', { amount: Math.min(me?.money || 0, Math.floor(Math.random() * 22)) }));
      else if (gameId === 'uno' && st.phase === 'playing' && st.turnId === botId) {
        act(k + (st.hand?.length || 0) + (st.top?.val || ''), () => {
          const idx = (st.hand || []).findIndex(c => c.color === 'wild' || c.color === st.activeColor || c.val === st.top?.val);
          if (idx >= 0) sock.emit('uno:play', { idx, chosenColor: rand(['red', 'blue', 'green', 'yellow']) });
          else sock.emit('uno:draw');
        }, 1200);
      }
      else if (gameId === 'orszagvaros' && st.phase === 'playing' && !me?.hasSent)
        act(k, () => sock.emit('ov:submit', { answers: Array(7).fill(st.letter + 'bot') }), 2500);
      else if (gameId === 'timeline' && st.phase === 'guess' && !me?.hasGuessed)
        act(k, () => sock.emit('tl:guess', { year: 1975 + Math.floor(Math.random() * 48) }));
      else if (gameId === 'monopoly' && st.phase === 'playing' && st.turnId === botId) {
        if (!st.hasRolled) act(k + 'r', () => sock.emit('mn:roll'), 1000);
        else act(k + 'e', () => { sock.emit('mn:buy'); setTimeout(() => sock.emit('mn:end_turn'), 500); }, 1100);
      }
      else if (gameId === 'catan' && st.phase === 'playing' && st.turnId === botId) {
        if (!st.hasRolled) act(k + 'r', () => sock.emit('ct:roll'), 1000);
        else act(k + 'e', () => sock.emit('ct:end_turn'), 1200);
      }
      else if (gameId === 'ttr' && st.phase === 'playing' && st.turnId === botId)
        act(k + Math.random(), () => sock.emit('ttr:draw'), 1100);
      else if (gameId === 'risk' && st.phase === 'playing' && st.turnId === botId) {
        if (st.subPhase === 'deploy') {
          const mine = Object.values(st.map || {}).find(t => t.ownerId === botId);
          if (mine) act(k + st.reinforcements, () => sock.emit('rk:deploy', { terrId: mine.id }), 600);
        } else {
          act(k + 'end', () => sock.emit('rk:end_turn'), 1000);
        }
      }
      else if (gameId === 'bang' && st.phase === 'playing' && st.turnId === botId)
        act(k + Math.random(), () => sock.emit('bg:end_turn'), 1300);
      else if (gameId === 'tokyo' && st.phase === 'playing' && st.turnId === botId) {
        if (st.rollsLeft === 3) act(k + 'r', () => sock.emit('tk:roll'), 900);
        else act(k + 'res', () => sock.emit('tk:resolve'), 1100);
      }
      else if (gameId === 'battleship' && st.phase === 'playing' && st.turnId === botId) {
        if (!sock._fired) sock._fired = new Set();
        act(k + Math.random(), () => {
          const untried = [];
          for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
            const key = `${r}-${c}`;
            if (!sock._fired.has(key)) untried.push([r, c, key]);
          }
          if (!untried.length) return;
          const [r, c, key] = rand(untried);
          sock._fired.add(key);
          sock.emit('bs:fire', { r, c, weapon: 'normal' });
        }, 900);
      }
      else if (gameId === 'poker' && st.phase && st.phase !== 'lobby' && st.phase !== 'showdown' && st.turnPlayerId === botId) {
        act(k + (st.pot || 0) + (st.phase || '') + (st.currentBet || 0), () => sock.emit('poker:action', { action: 'call' }), 1100);
      }
      else if (gameId === 'rummy' && st.phase === 'playing' && st.turnPlayerId === botId) {
        act(k + (st.turnStep || '') + Math.random(), () => {
          if (st.turnStep === 'draw') sock.emit('rummy:draw', { source: 'stock' });
          else if (botRummyHand.length) sock.emit('rummy:discard', { cardUid: botRummyHand[0].uid });
        }, 1100);
      }
      else if (gameId === 'chain' && st.phase === 'playing' && !me?.hasSubmitted) {
        act(k + (st.step || 0), () => {
          if (st.step % 2 === 0) sock.emit('chain:submit', { data: rand(BOT_LINES).slice(0, 50) });
          else sock.emit('chain:submit', { data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==' });
        }, 1200);
      }
      else if (gameId === 'ludo' && st.phase === 'playing' && st.turnId === botId) {
        if (!st.hasRolled) act(k + 'r', () => sock.emit('ld:roll'), 900);
        else {
          const pi = (me?.pieces || []).findIndex(s => (s === -1 && st.dice === 6) || (s >= 0 && s < 40 && s + st.dice <= 40));
          if (pi >= 0) act(k + 'm' + st.dice, () => sock.emit('ld:move', { pieceIdx: pi }), 900);
        }
      }
      else if (gameId === 'cluedo' && st.phase === 'playing' && st.turnId === botId && st.suspects) {
        act(k + Math.random(), () => sock.emit('cl:suggest', { s: rand(st.suspects), w: rand(st.weapons), r: rand(st.rooms) }), 1200);
      }
      else if (gameId === 'scrabble' && st.phase === 'playing' && st.turnId === botId) {
        act(k + Math.random(), () => sock.emit('sc:pass'), 1100);
      }
      else if (gameId === 'connect4' && st.phase === 'playing' && st.turnId === botId) {
        act(k + Math.random(), () => {
          const valid = [0,1,2,3,4,5,6].filter(c => st.grid[0][c] === 0);
          if (!valid.length) return;
          // Smart C4 bot: check winning move or block opponent
          const simWin = (col, color) => {
            let row = -1;
            for (let rr = 5; rr >= 0; rr--) if (st.grid[rr][col] === 0) { row = rr; break; }
            if (row < 0) return false;
            const g = st.grid.map(r => [...r]); g[row][col] = color;
            const dirs = [[0,1],[1,0],[1,1],[1,-1]];
            for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) if (g[r][c] === color)
              for (const [dr, dc] of dirs) if ([1,2,3].every(t => g[r+dr*t]?.[c+dc*t] === color)) return true;
            return false;
          };
          const myCol = me?.color || 2, oppCol = myCol === 1 ? 2 : 1;
          const winMove = valid.find(c => simWin(c, myCol));
          const blkMove = valid.find(c => simWin(c, oppCol));
          sock.emit('c4:drop', { col: winMove ?? blkMove ?? (valid.includes(3) ? 3 : rand(valid)) });
        }, 850);
      }
      else if (gameId === 'chess' && st.phase === 'playing' && me && st.turn === me.color) {
        act(k + Math.random(), () => {
          // Smart Chess bot: generate ALL legal moves & prefer captures!
          const b = st.board, col = me.color, moves = [];
          const clear = (r1, c1, r2, c2) => {
            const sr = Math.sign(r2 - r1), sc = Math.sign(c2 - c1);
            let r = r1 + sr, c = c1 + sc;
            while (r !== r2 || c !== c2) { if (b[r][c]) return false; r += sr; c += sc; }
            return true;
          };
          for (let r1 = 0; r1 < 8; r1++) for (let c1 = 0; c1 < 8; c1++) {
            const p = b[r1][c1]; if (!p || p[0] !== col) continue;
            const t = p[1];
            for (let r2 = 0; r2 < 8; r2++) for (let c2 = 0; c2 < 8; c2++) {
              if (r1 === r2 && c1 === c2) continue;
              const dst = b[r2][c2]; if (dst && dst[0] === col) continue;
              const dr = r2 - r1, dc = c2 - c1, adr = Math.abs(dr), adc = Math.abs(dc);
              let ok = false;
              if (t === 'P') {
                const dir = col === 'w' ? -1 : 1, sr = col === 'w' ? 6 : 1;
                if (dc === 0 && dr === dir && !dst) ok = true;
                else if (dc === 0 && r1 === sr && dr === 2*dir && !dst && !b[r1+dir][c1]) ok = true;
                else if (adc === 1 && dr === dir && dst) ok = true;
              } else if (t === 'R') ok = (dr === 0 || dc === 0) && clear(r1,c1,r2,c2);
              else if (t === 'B') ok = adr === adc && clear(r1,c1,r2,c2);
              else if (t === 'Q') ok = (dr === 0 || dc === 0 || adr === adc) && clear(r1,c1,r2,c2);
              else if (t === 'N') ok = (adr === 2 && adc === 1) || (adr === 1 && adc === 2);
              else if (t === 'K') ok = adr <= 1 && adc <= 1;
              if (ok) moves.push({ r1, c1, r2, c2, cap: Boolean(dst) });
            }
          }
          if (!moves.length) return;
          const caps = moves.filter(m => m.cap);
          const pick = caps.length ? rand(caps) : rand(moves);
          sock.emit('chs:move', pick);
        }, 1000);
      }
      else if (gameId === 'splendor' && st.phase === 'playing' && st.turnId === botId) {
        act(k + Math.random(), () => {
          const avail = Object.keys(st.bank || {}).filter(g => st.bank[g] > 0).slice(0, 3);
          if (avail.length) sock.emit('sp:take', { gems: avail });
        }, 1100);
      }
      else if (gameId === 'azul' && st.phase === 'playing' && st.turnId === botId) {
        act(k + Math.random(), () => {
          const fi = (st.factories || []).findIndex(f => f.length > 0);
          if (fi >= 0) sock.emit('az:pick', { source: fi, color: st.factories[fi][0] });
          else if (st.center?.length) sock.emit('az:pick', { source: 'center', color: st.center[0] });
        }, 1000);
      }
      else if (gameId === 'carcassonne' && st.phase === 'playing' && st.turnId === botId) {
        act(k + st.tilesLeft, () => {
          for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
            if (!st.board[r][c] && [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].some(([y,x]) => st.board[y]?.[x])) {
              sock.emit('cc:place', { r, c }); return;
            }
          }
        }, 1000);
      }
      else if (gameId === 'blackjack' && st.phase === 'playing' && me && !me.done) {
        act(k + me.val, () => sock.emit('bj:action', { type: me.val < 16 ? 'hit' : 'stand' }), 900);
      }
      else if (gameId === 'farao' && st.phase === 'playing' && st.turnId === botId) {
        act(k + (st.hand?.length || 0), () => {
          const idx = (st.hand || []).findIndex(c => c.rank === 'Felső' || c.suit === st.activeSuit || c.rank === st.top?.rank);
          if (idx >= 0) sock.emit('fr:play', { idx, chosenSuit: rand(['piros','zold','makk','tok']) });
          else sock.emit('fr:draw');
        }, 1100);
      }
      else if (gameId === 'chaos' && st.phase === 'playing' && me && me.team === st.activeTeam) {
        act(k + (st.challenge || ''), () => sock.emit('ch:pass'), 3200);
      }
      else if (gameId === 'yahtzee' && st.phase === 'playing' && me && (me.filled || 0) < 13) {
        act(k + (me.filled || 0), () => {
          const filled = (me.filled || 0) + 1;
          const total = (me.total || 0) + 8 + Math.floor(Math.random() * 20);
          sock.emit('yz:update', { total, filled });
        }, 4200);
      }
    });
  }

  function showBotToast(msg) {
    let t = document.getElementById('pa-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'pa-toast';
      t.className = 'pa-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.remove('show'), 4200);
  }

  function spawnOneBot(gameId, code, onJoined) {
    const cfg = SOLO_CONFIG[gameId];
    if (!cfg || typeof window.io !== 'function') return;
    const botName = BOT_NAMES[(botSeq++) % BOT_NAMES.length];
    const botSock = window.io(cfg.nsp, { forceNew: true });
    activeBots.push(botSock);
    botSock.on('connect', () => {
      botSock.emit(cfg.joinEv, { code, name: botName }, res => {
        if (res?.ok) {
          attachBotBrain(gameId, botSock, res.playerId || botSock.id);
          if (onJoined) onJoined(true, botName);
        } else {
          try { botSock.disconnect(); } catch {}
          if (onJoined) onJoined(false, res?.error || 'A szoba megtelt!');
        }
      });
    });
  }

  function spawnSoloBots(gameId, code) {
    const cfg = SOLO_CONFIG[gameId];
    if (!cfg || typeof window.io !== 'function') return;
    while (activeBots.length) { try { activeBots.pop().disconnect(); } catch {} }
    botSeq = 0;

    const total = customBotCount || cfg.count;
    let joined = 0;
    for (let i = 0; i < total; i++) {
      spawnOneBot(gameId, code, ok => {
        if (ok) {
          joined++;
          if (joined === total) {
            showBotToast(`🤖 ${joined} bot csatlakozott — már indíthatod is a játékot!`);
          }
        }
      });
    }
  }

  function injectSoloButton() {
    const gameId = getGameId();
    const cfg = SOLO_CONFIG[gameId];
    if (!cfg) return;
    const createBtn = document.querySelector(cfg.createBtn || '#btn-create');
    if (!createBtn || document.getElementById('pa-btn-solo')) return;

    const btn = document.createElement('button');
    btn.id = 'pa-btn-solo';
    btn.type = 'button';
    btn.className = createBtn.className.replace(/pg-btn-\w+|act-btn-\w+|pk-btn-\w+|rm-btn-\w+/g, '') + ' pa-solo-btn';
    btn.textContent = '🤖 1 JÁTÉKOS PRÓBA (BOTOKKAL)';
    btn.onclick = () => {
      const input = findNameInput();
      if (input && !input.value.trim()) input.value = getStored().name || 'Játékos';
      createBtn.click();
      let tries = 0;
      const poll = setInterval(() => {
        tries++;
        const codeEl = document.querySelector(cfg.codeEl || '#lb-code');
        const code = codeEl ? codeEl.textContent.trim().toUpperCase() : '';
        if (/^[A-Z0-9]{4}$/.test(code)) {
          clearInterval(poll);
          spawnSoloBots(gameId, code);
        } else if (tries > 30) {
          clearInterval(poll);
        }
      }, 150);
    };
    createBtn.insertAdjacentElement('afterend', btn);

    // Compact bot speed & count selector bar right below solo button
    const optsBar = document.createElement('div');
    optsBar.className = 'pa-bot-opts';
    const isDuel = cfg.count === 1 && ['chess', 'connect4', 'battleship', 'scrabble'].includes(gameId);
    optsBar.innerHTML = `
      ${!isDuel ? `
        <label class="pa-opt-lbl">Botok:
          <select id="pa-bot-cnt" class="pa-opt-sel">
            <option value="${cfg.count}" selected>${cfg.count} bot (ajánlott)</option>
            ${cfg.count !== 1 ? '<option value="1">1 bot</option>' : ''}
            ${cfg.count !== 2 ? '<option value="2">2 bot</option>' : ''}
            ${cfg.count !== 3 ? '<option value="3">3 bot</option>' : ''}
            <option value="4">4 bot</option>
          </select>
        </label>` : ''}
      <label class="pa-opt-lbl">Tempó:
        <select id="pa-bot-spd" class="pa-opt-sel">
          <option value="1.6">🐢 Lassú</option>
          <option value="1" selected>⚡ Normál</option>
          <option value="0.42">🚀 Gyors</option>
        </select>
      </label>
    `;
    btn.insertAdjacentElement('afterend', optsBar);
    const cntSel = optsBar.querySelector('#pa-bot-cnt');
    if (cntSel) cntSel.onchange = () => { customBotCount = Number(cntSel.value) || cfg.count; };
    const spdSel = optsBar.querySelector('#pa-bot-spd');
    if (spdSel) spdSel.onchange = () => { botSpeedMult = Number(spdSel.value) || 1; };

    // Enhance Lobby: 1-click Copy Room Code + Invite Link + "+1 BOT" button
    const codeEl = document.querySelector(cfg.codeEl || '#lb-code');
    if (codeEl && !document.getElementById('pa-lobby-tools')) {
      codeEl.style.cursor = 'pointer';
      codeEl.title = 'Kattints a szobakód másolásához';
      codeEl.addEventListener('click', () => {
        const c = codeEl.textContent.trim().toUpperCase();
        if (!/^[A-Z0-9]{4}$/.test(c)) return;
        navigator.clipboard?.writeText(c).catch(() => {});
        showBotToast(`📋 Szobakód kimásolva: ${c}`);
      });
      const tools = document.createElement('div');
      tools.id = 'pa-lobby-tools';
      tools.className = 'pa-lobby-tools';
      tools.innerHTML = `
        <button type="button" class="pa-mini-btn" id="pa-copy-link">🔗 Meghívó link</button>
        <button type="button" class="pa-mini-btn pa-mini-bot" id="pa-add-bot">➕ +1 Bot</button>
      `;
      codeEl.insertAdjacentElement('afterend', tools);
      tools.querySelector('#pa-copy-link').onclick = () => {
        const c = codeEl.textContent.trim().toUpperCase();
        if (!/^[A-Z0-9]{4}$/.test(c)) return;
        const url = `${location.origin}${location.pathname}?room=${c}`;
        navigator.clipboard?.writeText(url).catch(() => {});
        showBotToast('🔗 Meghívó link vágólapra másolva!');
      };
      tools.querySelector('#pa-add-bot').onclick = () => {
        const c = codeEl.textContent.trim().toUpperCase();
        if (!/^[A-Z0-9]{4}$/.test(c)) return;
        spawnOneBot(gameId, c, (ok, info) => {
          showBotToast(ok ? `🤖 ${info} csatlakozott a szobához!` : `⚠️ ${info}`);
        });
      };
    }
  }

  // ==================== 4. UNIVERSAL IN-GAME "? SZABÁLY" BUTTON ====================
  function loadGuideScript() {
    return new Promise(resolve => {
      if (window.PARTYBOX_GUIDES) return resolve(true);
      const s = document.createElement('script');
      s.src = '/js/game-guide.js';
      s.onload = () => resolve(Boolean(window.PARTYBOX_GUIDES));
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  function injectInGameRulesButton() {
    const gameId = getGameId();
    if (!gameId || gameId === 'index' || document.getElementById('pa-rules-btn')) return;
    const hdr = document.querySelector('.pg-hdr, .act-header, .pk-header, .rm-header, header');
    if (!hdr) return;

    const btn = document.createElement('button');
    btn.id = 'pa-rules-btn';
    btn.type = 'button';
    btn.className = 'pa-rules-btn';
    btn.textContent = '📖 Szabály';
    btn.title = 'Játékleírás és szabályok';
    btn.onclick = async () => {
      await loadGuideScript();
      const g = window.PARTYBOX_GUIDES?.[gameId];
      if (!g) { showBotToast('📖 A játékszabály hamarosan elérhető!'); return; }
      let modal = document.getElementById('pa-rules-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'pa-rules-modal';
        modal.className = 'pa-rmodal-bg';
        modal.innerHTML = `
          <div class="pa-rmodal">
            <button type="button" class="pa-rmodal-x" aria-label="Bezárás">✕</button>
            <div class="pa-rmodal-grp"></div>
            <h3 class="pa-rmodal-title"></h3>
            <div class="pa-rmodal-pills"></div>
            <p class="pa-rmodal-sum"></p>
            <ul class="pa-rmodal-list"></ul>
            <div class="pa-rmodal-tip"></div>
          </div>`;
        modal.querySelector('.pa-rmodal-x').onclick = () => modal.classList.remove('open');
        modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
        document.body.appendChild(modal);
      }
      const brand = document.querySelector('.pg-brand, h1')?.textContent?.trim() || gameId.toUpperCase();
      modal.querySelector('.pa-rmodal-grp').textContent = g.group || 'PARTYBOX';
      modal.querySelector('.pa-rmodal-title').textContent = brand;
      modal.querySelector('.pa-rmodal-pills').innerHTML = `
        <span>👥 ${g.minP}–${g.maxP}${g.maxP >= 30 ? '+' : ''} fő</span>
        <span>⏱️ ${g.time}</span>
        <span>🎯 ${g.diff}</span>
      `;
      modal.querySelector('.pa-rmodal-sum').textContent = g.summary;
      modal.querySelector('.pa-rmodal-list').innerHTML = (g.rules || []).map(r => `<li>${r}</li>`).join('');
      modal.querySelector('.pa-rmodal-tip').textContent = `💡 Tipp: ${g.tip || 'Próbáld ki 1 játékos bot módban is!'}`;
      modal.classList.add('open');
    };

    const muteBtn = hdr.querySelector('#btn-mute, .pg-icon-btn');
    if (muteBtn) muteBtn.insertAdjacentElement('beforebegin', btn);
    else hdr.appendChild(btn);

    // Universal "🏆" Per-Game Leaderboard Button (ALL 62 games!)
    if (!document.getElementById('pa-lb-btn')) {
      const lbtn = document.createElement('button');
      lbtn.id = 'pa-lb-btn';
      lbtn.type = 'button';
      lbtn.className = 'pa-rules-btn';
      lbtn.style.marginLeft = '0';
      lbtn.style.borderColor = 'rgba(255,223,94,0.6)';
      lbtn.style.color = '#ffdf5e';
      lbtn.textContent = '🏆';
      lbtn.title = 'Játék ranglistája (Top 30)';
      lbtn.onclick = () => {
        const brand = document.querySelector('.pg-brand, .p-brand, .rm-brand, .pk-brand, .act-brand, h1')?.textContent?.trim() || gameId.toUpperCase();
        openGameLeaderboardModal(gameId, brand);
      };
      btn.insertAdjacentElement('afterend', lbtn);
    }

    // Universal "⚙️" Preferences Button (Theme, Font size, Animations, Vibration, Bot Speed)
    if (!document.getElementById('pa-prefs-btn')) {
      const pbtn = document.createElement('button');
      pbtn.id = 'pa-prefs-btn';
      pbtn.type = 'button';
      pbtn.className = 'pa-rules-btn';
      pbtn.style.marginLeft = '0';
      pbtn.textContent = '⚙️';
      pbtn.title = 'Játékbeállítások (Téma, Hang, Animációk)';
      pbtn.onclick = openPrefsModal;
      (document.getElementById('pa-lb-btn') || btn).insertAdjacentElement('afterend', pbtn);
    }
  }

  // ==================== UNIVERSAL PER-GAME LEADERBOARD (ALL 62 GAMES) ====================
  let lastAutoLbAt = 0;
  function getActivePlayerName() {
    const inp = findNameInput();
    const fromInput = inp && inp.value ? inp.value.trim() : '';
    return fromInput || (localStorage.getItem('kvizbox_player_name') || '').trim();
  }

  function extractVisibleScore() {
    try {
      const myName = getActivePlayerName().toLowerCase();
      // Look for active gameover/podium/score containers
      const activeScreen = document.querySelector('.p-screen.active, .pg-screen.active, .rm-screen.active, section.active') || document.body;
      const text = activeScreen.innerText || '';
      const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
      // Prefer a line containing the player's own name and a number (pt / Ft)
      if (myName) {
        const myLine = lines.find(l => l.toLowerCase().includes(myName) && /\d/.test(l));
        if (myLine) {
          const m = myLine.match(/(\d[\d\s.,]*)\s*(ft|pt|pont|gp|zseton|\$)/i);
          if (m) {
            const num = parseInt(m[1].replace(/[^\d]/g, ''), 10);
            if (!isNaN(num) && num > 0) return num;
          }
        }
      }
      // Fallback: first Ft or pt amount in active gameover view
      const mAny = text.match(/(\d[\d\s.,]*)\s*(ft|pt|pont)/i);
      if (mAny) {
        const num = parseInt(mAny[1].replace(/[^\d]/g, ''), 10);
        if (!isNaN(num) && num > 0) return num;
      }
    } catch {}
    return 0;
  }

  async function submitGameScore(gameId, score, won, silent = false) {
    const gid = String(gameId || getGameId() || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!gid || gid === 'index' || gid === 'host' || gid === 'tv') return null;
    const name = getActivePlayerName();
    if (!name) return null;
    try {
      const res = await fetch(`/api/game-leaderboard/${encodeURIComponent(gid)}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, score: Math.max(0, Math.floor(Number(score) || 0)), won: Boolean(won) })
      });
      const data = await res.json();
      if (data?.ok && !silent) showBotToast(`🏆 Eredmény elmentve (${name})!`);
      return data;
    } catch { return null; }
  }

  async function openGameLeaderboardModal(gameId, title) {
    const gid = String(gameId || getGameId() || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!gid) return;
    let modal = document.getElementById('pa-gamelb-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'pa-gamelb-modal';
      modal.className = 'pa-rmodal-bg';
      modal.innerHTML = `
        <div class="pa-rmodal">
          <button type="button" class="pa-rmodal-x" aria-label="Bezárás">✕</button>
          <div class="pa-rmodal-grp">🏆 JÁTÉK RANGLISTA (TOP 30)</div>
          <h3 class="pa-rmodal-title" id="pa-glb-title"></h3>
          <div id="pa-glb-admin-bar" style="display:none;justify-content:space-between;align-items:center;gap:8px;padding:7px 10px;border-radius:10px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.5);margin-top:8px;">
            <span style="font-size:0.76rem;font-weight:900;color:#fde68a;">👑 Admin ranglista szerkesztés aktív</span>
            <button id="pa-glb-clear-all" type="button" style="padding:4px 9px;border-radius:8px;border:1px solid rgba(239,68,68,0.6);background:rgba(239,68,68,0.22);color:#fca5a5;font-weight:800;font-size:0.74rem;cursor:pointer;">🗑️ Teljes törlés</button>
          </div>
          <div id="pa-glb-list" style="display:flex;flex-direction:column;gap:6px;max-height:46vh;overflow-y:auto;margin:10px 0 14px;"></div>
          <div style="border-top:1px solid rgba(255,255,255,0.12);padding-top:10px;">
            <div style="font-size:0.72rem;font-weight:800;color:#7dd3fc;margin-bottom:6px;">➕ EREDMÉNY / GYŐZELEM RÖGZÍTÉSE</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <input id="pa-glb-name" type="text" maxlength="22" placeholder="Neved..." style="flex:1 1 120px;padding:7px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.22);background:rgba(5,8,22,0.85);color:#fff;font-weight:700;font-size:0.82rem;" />
              <input id="pa-glb-score" type="number" min="0" placeholder="Pont / Ft" style="width:105px;padding:7px 10px;border-radius:10px;border:1px solid rgba(255,255,255,0.22);background:rgba(5,8,22,0.85);color:#fff;font-weight:700;font-size:0.82rem;" />
              <label style="display:flex;align-items:center;gap:4px;font-size:0.78rem;font-weight:800;color:#fde047;cursor:pointer;">
                <input id="pa-glb-won" type="checkbox" checked /> Nyertem
              </label>
              <button id="pa-glb-save" type="button" style="padding:7px 12px;border-radius:10px;border:none;background:linear-gradient(135deg,#ffdf5e,#d98e04);color:#1a0b00;font-weight:900;font-size:0.8rem;cursor:pointer;">💾 Mentés</button>
            </div>
          </div>
        </div>`;
      modal.querySelector('.pa-rmodal-x').onclick = () => modal.classList.remove('open');
      modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
      document.body.appendChild(modal);
    }

    const escH = s => String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    const myName = getActivePlayerName();
    modal.querySelector('#pa-glb-title').textContent = title || gid.toUpperCase();
    modal.querySelector('#pa-glb-name').value = myName;
    modal.querySelector('#pa-glb-score').value = '';
    const listEl = modal.querySelector('#pa-glb-list');
    const adminBar = modal.querySelector('#pa-glb-admin-bar');
    listEl.innerHTML = '<div style="text-align:center;opacity:0.7;padding:14px;">Ranglista betöltése...</div>';
    modal.classList.add('open');

    const adminTok = localStorage.getItem('kvizbox_admin_token') || sessionStorage.getItem('kvizbox_admin_token') || '';
    let isAdmin = false;
    if (adminTok) {
      try {
        const vr = await fetch('/api/admin/verify', { headers: { 'x-admin-token': adminTok } }).then(r => r.json());
        isAdmin = Boolean(vr?.ok);
      } catch {}
    }
    if (adminBar) adminBar.style.display = isAdmin ? 'flex' : 'none';

    let currentEntries = [];
    const notifyHub = () => window.dispatchEvent(new CustomEvent('partybox:lb_updated', { detail: { gameId: gid } }));

    const renderEntries = (entries) => {
      currentEntries = entries || [];
      if (!currentEntries.length) {
        listEl.innerHTML = '<div style="text-align:center;opacity:0.72;padding:16px;font-size:0.84rem;">Még nincs elmentett rekord ebben a játékban. Játssz egy kört, vagy rögzítsd az első eredményt lent! 🏆</div>';
        return;
      }
      const curName = (modal.querySelector('#pa-glb-name').value || myName).trim().toLowerCase();
      listEl.innerHTML = currentEntries.map((e, i) => {
        const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`;
        const isMe = curName && e.name.toLowerCase() === curName;
        const scoreTxt = e.bestScore > 0 ? `${e.bestScore.toLocaleString('hu-HU')} pt` : '';
        return `
          <div class="pa-cup-row" data-idx="${i}" style="${isMe ? 'border-color:#78d624;background:rgba(120,214,36,0.16);' : ''};gap:8px;">
            <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;"><strong>${medal}</strong> ${escH(e.name)}${isMe ? ' <span style="color:#bef264;font-size:0.7rem;">(Te)</span>' : ''}</span>
            <span style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
              <span style="color:#fde047;font-weight:900;font-size:0.82rem;">${scoreTxt ? scoreTxt + ' • ' : ''}🏆 ${e.wins} <span style="opacity:0.65;font-weight:700;">(${e.plays})</span></span>
              ${isAdmin ? `<button type="button" class="pa-glb-edit" data-idx="${i}" title="Szerkesztés" style="padding:3px 7px;border-radius:7px;border:1px solid rgba(56,189,248,0.5);background:rgba(56,189,248,0.15);color:#7dd3fc;cursor:pointer;font-size:0.74rem;">✏️</button>
              <button type="button" class="pa-glb-del" data-idx="${i}" title="Törlés" style="padding:3px 7px;border-radius:7px;border:1px solid rgba(239,68,68,0.5);background:rgba(239,68,68,0.18);color:#fca5a5;cursor:pointer;font-size:0.74rem;">🗑️</button>` : ''}
            </span>
          </div>`;
      }).join('');

      if (!isAdmin) return;

      listEl.querySelectorAll('.pa-glb-del').forEach(btn => {
        btn.onclick = async () => {
          const entry = currentEntries[Number(btn.dataset.idx)];
          if (!entry || !confirm(`Biztosan törlöd ${entry.name} eredményét ebből a ranglistából?`)) return;
          const res = await fetch(`/api/admin/game-leaderboard/${encodeURIComponent(gid)}/entry`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json', 'x-admin-token': adminTok },
            body: JSON.stringify({ name: entry.name })
          }).then(r => r.json()).catch(() => null);
          if (res?.ok) {
            renderEntries(res.entries || []);
            notifyHub();
            showBotToast('🗑️ Bejegyzés törölve!');
          }
        };
      });

      listEl.querySelectorAll('.pa-glb-edit').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.dataset.idx);
          const entry = currentEntries[idx];
          const row = listEl.querySelector(`.pa-cup-row[data-idx="${idx}"]`);
          if (!entry || !row) return;
          row.innerHTML = `
            <div style="display:flex;gap:5px;flex-wrap:wrap;width:100%;align-items:center;">
              <input class="pa-ed-n" value="${escH(entry.name)}" maxlength="22" style="flex:1 1 100px;padding:4px 7px;border-radius:7px;border:1px solid rgba(255,255,255,0.25);background:#0f172a;color:#fff;font-size:0.78rem;font-weight:700;" />
              <input class="pa-ed-s" type="number" min="0" value="${entry.bestScore}" title="Pont" style="width:76px;padding:4px 7px;border-radius:7px;border:1px solid rgba(255,255,255,0.25);background:#0f172a;color:#fff;font-size:0.78rem;" />
              <input class="pa-ed-w" type="number" min="0" value="${entry.wins}" title="Győzelem" style="width:52px;padding:4px 7px;border-radius:7px;border:1px solid rgba(255,255,255,0.25);background:#0f172a;color:#fff;font-size:0.78rem;" />
              <input class="pa-ed-p" type="number" min="0" value="${entry.plays}" title="Meccs" style="width:52px;padding:4px 7px;border-radius:7px;border:1px solid rgba(255,255,255,0.25);background:#0f172a;color:#fff;font-size:0.78rem;" />
              <button type="button" class="pa-ed-save" style="padding:4px 8px;border-radius:7px;border:none;background:#22c55e;color:#052e16;font-weight:900;cursor:pointer;font-size:0.76rem;">💾</button>
              <button type="button" class="pa-ed-cancel" style="padding:4px 8px;border-radius:7px;border:none;background:#475569;color:#fff;font-weight:800;cursor:pointer;font-size:0.76rem;">✕</button>
            </div>`;
          row.querySelector('.pa-ed-cancel').onclick = () => renderEntries(currentEntries);
          row.querySelector('.pa-ed-save').onclick = async () => {
            const newName = row.querySelector('.pa-ed-n').value.trim();
            if (!newName) return;
            const res = await fetch(`/api/admin/game-leaderboard/${encodeURIComponent(gid)}/entry`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', 'x-admin-token': adminTok },
              body: JSON.stringify({
                oldName: entry.name,
                name: newName,
                bestScore: Number(row.querySelector('.pa-ed-s').value) || 0,
                wins: Number(row.querySelector('.pa-ed-w').value) || 0,
                plays: Number(row.querySelector('.pa-ed-p').value) || 0
              })
            }).then(r => r.json()).catch(() => null);
            if (res?.ok) {
              renderEntries(res.entries || []);
              notifyHub();
              showBotToast('✅ Ranglista frissítve!');
            }
          };
        };
      });
    };

    if (adminBar) {
      modal.querySelector('#pa-glb-clear-all').onclick = async () => {
        if (!isAdmin || !confirm(`Biztosan törlöd a teljes ranglistát ennél a játéknál (${title || gid})?`)) return;
        const res = await fetch(`/api/admin/game-leaderboard/${encodeURIComponent(gid)}`, {
          method: 'DELETE',
          headers: { 'x-admin-token': adminTok }
        }).then(r => r.json()).catch(() => null);
        if (res?.ok) {
          renderEntries([]);
          notifyHub();
          showBotToast('🗑️ Teljes ranglista törölve!');
        }
      };
    }

    try {
      const r = await fetch(`/api/game-leaderboard/${encodeURIComponent(gid)}`);
      const d = await r.json();
      renderEntries(d.entries || []);
    } catch {
      listEl.innerHTML = '<div style="text-align:center;color:#fca5a5;">Nem sikerült betölteni a ranglistát.</div>';
    }

    modal.querySelector('#pa-glb-save').onclick = async () => {
      const n = modal.querySelector('#pa-glb-name').value.trim();
      if (!n) { showBotToast('Add meg a neved!'); return; }
      localStorage.setItem('kvizbox_player_name', n);
      const sc = Number(modal.querySelector('#pa-glb-score').value) || 0;
      const w = modal.querySelector('#pa-glb-won').checked;
      const res = await fetch(`/api/game-leaderboard/${encodeURIComponent(gid)}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: n, score: sc, won: w })
      }).then(r => r.json()).catch(() => null);
      if (res?.ok) {
        renderEntries(res.entries || []);
        notifyHub();
        modal.querySelector('#pa-glb-score').value = '';
        showBotToast('🏆 Eredmény elmentve a ranglistára!');
      }
    };
  }

  function hookAutoLeaderboardOnVictory() {
    const gid = getGameId();
    if (!gid || gid === 'index' || gid === 'host' || gid === 'tv' || gid === 'kviz') return;
    if (window.kvizSound && typeof window.kvizSound.victory === 'function' && !window.kvizSound._paLbHooked) {
      const orig = window.kvizSound.victory.bind(window.kvizSound);
      window.kvizSound.victory = (...args) => {
        const out = orig(...args);
        const now = Date.now();
        if (now - lastAutoLbAt > 15000) {
          lastAutoLbAt = now;
          setTimeout(() => {
            const sc = extractVisibleScore();
            submitGameScore(gid, sc, true, false);
          }, 450);
        }
        return out;
      };
      window.kvizSound._paLbHooked = true;
    }
  }

  window.PARTYBOX_LB = { open: openGameLeaderboardModal, submit: submitGameScore };

  const PREFS_KEY = 'partybox_user_prefs';
  function loadPrefs() {
    try { return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'); } catch { return {}; }
  }
  function applyPrefs(p) {
    const prefs = { theme: 'aurora', font: 'normal', motion: 'full', vibrate: true, botSpeed: 1, ...p };
    document.documentElement.dataset.pbTheme = prefs.theme;
    document.documentElement.dataset.pbFont = prefs.font;
    document.documentElement.dataset.pbMotion = prefs.motion;
    botSpeedMult = Number(prefs.botSpeed) || 1;
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {}
    return prefs;
  }

  function openPrefsModal() {
    let modal = document.getElementById('pa-prefs-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'pa-prefs-modal';
      modal.className = 'pa-rmodal-bg';
      modal.innerHTML = `
        <div class="pa-rmodal">
          <button type="button" class="pa-rmodal-x" aria-label="Bezárás">✕</button>
          <div class="pa-rmodal-grp">TESTRESZABÁS</div>
          <h3 class="pa-rmodal-title">⚙️ Játékbeállítások</h3>
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div>
              <div style="font-size:0.75rem;font-weight:800;color:#7dd3fc;margin-bottom:6px;">🎨 VIZUÁLIS TÉMA</div>
              <div id="pa-theme-row" style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
                <button type="button" class="pa-poll-opt" data-th="aurora">🌌 Neon Aurora</button>
                <button type="button" class="pa-poll-opt" data-th="gold">✨ Szilveszter Arany</button>
                <button type="button" class="pa-poll-opt" data-th="ocean">🌊 Óceán Kiber</button>
                <button type="button" class="pa-poll-opt" data-th="club">🍒 Buli Magenta</button>
                <button type="button" class="pa-poll-opt" data-th="casino" style="grid-column:span 2;">🌲 Klasszikus Kaszinó Zöld</button>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <label style="font-size:0.78rem;font-weight:800;color:#cbd5e1;display:flex;flex-direction:column;gap:4px;">📏 Betűméret
                <select id="pa-pr-font" class="pa-opt-sel" style="padding:8px;"><option value="normal">Normál</option><option value="large">Nagy (TV / Olvasható)</option></select>
              </label>
              <label style="font-size:0.78rem;font-weight:800;color:#cbd5e1;display:flex;flex-direction:column;gap:4px;">✨ Animációk
                <select id="pa-pr-motion" class="pa-opt-sel" style="padding:8px;"><option value="full">Teljes &amp; Konfetti</option><option value="reduced">Visszafogott</option></select>
              </label>
            </div>
            <label style="font-size:0.78rem;font-weight:800;color:#cbd5e1;display:flex;flex-direction:column;gap:4px;">🤖 1 Játékos Bot sebesség
              <select id="pa-pr-bot" class="pa-opt-sel" style="padding:8px;"><option value="1.6">🐢 Lassú</option><option value="1">⚡ Normál</option><option value="0.42">🚀 Gyors</option></select>
            </label>
          </div>
        </div>`;
      modal.querySelector('.pa-rmodal-x').onclick = () => modal.classList.remove('open');
      modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
      modal.querySelectorAll('[data-th]').forEach(b => b.onclick = () => {
        const cur = applyPrefs({ ...loadPrefs(), theme: b.dataset.th });
        syncPrefsUI(modal, cur);
        showBotToast(`🎨 Téma aktiválva: ${b.textContent}`);
      });
      modal.querySelector('#pa-pr-font').onchange = e => applyPrefs({ ...loadPrefs(), font: e.target.value });
      modal.querySelector('#pa-pr-motion').onchange = e => applyPrefs({ ...loadPrefs(), motion: e.target.value });
      modal.querySelector('#pa-pr-bot').onchange = e => applyPrefs({ ...loadPrefs(), botSpeed: Number(e.target.value) });
      document.body.appendChild(modal);
    }
    syncPrefsUI(modal, applyPrefs(loadPrefs()));
    modal.classList.add('open');
  }

  function syncPrefsUI(modal, cur) {
    modal.querySelectorAll('[data-th]').forEach(b => b.classList.toggle('voted', b.dataset.th === cur.theme));
    modal.querySelector('#pa-pr-font').value = cur.font;
    modal.querySelector('#pa-pr-motion').value = cur.motion;
    modal.querySelector('#pa-pr-bot').value = String(cur.botSpeed);
  }

  function injectStyles() {
    if (document.getElementById('party-auth-styles')) return;
    const st = document.createElement('style');
    st.id = 'party-auth-styles';
    st.textContent = `
      .pa-badge {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 9px 13px; border-radius: 14px; margin-bottom: 10px;
        background: rgba(120, 214, 36, 0.12);
        border: 1px solid rgba(120, 214, 36, 0.42);
        color: #f5f7ff; font-size: 0.88rem; font-weight: 700;
      }
      .pa-badge-left { display: flex; align-items: center; gap: 9px; min-width: 0; }
      .pa-avatar {
        width: 28px; height: 28px; border-radius: 50%; object-fit: cover;
        border: 1.5px solid #78d624; flex-shrink: 0;
      }
      .pa-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .pa-tag {
        font-size: 0.68rem; font-weight: 800; padding: 2px 7px; border-radius: 999px;
        background: rgba(255,255,255,0.12); color: #bef264; text-transform: uppercase;
      }
      .pa-edit-btn {
        background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);
        color: #fff; border-radius: 999px; padding: 4px 10px; cursor: pointer;
        font-size: 0.74rem; font-weight: 700; flex-shrink: 0;
      }
      .pa-edit-btn:hover { background: rgba(255,255,255,0.2); }
      .pa-gsi-inline {
        display: flex; flex-direction: column; align-items: center; gap: 6px;
        margin-bottom: 10px; padding-bottom: 10px;
        border-bottom: 1px solid rgba(255,255,255,0.1);
      }
      .pa-gsi-note { font-size: 0.74rem; opacity: 0.78; text-align: center; }
      .pa-solo-btn {
        margin-top: 8px; width: 100%; padding: 12px 16px; border-radius: 12px;
        background: linear-gradient(135deg, #0ea5e9, #6366f1); color: #fff;
        border: 1.5px solid rgba(255,255,255,0.35); font-weight: 900; font-size: 0.92rem;
        cursor: pointer; box-shadow: 0 4px 16px rgba(14,165,233,0.35);
      }
      .pa-solo-btn:hover { filter: brightness(1.12); }
      .pa-toast {
        position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%) translateY(20px);
        background: linear-gradient(135deg, rgba(16,185,129,0.95), rgba(5,150,105,0.95));
        color: #fff; padding: 12px 20px; border-radius: 999px; font-weight: 800; font-size: 0.9rem;
        box-shadow: 0 12px 32px rgba(0,0,0,0.45); border: 1px solid rgba(255,255,255,0.3);
        opacity: 0; pointer-events: none; transition: opacity .25s, transform .25s; z-index: 9999;
        max-width: 92vw; text-align: center;
      }
      .pa-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
      .pa-bot-opts {
        display: flex; gap: 8px; flex-wrap: wrap; justify-content: center;
        margin-top: 6px; padding: 6px 10px; border-radius: 10px;
        background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1);
      }
      .pa-opt-lbl { font-size: 0.75rem; font-weight: 800; color: #cbd5e1; display: inline-flex; align-items: center; gap: 5px; }
      .pa-opt-sel {
        background: rgba(6,9,23,0.9); color: #fff; border: 1px solid rgba(255,255,255,0.2);
        border-radius: 8px; padding: 3px 7px; font-size: 0.75rem; font-weight: 800; font-family: inherit;
      }
      .pa-lobby-tools { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 6px; }
      .pa-mini-btn {
        background: rgba(255,255,255,0.09); border: 1px solid rgba(255,255,255,0.2);
        color: #f8fafc; border-radius: 999px; padding: 4px 10px; font-size: 0.72rem;
        font-weight: 800; cursor: pointer; font-family: inherit;
      }
      .pa-mini-btn:hover { background: rgba(56,189,248,0.25); border-color: #38bdf8; }
      .pa-mini-bot:hover { background: rgba(120,214,36,0.25); border-color: #78d624; }
      .pa-rules-btn {
        background: rgba(56,189,248,0.16); border: 1px solid rgba(56,189,248,0.45);
        color: #e0f2fe; border-radius: 999px; padding: 6px 12px; font-size: 0.78rem;
        font-weight: 800; cursor: pointer; font-family: inherit; margin-left: auto; margin-right: 6px;
      }
      .pa-rules-btn:hover { background: rgba(56,189,248,0.3); }
      .pa-rmodal-bg {
        position: fixed; inset: 0; background: rgba(3,6,18,0.78); backdrop-filter: blur(10px);
        display: none; align-items: center; justify-content: center; padding: 16px; z-index: 9995;
      }
      .pa-rmodal-bg.open { display: flex; }
      .pa-rmodal {
        width: 100%; max-width: 480px; max-height: 88vh; overflow-y: auto; position: relative;
        background: linear-gradient(165deg, rgba(16,22,50,0.97), rgba(8,12,30,0.98));
        border: 1px solid rgba(255,255,255,0.2); border-radius: 22px; padding: 22px 20px;
        color: #f8fafc; box-shadow: 0 24px 64px rgba(0,0,0,0.75);
      }
      .pa-rmodal-x {
        position: absolute; top: 14px; right: 14px; width: 32px; height: 32px; border-radius: 50%;
        border: 1px solid rgba(255,255,255,0.2); background: rgba(255,255,255,0.08);
        color: #fff; font-weight: 900; cursor: pointer;
      }
      .pa-rmodal-grp { font-size: 0.72rem; font-weight: 800; color: #7dd3fc; text-transform: uppercase; letter-spacing: 0.08em; }
      .pa-rmodal-title { font-size: 1.15rem; font-weight: 900; margin: 4px 0 10px; padding-right: 32px; }
      .pa-rmodal-pills { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
      .pa-rmodal-pills span {
        font-size: 0.74rem; font-weight: 800; padding: 4px 10px; border-radius: 999px;
        background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14);
      }
      .pa-rmodal-sum { font-size: 0.88rem; color: #e2e8f0; margin-bottom: 12px; line-height: 1.45; }
      .pa-rmodal-list { list-style: none; display: flex; flex-direction: column; gap: 7px; margin: 0 0 12px; padding: 0; }
      .pa-rmodal-list li {
        padding: 8px 10px 8px 26px; border-radius: 10px; position: relative;
        background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08);
        font-size: 0.82rem; color: #cbd5e1; line-height: 1.4;
      }
      .pa-rmodal-list li::before { content: '✦'; position: absolute; left: 9px; top: 8px; color: #78d624; }
      .pa-rmodal-tip {
        padding: 9px 12px; border-radius: 12px; background: rgba(245,158,11,0.14);
        border: 1px solid rgba(245,158,11,0.36); color: #fde68a; font-size: 0.8rem; font-weight: 700;
      }
      /* Party Live Dock (Reactions, Chat, Kick, Evening Cup) */
      .pa-dock {
        position: fixed; right: 14px; bottom: 14px; z-index: 9980;
        display: flex; flex-direction: column; align-items: flex-end; gap: 8px;
      }
      .pa-dock-btns { display: flex; gap: 7px; }
      .pa-fab {
        position: relative; width: 44px; height: 44px; border-radius: 50%;
        border: 1px solid rgba(255,255,255,0.24);
        background: rgba(11,15,34,0.92); backdrop-filter: blur(14px);
        color: #fff; font-size: 1.2rem; cursor: pointer;
        box-shadow: 0 8px 24px rgba(0,0,0,0.5);
        display: flex; align-items: center; justify-content: center;
        transition: transform 0.14s, border-color 0.16s;
      }
      .pa-fab:hover { transform: scale(1.08); border-color: #78d624; }
      .pa-fab-badge {
        position: absolute; top: -4px; right: -4px; min-width: 18px; height: 18px;
        border-radius: 999px; background: #ef4444; color: #fff; font-size: 0.65rem;
        font-weight: 900; display: none; align-items: center; justify-content: center; padding: 0 4px;
      }
      .pa-fab-badge.show { display: flex; }
      .pa-react-bar {
        display: none; gap: 5px; padding: 6px 10px; border-radius: 999px;
        background: rgba(11,15,34,0.94); border: 1px solid rgba(255,255,255,0.2);
        box-shadow: 0 12px 32px rgba(0,0,0,0.55);
      }
      .pa-react-bar.open { display: flex; }
      .pa-react-btn {
        background: transparent; border: none; font-size: 1.35rem; cursor: pointer;
        padding: 2px 4px; border-radius: 8px; transition: transform 0.12s;
      }
      .pa-react-btn:hover { transform: scale(1.28); }
      .pa-float-emoji {
        position: fixed; bottom: 72px; font-size: 2.2rem; pointer-events: none; z-index: 9998;
        animation: paFloatUp 2.2s ease-out forwards;
        text-shadow: 0 4px 12px rgba(0,0,0,0.45);
      }
      @keyframes paFloatUp {
        0% { opacity: 0; transform: translateY(0) scale(0.6); }
        15% { opacity: 1; transform: translateY(-28px) scale(1.15); }
        100% { opacity: 0; transform: translateY(-260px) scale(0.95); }
      }
      .pa-chat-box {
        display: none; width: min(320px, 90vw); max-height: 410px;
        background: rgba(10,14,32,0.96); backdrop-filter: blur(18px);
        border: 1px solid rgba(255,255,255,0.2); border-radius: 20px;
        box-shadow: 0 18px 48px rgba(0,0,0,0.7); overflow: hidden;
        flex-direction: column; color: #f8fafc;
      }
      .pa-chat-box.open { display: flex; }
      .pa-chat-hdr {
        display: flex; align-items: center; justify-content: space-between;
        padding: 10px 14px; background: rgba(255,255,255,0.06);
        font-weight: 800; font-size: 0.84rem;
      }
      .pa-chat-tabs { display: flex; gap: 6px; padding: 6px 10px; border-bottom: 1px solid rgba(255,255,255,0.08); }
      .pa-chat-tab {
        flex: 1; padding: 5px 8px; border-radius: 8px; border: none;
        background: rgba(255,255,255,0.06); color: #cbd5e1; font-size: 0.74rem; font-weight: 800; cursor: pointer;
      }
      .pa-chat-tab.active { background: rgba(120,214,36,0.22); color: #d9f99d; }
      .pa-chat-msgs { flex: 1; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 6px; min-height: 150px; max-height: 220px; }
      .pa-chat-msg { font-size: 0.78rem; padding: 6px 9px; border-radius: 10px; background: rgba(255,255,255,0.06); line-height: 1.35; }
      .pa-chat-msg b { color: #7dd3fc; }
      .pa-chat-quick { display: flex; gap: 4px; flex-wrap: wrap; padding: 6px 10px 0; }
      .pa-chat-qbtn {
        font-size: 0.68rem; font-weight: 800; padding: 3px 7px; border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.16); background: rgba(255,255,255,0.06);
        color: #e2e8f0; cursor: pointer;
      }
      .pa-chat-qbtn:hover { background: rgba(56,189,248,0.22); }
      .pa-chat-form { display: flex; gap: 6px; padding: 8px 10px; border-top: 1px solid rgba(255,255,255,0.08); }
      .pa-chat-form input {
        flex: 1; padding: 7px 10px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.18);
        background: rgba(6,9,23,0.9); color: #fff; font-size: 0.8rem; outline: none;
      }
      .pa-chat-form button {
        padding: 7px 12px; border-radius: 10px; border: none;
        background: #78d624; color: #05130a; font-weight: 900; font-size: 0.8rem; cursor: pointer;
      }
      .pa-mem-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 6px 9px; border-radius: 10px; background: rgba(255,255,255,0.05); font-size: 0.8rem; font-weight: 700;
      }
      .pa-kick-btn {
        background: rgba(239,68,68,0.2); border: 1px solid rgba(239,68,68,0.5);
        color: #fca5a5; border-radius: 8px; padding: 3px 8px; font-size: 0.7rem; font-weight: 800; cursor: pointer;
      }
      .pa-kick-btn:hover { background: rgba(239,68,68,0.45); color: #fff; }
      .pa-reconn-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
        padding: 10px 14px; border-radius: 14px; margin-bottom: 10px;
        background: linear-gradient(135deg, rgba(14,165,233,0.22), rgba(99,102,241,0.22));
        border: 1px solid rgba(56,189,248,0.5); color: #e0f2fe; font-size: 0.82rem; font-weight: 800;
      }
      .pa-reconn-btn {
        background: #38bdf8; color: #051324; border: none; border-radius: 999px;
        padding: 6px 12px; font-weight: 900; font-size: 0.78rem; cursor: pointer;
      }
      .pa-cup-row {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
        padding: 8px 12px; border-radius: 12px; background: rgba(255,255,255,0.05);
        border: 1px solid rgba(255,255,255,0.08); font-size: 0.85rem; font-weight: 700;
      }
      .pa-cup-row:first-child { background: rgba(245,158,11,0.16); border-color: rgba(245,158,11,0.45); }
      .pa-push-bar {
        position: fixed; top: 14px; left: 50%; transform: translateX(-50%); z-index: 9997;
        width: min(460px, 94vw); padding: 14px 16px; border-radius: 18px;
        background: linear-gradient(135deg, rgba(16,22,52,0.98), rgba(10,16,38,0.98));
        border: 2px solid #78d624; box-shadow: 0 20px 50px rgba(0,0,0,0.75), 0 0 28px rgba(120,214,36,0.35);
        color: #fff; display: flex; flex-direction: column; gap: 10px;
      }
      .pa-push-go {
        display: block; text-align: center; text-decoration: none; padding: 11px 16px;
        border-radius: 12px; background: linear-gradient(135deg,#78d624,#16a34a);
        color: #041208; font-weight: 900; font-size: 0.92rem;
      }
      .pa-poll-opt {
        width: 100%; text-align: left; padding: 11px 14px; border-radius: 12px;
        border: 1px solid rgba(255,255,255,0.18); background: rgba(255,255,255,0.06);
        color: #f8fafc; font-weight: 800; font-size: 0.88rem; cursor: pointer;
        display: flex; justify-content: space-between; align-items: center; gap: 8px;
      }
      .pa-poll-opt:hover { border-color: #38bdf8; background: rgba(56,189,248,0.18); }
      .pa-poll-opt.voted { border-color: #78d624; background: rgba(120,214,36,0.22); }
      .pa-fw-banner {
        position: fixed; inset: 0; display: flex; align-items: center; justify-content: center;
        pointer-events: none; z-index: 10000; padding: 20px; text-align: center;
        font-family: 'Orbitron', 'Montserrat', system-ui, sans-serif;
        font-size: clamp(2rem, 9vw, 4.5rem); font-weight: 900; color: #fde047;
        text-shadow: 0 0 32px rgba(250,204,21,0.95), 0 6px 20px #000;
        animation: paFwPop 0.35s ease;
      }
      @keyframes paFwPop { from { transform: scale(0.5); opacity: 0; } to { transform: scale(1); opacity: 1; } }
      .pa-disco-overlay {
        position: fixed; inset: 0; pointer-events: none; z-index: 9998;
        animation: paDisco 0.45s steps(1) infinite;
      }
      @keyframes paDisco {
        0% { background: rgba(232,30,134,0.68); }
        25% { background: rgba(56,189,248,0.68); }
        50% { background: rgba(120,214,36,0.68); }
        75% { background: rgba(250,204,21,0.68); }
      }
      .pa-siren-overlay {
        position: fixed; inset: 0; pointer-events: none; z-index: 9998;
        animation: paSiren 0.32s steps(1) infinite;
      }
      @keyframes paSiren {
        0% { background: rgba(239,68,68,0.62); }
        50% { background: rgba(37,99,235,0.62); }
      }
      .pa-buzzer-btn {
        width: 200px; height: 200px; border-radius: 50%; margin: 16px auto; display: flex;
        align-items: center; justify-content: center; font-size: 1.5rem; font-weight: 900;
        color: #fff; cursor: pointer; border: 6px solid #fecaca;
        background: radial-gradient(circle at 35% 30%, #f87171, #dc2626 65%, #7f1d1d);
        box-shadow: 0 0 45px rgba(239,68,68,0.75), inset 0 6px 14px rgba(255,255,255,0.35);
        animation: paPulse 0.6s ease-in-out infinite alternate;
      }
      .pa-buzzer-btn:active { transform: scale(0.92); }
      @keyframes paPulse { from { transform: scale(1); } to { transform: scale(1.06); } }
      .pa-shake-bottle {
        font-size: 5.5rem; cursor: pointer; user-select: none; margin: 10px 0;
        display: inline-block; transition: transform 0.08s;
      }
      .pa-shake-track { width: 100%; height: 22px; border-radius: 999px; background: rgba(255,255,255,0.1); overflow: hidden; margin: 10px 0; }
      .pa-shake-fill { height: 100%; width: 0%; background: linear-gradient(90deg,#facc15,#78d624); transition: width 0.08s; }
    `;
    document.head.appendChild(st);
  }

  function findNameInput() {
    for (const sel of INPUT_SELECTORS) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    return null;
  }

  function findAssociatedLabel(input) {
    const prev = input.previousElementSibling;
    if (prev && (prev.tagName === 'LABEL' || prev.classList.contains('pg-lbl'))) return prev;
    return null;
  }

  async function enhanceGamePage() {
    injectStyles();
    injectSoloButton();
    injectInGameRulesButton();
    const input = findNameInput();
    if (!input) return;

    const st = await verifySession();
    const label = findAssociatedLabel(input);
    const parent = input.parentElement;
    if (!parent) return;

    parent.querySelectorAll('.pa-badge, .pa-gsi-inline').forEach(n => n.remove());

    if (st.name) {
      input.value = st.name;
      input.style.display = 'none';
      if (label) label.style.display = 'none';

      const badge = document.createElement('div');
      badge.className = 'pa-badge';
      const avatarHtml = st.picture
        ? `<img class="pa-avatar" src="${st.picture}" alt="" referrerpolicy="no-referrer" />`
        : `<span style="font-size:1.15rem;">👤</span>`;
      const tagText = st.isGoogle ? 'Google' : 'Vendég';
      badge.innerHTML = `
        <div class="pa-badge-left">
          ${avatarHtml}
          <span class="pa-name">${st.name.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]))}</span>
          <span class="pa-tag">${tagText}</span>
        </div>
        <button type="button" class="pa-edit-btn" title="Név módosítása">✏️ Módosít</button>
      `;
      badge.querySelector('.pa-edit-btn').onclick = () => {
        badge.remove();
        input.style.display = '';
        if (label) label.style.display = '';
        input.focus();
        input.select();
      };
      parent.insertBefore(badge, label || input);
    } else {
      input.style.display = '';
      if (label) label.style.display = '';
      if (input.id !== 'input-player-name') {
        const gsiBox = document.createElement('div');
        gsiBox.className = 'pa-gsi-inline';
        gsiBox.innerHTML = `<div class="pa-gsi-slot"></div><div class="pa-gsi-note">vagy játssz vendégként név megadásával:</div>`;
        parent.insertBefore(gsiBox, label || input);
        const ok = await renderGoogleButton(gsiBox.querySelector('.pa-gsi-slot'), () => enhanceGamePage());
        if (!ok) gsiBox.remove();
      }
    }
  }

  // ==================== 5. VICTORY CONFETTI, PARTY LIVE, RECONNECT & EVENING CUP ====================
  let lastConfettiAt = 0;
  function celebrate() {
    const now = Date.now();
    if (now - lastConfettiAt < 5000) return;
    lastConfettiAt = now;
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const colors = ['#78d624', '#e81e86', '#38bdf8', '#facc15', '#a855f7', '#fb7185', '#ffffff'];
    const parts = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      w: 6 + Math.random() * 7,
      h: 4 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 5,
      vy: 3 + Math.random() * 5.5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      c: colors[Math.floor(Math.random() * colors.length)]
    }));
    const start = performance.now();
    function frame(t) {
      if (t - start > 2900) { canvas.remove(); return; }
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // Real Full-Screen Phone Fireworks Engine (rockets + glowing bursts + banner!)
  function launchPhoneFireworks(title) {
    document.getElementById('pa-fw-banner')?.remove();
    const banner = document.createElement('div');
    banner.id = 'pa-fw-banner';
    banner.className = 'pa-fw-banner';
    banner.textContent = title || '🎆 BOLDOG ÚJ ÉVET! 🥂';
    document.body.appendChild(banner);

    let canvas = document.getElementById('pa-fw-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'pa-fw-canvas';
      canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;';
      document.body.appendChild(canvas);
    }
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    const cols = ['#78d624', '#e81e86', '#38bdf8', '#facc15', '#a855f7', '#fb7185', '#ffffff'];
    let parts = [];
    function burst() {
      const cx = (0.12 + Math.random() * 0.76) * canvas.width;
      const cy = (0.14 + Math.random() * 0.48) * canvas.height;
      const c = cols[Math.floor(Math.random() * cols.length)];
      for (let i = 0; i < 40; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.8 + Math.random() * 6.5;
        parts.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, a: 1, c, r: 2.2 + Math.random() * 2.5 });
      }
    }
    playPartySfx('victory');
    burst();
    setTimeout(burst, 250);
    const iv = setInterval(burst, 480);
    const stopAt = performance.now() + 5800;
    setTimeout(() => { clearInterval(iv); banner.remove(); }, 5800);

    function loop(now) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.a -= 0.017;
        if (p.a <= 0) return;
        ctx.globalAlpha = Math.max(0, p.a);
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      parts = parts.filter(p => p.a > 0);
      if (now < stopAt || parts.length > 0) requestAnimationFrame(loop);
      else canvas.remove();
    }
    requestAnimationFrame(loop);
  }

  function spawnFloatingEmoji(emoji, senderName) {
    const el = document.createElement('div');
    el.className = 'pa-float-emoji';
    el.style.left = (12 + Math.random() * 76) + 'vw';
    el.innerHTML = `${emoji}<div style="font-size:0.62rem;font-weight:900;text-align:center;color:#fff;">${String(senderName || '').replace(/[<>&]/g, '')}</div>`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2250);
  }

  async function openCupModal() {
    let modal = document.getElementById('pa-cup-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'pa-cup-modal';
      modal.className = 'pa-rmodal-bg';
      modal.innerHTML = `
        <div class="pa-rmodal">
          <button type="button" class="pa-rmodal-x" aria-label="Bezárás">✕</button>
          <div class="pa-rmodal-grp">PARTYBOX KÖZÖS TABELLA</div>
          <h3 class="pa-rmodal-title">🏆 ESTI BAJNOKSÁG (PARTY KUPA)</h3>
          <p class="pa-rmodal-sum">Élő összesített tabella az este összes játékából! A pontokat a házigazda (Admin) osztja ki.</p>
          <div id="pa-cup-list" style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px;"></div>
          <div id="pa-cup-hist" style="font-size:0.74rem;color:#94a3b8;margin-bottom:4px;"></div>
        </div>`;
      modal.querySelector('.pa-rmodal-x').onclick = () => modal.classList.remove('open');
      modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });
      document.body.appendChild(modal);
    }
    modal.classList.add('open');
    refreshCupModal();
  }

  async function refreshCupModal() {
    const modal = document.getElementById('pa-cup-modal');
    if (!modal) return;
    try {
      const r = await fetch('/api/cup');
      const d = await r.json();
      const lb = d.leaderboard || [];
      const listEl = modal.querySelector('#pa-cup-list');
      listEl.innerHTML = lb.length
        ? lb.map((p, i) => `<div class="pa-cup-row"><span>${i === 0 ? '👑' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`} ${p.name.replace(/[<>&]/g, '')}</span><span style="color:#bef264;">${p.points} pt (${p.wins} győzelem)</span></div>`).join('')
        : '<div style="font-size:0.84rem;color:#94a3b8;text-align:center;padding:12px;">Még nincs rögzített győzelem ma este — rögzítsd az elsőt lent!</div>';
      const hist = (d.history || []).slice(0, 5);
      modal.querySelector('#pa-cup-hist').innerHTML = hist.length
        ? '<b>Legutóbbiak:</b> ' + hist.map(h => `${h.name.replace(/[<>&]/g, '')} (${h.game.replace(/[<>&]/g, '')}, ${h.ts})`).join(' • ')
        : '';
    } catch {}
  }

  function initPartyLiveAndReconnect() {
    const gameId = getGameId();
    const cfg = SOLO_CONFIG[gameId];
    if (!gameId || gameId === 'index') return;

    // 1. Mobile Auto-Join (?room=XXXX) + Reconnect Banner
    const lastRoomKey = 'partybox_last_room_' + gameId;
    const savedRoom = sessionStorage.getItem(lastRoomKey);
    const joinBtn = document.querySelector('#btn-join, #act-btn-join, #pk-btn-join, #rm-btn-join, #btn-join-room');
    const codeInput = document.querySelector('#in-code, #act-input-code, #pk-input-code, #rm-input-code, #input-room-code');
    const urlRoom = new URLSearchParams(location.search).get('room');
    if (urlRoom && /^[A-Z0-9]{4}$/i.test(urlRoom.trim()) && joinBtn && codeInput) {
      const savedName = getStored().name;
      if (savedName) {
        setTimeout(() => {
          const inp = findNameInput();
          if (inp && !inp.value.trim()) inp.value = savedName;
          codeInput.value = urlRoom.trim().toUpperCase();
          const homeScr = document.querySelector('#scr-home.active, #screen-home.active, .screen.active');
          if (homeScr) joinBtn.click();
        }, 480);
      }
    } else if (savedRoom && joinBtn && codeInput && !urlRoom) {
      const homeCard = codeInput.closest('.pg-card, .act-card, .pk-card, .rm-card') || codeInput.parentElement;
      if (homeCard && !document.getElementById('pa-reconn-bar')) {
        const bar = document.createElement('div');
        bar.id = 'pa-reconn-bar';
        bar.className = 'pa-reconn-bar';
        bar.innerHTML = `<span>🔄 Előző szobád: <b>${savedRoom}</b></span><button type="button" class="pa-reconn-btn">Visszalépés →</button>`;
        bar.querySelector('button').onclick = () => {
          codeInput.value = savedRoom;
          const inp = findNameInput();
          if (inp && !inp.value.trim()) inp.value = getStored().name || 'Játékos';
          joinBtn.click();
          bar.remove();
        };
        homeCard.prepend(bar);
      }
    }

    // 2. Victory Confetti auto-detector (watches #btn-again / #g-msg / #res-msg)
    const winRx = /(GYŐZTES|SAKK-MATT|URALKODÓJA|NYERT|BAJNOK|GYŐZELEM)/i;
    const obs = new MutationObserver(() => {
      const again = document.getElementById('btn-again');
      if (again && !again.classList.contains('hidden')) celebrate();
      const gm = document.getElementById('g-msg');
      if (gm && winRx.test(gm.textContent || '')) celebrate();
    });
    obs.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });

    // 3. Party Live Floating Dock (Reactions + Quick Chat + Host Kick + Evening Cup)
    if (typeof window.io !== 'function') return;
    const dock = document.createElement('div');
    dock.className = 'pa-dock';
    dock.innerHTML = `
      <div class="pa-chat-box" id="pa-chat-box">
        <div class="pa-chat-hdr"><span>💬 Szoba Chat &amp; Tagok</span><button type="button" id="pa-chat-x" style="background:none;border:none;color:#fff;cursor:pointer;font-weight:900;">✕</button></div>
        <div class="pa-chat-tabs">
          <button type="button" class="pa-chat-tab active" data-t="chat">💬 Chat</button>
          <button type="button" class="pa-chat-tab" data-t="members">👥 Tagok (<span id="pa-mem-cnt">0</span>)</button>
        </div>
        <div id="pa-tab-chat" style="display:flex;flex-direction:column;flex:1;">
          <div class="pa-chat-msgs" id="pa-chat-msgs"><div style="font-size:0.75rem;color:#94a3b8;text-align:center;">Lépj be egy szobába a chathez!</div></div>
          <div class="pa-chat-quick">
            <button type="button" class="pa-chat-qbtn">Kész vagyok! ✅</button>
            <button type="button" class="pa-chat-qbtn">Gyerünk! 🔥</button>
            <button type="button" class="pa-chat-qbtn">Ez durva! 😱</button>
            <button type="button" class="pa-chat-qbtn">1 perc! ⏳</button>
          </div>
          <form class="pa-chat-form" id="pa-chat-form">
            <input id="pa-chat-in" maxlength="120" placeholder="Írj a szobának..." autocomplete="off" />
            <button type="submit">➤</button>
          </form>
        </div>
        <div id="pa-tab-members" style="display:none;flex-direction:column;gap:6px;padding:10px;overflow-y:auto;max-height:260px;"></div>
      </div>
      <div class="pa-react-bar" id="pa-react-bar">
        ${['👏','😂','🔥','😱','🤯','💀','🍻','👑'].map(e => `<button type="button" class="pa-react-btn" data-e="${e}">${e}</button>`).join('')}
      </div>
      <div class="pa-dock-btns">
        <button type="button" class="pa-fab" id="pa-fab-cup" title="🏆 Esti Bajnokság (Party Kupa)">🏆</button>
        <button type="button" class="pa-fab" id="pa-fab-react" title="🎉 Emoji reakciók">🎉</button>
        <button type="button" class="pa-fab" id="pa-fab-chat" title="💬 Szoba chat & tagok">💬<span class="pa-fab-badge" id="pa-chat-badge">0</span></button>
      </div>
    `;
    document.body.appendChild(dock);

    let plSock = null, joinedRoomKey = '', unread = 0, chatOpen = false;
    function ensureLiveJoined(code) {
      const key = `${gameId}:${code}`;
      if (joinedRoomKey === key && plSock) return;
      joinedRoomKey = key;
      sessionStorage.setItem(lastRoomKey, code);
      try { localStorage.setItem('partybox_host_active_room', JSON.stringify({ id: gameId, code, ts: Date.now() })); } catch {}
      if (!plSock) {
        plSock = getGlobalLiveSocket();
        if (!plSock) return;
        plSock.on('pl:react', d => spawnFloatingEmoji(d.emoji, d.name));
        plSock.on('pl:chat_history', d => {
          const box = $('pa-chat-msgs');
          if (!box) return;
          box.innerHTML = (d.chat || []).length
            ? d.chat.map(m => `<div class="pa-chat-msg"><b>${m.name.replace(/[<>&]/g, '')}</b> <span style="opacity:.55;font-size:.66rem;">${m.ts}</span><br/>${m.text.replace(/[<>&]/g, '')}</div>`).join('')
            : '<div style="font-size:0.75rem;color:#94a3b8;text-align:center;">Még nincs üzenet — köszönj be! 👋</div>';
          box.scrollTop = box.scrollHeight;
        });
        plSock.on('pl:chat', m => {
          const box = $('pa-chat-msgs');
          if (box) {
            if (box.textContent.includes('Még nincs üzenet')) box.innerHTML = '';
            const div = document.createElement('div');
            div.className = 'pa-chat-msg';
            div.innerHTML = `<b>${m.name.replace(/[<>&]/g, '')}</b> <span style="opacity:.55;font-size:.66rem;">${m.ts}</span><br/>${m.text.replace(/[<>&]/g, '')}`;
            box.appendChild(div);
            box.scrollTop = box.scrollHeight;
          }
          if (!chatOpen) {
            unread++;
            const b = $('pa-chat-badge');
            if (b) { b.textContent = String(unread); b.classList.add('show'); }
          }
        });
        plSock.on('pl:members', d => {
          const mems = d.members || [];
          const cnt = $('pa-mem-cnt'); if (cnt) cnt.textContent = String(mems.length);
          const list = $('pa-tab-members'); if (!list) return;
          list.innerHTML = mems.map(m => `
            <div class="pa-mem-row">
              <span>${m.id === plSock.id ? '🟢 ' : '👤 '}${m.name.replace(/[<>&]/g, '')}</span>
              ${m.id !== plSock.id ? `<button type="button" class="pa-kick-btn" data-kid="${m.id}">✕ Kirúg</button>` : '<span style="font-size:.68rem;opacity:.6;">Te</span>'}
            </div>`).join('');
          list.querySelectorAll('.pa-kick-btn').forEach(b => b.onclick = () => {
            if (confirm('Biztosan eltávolítod ezt a játékost a szobából?')) plSock.emit('pl:kick', { targetId: b.dataset.kid });
          });
        });
        plSock.on('pl:kicked', d => {
          showBotToast(`🚪 ${d?.by || 'A házigazda'} eltávolított a szobából.`);
          sessionStorage.removeItem(lastRoomKey);
          setTimeout(() => location.reload(), 1400);
        });
      }
      const st = getStored();
      const rawName = findNameInput()?.value?.trim() || st.name || 'Játékos';
      const name = st.avatar ? `${st.avatar} ${rawName}` : rawName;
      plSock.emit('pl:join', { roomKey: key, name });
    }

    const $ = id => document.getElementById(id);
    // Watch room code element to auto-join /party-live & save reconnect room (works on KVIZBOX too!)
    setInterval(() => {
      const codeEl = document.querySelector(cfg?.codeEl || '#lb-code, #lobby-room-code');
      const c = codeEl ? codeEl.textContent.trim().toUpperCase() : '';
      if (/^[A-Z0-9]{4}$/.test(c)) ensureLiveJoined(c);
    }, 1200);

    $('pa-fab-cup').onclick = openCupModal;
    $('pa-fab-react').onclick = () => $('pa-react-bar').classList.toggle('open');
    $('pa-fab-chat').onclick = () => {
      chatOpen = !chatOpen;
      $('pa-chat-box').classList.toggle('open', chatOpen);
      if (chatOpen) { unread = 0; $('pa-chat-badge').classList.remove('show'); }
    };
    $('pa-chat-x').onclick = () => { chatOpen = false; $('pa-chat-box').classList.remove('open'); };
    dock.querySelectorAll('.pa-chat-tab').forEach(tab => tab.onclick = () => {
      dock.querySelectorAll('.pa-chat-tab').forEach(x => x.classList.remove('active'));
      tab.classList.add('active');
      $('pa-tab-chat').style.display = tab.dataset.t === 'chat' ? 'flex' : 'none';
      $('pa-tab-members').style.display = tab.dataset.t === 'members' ? 'flex' : 'none';
    });
    dock.querySelectorAll('.pa-react-btn').forEach(b => b.onclick = () => {
      const emoji = b.dataset.e;
      const s = getGlobalLiveSocket();
      const st = getStored();
      const sender = `${st.avatar || '🦊'} ${st.name || 'Vendég'}`;
      if (s) s.emit('pl:react', { emoji, name: sender });
      if (!joinedRoomKey) spawnFloatingEmoji(emoji, sender);
    });
    dock.querySelectorAll('.pa-chat-qbtn').forEach(b => b.onclick = () => {
      if (plSock && joinedRoomKey) plSock.emit('pl:chat', { text: b.textContent });
      else showBotToast('💬 Előbb lépj be egy szobába!');
    });
    $('pa-chat-form').onsubmit = e => {
      e.preventDefault();
      const v = $('pa-chat-in').value.trim();
      if (!v) return;
      if (plSock && joinedRoomKey) { plSock.emit('pl:chat', { text: v }); $('pa-chat-in').value = ''; }
      else showBotToast('💬 Előbb lépj be egy szobába!');
    };
  }

  let paAudioCtx = null;
  function playPartySfx(name) {
    try {
      if (!paAudioCtx) paAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (paAudioCtx.state === 'suspended') paAudioCtx.resume();
      const tone = (f, d, type = 'sine', s = 0, v = 0.2) => {
        const t = paAudioCtx.currentTime + s;
        const o = paAudioCtx.createOscillator(), g = paAudioCtx.createGain();
        o.type = type; o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
        o.connect(g); g.connect(paAudioCtx.destination); o.start(t); o.stop(t + d);
      };
      if (name === 'victory') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', i * 0.12, 0.22));
      else if (name === 'fail') [300, 275, 250, 210].forEach((f, i) => tone(f, 0.26, 'sawtooth', i * 0.25, 0.18));
      else if (name === 'airhorn') [0, 0.22, 0.44].forEach((s, i) => tone(440, i === 2 ? 0.5 : 0.15, 'sawtooth', s, 0.2));
      else if (name === 'drama') [220, 165, 110].forEach((f, i) => tone(f, 0.35, 'sawtooth', i * 0.28, 0.22));
      else if (name === 'siren') [0, 0.4, 0.8, 1.2, 1.6, 2.0].forEach((s, i) => tone(i % 2 === 0 ? 740 : 520, 0.38, 'sawtooth', s, 0.2));
      else if (name === 'toast') { tone(1560, 0.14, 'sine', 0, 0.22); tone(2090, 0.28, 'sine', 0.06, 0.2); tone(2637, 0.35, 'sine', 0.12, 0.15); }
      else if (name === 'disco') [0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75].forEach((s, i) => tone(i % 2 === 0 ? 110 : 440, 0.14, 'triangle', s, 0.2));
      else if (name === 'tick') tone(880, 0.08, 'sine', 0, 0.18);
      else tone(520, 0.22, 'triangle', 0, 0.2);
    } catch {}
  }

  function runPhoneEffect(type, customText) {
    try { navigator.vibrate?.([120, 60, 120]); } catch {}
    if (type === 'disco' || type === 'siren') {
      document.getElementById('pa-fx-ov')?.remove();
      const ov = document.createElement('div');
      ov.id = 'pa-fx-ov';
      ov.className = type === 'disco' ? 'pa-disco-overlay' : 'pa-siren-overlay';
      document.body.appendChild(ov);
      const b = document.createElement('div');
      b.className = 'pa-fw-banner';
      b.textContent = customText || (type === 'disco' ? '🌈 DISZKÓ FÉNYSHOW! 🪩' : '🚨 RAZZIA / SZIRÉNA! 🚨');
      document.body.appendChild(b);
      playPartySfx(type);
      setTimeout(() => { ov.remove(); b.remove(); }, type === 'disco' ? 8500 : 5500);
      return;
    }
    if (type === 'toast' || type === 'snow' || type === 'hearts') {
      const icons = type === 'toast' ? ['🥂', '🍾', '✨', '🟡'] : type === 'snow' ? ['❄️', '🌨️', '✨'] : ['❤️', '💖', '💕', '✨'];
      const goUp = type !== 'snow';
      if (type === 'toast') {
        playPartySfx('toast');
        const b = document.createElement('div');
        b.className = 'pa-fw-banner';
        b.textContent = customText || '🥂 EGÉSZSÉGÜNKRE! KOCCINTÁS! 🍾';
        document.body.appendChild(b);
        setTimeout(() => b.remove(), 4200);
      } else if (type === 'hearts') {
        playPartySfx('victory');
      }
      const iv = setInterval(() => {
        const el = document.createElement('div');
        el.style.cssText = `position:fixed;left:${Math.random()*92}vw;${goUp ? 'bottom:-20px' : 'top:-20px'};font-size:${1.4+Math.random()*1.4}rem;pointer-events:none;z-index:9998;transition:transform 3.4s linear,opacity 3.4s ease;`;
        el.textContent = icons[Math.floor(Math.random() * icons.length)];
        document.body.appendChild(el);
        requestAnimationFrame(() => {
          el.style.transform = `translateY(${goUp ? '-105vh' : '105vh'}) translateX(${(Math.random()-0.5)*80}px)`;
          el.style.opacity = '0';
        });
        setTimeout(() => el.remove(), 3500);
      }, 140);
      setTimeout(() => clearInterval(iv), type === 'snow' ? 8000 : 4500);
    }
  }

  function speakHungarian(text) {
    if (!text) return;
    showBotToast(`📣 ${text}`);
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'hu-HU';
        u.rate = 1.02;
        window.speechSynthesis.speak(u);
      }
    } catch {}
  }

  function openBuzzerModal(d) {
    let m = document.getElementById('pa-buzzer-modal');
    if (m) m.remove();
    m = document.createElement('div');
    m.id = 'pa-buzzer-modal';
    m.className = 'pa-rmodal-bg open';
    m.innerHTML = `
      <div class="pa-rmodal" style="text-align:center;">
        <button type="button" class="pa-rmodal-x" aria-label="Bezárás">✕</button>
        <div class="pa-rmodal-grp">⚡ VILLÁM-BUZZER</div>
        <h3 class="pa-rmodal-title" style="padding:0;">${String(d.prompt || 'NYOMD MEG!').replace(/[<>&]/g, '')}</h3>
        <button type="button" id="pa-bz-hit" class="pa-buzzer-btn">🚨 NYOMD!</button>
        <div id="pa-bz-res" style="font-weight:900;color:#fde047;min-height:24px;"></div>
      </div>`;
    m.querySelector('.pa-rmodal-x').onclick = () => m.remove();
    m.querySelector('#pa-bz-hit').onclick = () => {
      const st = getStored();
      const name = `${st.avatar || '🦊'} ${st.name || 'Játékos'}`;
      globalLiveSock?.emit('pl:buzzer_hit', { id: d.id, name });
      try { navigator.vibrate?.(80); } catch {}
      m.querySelector('#pa-bz-hit').disabled = true;
      m.querySelector('#pa-bz-hit').style.opacity = '0.5';
    };
    document.body.appendChild(m);
    playPartySfx('airhorn');
    try { navigator.vibrate?.([150, 50, 150]); } catch {}
  }

  function openShakeModal(d) {
    let m = document.getElementById('pa-shake-modal');
    if (m) m.remove();
    let pct = 0, won = false;
    m = document.createElement('div');
    m.id = 'pa-shake-modal';
    m.className = 'pa-rmodal-bg open';
    m.innerHTML = `
      <div class="pa-rmodal" style="text-align:center;">
        <button type="button" class="pa-rmodal-x" aria-label="Bezárás">✕</button>
        <div class="pa-rmodal-grp">🍾 PEZSGŐRÁZÁS VERSENY</div>
        <h3 class="pa-rmodal-title" style="padding:0;">Rázd a telefont vagy bökd az üveget!</h3>
        <div id="pa-sh-bot" class="pa-shake-bottle">🍾</div>
        <div class="pa-shake-track"><div id="pa-sh-fill" class="pa-shake-fill"></div></div>
        <div id="pa-sh-pct" style="font-weight:900;font-size:1.2rem;color:#bef264;">0%</div>
        <div id="pa-sh-res" style="font-weight:900;color:#fde047;margin-top:8px;"></div>
      </div>`;
    const cleanup = () => { window.removeEventListener('devicemotion', onMotion); m.remove(); };
    m.querySelector('.pa-rmodal-x').onclick = cleanup;
    function bump(amt) {
      if (won) return;
      pct = Math.min(100, pct + amt);
      const fill = m.querySelector('#pa-sh-fill'); if (fill) fill.style.width = pct + '%';
      const txt = m.querySelector('#pa-sh-pct'); if (txt) txt.textContent = Math.round(pct) + '%';
      const bot = m.querySelector('#pa-sh-bot');
      if (bot) bot.style.transform = `rotate(${(Math.random()-0.5)*36}deg) scale(1.12)`;
      if (pct >= 100) {
        won = true;
        const st = getStored();
        const name = `${st.avatar || '🦊'} ${st.name || 'Játékos'}`;
        globalLiveSock?.emit('pl:shake_win', { id: d.id, name });
        try { navigator.vibrate?.([100, 40, 250]); } catch {}
      }
    }
    function onMotion(e) {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const mag = Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0);
      if (mag > 22) bump(4.5);
    }
    window.addEventListener('devicemotion', onMotion);
    m.querySelector('#pa-sh-bot').onclick = () => bump(5);
    m._cleanup = cleanup;
    document.body.appendChild(m);
    playPartySfx('tick');
  }

  function registerPwa() {
    if (!document.querySelector('link[rel="manifest"]')) {
      const l = document.createElement('link'); l.rel = 'manifest'; l.href = '/manifest.json';
      document.head.appendChild(l);
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }

  window.partyAuth = {
    getStored,
    saveGoogleUser,
    saveGuestName,
    saveAvatar,
    AVATARS,
    logout,
    verifySession,
    renderGoogleButton,
    enhanceGamePage,
    celebrate,
    openCupModal
  };

  let globalLiveSock = null;
  let myPollVote = { pollId: '', idx: -1 };

  function showPushGameBanner(d) {
    if (!d?.id) return;
    let el = document.getElementById('pa-push-bar');
    if (el) el.remove();
    el = document.createElement('div');
    el.id = 'pa-push-bar';
    el.className = 'pa-push-bar';
    const url = `/${d.id}.html${d.roomCode ? '?room=' + encodeURIComponent(d.roomCode) : ''}`;
    el.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <div style="font-weight:900;font-size:0.95rem;">🚀 A házigazda elindította: ${d.icon || '🎮'} ${String(d.title || d.id).replace(/[<>&]/g, '')}${d.roomCode ? ` <span style="color:#bef264;">(${d.roomCode})</span>` : ''}</div>
        <button type="button" style="background:none;border:none;color:#cbd5e1;font-weight:900;cursor:pointer;font-size:1rem;">✕</button>
      </div>
      <a class="pa-push-go" href="${url}">🎮 BELÉPÉS EGY KATTINTÁSSAL →</a>
    `;
    el.querySelector('button').onclick = () => el.remove();
    document.body.appendChild(el);
    playPartySfx('victory');
  }

  function showLivePollModal(p) {
    if (!p) return;
    let modal = document.getElementById('pa-poll-modal');
    if (!modal) {
      if (!p.open) return;
      modal = document.createElement('div');
      modal.id = 'pa-poll-modal';
      modal.className = 'pa-rmodal-bg';
      modal.innerHTML = `
        <div class="pa-rmodal">
          <button type="button" class="pa-rmodal-x" aria-label="Bezárás">✕</button>
          <div class="pa-rmodal-grp">🗳️ ÉLŐ SZAVAZÁS</div>
          <h3 class="pa-rmodal-title">Mit játsszunk következőnek? <span id="pa-poll-tm" style="color:#fde047;"></span></h3>
          <div id="pa-poll-opts" style="display:flex;flex-direction:column;gap:8px;margin-top:10px;"></div>
        </div>`;
      modal.querySelector('.pa-rmodal-x').onclick = () => modal.classList.remove('open');
      document.body.appendChild(modal);
    }
    if (p.open && myPollVote.pollId !== p.id) {
      myPollVote = { pollId: p.id, idx: -1 };
      modal.classList.add('open');
    }
    modal.querySelector('#pa-poll-tm').textContent = p.open ? `(${p.timeLeft} mp)` : '🏆 KÉSZ!';
    const box = modal.querySelector('#pa-poll-opts');
    box.innerHTML = p.options.map((o, i) => {
      const pct = p.total ? Math.round((o.votes / p.total) * 100) : 0;
      const voted = myPollVote.pollId === p.id && myPollVote.idx === i;
      return `<button type="button" class="pa-poll-opt ${voted ? 'voted' : ''}" data-i="${i}"><span>${o.icon} ${String(o.title).replace(/[<>&]/g, '')}</span><span style="color:#bef264;">${o.votes} (${pct}%)</span></button>`;
    }).join('');
    if (p.open) {
      box.querySelectorAll('.pa-poll-opt').forEach(b => b.onclick = () => {
        const idx = Number(b.dataset.i);
        myPollVote = { pollId: p.id, idx };
        globalLiveSock?.emit('pl:poll_vote', { pollId: p.id, idx });
        showBotToast('✅ Szavazat elküldve!');
      });
    } else {
      setTimeout(() => modal.classList.remove('open'), 4500);
    }
  }

  function getGlobalLiveSocket() {
    if (globalLiveSock || typeof window.io !== 'function') return globalLiveSock;
    globalLiveSock = window.io('/party-live');
    globalLiveSock.on('pl:fireworks', d => {
      launchPhoneFireworks(d?.title || '🎆 BOLDOG ÚJ ÉVET! 🥂');
    });
    globalLiveSock.on('pl:sfx', d => { if (d?.sound) playPartySfx(d.sound); });
    globalLiveSock.on('pl:effect', d => { if (d?.type) runPhoneEffect(d.type, d.text); });
    globalLiveSock.on('pl:speak', d => { if (d?.text) speakHungarian(d.text); });
    globalLiveSock.on('pl:buzzer_start', d => openBuzzerModal(d));
    globalLiveSock.on('pl:buzzer_win', d => {
      const m = document.getElementById('pa-buzzer-modal');
      if (m) {
        const r = m.querySelector('#pa-bz-res');
        if (r) r.textContent = `🏆 GYŐZTES: ${d.winnerName} (${(d.ms / 1000).toFixed(2)} mp)!`;
        const b = m.querySelector('#pa-bz-hit'); if (b) b.disabled = true;
        setTimeout(() => m.remove(), 4200);
      }
      playPartySfx('victory');
    });
    globalLiveSock.on('pl:shake_start', d => openShakeModal(d));
    globalLiveSock.on('pl:shake_result', d => {
      const m = document.getElementById('pa-shake-modal');
      if (m) {
        const r = m.querySelector('#pa-sh-res');
        if (r) r.textContent = `🍾 DURR! GYŐZTES: ${d.winnerName} (${(d.ms / 1000).toFixed(1)} mp)!`;
        setTimeout(() => m._cleanup?.(), 4500);
      }
      launchPhoneFireworks(`🍾 ${d.winnerName} NYERT!`);
    });
    globalLiveSock.on('pl:push_game', d => showPushGameBanner(d));
    globalLiveSock.on('pl:push_hub', d => {
      if (document.body.dataset.partyHub) return;
      let el = document.getElementById('pa-push-bar'); if (el) el.remove();
      el = document.createElement('div'); el.id = 'pa-push-bar'; el.className = 'pa-push-bar';
      el.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div style="font-weight:900;font-size:0.95rem;">${String(d?.text || '🏠 Vissza a Főoldalra!').replace(/[<>&]/g, '')}</div>
          <button type="button" style="background:none;border:none;color:#cbd5e1;font-weight:900;cursor:pointer;font-size:1rem;">✕</button>
        </div>
        <a class="pa-push-go" href="/">🏠 VISSZA A FŐOLDALRA →</a>`;
      el.querySelector('button').onclick = () => el.remove();
      document.body.appendChild(el);
      playPartySfx('tick');
    });
    globalLiveSock.on('pl:cup_update', () => refreshCupModal());
    globalLiveSock.on('pl:poll_state', p => showLivePollModal(p));
    return globalLiveSock;
  }

  // Screen Wake Lock + First-Tap Silent Audio Unlock for phones!
  let paWakeLock = null;
  async function requestWakeLock() {
    try {
      if ('wakeLock' in navigator && document.visibilityState === 'visible') {
        paWakeLock = await navigator.wakeLock.request('screen');
      }
    } catch {}
  }
  function initMobileReliability() {
    requestWakeLock();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') requestWakeLock();
    });
    document.addEventListener('pointerdown', () => {
      try {
        if (!paAudioCtx) paAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (paAudioCtx.state === 'suspended') paAudioCtx.resume();
      } catch {}
    }, { once: true });
  }

  function boot() {
    applyPrefs(loadPrefs());
    registerPwa();
    initMobileReliability();
    initTelemetry();
    if (!document.body.dataset.partyHub) {
      enhanceGamePage();
      hookAutoLeaderboardOnVictory();
      initPartyLiveAndReconnect();
      getGlobalLiveSocket();
    } else {
      injectStyles();
      getGlobalLiveSocket();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
