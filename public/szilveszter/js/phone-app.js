import { GAME_CATALOG } from './catalog.js';
import { soundEngine } from './SoundEngine.js';
import { burstConfetti, burstSparks, esc, renderPodiumOverlay, setupAvatarPad, vibrate } from './fx.js';
import { initThemeSwitcher } from './ThemeEngine.js';
import { tvShowRenderers } from './render-tv-shows.js';
import { boardCardRenderers } from './render-board-cards.js';
import { partyGameRenderers } from './render-party-games.js';
import { ezustToRenderer } from './render-ezust-to.js';

const ALL_RENDERERS = { ...tvShowRenderers, ...boardCardRenderers, ...partyGameRenderers, ezust_to: ezustToRenderer };

const socket = io('/szilveszter');
const mainEl = document.getElementById('phone-main');
const roomBadge = document.getElementById('ph-room-badge');
const backGamesBtn = document.getElementById('ph-back-games');
const muteBtn = document.getElementById('ph-mute-btn');
const gmBtn = document.getElementById('ph-gm-btn');
const leaveBtn = document.getElementById('ph-leave-btn');
const gmModal = document.getElementById('ph-gm-modal');

let latestState = null;
let joinedRoom = null;
let lastGameOverKey = null;
let lastCtrlPhaseKey = null;
let autoSoloTriggered = false;
let preselectedGameId = new URLSearchParams(location.search).get('game') || '';

function emit(ev, data) { socket.emit(ev, data); }

initThemeSwitcher(document.getElementById('ph-theme-btn'), { compact: true });

muteBtn.onclick = () => {
  soundEngine.setMuted(!soundEngine.muted);
  muteBtn.textContent = soundEngine.muted ? '🔇' : '🔊';
};

backGamesBtn.onclick = () => emit('gm_action', { type: 'back_to_lobby' });
leaveBtn.onclick = () => {
  emit('leave_room');
  sessionStorage.removeItem('szilveszter_room');
  if (location.search.includes('room=') || location.search.includes('autojoin=')) {
    history.replaceState({}, '', location.pathname);
  }
  joinedRoom = null;
  latestState = null;
  roomBadge.classList.add('hidden');
  backGamesBtn.classList.add('hidden');
  gmBtn.classList.add('hidden');
  muteBtn.classList.add('hidden');
  leaveBtn.classList.add('hidden');
  renderEntry();
};

function getOwnedRooms() {
  try { return JSON.parse(localStorage.getItem('szilveszter_owned_rooms') || '{}'); } catch { return {}; }
}
function saveOwnedRoom(code, token) {
  const map = getOwnedRooms();
  map[code] = token;
  localStorage.setItem('szilveszter_owned_rooms', JSON.stringify(map));
}
function removeOwnedRoom(code) {
  const map = getOwnedRooms();
  delete map[code];
  localStorage.setItem('szilveszter_owned_rooms', JSON.stringify(map));
}

function renderGmPlayersList() {
  const box = document.getElementById('ph-gm-players');
  if (!box || !latestState?.lobby) return;
  const meId = latestState.me?.id;
  const players = latestState.lobby.players || [];
  box.innerHTML = players.map(p => `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:5px 8px;border-radius:8px;background:rgba(15,23,42,0.75);border:1px solid rgba(255,255,255,0.12);font-size:0.8rem;">
      <span>${p.isBot ? '🤖 ' : ''}${esc(p.name)}${p.id === meId ? ' (Te)' : ''}</span>
      ${p.id !== meId ? `<button type="button" class="btn btn-sm btn-red gm-kick-btn" data-pid="${esc(p.id)}" style="padding:2px 8px;font-size:0.72rem;">✕ Kirúg</button>` : '<span style="font-size:0.7rem;color:#FBBF24;">👑 Gazda</span>'}
    </div>
  `).join('');
  box.querySelectorAll('.gm-kick-btn').forEach(b => {
    b.onclick = () => emit('gm_action', { type: 'kick_player', playerId: b.dataset.pid });
  });
}

