(() => {
  const socket = io('/torpedo');

  const el = (id) => document.getElementById(id);
  const startSec = el('tp-start');
  const lobbySec = el('tp-lobby');
  const arenaSec = el('tp-arena');
  const nameInput = el('tp-name');
  const joinCodeInput = el('tp-join-code');
  const roomsList = el('tp-rooms-list');
  const roomCodeEl = el('tp-room-code');
  const blueCntEl = el('tp-blue-cnt');
  const redCntEl = el('tp-red-cnt');
  const blueListEl = el('tp-blue-list');
  const redListEl = el('tp-red-list');
  const setAimEl = el('tp-set-aim');
  const setShipsEl = el('tp-set-ships');
  const setGridEl = el('tp-set-grid');
  const roundLbl = el('tp-round-lbl');
  const phaseLbl = el('tp-phase-lbl');
  const readyLbl = el('tp-ready-lbl');
  const timerLbl = el('tp-timer-lbl');
  const backLobbyBtn = el('tp-back-lobby');
  const canvas = el('tp-canvas');
  const ctx = canvas.getContext('2d');

  // Auto-fill player name
  const savedName = (localStorage.getItem('kvizbox_player_name') || localStorage.getItem('partybox_guest_name') || '').trim();
  if (savedName) nameInput.value = savedName;

  // Web Audio SFX
  let audioCtx = null;
  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  }
  function playSfx(kind) {
    ensureAudio();
    if (!audioCtx || audioCtx.state !== 'running') return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    if (kind === 'mark') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.exponentialRampToValueAtTime(820, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.11);
    } else if (kind === 'cannon') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.25);
    } else if (kind === 'splash') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.18);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.21);
    } else if (kind === 'explosion' || kind === 'sink') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(kind === 'sink' ? 110 : 145, now);
      osc.frequency.exponentialRampToValueAtTime(24, now + (kind === 'sink' ? 0.55 : 0.34));
      gain.gain.setValueAtTime(kind === 'sink' ? 0.24 : 0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (kind === 'sink' ? 0.56 : 0.36));
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + (kind === 'sink' ? 0.58 : 0.38));
    } else if (kind === 'victory') {
      [440, 554, 659, 880].forEach((freq, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'triangle';
        o.frequency.setValueAtTime(freq, now + i * 0.1);
        g.gain.setValueAtTime(0.12, now + i * 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.35);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(now + i * 0.1); o.stop(now + i * 0.1 + 0.36);
      });
    }
  }

  let state = null;
  let projectiles = [];
  let particles = [];
  let ripples = [];
  let shakeMag = 0;
  let layout = { portrait: false, boards: { blue: null, red: null } };

  function showSection(which) {
    startSec.classList.toggle('hidden', which !== 'start');
    lobbySec.classList.toggle('hidden', which !== 'lobby');
    arenaSec.classList.toggle('hidden', which !== 'arena');
  }

  function renderRooms(rooms) {
    if (!rooms || !rooms.length) {
      roomsList.innerHTML = '<p class="tp-sub">Jelenleg nincs aktív szoba. Hozz létre egy újat!</p>';
      return;
    }
    roomsList.innerHTML = rooms.map(r => `
      <div class="tp-room-item">
        <div>
          <strong>${r.code}</strong> · ${r.hostName}
          <div style="font-size:0.8rem;color:#94a3b8;">${r.playerCount}/${r.maxPlayers} fő · ${r.phase === 'lobby' ? 'Váróterem' : `${r.round}. kör`}</div>
        </div>
        <button class="tp-btn" type="button" data-join="${r.code}" style="min-height:36px;padding:6px 12px;">Belépés</button>
      </div>
    `).join('');
  }

  roomsList.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-join]');
    if (!btn) return;
    ensureAudio();
    socket.emit('torpedo:join', { code: btn.dataset.join, name: nameInput.value.trim() || 'Matróz' }, (res) => {
      if (!res?.ok) alert(res?.error || 'Sikertelen csatlakozás');
    });
  });

  function readSettings() {
    return {
      aimSeconds: Number(setAimEl.value),
      minShips: Number(setShipsEl.value),
      gridSize: setGridEl.value
    };
  }

  el('tp-create-player').addEventListener('click', () => {
    ensureAudio();
    socket.emit('torpedo:create', { name: nameInput.value.trim() || 'Parancsnok', settings: readSettings(), isTv: false });
  });
  el('tp-create-tv').addEventListener('click', () => {
    ensureAudio();
    socket.emit('torpedo:create', { name: 'TV Főképernyő', settings: readSettings(), isTv: true });
  });
  el('tp-solo-btn').addEventListener('click', () => {
    ensureAudio();
    socket.emit('torpedo:create', { name: nameInput.value.trim() || 'Parancsnok', settings: readSettings(), isTv: false }, (res) => {
      if (!res?.ok) return;
      socket.emit('torpedo:add_bots', { count: 9 }, () => {
        socket.emit('torpedo:start');
      });
    });
  });
  el('tp-join-btn').addEventListener('click', () => {
    ensureAudio();
    socket.emit('torpedo:join', { code: joinCodeInput.value.trim().toUpperCase(), name: nameInput.value.trim() || 'Matróz', isTv: false }, (res) => {
      if (!res?.ok) alert(res?.error || 'Nem található szoba!');
    });
  });
  el('tp-join-tv-btn').addEventListener('click', () => {
    ensureAudio();
    socket.emit('torpedo:join', { code: joinCodeInput.value.trim().toUpperCase(), isTv: true }, (res) => {
      if (!res?.ok) alert(res?.error || 'Nem található szoba!');
    });
  });

  el('tp-join-blue').addEventListener('click', () => socket.emit('torpedo:switch_team', { team: 'blue' }));
  el('tp-join-red').addEventListener('click', () => socket.emit('torpedo:switch_team', { team: 'red' }));
  el('tp-add-bots').addEventListener('click', () => socket.emit('torpedo:add_bots', { count: 4 }));
  el('tp-shuffle-teams')?.addEventListener('click', () => socket.emit('torpedo:shuffle_teams'));
  el('tp-start-btn').addEventListener('click', () => socket.emit('torpedo:start', null, (res) => {
    if (!res?.ok && res?.error) alert(res.error);
  }));
  backLobbyBtn.addEventListener('click', () => socket.emit('torpedo:restart'));

  const urlParams = new URLSearchParams(window.location.search);
  const urlMode = urlParams.get('mode');
  const urlRoom = (urlParams.get('room') || '').trim().toUpperCase();
  if (urlRoom) joinCodeInput.value = urlRoom;
  let urlModeHandled = false;

  [setAimEl, setShipsEl, setGridEl].forEach(sel => {
    sel.addEventListener('change', () => {
      socket.emit('torpedo:update_settings', readSettings());
    });
  });

  function initOnConnect() {
    socket.emit('torpedo:list_rooms', (res) => {
      if (res?.rooms) renderRooms(res.rooms);
      if (res?.settings) {
        setAimEl.value = String(res.settings.aimSeconds || 10);
        setShipsEl.value = String(res.settings.minShips || 5);
        setGridEl.value = String(res.settings.gridSize || 'auto');
      }
      if (!urlModeHandled && (urlMode === 'solo' || urlMode === 'tv')) {
        urlModeHandled = true;
        if (urlMode === 'solo') {
          socket.emit('torpedo:create', { name: nameInput.value.trim() || 'Parancsnok', settings: readSettings(), isTv: false }, (cRes) => {
            if (!cRes?.ok) return;
            socket.emit('torpedo:add_bots', { count: 9 }, () => socket.emit('torpedo:start'));
          });
        } else if (urlMode === 'tv') {
          socket.emit('torpedo:create', { name: 'TV Főképernyő', settings: readSettings(), isTv: true });
        }
      }
    });
  }
  if (socket.connected) initOnConnect();
  socket.on('connect', initOnConnect);
  socket.on('torpedo:rooms_update', renderRooms);

  socket.on('torpedo:state', (next) => {
    const prevPhase = state?.phase;
    state = next;
    if (state.phase === 'lobby') {
      showSection('lobby');
      roomCodeEl.textContent = state.code;
      const blue = state.players.filter(p => p.team === 'blue');
      const red = state.players.filter(p => p.team === 'red');
      blueCntEl.textContent = String(blue.length);
      redCntEl.textContent = String(red.length);
      blueListEl.innerHTML = blue.map(p => `<span class="tp-pill">${p.name}</span>`).join('');
      redListEl.innerHTML = red.map(p => `<span class="tp-pill">${p.name}</span>`).join('');
      setAimEl.value = String(state.settings.aimSeconds);
      setShipsEl.value = String(state.settings.minShips);
      setGridEl.value = String(state.settings.gridSize);
    } else {
      showSection('arena');
      roundLbl.textContent = `${state.round}. KÖR`;
      const activeCount = state.players.filter(p => p.isBot || p.connected).length;
      const markedCount = state.players.filter(p => p.hasMarked).length;
      readyLbl.textContent = state.phase === 'aiming' ? `Célzás: ${markedCount}/${activeCount} X lerakva` : '';
      if (state.phase === 'aiming') {
        const enemyName = state.you ? (state.you.team === 'blue' ? 'PIROS FLOTTA' : 'KÉK FLOTTA') : 'ELLENSÉGES';
        phaseLbl.textContent = state.you
          ? `🎯 Koppints a ${enemyName} táblára egy X-ért!`
          : '🎯 A csapatok céloznak!';
      } else if (state.phase === 'firing') {
        phaseLbl.textContent = '💥 SORTŰZ INDUL!';
      } else if (state.phase === 'finished') {
        phaseLbl.textContent = state.winner === 'blue'
          ? '🏆 A KÉK FLOTTA GYŐZÖTT!'
          : state.winner === 'red'
            ? '🏆 A PIROS FLOTTA GYŐZÖTT!'
            : '🤝 DÖNTETLEN!';
        if (prevPhase !== 'finished') playSfx('victory');
      }
      backLobbyBtn.classList.toggle('hidden', state.phase !== 'finished');
      computeLayout();
    }
  });

  function computeLayout() {
    if (!state) return;
    const isPortrait = window.innerWidth < 820;
    const w = isPortrait ? Math.min(720, Math.max(340, window.innerWidth - 28)) : 1280;
    const h = isPortrait ? Math.round(w * 1.92) : 660;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const padX = isPortrait ? 24 : 36;
    const topHdr = 72;
    const gap = isPortrait ? 52 : 44;
    const boardW = isPortrait ? w - padX * 2 : (w - padX * 2 - gap) / 2;
    const boardH = isPortrait ? (h - topHdr - gap - 36) / 2 : h - topHdr - 36;
    const size = Math.floor(Math.min(boardW, boardH));
    const cell = size / state.gridSize;
    const blueX = isPortrait ? Math.round((w - size) / 2) : Math.round(w / 2 - gap / 2 - size);
    const blueY = topHdr;
    const redX = isPortrait ? blueX : Math.round(w / 2 + gap / 2);
    const redY = isPortrait ? topHdr + size + gap : topHdr;
    layout = {
      portrait: isPortrait,
      boards: {
        blue: { x: blueX, y: blueY, size, cell },
        red: { x: redX, y: redY, size, cell }
      }
    };
  }
  window.addEventListener('resize', computeLayout);

  socket.on('torpedo:salvo', ({ shots }) => {
    computeLayout();
    if (!layout.boards.blue || !layout.boards.red) return;
    playSfx('cannon');
    shots.forEach((shot, idx) => {
      const fromBoard = layout.boards[shot.attackerTeam];
      const toBoard = layout.boards[shot.defenderTeam];
      const startX = fromBoard.x + fromBoard.size / 2;
      const startY = fromBoard.y + fromBoard.size / 2;
      const endX = toBoard.x + (shot.x + 0.5) * toBoard.cell;
      const endY = toBoard.y + (shot.y + 0.5) * toBoard.cell;
      projectiles.push({
        startX, startY, endX, endY,
        progress: -idx * 0.08,
        speed: 0.024,
        hit: shot.hit,
        sunk: Boolean(shot.sunkShip),
        team: shot.attackerTeam,
        resolved: false
      });
    });
  });

  function spawnExplosion(x, y, isSunk) {
    const count = isSunk ? 38 : 20;
    const colors = ['#fef08a', '#f97316', '#ef4444', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (isSunk ? 1.8 : 1.1) + Math.random() * 4.5;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: (isSunk ? 4 : 2.5) + Math.random() * 4,
        alpha: 1,
        color: colors[i % colors.length]
      });
    }
    shakeMag = Math.max(shakeMag, isSunk ? 14 : 7);
    playSfx(isSunk ? 'sink' : 'explosion');
  }

  function spawnSplash(x, y) {
    ripples.push({ x, y, r: 4, maxR: 28, alpha: 0.9 });
    for (let i = 0; i < 10; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.8 + Math.random() * 2.2;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 2.5,
        alpha: 0.9,
        color: '#bae6fd'
      });
    }
    playSfx('splash');
  }

  canvas.addEventListener('pointerdown', (ev) => {
    if (!state || state.phase !== 'aiming' || !state.you) return;
    ensureAudio();
    const rect = canvas.getBoundingClientRect();
    const cx = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const cy = (ev.clientY - rect.top) * (canvas.height / rect.height);
    const targetTeam = state.you.team === 'blue' ? 'red' : 'blue';
    const b = layout.boards[targetTeam];
    if (!b) return;
    if (cx < b.x || cy < b.y || cx > b.x + b.size || cy > b.y + b.size) return;
    const gx = Math.floor((cx - b.x) / b.cell);
    const gy = Math.floor((cy - b.y) / b.cell);
    socket.emit('torpedo:mark', { x: gx, y: gy }, (res) => {
      if (res?.ok) playSfx('mark');
      else if (res?.error) phaseLbl.textContent = `⚠️ ${res.error}`;
    });
  });

  function drawBoard(teamKey, boardState, box, now) {
    const isBlue = teamKey === 'blue';
    const accent = isBlue ? '#38bdf8' : '#fb7185';
    const isMyTarget = state.you && state.you.team !== teamKey && state.phase === 'aiming';

    // Header above board
    ctx.save();
    ctx.font = 'bold 17px Segoe UI, sans-serif';
    ctx.fillStyle = accent;
    ctx.textAlign = 'left';
    ctx.fillText(isBlue ? '🔵 KÉK FLOTTA' : '🔴 PIROS FLOTTA', box.x, box.y - 32);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 14px Segoe UI, sans-serif';
    ctx.fillText(`Hajók: ${boardState.aliveShipsCount}/${boardState.totalShips}`, box.x + box.size, box.y - 32);

    if (isMyTarget) {
      ctx.fillStyle = '#facc15';
      ctx.textAlign = 'center';
      ctx.font = 'bold 13px Segoe UI, sans-serif';
      ctx.fillText('▼ KOPPINTÁS IDE A CÉLZÁSHOZ ▼', box.x + box.size / 2, box.y - 10);
    }

    // Ocean gradient & subtle animated waves
    const grad = ctx.createLinearGradient(box.x, box.y, box.x, box.y + box.size);
    grad.addColorStop(0, '#071b36');
    grad.addColorStop(1, '#041022');
    ctx.fillStyle = grad;
    ctx.fillRect(box.x, box.y, box.size, box.size);

    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y, box.size, box.size);
    ctx.clip();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 2;
    for (let w = 0; w < 6; w++) {
      const yOff = box.y + (w + 0.5) * (box.size / 6) + Math.sin(now / 700 + w) * 5;
      ctx.beginPath();
      ctx.moveTo(box.x, yOff);
      ctx.bezierCurveTo(box.x + box.size * 0.33, yOff - 8, box.x + box.size * 0.66, yOff + 8, box.x + box.size, yOff);
      ctx.stroke();
    }
    // Radar sweep line
    const sweepAngle = (now / 2600 + (isBlue ? 0 : Math.PI)) % (Math.PI * 2);
    const cx = box.x + box.size / 2;
    const cy = box.y + box.size / 2;
    ctx.strokeStyle = isBlue ? 'rgba(56, 189, 248, 0.14)' : 'rgba(251, 113, 133, 0.14)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepAngle) * box.size, cy + Math.sin(sweepAngle) * box.size);
    ctx.stroke();
    ctx.restore();

    // Grid lines
    ctx.strokeStyle = isMyTarget ? 'rgba(250, 204, 21, 0.28)' : 'rgba(148, 163, 184, 0.18)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= state.gridSize; i++) {
      const px = box.x + i * box.cell;
      const py = box.y + i * box.cell;
      ctx.beginPath(); ctx.moveTo(px, box.y); ctx.lineTo(px, box.y + box.size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(box.x, py); ctx.lineTo(box.x + box.size, py); ctx.stroke();
    }

    // Border glow
    ctx.strokeStyle = isMyTarget ? '#facc15' : accent;
    ctx.lineWidth = isMyTarget ? 3 : 2;
    ctx.strokeRect(box.x, box.y, box.size, box.size);

    // Sunk ships (only revealed once sunk!)
    for (const ship of boardState.sunkShips) {
      const minX = Math.min(...ship.cells.map(c => c.x));
      const minY = Math.min(...ship.cells.map(c => c.y));
      const maxX = Math.max(...ship.cells.map(c => c.x));
      const maxY = Math.max(...ship.cells.map(c => c.y));
      const sx = box.x + minX * box.cell + 3;
      const sy = box.y + minY * box.cell + 3;
      const sw = (maxX - minX + 1) * box.cell - 6;
      const sh = (maxY - minY + 1) * box.cell - 6;
      ctx.fillStyle = 'rgba(127, 29, 29, 0.72)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, 8);
      ctx.fill();
      ctx.stroke();
    }

    // Shots (misses & burning hits)
    for (const shot of boardState.shots) {
      const sx = box.x + (shot.x + 0.5) * box.cell;
      const sy = box.y + (shot.y + 0.5) * box.cell;
      if (shot.hit) {
        const flicker = 0.8 + Math.sin(now / 90 + shot.x * 3 + shot.y) * 0.2;
        ctx.fillStyle = `rgba(249, 115, 22, ${0.45 * flicker})`;
        ctx.beginPath(); ctx.arc(sx, sy, box.cell * 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(sx, sy, box.cell * 0.22 * flicker, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.42)';
        ctx.beginPath(); ctx.arc(sx, sy, box.cell * 0.16, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Live X marks during aiming
    for (const mark of boardState.marks || []) {
      const mx = box.x + (mark.x + 0.5) * box.cell;
      const my = box.y + (mark.y + 0.5) * box.cell;
      const isMine = state.you && mark.playerId === state.you.id;
      const pulse = 1 + Math.sin(now / 160) * 0.08;
      const r = box.cell * 0.28 * pulse;
      ctx.strokeStyle = isMine ? '#facc15' : '#38bdf8';
      ctx.lineWidth = isMine ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(mx - r, my - r); ctx.lineTo(mx + r, my + r);
      ctx.moveTo(mx + r, my - r); ctx.lineTo(mx - r, my + r);
      ctx.stroke();
      ctx.font = 'bold 10px Segoe UI, sans-serif';
      ctx.fillStyle = isMine ? '#fef08a' : '#cbd5e1';
      ctx.textAlign = 'center';
      ctx.fillText(mark.playerName.slice(0, 8), mx, my + box.cell * 0.43);
    }
    ctx.restore();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!state || state.phase === 'lobby') return;

    if (state.phase === 'aiming' && state.aimEndsAt) {
      const rem = Math.max(0, Math.ceil((state.aimEndsAt - Date.now()) / 1000));
      timerLbl.textContent = `${rem}s`;
    } else if (state.phase === 'firing') {
      timerLbl.textContent = '🔥';
    } else {
      timerLbl.textContent = '🏁';
    }

    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (shakeMag > 0.3) {
      ctx.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);
      shakeMag *= 0.88;
    }

    if (layout.boards.blue && state.boards?.blue) drawBoard('blue', state.boards.blue, layout.boards.blue, now);
    if (layout.boards.red && state.boards?.red) drawBoard('red', state.boards.red, layout.boards.red, now);

    // Flying projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.progress += p.speed;
      if (p.progress < 0) continue;
      if (p.progress >= 1) {
        if (!p.resolved) {
          p.resolved = true;
          if (p.hit) spawnExplosion(p.endX, p.endY, p.sunk);
          else spawnSplash(p.endX, p.endY);
        }
        projectiles.splice(i, 1);
        continue;
      }
      const t = p.progress;
      const arc = Math.sin(t * Math.PI) * 95;
      const x = p.startX + (p.endX - p.startX) * t;
      const y = p.startY + (p.endY - p.startY) * t - arc;
      ctx.fillStyle = p.team === 'blue' ? '#38bdf8' : '#fb7185';
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    }

    // Ripples & particles
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 0.9;
      rp.alpha *= 0.93;
      ctx.strokeStyle = `rgba(186, 230, 253, ${rp.alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2); ctx.stroke();
      if (rp.alpha < 0.04) ripples.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx; pt.y += pt.vy;
      pt.alpha *= 0.92;
      ctx.globalAlpha = pt.alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      if (pt.alpha < 0.05) particles.splice(i, 1);
    }

    ctx.restore();
  }
  requestAnimationFrame(frame);
})();
