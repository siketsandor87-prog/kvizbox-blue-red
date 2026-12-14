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
      isGoogle: localStorage.getItem(GOOGLE_KEY) === '1'
    };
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
  const BOT_NAMES = ['🤖 Béla', '🤖 Kata', '🤖 Peti'];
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
    chain:       { nsp: '/chain',       joinEv: 'ch:join',    stateEv: 'ch:state',    count: 2 },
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
    poker:       { nsp: '/poker',       joinEv: 'pk:join',    stateEv: 'pk:state',    count: 2, codeEl: '#pk-lobby-code',  createBtn: '#pk-btn-create' },
    rummy:       { nsp: '/rummy',       joinEv: 'rm:join',    stateEv: 'rm:state',    count: 1, codeEl: '#rm-lobby-code',  createBtn: '#rm-btn-create' }
  };

  function attachBotBrain(gameId, sock, botId) {
    let busy = false;
    let lastKey = '';
    const act = (key, fn, delay = 1100) => {
      if (busy || lastKey === key) return;
      lastKey = key;
      busy = true;
      setTimeout(() => { busy = false; try { fn(); } catch {} }, delay + Math.floor(Math.random() * 500));
    };

    const cfg = SOLO_CONFIG[gameId];
    if (!cfg) return;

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
        act(k + Math.random(), () => {
          const r = Math.floor(Math.random() * 10), c = Math.floor(Math.random() * 10);
          sock.emit('bs:fire', { r, c, weapon: 'normal' });
        }, 1000);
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
          if (valid.length) sock.emit('c4:drop', { col: rand(valid) });
        }, 900);
      }
      else if (gameId === 'chess' && st.phase === 'playing' && me && st.turn === me.color) {
        act(k + Math.random(), () => {
          // Pick a simple valid forward pawn or random legal move
          for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
            const p = st.board[r][c];
            if (p === me.color + 'P') {
              const nr = r + (me.color === 'w' ? -1 : 1);
              if (nr >= 0 && nr < 8 && !st.board[nr][c]) { sock.emit('chs:move', { r1: r, c1: c, r2: nr, c2: c }); return; }
            }
          }
        }, 1200);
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
    });
  }

  function spawnSoloBots(gameId, code) {
    const cfg = SOLO_CONFIG[gameId];
    if (!cfg || typeof window.io !== 'function') return;
    // Disconnect any old bots
    while (activeBots.length) { try { activeBots.pop().disconnect(); } catch {} }

    for (let i = 0; i < cfg.count; i++) {
      const botName = BOT_NAMES[i % BOT_NAMES.length];
      const botSock = window.io(cfg.nsp, { forceNew: true });
      activeBots.push(botSock);
      botSock.on('connect', () => {
        botSock.emit(cfg.joinEv, { code, name: botName }, res => {
          if (res?.ok) attachBotBrain(gameId, botSock, res.playerId || botSock.id);
        });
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
      // Poll briefly for the generated 4-letter room code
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

  window.partyAuth = {
    getStored,
    saveGoogleUser,
    saveGuestName,
    logout,
    verifySession,
    renderGoogleButton,
    enhanceGamePage
  };

  function boot() {
    initTelemetry();
    if (!document.body.dataset.partyHub) enhanceGamePage();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