gmBtn.onclick = () => { renderGmPlayersList(); gmModal.classList.remove('hidden'); };
document.getElementById('ph-gm-close').onclick = () => gmModal.classList.add('hidden');
document.getElementById('ph-gm-lobby').onclick = () => { emit('gm_action', { type: 'back_to_lobby' }); gmModal.classList.add('hidden'); };
document.getElementById('ph-gm-next').onclick = () => { emit('gm_action', { type: 'force_next' }); gmModal.classList.add('hidden'); };
document.getElementById('ph-gm-pause').onclick = () => emit('gm_action', { type: 'toggle_pause' });
document.getElementById('ph-gm-bots').onclick = () => emit('gm_action', { type: 'toggle_bots' });
document.getElementById('ph-gm-mode').onclick = () => {
  const next = latestState?.lobby?.displayMode === 'PHONE_ONLY' ? 'TV_AND_PHONE' : 'PHONE_ONLY';
  emit('gm_action', { type: 'set_display_mode', mode: next });
  gmModal.classList.add('hidden');
};
document.getElementById('ph-gm-close-room')?.addEventListener('click', () => {
  if (!confirm('Biztosan bezárod a szobát minden játékosnak?')) return;
  if (joinedRoom) removeOwnedRoom(joinedRoom);
  emit('gm_action', { type: 'close_room' });
  gmModal.classList.add('hidden');
});

socket.on('connect', () => {
  if (joinedRoom) {
    emit('join_room', {
      code: joinedRoom,
      name: localStorage.getItem('kvizbox_player_name') || 'Játékos',
      token: sessionStorage.getItem('szilveszter_token') || localStorage.getItem('szilveszter_token') || undefined,
      reconnecting: true
    });
  }
});

socket.on('joined_ok', ({ roomCode, token, isGM }) => {
  joinedRoom = roomCode;
  sessionStorage.setItem('szilveszter_token', token);
  localStorage.setItem('szilveszter_token', token);
  sessionStorage.setItem('szilveszter_room', roomCode);
  if (isGM) saveOwnedRoom(roomCode, token);
  roomBadge.textContent = `SZOBA: ${roomCode}`;
  roomBadge.classList.remove('hidden');
  leaveBtn.classList.remove('hidden');
});

socket.on('room_closed', ({ code, message }) => {
  if (code) removeOwnedRoom(code);
  sessionStorage.removeItem('szilveszter_room');
  if (location.search.includes('room=') || location.search.includes('autojoin=')) {
    history.replaceState({}, '', location.pathname);
  }
  joinedRoom = null;
  latestState = null;
  gmModal.classList.add('hidden');
  roomBadge.classList.add('hidden');
  backGamesBtn.classList.add('hidden');
  gmBtn.classList.add('hidden');
  muteBtn.classList.add('hidden');
  leaveBtn.classList.add('hidden');
  renderEntry();
  if (message) alert(message);
});

socket.on('kicked', () => {
  sessionStorage.removeItem('szilveszter_room');
  if (location.search.includes('room=') || location.search.includes('autojoin=')) {
    history.replaceState({}, '', location.pathname);
  }
  joinedRoom = null;
  latestState = null;
  roomBadge.classList.add('hidden');
  backGamesBtn.classList.add('hidden');
  gmBtn.classList.add('hidden');
  muteBtn.classList.add('hidden');
  leaveBtn.classList.add('hidden');
  renderEntry();
});

socket.on('sound_event', ({ sound, delayMs }) => {
  if ((latestState?.lobby?.effectiveDisplayMode || latestState?.lobby?.displayMode) === 'PHONE_ONLY') {
    soundEngine.play(sound, delayMs || 0);
    if (sound === 'win' || sound === 'jackpot') burstSparks(0.5, 0.35, '#FBBF24', 36);
    else if (sound === 'correct') burstSparks(0.5, 0.4, '#22C55E', 20);
  }
});

