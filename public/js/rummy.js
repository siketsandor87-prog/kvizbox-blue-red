(() => {
  const socket = io('/rummy');

  const els = {
    btnHelp: document.getElementById('rm-btn-help'),
    btnMute: document.getElementById('rm-btn-mute'),
    helpModal: document.getElementById('rm-help-modal'),
    helpClose: document.getElementById('rm-help-close'),

    home: document.getElementById('rm-home'),
    lobby: document.getElementById('rm-lobby'),
    table: document.getElementById('rm-table'),

    inputName: document.getElementById('rm-input-name'),
    inputCode: document.getElementById('rm-input-code'),
    btnCreate: document.getElementById('rm-btn-create'),
    btnJoin: document.getElementById('rm-btn-join'),
    homeError: document.getElementById('rm-home-error'),

    lobbyCode: document.getElementById('rm-lobby-code'),
    lobbyQr: document.getElementById('rm-lobby-qr'),
    lobbyUrl: document.getElementById('rm-lobby-url'),
    playerCount: document.getElementById('rm-player-count'),
    playersList: document.getElementById('rm-players-list'),
    setHandSize: document.getElementById('rm-set-handsize'),
    setOpenPts: document.getElementById('rm-set-openpts'),
    btnLeave: document.getElementById('rm-btn-leave'),
    btnStart: document.getElementById('rm-btn-start'),
    waitHost: document.getElementById('rm-wait-host'),

    playersBar: document.getElementById('rm-players-bar'),
    statusBanner: document.getElementById('rm-status-banner'),
    msgToast: document.getElementById('rm-msg-toast'),
    btnDrawStock: document.getElementById('rm-btn-draw-stock'),
    btnDrawDiscard: document.getElementById('rm-btn-draw-discard'),
    stockCnt: document.getElementById('rm-stock-cnt'),
    discardSlot: document.getElementById('rm-discard-slot'),
    meldsList: document.getElementById('rm-melds-list'),

    roundOver: document.getElementById('rm-round-over'),
    winnerMsg: document.getElementById('rm-winner-msg'),
    roundScores: document.getElementById('rm-round-scores'),
    btnNextRound: document.getElementById('rm-btn-next-round'),
    btnBackLobby: document.getElementById('rm-btn-back-lobby'),

    handCnt: document.getElementById('rm-hand-cnt'),
    myHandEl: document.getElementById('rm-my-hand'),
    btnAutoSort: document.getElementById('rm-btn-autosort'),
    btnClearSel: document.getElementById('rm-clear-sel'),
    btnMeld: document.getElementById('rm-btn-meld'),
    btnDiscard: document.getElementById('rm-btn-discard')
  };

  const SORT_MODES = [
    { id: 'smart_runs', btn: '✨ Rendezés: Okos sorok', toast: '✨ Rendezés: Okos sorok előre (kék = sor, zöld = szett)' },
    { id: 'smart_sets', btn: '🧩 Rendezés: Okos szettek', toast: '🧩 Rendezés: Okos szettek előre (zöld = szett, kék = sor)' },
    { id: 'suit_asc',   btn: '♠️ Rendezés: Szín szerint', toast: '♠️ Rendezés: Szín és érték szerint (növekvő)' },
    { id: 'rank_asc',   btn: '🔢 Rendezés: Érték ↑', toast: '🔢 Rendezés: Érték szerint növekvő (2 → A)' },
    { id: 'rank_desc',  btn: '💎 Rendezés: Érték ↓', toast: '💎 Rendezés: Nagy lapok előre (Joker, A → 2)' }
  ];

  let myId = null;
  let state = null;
  let myHand = [];
  let selectedUids = new Set();
  let sortModeIdx = 0;
  let meldVisualMeta = new Map(); // uid -> { type: 'run'|'set', isEnd: boolean }
  let animateSortNext = false;
  let lastPhase = null;
  let networkInfo = { lanUrl: window.location.origin };

  const savedName = localStorage.getItem('kvizbox_player_name');
  if (savedName) els.inputName.value = savedName;
  const urlRoom = new URLSearchParams(window.location.search).get('room');
  if (urlRoom) els.inputCode.value = urlRoom.toUpperCase().slice(0, 4);

  fetch('/api/network-info').then(r => r.json()).then(d => { networkInfo = d; }).catch(() => {});

  function showScreen(name) {
    ['home', 'lobby', 'table'].forEach(k => els[k].classList.toggle('active', k === name));
  }

  function showError(msg) {
    els.homeError.textContent = msg || '';
    els.homeError.classList.toggle('hidden', !msg);
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!msg) { els.msgToast.classList.add('hidden'); return; }
    els.msgToast.textContent = msg;
    els.msgToast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.msgToast.classList.add('hidden'), 3800);
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function loadQR(code) {
    const base = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
      ? (networkInfo.lanUrl || window.location.origin)
      : window.location.origin;
    const joinUrl = `${base}/rummy.html?room=${code}`;
    els.lobbyUrl.textContent = joinUrl.replace(/^https?:\/\//, '');
    fetch(`/api/qr?text=${encodeURIComponent(joinUrl)}`)
      .then(r => r.json())
      .then(d => { if (d.dataUrl) els.lobbyQr.src = d.dataUrl; })
      .catch(() => {});
  }

  const SUIT_ORDER = { '♠': 1, '♥': 2, '♣': 3, '♦': 4, '🃏': 5 };

  function cmpSuitAsc(a, b) {
    if (a.isJoker !== b.isJoker) return a.isJoker ? 1 : -1;
    if (a.s !== b.s) return (SUIT_ORDER[a.s] || 9) - (SUIT_ORDER[b.s] || 9);
    return a.r - b.r;
  }
  function cmpRankAsc(a, b) {
    if (a.isJoker !== b.isJoker) return a.isJoker ? 1 : -1;
    if (a.r !== b.r) return a.r - b.r;
    return (SUIT_ORDER[a.s] || 9) - (SUIT_ORDER[b.s] || 9);
  }
  function cmpRankDesc(a, b) {
    if (a.isJoker !== b.isJoker) return a.isJoker ? -1 : 1;
    if (a.r !== b.r) return b.r - a.r;
    return (SUIT_ORDER[a.s] || 9) - (SUIT_ORDER[b.s] || 9);
  }

  function smartOrganizeHand(cards, setsFirst) {
    const used = new Set();
    const groups = [];
    const jokers = cards.filter(c => c.isJoker);
    const takeJoker = () => {
      const jk = jokers.find(j => !used.has(j.uid));
      if (jk) used.add(jk.uid);
      return jk || null;
    };

    const extractPureRuns = () => {
      for (const suit of ['♠', '♥', '♣', '♦']) {
        let found = true;
        while (found) {
          found = false;
          const avail = cards.filter(c => !c.isJoker && !used.has(c.uid) && c.s === suit);
          if (avail.length < 3) break;
          // Build map rank -> first available card; also allow Ace as 1
          const byVal = new Map();
          for (const c of avail) {
            if (!byVal.has(c.r)) byVal.set(c.r, c);
            if (c.r === 14 && !byVal.has(1)) byVal.set(1, c);
          }
          // Find longest consecutive run
          let bestRun = [];
          for (let start = 1; start <= 12; start++) {
            if (!byVal.has(start)) continue;
            const run = [];
            const runUids = new Set();
            let v = start;
            while (byVal.has(v) && !runUids.has(byVal.get(v).uid)) {
              const card = byVal.get(v);
              run.push(card);
              runUids.add(card.uid);
              v++;
            }
            if (run.length >= 3 && run.length > bestRun.length) {
              bestRun = run;
            }
          }
          if (bestRun.length >= 3) {
            bestRun.forEach(c => used.add(c.uid));
            groups.push({ type: 'run', cards: bestRun });
            found = true;
          }
        }
      }
    };

    const extractPureSets = () => {
      for (let r = 14; r >= 2; r--) {
        let found = true;
        while (found) {
          found = false;
          const avail = cards.filter(c => !c.isJoker && !used.has(c.uid) && c.r === r);
          const bySuit = new Map();
          for (const c of avail) {
            if (!bySuit.has(c.s)) bySuit.set(c.s, c);
          }
          if (bySuit.size >= 3) {
            const setCards = [...bySuit.values()].sort(cmpSuitAsc);
            setCards.forEach(c => used.add(c.uid));
            groups.push({ type: 'set', cards: setCards });
            found = true;
          }
        }
      }
    };

    const extractJokerRuns = () => {
      for (const suit of ['♠', '♥', '♣', '♦']) {
        let found = true;
        while (found) {
          found = false;
          if (!jokers.some(j => !used.has(j.uid))) return;
          const avail = cards.filter(c => !c.isJoker && !used.has(c.uid) && c.s === suit);
          if (avail.length < 2) break;
          const byVal = new Map();
          for (const c of avail) {
            if (!byVal.has(c.r)) byVal.set(c.r, c);
            if (c.r === 14 && !byVal.has(1)) byVal.set(1, c);
          }
          let best = null;
          for (let v = 1; v <= 13; v++) {
            const c1 = byVal.get(v);
            if (!c1) continue;
            // Case A: v and v+2 with 1 gap (e.g. 5, [Joker], 7)
            const cGap = byVal.get(v + 2);
            if (cGap && cGap.uid !== c1.uid) {
              best = [c1, 'JOKER', cGap];
              break;
            }
            // Case B: v and v+1 adjacent (e.g. 5, 6, [Joker])
            const cAdj = byVal.get(v + 1);
            if (cAdj && cAdj.uid !== c1.uid) {
              best = v + 1 < 14 ? [c1, cAdj, 'JOKER'] : ['JOKER', c1, cAdj];
              break;
            }
          }
          if (best) {
            const jk = takeJoker();
            if (!jk) return;
            const runCards = best.map(item => (item === 'JOKER' ? jk : item));
            runCards.forEach(c => used.add(c.uid));
            groups.push({ type: 'run', cards: runCards });
            found = true;
          }
        }
      }
    };

    const extractJokerSets = () => {
      for (let r = 14; r >= 2; r--) {
        if (!jokers.some(j => !used.has(j.uid))) return;
        const avail = cards.filter(c => !c.isJoker && !used.has(c.uid) && c.r === r);
        const bySuit = new Map();
        for (const c of avail) {
          if (!bySuit.has(c.s)) bySuit.set(c.s, c);
        }
        if (bySuit.size === 2) {
          const jk = takeJoker();
          if (!jk) return;
          const setCards = [...bySuit.values()].sort(cmpSuitAsc);
          setCards.push(jk);
          setCards.forEach(c => used.add(c.uid));
          groups.push({ type: 'set', cards: setCards });
        }
      }
    };

    if (setsFirst) {
      extractPureSets();
      extractPureRuns();
      extractJokerSets();
      extractJokerRuns();
    } else {
      extractPureRuns();
      extractPureSets();
      extractJokerRuns();
      extractJokerSets();
    }

    const leftovers = cards.filter(c => !used.has(c.uid)).sort(setsFirst ? cmpRankAsc : cmpSuitAsc);
    const ordered = [];
    const meta = new Map();
    for (const g of groups) {
      g.cards.forEach((c, idx) => {
        ordered.push(c);
        meta.set(c.uid, { type: g.type, isEnd: idx === g.cards.length - 1 });
      });
    }
    for (const c of leftovers) ordered.push(c);
    return { ordered, meta };
  }

  function sortHandCards() {
    meldVisualMeta.clear();
    const mode = SORT_MODES[sortModeIdx]?.id || 'smart_runs';
    if (els.btnAutoSort) {
      els.btnAutoSort.textContent = SORT_MODES[sortModeIdx].btn;
    }
    if (mode === 'smart_runs' || mode === 'smart_sets') {
      const res = smartOrganizeHand(myHand, mode === 'smart_sets');
      if (res.ordered.length === myHand.length) {
        myHand = res.ordered;
        meldVisualMeta = res.meta;
        return;
      }
    }
    if (mode === 'suit_asc') myHand.sort(cmpSuitAsc);
    else if (mode === 'rank_desc') myHand.sort(cmpRankDesc);
    else myHand.sort(cmpRankAsc);
  }

  function cardTileHTML(c, extra = '') {
    if (!c) return `<div class="rm-card-tile ${extra}" style="opacity:0.25;border-style:dashed"></div>`;
    const cls = `rm-card-tile ${c.isJoker ? 'joker' : (c.red ? 'red' : '')} ${extra}`;
    return `<div class="${cls}" data-uid="${esc(c.uid)}"><span class="c-r">${esc(c.label)}</span><span class="c-s">${esc(c.s)}</span></div>`;
  }

  function renderMyHand() {
    sortHandCards();
    // Prune stale selections
    const validUids = new Set(myHand.map(c => c.uid));
    for (const uid of [...selectedUids]) {
      if (!validUids.has(uid)) selectedUids.delete(uid);
    }

    const doAnim = animateSortNext;
    animateSortNext = false;

    els.handCnt.textContent = myHand.length;
    els.myHandEl.innerHTML = myHand.map((c, idx) => {
      const extras = [];
      if (selectedUids.has(c.uid)) extras.push('selected');
      const m = meldVisualMeta.get(c.uid);
      if (m) {
        extras.push(m.type === 'run' ? 'in-meld-run' : 'in-meld-set');
        if (m.isEnd && idx < myHand.length - 1) extras.push('meld-end');
      }
      if (doAnim) extras.push('sort-anim');
      return cardTileHTML(c, extras.join(' '));
    }).join('');
    els.myHandEl.querySelectorAll('.rm-card-tile').forEach(el => {
      el.addEventListener('click', () => {
        const uid = el.dataset.uid;
        if (selectedUids.has(uid)) selectedUids.delete(uid);
        else selectedUids.add(uid);
        renderMyHand();
        updateActionButtons();
      });
    });
    updateActionButtons();
  }

  function updateActionButtons() {
    const canPlay = state && state.phase === 'playing' && state.turnPlayerId === myId && state.turnStep === 'play';
    const cnt = selectedUids.size;
    els.btnMeld.textContent = `📤 LERAKÁS (${cnt} lap)`;
    els.btnMeld.disabled = !canPlay || cnt < 3;
    els.btnDiscard.textContent = cnt === 1 ? '⬇️ DOBÁS (1 lap)' : '⬇️ DOBÁS (jelölj ki 1 lapot)';
    els.btnDiscard.disabled = !canPlay || cnt !== 1;
  }

  socket.on('rummy:hand', (data) => {
    myHand = data?.hand || [];
    renderMyHand();
  });

  socket.on('rummy:state', (st) => {
    renderState(st);
  });

  function renderState(st) {
    const phaseChanged = lastPhase !== st.phase;
    state = st;
    const me = st.players.find(p => p.id === myId);
    const isHost = Boolean(me?.isHost);

    if (st.phase === 'lobby') {
      showScreen('lobby');
      els.lobbyCode.textContent = st.code;
      els.playerCount.textContent = st.players.length;
      els.playersList.innerHTML = st.players.map(p => `
        <li class="rm-pchip ${p.id === myId ? 'is-me' : ''}">
          ${p.isHost ? '👑 ' : '🎴 '}${esc(p.name)}${p.id === myId ? ' (Te)' : ''}
        </li>
      `).join('');

      els.setHandSize.value = String(st.settings.handSize || 14);
      els.setOpenPts.value = String(st.settings.openPoints ?? 30);
      els.setHandSize.disabled = !isHost;
      els.setOpenPts.disabled = !isHost;

      els.btnStart.classList.toggle('hidden', !isHost);
      els.btnStart.disabled = st.players.length < 2;
      els.waitHost.classList.toggle('hidden', isHost && st.players.length >= 2);
      els.waitHost.textContent = (isHost && st.players.length < 2)
        ? 'Legalább 2 játékos szükséges az induláshoz!'
        : 'Várakozás a játékvezető indítására...';
    } else {
      showScreen('table');

      // Players bar
      els.playersBar.innerHTML = st.players.map(p => `
        <div class="rm-pbadge ${st.turnPlayerId === p.id ? 'is-turn' : ''}">
          <span>${esc(p.name)}${p.id === myId ? ' (Te)' : ''}</span>
          <span>🎴 ${p.handCount} • ${p.totalPenalty} bp</span>
        </div>
      `).join('');

      const myTurn = st.turnPlayerId === myId && st.phase === 'playing';
      const turnPlayer = st.players.find(p => p.id === st.turnPlayerId);
      if (st.phase === 'round_over') {
        els.statusBanner.textContent = `🏆 ${st.roundWinner?.name || 'Valaki'} megnyerte a(z) ${st.roundNumber}. kört!`;
      } else if (myTurn) {
        els.statusBanner.textContent = st.turnStep === 'draw'
          ? '🎯 TE JÖSSZ! Húzz egy lapot a TALONBÓL vagy a DOBÓPAKLIRÓL!'
          : '🎯 TE JÖSSZ! Rakj le sort/szettet (opcionális), majd DOBJ el 1 lapot!';
      } else {
        els.statusBanner.textContent = `⏳ ${turnPlayer?.name || 'Valaki'} következik...`;
      }

      // Piles
      els.stockCnt.textContent = st.stockCount;
      els.discardSlot.innerHTML = cardTileHTML(st.discardTop);
      const canDraw = myTurn && st.turnStep === 'draw';
      els.btnDrawStock.classList.toggle('can-draw', canDraw);
      els.btnDrawDiscard.classList.toggle('can-draw', canDraw && Boolean(st.discardTop));

      // Melds
      if (!st.melds.length) {
        els.meldsList.innerHTML = '<div style="opacity:0.55;font-size:0.82rem;font-weight:700;">Még nincs lerakott sor vagy szett az asztalon.</div>';
      } else {
        els.meldsList.innerHTML = st.melds.map(m => `
          <div class="rm-meld-group" data-mid="${esc(m.id)}" title="Kattints rá a kijelölt lapok hozzáillesztéséhez!">
            ${m.cards.map(c => cardTileHTML(c, 'mini')).join('')}
          </div>
        `).join('');
        els.meldsList.querySelectorAll('.rm-meld-group').forEach(el => {
          el.addEventListener('click', () => {
            if (!(myTurn && st.turnStep === 'play' && selectedUids.size > 0)) return;
            socket.emit('rummy:layoff', { meldId: el.dataset.mid, cardUids: [...selectedUids] }, (res) => {
              if (!res?.ok) showToast(res?.error || 'Nem illeszthető hozzá!');
              else {
                selectedUids.clear();
                window.kvizSound?.correct();
              }
            });
          });
        });
      }

      // Round Over panel
      els.roundOver.classList.toggle('hidden', st.phase !== 'round_over');
      if (st.phase === 'round_over') {
        if (phaseChanged) window.kvizSound?.victory();
        els.winnerMsg.textContent = `🏆 ${st.roundWinner?.name || 'Valaki'} RÖMIT MONDOTT!`;
        const sorted = [...st.players].sort((a, b) => a.totalPenalty - b.totalPenalty);
        els.roundScores.innerHTML = sorted.map((p, i) => `
          <div class="rm-score-row">
            <span>${i === 0 ? '🥇' : `${i + 1}.`} ${esc(p.name)}</span>
            <span>+${p.lastRoundPenalty} bp (Össz: ${p.totalPenalty} bp)</span>
          </div>
        `).join('');
        els.btnNextRound.classList.toggle('hidden', !isHost);
        els.btnBackLobby.classList.toggle('hidden', !isHost);
      }

      updateActionButtons();
    }
    lastPhase = st.phase;
  }

  // ==================== EVENTS ====================
  els.btnHelp.addEventListener('click', () => els.helpModal.classList.remove('hidden'));
  els.helpClose.addEventListener('click', () => els.helpModal.classList.add('hidden'));
  els.helpModal.addEventListener('click', (e) => { if (e.target === els.helpModal) els.helpModal.classList.add('hidden'); });

  els.btnMute.addEventListener('click', () => {
    if (!window.kvizSound) return;
    const m = window.kvizSound.toggleMute();
    els.btnMute.textContent = m ? '🔇' : '🔊';
  });

  els.btnCreate.addEventListener('click', () => {
    window.kvizSound?.ensureContext();
    const name = els.inputName.value.trim();
    if (!name) { showError('Kérlek add meg a neved!'); els.inputName.focus(); return; }
    localStorage.setItem('kvizbox_player_name', name);
    showError('');
    socket.emit('rummy:create', { name }, (res) => {
      if (!res?.ok) { showError(res?.error || 'Hiba!'); return; }
      myId = res.playerId;
      loadQR(res.code);
    });
  });

  els.btnJoin.addEventListener('click', () => {
    window.kvizSound?.ensureContext();
    const name = els.inputName.value.trim();
    const code = els.inputCode.value.trim().toUpperCase();
    if (!name) { showError('Kérlek add meg a neved!'); els.inputName.focus(); return; }
    if (code.length < 4) { showError('Add meg a 4 betűs szobakódot!'); els.inputCode.focus(); return; }
    localStorage.setItem('kvizbox_player_name', name);
    showError('');
    socket.emit('rummy:join', { code, name }, (res) => {
      if (!res?.ok) { showError(res?.error || 'Nem sikerült csatlakozni!'); return; }
      myId = res.playerId;
      loadQR(res.code);
    });
  });

  const emitSettings = () => {
    socket.emit('rummy:settings', {
      handSize: Number(els.setHandSize.value),
      openPoints: Number(els.setOpenPts.value)
    });
  };
  els.setHandSize.addEventListener('change', emitSettings);
  els.setOpenPts.addEventListener('change', emitSettings);

  els.btnStart.addEventListener('click', () => { window.kvizSound?.ensureContext(); socket.emit('rummy:start'); });
  els.btnNextRound.addEventListener('click', () => socket.emit('rummy:start'));
  els.btnBackLobby.addEventListener('click', () => socket.emit('rummy:back_lobby'));
  els.btnLeave.addEventListener('click', () => { socket.emit('rummy:leave'); state = null; showScreen('home'); });

  els.btnDrawStock.addEventListener('click', () => {
    if (!(state?.phase === 'playing' && state.turnPlayerId === myId && state.turnStep === 'draw')) return;
    window.kvizSound?.buttonClick('blue');
    socket.emit('rummy:draw', { source: 'stock' });
  });
  els.btnDrawDiscard.addEventListener('click', () => {
    if (!(state?.phase === 'playing' && state.turnPlayerId === myId && state.turnStep === 'draw' && state.discardTop)) return;
    window.kvizSound?.buttonClick('blue');
    socket.emit('rummy:draw', { source: 'discard' });
  });

  els.btnMeld.addEventListener('click', () => {
    if (selectedUids.size < 3) return;
    socket.emit('rummy:meld', { cardUids: [...selectedUids] }, (res) => {
      if (!res?.ok) showToast(res?.error || 'Érvénytelen lerakás!');
      else {
        selectedUids.clear();
        window.kvizSound?.correct();
      }
    });
  });

  els.btnDiscard.addEventListener('click', () => {
    if (selectedUids.size !== 1) return;
    const [uid] = [...selectedUids];
    window.kvizSound?.buttonClick('red');
    socket.emit('rummy:discard', { cardUid: uid }, (res) => {
      if (res?.ok) selectedUids.clear();
    });
  });

  els.btnAutoSort.addEventListener('click', () => {
    sortModeIdx = (sortModeIdx + 1) % SORT_MODES.length;
    animateSortNext = true;
    window.kvizSound?.buttonClick('blue');
    renderMyHand();
    showToast(SORT_MODES[sortModeIdx].toast);
  });
  els.btnClearSel.addEventListener('click', () => { selectedUids.clear(); renderMyHand(); });
})();
