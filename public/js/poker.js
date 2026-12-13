(() => {
  const socket = io('/poker');

  const PHASE_LABELS = {
    preflop: 'PRE-FLOP',
    flop: 'FLOP',
    turn: 'TURN',
    river: 'RIVER',
    showdown: 'LAPMUTATÁS'
  };

  const els = {
    btnHelp: document.getElementById('pk-btn-help'),
    btnMute: document.getElementById('pk-btn-mute'),
    helpModal: document.getElementById('pk-help-modal'),
    helpClose: document.getElementById('pk-help-close'),

    home: document.getElementById('pk-home'),
    lobby: document.getElementById('pk-lobby'),
    table: document.getElementById('pk-table'),

    inputName: document.getElementById('pk-input-name'),
    inputCode: document.getElementById('pk-input-code'),
    btnCreate: document.getElementById('pk-btn-create'),
    btnJoin: document.getElementById('pk-btn-join'),
    homeError: document.getElementById('pk-home-error'),

    lobbyCode: document.getElementById('pk-lobby-code'),
    lobbyQr: document.getElementById('pk-lobby-qr'),
    lobbyUrl: document.getElementById('pk-lobby-url'),
    playerCount: document.getElementById('pk-player-count'),
    playersList: document.getElementById('pk-players-list'),

    setChips: document.getElementById('pk-set-chips'),
    setBlinds: document.getElementById('pk-set-blinds'),
    setEscalate: document.getElementById('pk-set-escalate'),
    setRebuy: document.getElementById('pk-set-rebuy'),
    setTv: document.getElementById('pk-set-tv'),
    btnLeave: document.getElementById('pk-btn-leave'),
    btnStart: document.getElementById('pk-btn-start'),
    waitHost: document.getElementById('pk-wait-host'),

    handInfo: document.getElementById('pk-hand-info'),
    blindsInfo: document.getElementById('pk-blinds-info'),
    phaseBadge: document.getElementById('pk-phase-badge'),
    btnBackLobby: document.getElementById('pk-btn-back-lobby'),
    seats: document.getElementById('pk-seats'),
    potVal: document.getElementById('pk-pot-val'),
    community: document.getElementById('pk-community'),
    winnerBanner: document.getElementById('pk-winner-banner'),

    myPanel: document.getElementById('pk-my-panel'),
    myCards: document.getElementById('pk-my-cards'),
    myChips: document.getElementById('pk-my-chips'),
    btnPeek: document.getElementById('pk-btn-peek'),
    btnRebuy: document.getElementById('pk-btn-rebuy'),

    actions: document.getElementById('pk-actions'),
    btnFold: document.getElementById('pk-btn-fold'),
    btnCall: document.getElementById('pk-btn-call'),
    btnRaise: document.getElementById('pk-btn-raise'),
    raiseSlider: document.getElementById('pk-raise-slider'),
    showdownBar: document.getElementById('pk-showdown-bar'),
    btnNextHand: document.getElementById('pk-btn-next-hand')
  };

  let myId = null;
  let state = null;
  let myHand = [];
  let cardsHidden = false;
  let lastPhase = null;
  let lastTurnId = null;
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

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function loadQR(code) {
    const base = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
      ? (networkInfo.lanUrl || window.location.origin)
      : window.location.origin;
    const joinUrl = `${base}/poker.html?room=${code}`;
    els.lobbyUrl.textContent = joinUrl.replace(/^https?:\/\//, '');
    fetch(`/api/qr?text=${encodeURIComponent(joinUrl)}`)
      .then(r => r.json())
      .then(d => { if (d.dataUrl) els.lobbyQr.src = d.dataUrl; })
      .catch(() => {});
  }

  function cardHTML(c, extraCls = '') {
    if (!c) return `<div class="playing-card slot ${extraCls}"></div>`;
    return `<div class="playing-card ${c.red ? 'red' : ''} ${extraCls}"><span class="c-rank">${esc(c.label)}</span><span class="c-suit">${esc(c.s)}</span></div>`;
  }

  function updateRaiseButtonLabel() {
    els.btnRaise.textContent = `⬆️ EMELÉS (${els.raiseSlider.value})`;
  }

  socket.on('poker:hand', (data) => {
    myHand = data?.cards || [];
    if (state) renderState(state);
  });

  socket.on('poker:state', (st) => {
    renderState(st);
  });

  function renderState(st) {
    const phaseChanged = lastPhase !== st.phase;
    const turnChanged = lastTurnId !== st.turnPlayerId;
    state = st;

    const me = st.players.find(p => p.id === myId);
    const isHost = Boolean(me?.isHost);

    if (st.phase === 'lobby') {
      showScreen('lobby');
      els.lobbyCode.textContent = st.code;
      const seated = st.players.filter(p => !p.isTvHost);
      els.playerCount.textContent = seated.length;
      els.playersList.innerHTML = st.players.map(p => `
        <li class="pk-pchip ${p.id === myId ? 'is-me' : ''}">
          ${p.isTvHost ? '📺 ' : (p.isHost ? '👑 ' : '🃏 ')}${esc(p.name)}${p.id === myId ? ' (Te)' : ''}
        </li>
      `).join('');

      els.setChips.value = String(st.settings.startingChips || 2000);
      els.setBlinds.value = String(st.settings.baseSB || 10);
      els.setEscalate.checked = Boolean(st.settings.blindEscalation);
      els.setRebuy.checked = Boolean(st.settings.allowRebuy);
      els.setTv.checked = Boolean(st.settings.tvHostMode);

      [els.setChips, els.setBlinds, els.setEscalate, els.setRebuy, els.setTv].forEach(el => { el.disabled = !isHost; });
      els.btnStart.classList.toggle('hidden', !isHost);
      els.btnStart.disabled = seated.length < 2;
      els.waitHost.classList.toggle('hidden', isHost && seated.length >= 2);
      if (isHost && seated.length < 2) {
        els.waitHost.textContent = 'Legalább 2 játékos szükséges az induláshoz!';
      } else {
        els.waitHost.textContent = 'Várakozás az osztó indítására...';
      }
    } else {
      showScreen('table');
      els.handInfo.textContent = `${st.handNumber}. leosztás`;
      els.blindsInfo.textContent = `Vakok: ${st.smallBlind} / ${st.bigBlind}`;
      els.phaseBadge.textContent = PHASE_LABELS[st.phase] || st.phase;
      els.btnBackLobby.classList.toggle('hidden', !isHost);

      // Seats
      const seated = st.players.filter(p => !p.isTvHost);
      els.seats.innerHTML = seated.map(p => {
        const isTurn = st.turnPlayerId === p.id;
        const isDealer = st.dealerId === p.id;
        let cardsHtml = '';
        if (p.revealedCards && p.revealedCards.length) {
          cardsHtml = `<div class="pk-seat-cards">${p.revealedCards.map(c => cardHTML(c, 'mini')).join('')}</div>`;
        } else if (p.inHand && !p.folded && st.phase !== 'showdown') {
          cardsHtml = `<div class="pk-seat-cards"><div class="playing-card back mini"></div><div class="playing-card back mini"></div></div>`;
        }
        return `
          <div class="pk-seat ${isTurn ? 'is-turn' : ''} ${p.folded ? 'folded' : ''}">
            <div class="pk-seat-top">
              <span>${esc(p.name)}${p.id === myId ? ' (Te)' : ''}</span>
              ${isDealer ? '<span class="pk-dealer-btn">D</span>' : ''}
            </div>
            <div class="pk-seat-chips">🪙 ${p.chips}${p.bet > 0 ? ` • Tét: ${p.bet}` : ''}</div>
            <div class="pk-seat-act">${esc(p.handName || p.lastAction || (isTurn ? '⏳ Gondolkodik...' : ''))}</div>
            ${cardsHtml}
          </div>
        `;
      }).join('');

      // Pot & Community Cards (5 slots)
      els.potVal.textContent = st.pot;
      let commHtml = '';
      for (let i = 0; i < 5; i++) {
        commHtml += cardHTML(st.community[i] || null);
      }
      els.community.innerHTML = commHtml;

      // Winner banner
      if (st.phase === 'showdown' && st.winners?.length) {
        if (phaseChanged) window.kvizSound?.victory();
        els.winnerBanner.textContent = st.winners.map(w =>
          `🏆 ${w.name} nyert +${w.amount} zsetont (${w.handName})`
        ).join(' • ');
        els.winnerBanner.classList.remove('hidden');
      } else {
        els.winnerBanner.classList.add('hidden');
      }

      // My private panel
      if (me?.isTvHost) {
        els.myPanel.classList.toggle('hidden', st.phase !== 'showdown');
        els.myCards.innerHTML = '';
        els.actions.classList.add('hidden');
        els.showdownBar.classList.toggle('hidden', !(st.phase === 'showdown' && isHost));
      } else {
        els.myPanel.classList.remove('hidden');
        els.myChips.textContent = me?.chips ?? 0;

        if (myHand.length === 2) {
          els.myCards.innerHTML = cardsHidden
            ? '<div class="playing-card back"></div><div class="playing-card back"></div>'
            : myHand.map(c => cardHTML(c)).join('');
        } else {
          els.myCards.innerHTML = '<div class="playing-card slot"></div><div class="playing-card slot"></div>';
        }
        els.btnPeek.textContent = cardsHidden ? '👁️ Mutat' : '👁️ Elrejt';

        const canRebuy = st.phase === 'showdown' && st.settings.allowRebuy && me && me.chips === 0;
        els.btnRebuy.classList.toggle('hidden', !canRebuy);

        // Betting controls
        const myTurn = st.turnPlayerId === myId && ['preflop', 'flop', 'turn', 'river'].includes(st.phase);
        els.actions.classList.toggle('hidden', !myTurn);
        if (myTurn && me) {
          if (turnChanged) window.kvizSound?.tick(false);
          const toCall = Math.max(0, st.currentBet - me.bet);
          els.btnCall.textContent = toCall === 0 ? '✅ PASSZ (Check)' : `✅ TARTÁS (${Math.min(me.chips, toCall)})`;
          const minTarget = Math.min(me.bet + me.chips, st.currentBet + st.minRaise);
          const maxTarget = me.bet + me.chips;
          els.raiseSlider.min = String(minTarget);
          els.raiseSlider.max = String(maxTarget);
          els.raiseSlider.step = String(Math.max(10, st.smallBlind));
          if (turnChanged || Number(els.raiseSlider.value) < minTarget) {
            els.raiseSlider.value = String(minTarget);
          }
          els.btnRaise.disabled = maxTarget <= st.currentBet;
          updateRaiseButtonLabel();
        }

        els.showdownBar.classList.toggle('hidden', !(st.phase === 'showdown' && isHost));
      }
    }

    lastPhase = st.phase;
    lastTurnId = st.turnPlayerId;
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
    socket.emit('poker:create', { name }, (res) => {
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
    socket.emit('poker:join', { code, name }, (res) => {
      if (!res?.ok) { showError(res?.error || 'Nem sikerült csatlakozni!'); return; }
      myId = res.playerId;
      loadQR(res.code);
    });
  });

  const emitSettings = () => {
    socket.emit('poker:settings', {
      startingChips: Number(els.setChips.value),
      baseSB: Number(els.setBlinds.value),
      blindEscalation: els.setEscalate.checked,
      allowRebuy: els.setRebuy.checked,
      tvHostMode: els.setTv.checked
    });
  };
  [els.setChips, els.setBlinds, els.setEscalate, els.setRebuy, els.setTv]
    .forEach(el => el.addEventListener('change', emitSettings));

  els.btnStart.addEventListener('click', () => { window.kvizSound?.ensureContext(); socket.emit('poker:start'); });
  els.btnLeave.addEventListener('click', () => { socket.emit('poker:leave'); state = null; showScreen('home'); });
  els.btnBackLobby.addEventListener('click', () => socket.emit('poker:back_lobby'));
  els.btnNextHand.addEventListener('click', () => socket.emit('poker:next_hand'));
  els.btnRebuy.addEventListener('click', () => socket.emit('poker:rebuy'));

  els.btnPeek.addEventListener('click', () => {
    cardsHidden = !cardsHidden;
    if (state) renderState(state);
  });

  els.raiseSlider.addEventListener('input', updateRaiseButtonLabel);
  document.querySelectorAll('.pk-q-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!state) return;
      const minV = Number(els.raiseSlider.min);
      const maxV = Number(els.raiseSlider.max);
      let v = minV;
      if (btn.dataset.q === 'half') v = Math.max(minV, Math.min(maxV, Math.round(state.pot / 2)));
      else if (btn.dataset.q === 'pot') v = Math.max(minV, Math.min(maxV, state.pot));
      else if (btn.dataset.q === 'allin') v = maxV;
      els.raiseSlider.value = String(v);
      updateRaiseButtonLabel();
    });
  });

  els.btnFold.addEventListener('click', () => { window.kvizSound?.buttonClick('red'); socket.emit('poker:action', { action: 'fold' }); });
  els.btnCall.addEventListener('click', () => {
    window.kvizSound?.buttonClick('blue');
    const me = state?.players.find(p => p.id === myId);
    const toCall = me ? Math.max(0, state.currentBet - me.bet) : 0;
    socket.emit('poker:action', { action: toCall === 0 ? 'check' : 'call' });
  });
  els.btnRaise.addEventListener('click', () => {
    window.kvizSound?.buttonClick('red');
    socket.emit('poker:action', { action: 'raise', amount: Number(els.raiseSlider.value) });
  });
})();