setInterval(() => {
  const g = latestState?.game;
  if (!g?.deadline) return;
  const rem = Math.max(0, Math.ceil((g.deadline - Date.now()) / 1000));
  mainEl.querySelectorAll('[data-live-timer]').forEach(el => { el.textContent = `⏱️ ${rem} mp`; });
  mainEl.querySelectorAll('[data-live-bomb-sec]').forEach(el => { el.textContent = String(rem); });
  mainEl.querySelectorAll('[data-live-bar]').forEach(fillEl => {
    const maxMs = Number(fillEl.dataset.maxMs || 15000);
    const pct = Math.max(0, Math.min(100, Math.round(((g.deadline - Date.now()) / maxMs) * 100)));
    fillEl.style.width = `${pct}%`;
    fillEl.classList.toggle('urgent', rem <= 5);
  });
}, 250);

socket.on('activity_draw', (stroke) => {
  if (latestState?.game?.gameId !== 'activity') return;
  latestState.game.strokes = latestState.game.strokes || [];
  if (stroke.op === 'clear') latestState.game.strokes = [];
  else latestState.game.strokes.push(stroke);
  const c = mainEl.querySelector('#act-tv-canvas');
  if (c) partyGameRenderers.activity.replayStrokes(c, latestState.game.strokes);
});

const UNIFIED_STAGE_GAMES = new Set(['milliomos', 'honfoglalo', 'all_az_alku', 'maradj_talpon', 'kvizbox', 'monopoly', 'poker']);

