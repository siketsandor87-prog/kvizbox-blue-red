(() => {
  const socket = io('/activity');

  const METHOD_LABELS = {
    draw: { icon: '✏️', name: 'RAJZOLÁS', desc: 'Rajzold le a telefonodon – mindenki élőben látja!' },
    describe: { icon: '🗣️', name: 'KÖRÜLÍRÁS', desc: 'Írd körül a szót anélkül, hogy kimondanád!' },
    mime: { icon: '🎭', name: 'MUTOGATÁS', desc: 'Mutogasd el némán – egy hangot se adj ki!' }
  };

  const els = {
    btnMute: document.getElementById('act-btn-mute'),
    home: document.getElementById('act-home'),
    lobby: document.getElementById('act-lobby'),
    game: document.getElementById('act-game'),
    gameover: document.getElementById('act-gameover'),

    inputName: document.getElementById('act-input-name'),
    inputCode: document.getElementById('act-input-code'),
    btnCreate: document.getElementById('act-btn-create'),
    btnJoin: document.getElementById('act-btn-join'),
    homeError: document.getElementById('act-home-error'),

    lobbyCode: document.getElementById('act-lobby-code'),
    lobbyQr: document.getElementById('act-lobby-qr'),
    lobbyUrl: document.getElementById('act-lobby-url'),
    playerCount: document.getElementById('act-player-count'),
    teamButtons: document.getElementById('act-team-buttons'),
    btnShuffle: document.getElementById('act-btn-shuffle'),
    teamsList: document.getElementById('act-teams-list'),

    setTeams: document.getElementById('act-set-teams'),
    setGoal: document.getElementById('act-set-goal'),
    setTime: document.getElementById('act-set-time'),
    packClassic: document.getElementById('act-pack-classic'),
    packParty: document.getElementById('act-pack-party'),
    packAdult: document.getElementById('act-pack-adult'),
    setTv: document.getElementById('act-set-tv'),

    btnLeave: document.getElementById('act-btn-leave'),
    btnStart: document.getElementById('act-btn-start'),
    waitHost: document.getElementById('act-wait-host'),

    board: document.getElementById('act-board'),
    turnWho: document.getElementById('act-turn-who'),
    openBadge: document.getElementById('act-open-badge'),
    timer: document.getElementById('act-timer'),

    pickView: document.getElementById('act-pick-view'),
    pickTitle: document.getElementById('act-pick-title'),
    cardsGrid: document.getElementById('act-cards-grid'),
    pickWait: document.getElementById('act-pick-wait'),
    pickWaitMsg: document.getElementById('act-pick-wait-msg'),

    playView: document.getElementById('act-play-view'),
    secretBar: document.getElementById('act-secret-bar'),
    secretWord: document.getElementById('act-secret-word'),
    btnToggleSecret: document.getElementById('act-btn-toggle-secret'),
    methodBanner: document.getElementById('act-method-banner'),
    canvasWrap: document.getElementById('act-canvas-wrap'),
    canvas: document.getElementById('act-canvas'),
    drawTools: document.getElementById('act-draw-tools'),
    btnClear: document.getElementById('act-btn-clear'),
    nonDrawStage: document.getElementById('act-non-draw-stage'),
    stageEmoji: document.getElementById('act-stage-emoji'),
    stageDesc: document.getElementById('act-stage-desc'),

    controls: document.getElementById('act-controls'),
    normalBtns: document.getElementById('act-normal-btns'),
    btnSuccess: document.getElementById('act-btn-success'),
    btnFail: document.getElementById('act-btn-fail'),
    openBtns: document.getElementById('act-open-btns'),
    openTeamBtns: document.getElementById('act-open-team-btns'),
    btnOpenFail: document.getElementById('act-btn-open-fail'),

    resultView: document.getElementById('act-result-view'),
    resEmoji: document.getElementById('act-res-emoji'),
    resTitle: document.getElementById('act-res-title'),
    resWord: document.getElementById('act-res-word'),
    resSub: document.getElementById('act-res-sub'),
    btnNext: document.getElementById('act-btn-next'),

    winnerTitle: document.getElementById('act-winner-title'),
    finalScores: document.getElementById('act-final-scores'),
    btnReplay: document.getElementById('act-btn-replay'),
    btnHomeEnd: document.getElementById('act-btn-home-end')
  };

  let myId = null;
  let state = null;
  let secretData = null;
  let secretHidden = false;
  let lastPhase = null;
  let lastTurn = null;
  let lastTime = null;
  let networkInfo = { lanUrl: window.location.origin };

  // Preload saved player name & URL ?room=
  const savedName = localStorage.getItem('kvizbox_player_name');
  if (savedName) els.inputName.value = savedName;
  const urlRoom = new URLSearchParams(window.location.search).get('room');
  if (urlRoom) els.inputCode.value = urlRoom.toUpperCase().slice(0, 4);

  fetch('/api/network-info').then(r => r.json()).then(d => { networkInfo = d; }).catch(() => {});

  function showScreen(name) {
    ['home', 'lobby', 'game', 'gameover'].forEach(k => {
      els[k].classList.toggle('active', k === name);
    });
  }

  function showError(msg) {
    els.homeError.textContent = msg || '';
    els.homeError.classList.toggle('hidden', !msg);
  }

  function loadQR(code) {
    const base = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
      ? (networkInfo.lanUrl || window.location.origin)
      : window.location.origin;
    const joinUrl = `${base}/activity.html?room=${code}`;
    els.lobbyUrl.textContent = joinUrl.replace(/^https?:\/\//, '');
    fetch(`/api/qr?text=${encodeURIComponent(joinUrl)}`)
      .then(r => r.json())
      .then(d => { if (d.dataUrl) els.lobbyQr.src = d.dataUrl; })
      .catch(() => {});
  }

  // ==================== CANVAS DRAWING ENGINE ====================
  const ctx = els.canvas.getContext('2d');
  let drawing = false;
  let lastPt = null;
  let brushColor = '#111111';
  let brushSize = 9;

  function clearCanvasLocal() {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, els.canvas.width, els.canvas.height);
  }
  clearCanvasLocal();

  function drawSegment(seg) {
    ctx.strokeStyle = seg.color || '#111111';
    ctx.lineWidth = seg.size || 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(seg.x0 * els.canvas.width, seg.y0 * els.canvas.height);
    ctx.lineTo(seg.x1 * els.canvas.width, seg.y1 * els.canvas.height);
    ctx.stroke();
  }

  function getNormPos(e) {
    const rect = els.canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
    };
  }

  function canDrawNow() {
    return state && state.phase === 'playing' && state.actor?.id === myId && state.chosenCardPublic?.method === 'draw';
  }

  function onPointerDown(e) {
    if (!canDrawNow()) return;
    e.preventDefault();
    drawing = true;
    lastPt = getNormPos(e);
  }

  function onPointerMove(e) {
    if (!drawing || !canDrawNow()) return;
    e.preventDefault();
    const pt = getNormPos(e);
    const seg = { x0: lastPt.x, y0: lastPt.y, x1: pt.x, y1: pt.y, color: brushColor, size: brushSize };
    drawSegment(seg);
    socket.emit('act:draw', seg);
    lastPt = pt;
  }

  function onPointerUp() {
    drawing = false;
    lastPt = null;
  }

  els.canvas.addEventListener('mousedown', onPointerDown);
  els.canvas.addEventListener('mousemove', onPointerMove);
  window.addEventListener('mouseup', onPointerUp);
  els.canvas.addEventListener('touchstart', onPointerDown, { passive: false });
  els.canvas.addEventListener('touchmove', onPointerMove, { passive: false });
  window.addEventListener('touchend', onPointerUp);

  document.querySelectorAll('.act-color').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.act-color').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      brushColor = btn.dataset.color;
    });
  });

  document.querySelectorAll('.act-size').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.act-size').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      brushSize = Number(btn.dataset.size) || 9;
    });
  });

  els.btnClear.addEventListener('click', () => {
    if (!canDrawNow()) return;
    clearCanvasLocal();
    socket.emit('act:clear_canvas');
  });

  // ==================== SOCKET LISTENERS ====================
  socket.on('act:draw', drawSegment);
  socket.on('act:clear_canvas', clearCanvasLocal);
  socket.on('act:sync_strokes', (strokes) => {
    clearCanvasLocal();
    (strokes || []).forEach(drawSegment);
  });

  socket.on('act:secret', (data) => {
    secretData = data;
    secretHidden = false;
    if (state) renderState(state);
  });

  socket.on('act:state', (newState) => {
    renderState(newState);
  });

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function renderBoard(st) {
    const goal = st.settings?.goalScore || 30;
    els.board.innerHTML = (st.teams || []).map(t => {
      const pct = Math.min(100, Math.round((t.score / goal) * 100));
      const isTurn = st.activeTeam === t.id;
      return `
        <div class="act-team-track ${isTurn ? 'active-turn' : ''}">
          <div class="act-track-hdr">
            <span>${t.emoji} ${esc(t.name)}</span>
            <span>${t.score} / ${goal}</span>
          </div>
          <div class="act-track-bar">
            <div class="act-track-fill" style="width:${pct}%;background:${t.color}"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderState(st) {
    const phaseChanged = lastPhase !== st.phase;
    const turnChanged = lastTurn !== st.turnNumber;
    const timeChanged = lastTime !== st.timeLeft;
    state = st;

    const me = st.players.find(p => p.id === myId);
    const isHost = Boolean(me?.isHost);
    const isActor = st.actor?.id === myId;

    if (turnChanged) {
      secretHidden = false;
      if (!isActor) secretData = null;
    }

    // ---- LOBBY ----
    if (st.phase === 'lobby') {
      showScreen('lobby');
      els.lobbyCode.textContent = st.code;
      els.playerCount.textContent = st.players.length;

      // Team join buttons
      els.teamButtons.innerHTML = st.teams.map(t => `
        <button class="act-team-btn ${me?.team === t.id ? 'active' : ''}" data-team="${t.id}" style="background:${t.color}">
          ${t.emoji} ${esc(t.name)}
        </button>
      `).join('');
      els.teamButtons.querySelectorAll('.act-team-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          window.kvizSound?.buttonClick('blue');
          socket.emit('act:set_team', { team: btn.dataset.team });
        });
      });
      if (els.btnShuffle) {
        els.btnShuffle.classList.toggle('hidden', !isHost);
        els.btnShuffle.onclick = () => {
          window.kvizSound?.buttonClick('blue');
          socket.emit('act:shuffle_teams');
        };
      }

      // Teams roster
      els.teamsList.innerHTML = st.teams.map(t => {
        const members = st.players.filter(p => p.team === t.id && !p.isTvHost);
        const names = members.length
          ? members.map(p => `${p.isHost ? '👑 ' : ''}${esc(p.name)}${p.id === myId ? ' (Te)' : ''}`).join(', ')
          : '<em style="opacity:0.55">Még nincs játékos</em>';
        return `
          <div class="act-team-group" style="border-left-color:${t.color}">
            <div class="act-team-group-title">${t.emoji} ${esc(t.name)} (${members.length})</div>
            <div class="act-team-members">${names}</div>
          </div>
        `;
      }).join('');

      // Sync settings
      els.setTeams.value = String(st.settings.teamCount || 2);
      els.setGoal.value = String(st.settings.goalScore || 30);
      els.setTime.value = String(st.settings.roundTime || 60);
      els.packClassic.checked = Boolean(st.settings.packs?.classic);
      els.packParty.checked = Boolean(st.settings.packs?.party);
      els.packAdult.checked = Boolean(st.settings.packs?.adult);
      els.setTv.checked = Boolean(st.settings.tvHostMode);

      [els.setTeams, els.setGoal, els.setTime, els.packClassic, els.packParty, els.packAdult, els.setTv]
        .forEach(el => { el.disabled = !isHost; });

      els.btnStart.classList.toggle('hidden', !isHost);
      els.waitHost.classList.toggle('hidden', isHost);
    }

    // ---- GAMEPLAY ----
    else if (['pick_card', 'playing', 'round_result'].includes(st.phase)) {
      showScreen('game');
      renderBoard(st);

      const actTeamObj = st.teams.find(t => t.id === st.activeTeam);
      els.turnWho.textContent = `${actTeamObj ? actTeamObj.emoji + ' ' + actTeamObj.name : ''} • Soron: ${st.actor?.name || '...'}${isActor ? ' (TE!)' : ''}`;
      els.openBadge.classList.toggle('hidden', !st.isOpenRound);
      els.timer.textContent = st.timeLeft;
      els.timer.classList.toggle('urgent', st.phase === 'playing' && st.timeLeft <= 10);

      if (st.phase === 'playing' && timeChanged && st.timeLeft <= 5 && st.timeLeft > 0) {
        window.kvizSound?.tick(true);
      }

      els.pickView.classList.toggle('hidden', st.phase !== 'pick_card');
      els.playView.classList.toggle('hidden', st.phase !== 'playing');
      els.resultView.classList.toggle('hidden', st.phase !== 'round_result');

      // A) PICK CARD
      if (st.phase === 'pick_card') {
        if (isActor && secretData?.cards) {
          els.pickTitle.textContent = '🎯 TE JÖSSZ! Válassz egy feladványt (csak te látod!):';
          els.pickWait.classList.add('hidden');
          els.cardsGrid.classList.remove('hidden');
          els.cardsGrid.innerHTML = secretData.cards.map(c => {
            const m = METHOD_LABELS[c.method] || METHOD_LABELS.describe;
            const packTag = c.pack === 'adult' ? ' 🌶️' : (c.pack === 'party' ? ' 🎉' : '');
            return `
              <button class="act-pick-card" data-idx="${c.index}">
                <span class="act-card-pts">${c.points} PONT${packTag}</span>
                <span class="act-card-method">${m.icon} ${m.name}</span>
                <span class="act-card-word">${esc(c.word)}</span>
              </button>
            `;
          }).join('');
          els.cardsGrid.querySelectorAll('.act-pick-card').forEach(btn => {
            btn.addEventListener('click', () => {
              window.kvizSound?.buttonClick('red');
              socket.emit('act:choose_card', { index: Number(btn.dataset.idx) });
            });
          });
        } else {
          els.pickTitle.textContent = `${st.actor?.name || 'A játékos'} kártyát választ...`;
          els.cardsGrid.classList.add('hidden');
          els.pickWait.classList.remove('hidden');
          els.pickWaitMsg.textContent = st.isOpenRound
            ? '⚡ RABLÁS KÖR KÖVETKEZIK! Minden csapat figyeljen!'
            : `${st.actor?.name || 'A soros játékos'} éppen választja a 3, 4 vagy 5 pontos feladványt...`;
        }
      }

      // B) PLAYING
      if (st.phase === 'playing' && st.chosenCardPublic) {
        const m = METHOD_LABELS[st.chosenCardPublic.method] || METHOD_LABELS.describe;
        els.methodBanner.textContent = `${m.icon} ${m.name} • ${st.chosenCardPublic.points} PONT`;

        // Secret word only for actor
        if (isActor && secretData?.chosenCard) {
          els.secretBar.classList.remove('hidden');
          els.secretWord.textContent = secretHidden ? '••••••' : secretData.chosenCard.word;
          els.btnToggleSecret.textContent = secretHidden ? '👁️ Mutat' : '👁️ Elrejt';
        } else {
          els.secretBar.classList.add('hidden');
        }

        const isDraw = st.chosenCardPublic.method === 'draw';
        els.canvasWrap.classList.toggle('hidden', !isDraw);
        els.drawTools.classList.toggle('hidden', !(isDraw && isActor));
        els.nonDrawStage.classList.toggle('hidden', isDraw);
        if (!isDraw) {
          els.stageEmoji.textContent = m.icon;
          els.stageDesc.textContent = isActor
            ? m.desc
            : `${st.actor?.name || 'A játékos'} most ${m.name.toLowerCase()} segítségével adja elő a feladványt!`;
        }

        // Controls for actor or host
        const canResolve = isActor || isHost;
        els.controls.classList.toggle('hidden', !canResolve);
        if (canResolve) {
          els.normalBtns.classList.toggle('hidden', st.isOpenRound);
          els.openBtns.classList.toggle('hidden', !st.isOpenRound);
          if (st.isOpenRound) {
            els.openTeamBtns.innerHTML = st.teams.map(t => `
              <button class="act-btn" data-win-team="${t.id}" style="background:${t.color}">${t.emoji} ${esc(t.name)}</button>
            `).join('');
            els.openTeamBtns.querySelectorAll('button').forEach(b => {
              b.addEventListener('click', () => {
                socket.emit('act:resolve', { success: true, winnerTeam: b.dataset.winTeam });
              });
            });
          } else {
            els.btnSuccess.textContent = `✅ KITALÁLTÁK! (+${st.chosenCardPublic.points} PONT)`;
          }
        }
      }

      // C) ROUND RESULT
      if (st.phase === 'round_result' && st.lastResult) {
        const res = st.lastResult;
        if (phaseChanged) {
          if (res.success) window.kvizSound?.correct();
          else window.kvizSound?.wrong();
        }
        const winTeam = st.teams.find(t => t.id === res.awardedTeam);
        els.resEmoji.textContent = res.success ? '🎉' : '😅';
        els.resTitle.textContent = res.success
          ? `${winTeam ? winTeam.emoji + ' ' + winTeam.name : 'Siker!'} +${res.points} PONT!`
          : 'Sajnos lejárt az idő / nem sikerült!';
        els.resWord.textContent = `A feladvány: ${res.word}`;
        els.resSub.textContent = `Következő kör ${st.timeLeft} másodperc múlva...`;
        els.btnNext.classList.toggle('hidden', !(isActor || isHost));
      }
    }

    // ---- GAME OVER ----
    else if (st.phase === 'gameover') {
      showScreen('gameover');
      if (phaseChanged) window.kvizSound?.victory();
      const wt = st.winnerTeam;
      els.winnerTitle.textContent = wt
        ? `🏆 ${wt.emoji} ${wt.name.toUpperCase()} NYERT!`
        : '🏆 A JÁTÉKNAK VÉGE!';
      const sorted = [...(st.teams || [])].sort((a, b) => b.score - a.score);
      els.finalScores.innerHTML = sorted.map((t, i) => `
        <div class="act-final-row" style="border-left:5px solid ${t.color}">
          <span>${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '4.'} ${t.emoji} ${esc(t.name)}</span>
          <span>${t.score} PONT</span>
        </div>
      `).join('');
      els.btnReplay.classList.toggle('hidden', !isHost);
    }

    lastPhase = st.phase;
    lastTurn = st.turnNumber;
    lastTime = st.timeLeft;
  }

  // ==================== UI EVENTS ====================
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
    socket.emit('act:create', { name }, (res) => {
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
    socket.emit('act:join', { code, name }, (res) => {
      if (!res?.ok) { showError(res?.error || 'Nem sikerült csatlakozni!'); return; }
      myId = res.playerId;
      loadQR(res.code);
    });
  });

  const emitSettings = () => {
    socket.emit('act:settings', {
      teamCount: Number(els.setTeams.value),
      goalScore: Number(els.setGoal.value),
      roundTime: Number(els.setTime.value),
      packs: {
        classic: els.packClassic.checked,
        party: els.packParty.checked,
        adult: els.packAdult.checked
      },
      tvHostMode: els.setTv.checked
    });
  };
  [els.setTeams, els.setGoal, els.setTime, els.packClassic, els.packParty, els.packAdult, els.setTv]
    .forEach(el => el.addEventListener('change', emitSettings));

  els.btnStart.addEventListener('click', () => {
    window.kvizSound?.ensureContext();
    socket.emit('act:start');
  });

  els.btnLeave.addEventListener('click', () => {
    socket.emit('act:leave');
    state = null;
    showScreen('home');
  });

  els.btnToggleSecret.addEventListener('click', () => {
    secretHidden = !secretHidden;
    if (state) renderState(state);
  });

  els.btnSuccess.addEventListener('click', () => socket.emit('act:resolve', { success: true }));
  els.btnFail.addEventListener('click', () => socket.emit('act:resolve', { success: false }));
  els.btnOpenFail.addEventListener('click', () => socket.emit('act:resolve', { success: false }));
  els.btnNext.addEventListener('click', () => socket.emit('act:next_turn'));
  els.btnReplay.addEventListener('click', () => socket.emit('act:restart_lobby'));
  els.btnHomeEnd.addEventListener('click', () => {
    socket.emit('act:leave');
    state = null;
    showScreen('home');
  });
})();