function renderCurrentState(state) {
  if (!state) return;
  const lb = state.lobby;
  const me = state.me || {};
  const isPhoneOnly = (lb.effectiveDisplayMode || lb.displayMode) === 'PHONE_ONLY';
  gmBtn.classList.toggle('hidden', !me.isGM);
  backGamesBtn.classList.toggle('hidden', !me.isGM || !state.game);
  muteBtn.classList.toggle('hidden', !isPhoneOnly);
  leaveBtn.classList.remove('hidden');

  if (!state.game) {
    lastCtrlPhaseKey = null;
    renderPhoneLobby(state);
    return;
  }

  const renderer = ALL_RENDERERS[state.game.gameId];
  if (!renderer) return;

  const isCompact = window.innerWidth < 768;
  const g = state.game;
  const p = state.privateState || {};
  const needsSeparateCtrl = !UNIFIED_STAGE_GAMES.has(g.gameId)
    || Boolean(p.isPhoneTarget)
    || Boolean(g.audiencePoll?.active && !p.isActive)
    || Boolean(g.gameId === 'all_az_alku' && !p.isActive && p.myGuardedCases?.length)
    || Boolean(g.gameId === 'milliomos' && !p.isActive);

  const ctrlPhaseKey = `${g.gameId}:${g.phase}:${g.question?.kerdes || ''}:${g.puzzle?.minta || ''}:${g.turnSeatId || g.turnTeamId || g.currentContenderId || ''}`;
  const activeEl = document.activeElement;
  const typingInMain = activeEl && activeEl.tagName === 'INPUT' && mainEl.contains(activeEl) && lastCtrlPhaseKey === ctrlPhaseKey;

  if (isPhoneOnly) {
    let topEl = mainEl.querySelector('#po-top');
    let botEl = mainEl.querySelector('#po-bot');
    if (!topEl || (needsSeparateCtrl && !botEl) || (!needsSeparateCtrl && botEl)) {
      mainEl.innerHTML = needsSeparateCtrl
        ? `<div id="po-top" class="phone-only-top"></div><div id="po-bot" class="phone-only-bottom"></div>`
        : `<div id="po-top" class="phone-only-top" style="height:100%;"></div>`;
      topEl = mainEl.querySelector('#po-top');
      botEl = mainEl.querySelector('#po-bot');
    }
    if (!typingInMain) {
      renderer.renderStage(topEl, state, isCompact, { emit });
      if (needsSeparateCtrl && botEl) {
        renderer.renderController(botEl, state, { emit });
      }
      lastCtrlPhaseKey = ctrlPhaseKey;
    } else if (g.deadline) {
      const rem = Math.max(0, Math.ceil((g.deadline - Date.now()) / 1000));
      const tEl = topEl.querySelector('[data-live-timer]');
      if (tEl) tEl.textContent = `⏱️ ${rem} mp`;
      const fillEl = topEl.querySelector('[data-live-bar]');
      if (fillEl) {
        const maxMs = Number(fillEl.dataset.maxMs || 15000);
        const pct = Math.max(0, Math.min(100, Math.round(((g.deadline - Date.now()) / maxMs) * 100)));
        fillEl.style.width = `${pct}%`;
        fillEl.classList.toggle('urgent', rem <= 5);
      }
    }
  } else {
    let ctrlEl = mainEl.querySelector('#pf-ctrl');
    if (!ctrlEl) {
      mainEl.innerHTML = `<div id="pf-ctrl" class="phone-full-ctrl"></div>`;
      ctrlEl = mainEl.querySelector('#pf-ctrl');
    }
    if (!typingInMain) {
      renderer.renderController(ctrlEl, state, { emit });
      lastCtrlPhaseKey = ctrlPhaseKey;
    }
  }

  if (g.phase === 'GAME_OVER') {
    const key = `${g.gameId}:${g.message}`;
    if (lastGameOverKey !== key) {
      lastGameOverKey = key;
      burstConfetti(80);
      burstSparks(0.5, 0.32, '#FBBF24', 36);
    }
    if (isPhoneOnly) {
      const topEl = mainEl.querySelector('#po-top');
      if (topEl) {
        const entries = lb.teams?.length
          ? lb.teams.map(t => {
              const firstMember = (t.memberIds || []).map(id => lb.players.find(p => p.id === id)).find(Boolean);
              return { name: t.name, score: t.score, color: t.color, avatar: firstMember?.avatar || '' };
            })
          : lb.players.map(p => ({ name: p.name, score: p.score, color: p.color, avatar: p.avatar }));
        renderPodiumOverlay(topEl, entries, g.message || 'VÉGEREDMÉNY', me.isGM ? () => emit('gm_action', { type: 'back_to_lobby' }) : null);
      }
    }
  } else {
    lastGameOverKey = null;
  }
}

let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { if (latestState) renderCurrentState(latestState); }, 150);
});

socket.on('state_update', (state) => {
  latestState = state;
  if (!gmModal.classList.contains('hidden')) renderGmPlayersList();
  renderCurrentState(state);
});

function renderPhoneLobby(state) {
  const lb = state.lobby;
  const me = state.me || {};
  const isPhoneOnly = lb.displayMode === 'PHONE_ONLY';
  const myTeam = (lb.teams || []).find(t => t.id === me.teamId);
  const preselectedGame = GAME_CATALOG.find(g => g.id === preselectedGameId) || null;
  const joinLink = `${location.origin}/szilveszter.html?room=${encodeURIComponent(lb.code)}${preselectedGame ? `&game=${encodeURIComponent(preselectedGame.id)}` : ''}`;

  mainEl.innerHTML = `
    <div style="flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:12px;">
      <div class="glass-panel" style="padding:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div>
          <div style="font-size:0.75rem;color:#38BDF8;font-weight:800;">SZOBAKÓD: <span style="font-size:1.15rem;color:#FBBF24;letter-spacing:2px;">${lb.code}</span></div>
          <div style="font-weight:900;">${isPhoneOnly ? '👥 Szobás Játék (Váróterem)' : '📺 TV + Telefon Mód'}</div>
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          <button id="ph-copy-link" type="button" class="btn btn-sm btn-cyan">📋 Link másolása</button>
          <span class="hud-pill hud-pill-gold">👥 ${lb.players.length} fő</span>
        </div>
      </div>

      <div class="glass-panel" style="padding:10px 12px;display:flex;flex-wrap:wrap;gap:6px;">
        ${(lb.players || []).map(p => `<span class="hud-pill" style="border-color:${p.color || '#38BDF8'};font-size:0.8rem;">
          ${p.isBot ? '🤖 ' : ''}${esc(p.name)}${p.id === me.id ? ' (Te)' : ''}
          ${me.isGM && p.id !== me.id ? `<button type="button" class="ph-kick-player" data-pid="${esc(p.id)}" title="Játékos törlése" style="margin-left:4px;background:#ef4444;color:#fff;border:none;border-radius:999px;width:18px;height:18px;font-size:0.68rem;font-weight:900;cursor:pointer;line-height:1;">✕</button>` : ''}
        </span>`).join('')}
      </div>

      ${myTeam ? `<div class="glass-panel" style="padding:10px;border:2px solid ${myTeam.color};text-align:center;">
        <div style="font-size:0.72rem;color:#94A3B8;font-weight:800;">CSAPATOD</div>
        <div style="font-family:Montserrat;font-weight:900;font-size:1.08rem;color:${myTeam.color};margin-top:2px;">● ${esc(myTeam.name)}</div>
      </div>` : ''}

      ${me.isGM && isPhoneOnly ? `<div style="display:flex;flex-direction:column;gap:10px;">
        ${preselectedGame ? `<button id="ph-start-preselected" type="button" class="btn btn-gold btn-lg" style="width:100%;font-size:1.05rem;">🚀 ${esc(preselectedGame.title)} INDÍTÁSA (${lb.players.length} fő)</button>` : ''}
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button id="ph-add-bot" type="button" class="btn btn-sm btn-cyan" style="flex:1;">🤖 +1 Bot</button>
          <button id="ph-clear-bots" type="button" class="btn btn-sm" style="flex:1;">🧹 Botok törlése</button>
          <button id="ph-lobby-mode" type="button" class="btn btn-sm btn-cyan" style="flex:1;">📺 Módváltás</button>
          <button id="ph-lobby-close-room" type="button" class="btn btn-sm btn-red" style="flex:1;">🗑️ Szoba bezárása</button>
        </div>
        <div style="font-weight:900;color:#FBBF24;">👑 VAGY VÁLASSZ MÁSIK JÁTÉKOT:</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          ${GAME_CATALOG.map(g => `<button class="game-tile ph-game-pick" data-gid="${g.id}" style="border-left:4px solid ${g.color};">
            <div style="font-size:1.3rem;">${g.icon}</div>
            <div style="font-weight:800;font-size:0.82rem;">${esc(g.title)}</div>
          </button>`).join('')}
        </div>
      </div>` : `<div class="glass-panel" style="padding:18px;text-align:center;">
        <div style="font-size:1.8rem;">🥂</div>
        <div style="font-weight:800;margin-top:6px;">Bent vagy a szobában!</div>
        <div style="font-size:0.85rem;color:#94A3B8;margin-top:4px;">Várd meg, míg a szobagazda elindítja a játékot!</div>
      </div>`}
    </div>`;

  mainEl.querySelector('#ph-copy-link')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(joinLink).catch(() => {});
    const b = mainEl.querySelector('#ph-copy-link');
    if (b) { b.textContent = '✅ Másolva!'; setTimeout(() => { b.textContent = '📋 Link másolása'; }, 1500); }
  });
  mainEl.querySelectorAll('.ph-kick-player').forEach(b => {
    b.onclick = () => emit('gm_action', { type: 'kick_player', playerId: b.dataset.pid });
  });
  mainEl.querySelector('#ph-lobby-mode')?.addEventListener('click', () => {
    const next = lb.displayMode === 'PHONE_ONLY' ? 'TV_AND_PHONE' : 'PHONE_ONLY';
    emit('gm_action', { type: 'set_display_mode', mode: next });
  });
  mainEl.querySelector('#ph-lobby-close-room')?.addEventListener('click', () => {
    if (!confirm('Biztosan bezárod a szobát minden játékosnak?')) return;
    removeOwnedRoom(lb.code);
    emit('gm_action', { type: 'close_room' });
  });
  mainEl.querySelector('#ph-add-bot')?.addEventListener('click', () => emit('gm_action', { type: 'add_bot' }));
  mainEl.querySelector('#ph-clear-bots')?.addEventListener('click', () => emit('gm_action', { type: 'clear_bots' }));
  mainEl.querySelector('#ph-start-preselected')?.addEventListener('click', () => {
    vibrate(40);
    emit('gm_action', { type: 'select_game', gameId: preselectedGame.id });
  });
  mainEl.querySelectorAll('.ph-game-pick').forEach(b => {
    b.onclick = () => {
      vibrate(40);
      emit('gm_action', { type: 'select_game', gameId: b.dataset.gid });
    };
  });
}

async function renderEntry() {
  const params = new URLSearchParams(location.search);
  const mode = (params.get('mode') || '').toLowerCase();
  if (mode === 'solo' || mode === 'room') {
    sessionStorage.removeItem('szilveszter_room');
  }
  const urlRoom = (params.get('room') || sessionStorage.getItem('szilveszter_room') || '').toUpperCase().trim();
  const autoJoin = params.get('autojoin') === '1';
  const selectedGameId = params.get('game') || '';
  const selectedGame = GAME_CATALOG.find(g => g.id === selectedGameId) || null;
  const savedName = localStorage.getItem('kvizbox_player_name') || localStorage.getItem('partybox_guest_name') || '';

  let activeLanRoom = '';
  try {
    const r = await fetch('/api/szilveszter/join-info');
    const d = await r.json();
    if (d?.activeRoomCode) activeLanRoom = d.activeRoomCode;
  } catch {}

  const prefillRoom = urlRoom || activeLanRoom;

  mainEl.innerHTML = `
    <div class="entry-wrap">
      <div style="text-align:center;">
        ${selectedGame ? `
          <div style="font-size:2.4rem;line-height:1.1;">${selectedGame.icon}</div>
          <h1 style="font-size:1.5rem;font-weight:900;color:#FBBF24;margin-top:4px;">${esc(selectedGame.title)}</h1>
          <div style="font-size:0.82rem;color:#CBD5E1;margin-top:4px;">${esc(selectedGame.desc)}</div>
        ` : `
          <div style="font-size:0.75rem;letter-spacing:2px;color:#38BDF8;font-weight:800;">11 PRÉMIUM BULI- ÉS TV-JÁTÉK</div>
          <h1 style="font-size:1.55rem;font-weight:900;color:#FBBF24;margin-top:2px;">🥂 SZILVESZTERI PARTYBOX</h1>
        `}
      </div>

      <div class="glass-panel" style="padding:14px;width:100%;display:flex;flex-direction:column;gap:10px;">
        <div style="font-weight:800;font-size:0.86rem;text-align:center;">1. Rajzold meg az avatárod &amp; add meg a neved!</div>
        <div class="avatar-pad-wrap">
          <canvas id="avatar-canvas" width="120" height="120"></canvas>
          <div style="display:flex;flex-direction:column;gap:8px;align-items:center;">
            <div style="display:flex;gap:8px;">
              ${['#06B6D4', '#F59E0B', '#EC4899', '#22C55E'].map((c, i) => `<button type="button" class="color-dot av-col ${i === 0 ? 'active' : ''}" data-c="${c}" style="background:${c};color:${c};"></button>`).join('')}
            </div>
            <button id="av-clear" type="button" class="btn btn-sm">🗑️ Törlés</button>
          </div>
        </div>
        <input id="in-name" class="btn" style="background:#0F172A;text-align:left;width:100%;" maxlength="20" placeholder="Neved (pl. Peti)..." value="${esc(savedName)}" />
      </div>

      <div class="glass-panel" style="padding:14px;width:100%;display:flex;flex-direction:column;gap:8px;${urlRoom ? 'border:2px solid rgba(56,189,248,0.65);' : ''}">
        <div style="font-weight:800;font-size:0.86rem;">${urlRoom ? `📱 Csatlakozás a(z) <span style="color:#FBBF24;">${esc(urlRoom)}</span> szobához` : '📱 Csatlakozás TV / Buli szobához'}</div>
        <div style="display:flex;gap:8px;">
          <input id="in-room" class="btn" style="width:110px;background:#0F172A;text-transform:uppercase;" maxlength="6" placeholder="KÓD" value="${esc(prefillRoom)}" />
          <button id="btn-join" class="btn btn-gold" style="flex:1;">CSATLAKOZÁS →</button>
        </div>
      </div>

      <div class="glass-panel" style="padding:14px;width:100%;display:flex;flex-direction:column;gap:10px;">
        <div style="font-weight:800;font-size:0.86rem;">🎮 Gyors Játék (Csak telefon / Saját szoba)</div>
        <label style="display:flex;align-items:center;gap:8px;font-size:0.82rem;color:#CBD5E1;cursor:pointer;">
          <input id="chk-solo-bots" type="checkbox" ${(mode === 'solo' || (selectedGame && mode !== 'room')) ? 'checked' : ''} />
          🤖 Bot ellenfelek hozzáadása
        </label>
        <button id="btn-phone-only" class="btn btn-green" style="width:100%;">
          ${mode === 'room' ? '🏠 Új szoba létrehozása (Kóddal)' : selectedGame ? `🎮 ${esc(selectedGame.title)} indítása` : '🛋️ CSAK TELEFONOS MÓD'}
        </button>
      </div>
    </div>`;

  const pad = setupAvatarPad(mainEl.querySelector('#avatar-canvas'), '#06B6D4');
  mainEl.querySelectorAll('.av-col').forEach(b => b.onclick = () => {
    mainEl.querySelectorAll('.av-col').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    pad.setColor(b.dataset.c);
  });
  mainEl.querySelector('#av-clear').onclick = () => pad.clear();

  const doJoin = (createPhoneOnly) => {
    const name = mainEl.querySelector('#in-name').value.trim() || 'Játékos';
    const code = mainEl.querySelector('#in-room').value.trim().toUpperCase();
    const withBots = createPhoneOnly ? Boolean(mainEl.querySelector('#chk-solo-bots')?.checked) : false;
    localStorage.setItem('kvizbox_player_name', name);
    vibrate(40);
    emit('join_room', {
      code: createPhoneOnly ? undefined : code,
      name,
      avatar: pad.toDataUrl(),
      token: sessionStorage.getItem('szilveszter_token') || localStorage.getItem('szilveszter_token') || undefined,
      createPhoneOnly,
      autoGameId: createPhoneOnly && selectedGame && mode !== 'room' ? selectedGame.id : undefined,
      withBots
    });
  };

  mainEl.querySelector('#btn-join').onclick = () => doJoin(false);
  mainEl.querySelector('#btn-phone-only').onclick = () => doJoin(true);

  if (mode === 'solo' && selectedGame && !urlRoom && !autoSoloTriggered) {
    autoSoloTriggered = true;
    const goSolo = () => setTimeout(() => doJoin(true), 120);
    if (socket.connected) goSolo();
    else socket.once('connect', goSolo);
  } else if (urlRoom && autoJoin && savedName) {
    doJoin(false);
  } else if (urlRoom && !savedName) {
    mainEl.querySelector('#in-name')?.focus();
  }
}

renderEntry();
