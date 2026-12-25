import { GAME_CATALOG } from './catalog.js';
import { esc } from './fx.js';

const socket = io('/szilveszter');
const leftEl = document.getElementById('adm-left');
const rightEl = document.getElementById('adm-right');
const roomPill = document.getElementById('adm-room-pill');
const tvPill = document.getElementById('adm-tv-pill');
const openTvBtn = document.getElementById('adm-open-tv');
const modeBtn = document.getElementById('adm-mode-btn');
const muteTvBtn = document.getElementById('adm-mute-tv');
const toastEl = document.getElementById('adm-toast');

const urlParams = new URLSearchParams(location.search);
let selectedGameId = urlParams.get('game') || GAME_CATALOG[0].id;
if (!GAME_CATALOG.some(g => g.id === selectedGameId)) selectedGameId = GAME_CATALOG[0].id;

let latestState = null;
let joinInfo = null;
let tvMuted = false;
let adminToken = localStorage.getItem('kvizbox_admin_token') || sessionStorage.getItem('kvizbox_admin_token') || '';
let isVerified = false;

const authGateEl = document.getElementById('adm-auth-gate');
const gateForm = document.getElementById('adm-gate-form');
const gateUser = document.getElementById('adm-gate-user');
const gatePass = document.getElementById('adm-gate-pass');
const gateRemember = document.getElementById('adm-gate-remember');
const gateErr = document.getElementById('adm-gate-err');
const logoutBtn = document.getElementById('adm-logout-btn');

function emit(ev, data) { socket.emit(ev, data); }

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  setTimeout(() => toastEl.classList.add('hidden'), 3200);
}

function showAuthGate(errMsg = '') {
  isVerified = false;
  if (gateUser && !gateUser.value) gateUser.value = localStorage.getItem('kvizbox_admin_user') || '';
  if (gateErr) gateErr.textContent = errMsg;
  if (authGateEl) authGateEl.style.display = 'flex';
}

function hideAuthGate() {
  if (authGateEl) authGateEl.style.display = 'none';
}

function attachAsAdmin() {
  if (!isVerified || !adminToken || !socket.connected) return;
  const code = urlParams.get('room') || undefined;
  emit('admin_create_or_attach', { code, adminToken });
}

socket.on('admin_toast', ({ error }) => {
  if (error) showToast(error);
});

socket.on('admin_auth_required', ({ error } = {}) => {
  localStorage.removeItem('kvizbox_admin_token');
  sessionStorage.removeItem('kvizbox_admin_token');
  adminToken = '';
  showAuthGate(error || 'Admin bejelentkezés szükséges!');
});

socket.on('connect', () => {
  attachAsAdmin();
});

async function verifyInitialAdmin() {
  if (!adminToken) {
    showAuthGate('');
    return;
  }
  try {
    const r = await fetch('/api/admin/verify', { headers: { 'x-admin-token': adminToken } });
    const d = await r.json();
    if (d?.ok) {
      isVerified = true;
      hideAuthGate();
      attachAsAdmin();
    } else {
      localStorage.removeItem('kvizbox_admin_token');
      sessionStorage.removeItem('kvizbox_admin_token');
      adminToken = '';
      showAuthGate('');
    }
  } catch {
    showAuthGate('');
  }
}

gateForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = gateUser.value.trim();
  const password = gatePass.value;
  const remember = Boolean(gateRemember?.checked);
  gateErr.textContent = '';
  try {
    const r = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const d = await r.json();
    if (!d?.ok || !d?.adminToken) {
      gateErr.textContent = d?.error || 'Hibás felhasználónév vagy jelszó!';
      return;
    }
    adminToken = d.adminToken;
    if (remember) {
      localStorage.setItem('kvizbox_admin_token', adminToken);
      localStorage.setItem('kvizbox_admin_user', username);
      sessionStorage.removeItem('kvizbox_admin_token');
    } else {
      sessionStorage.setItem('kvizbox_admin_token', adminToken);
      localStorage.removeItem('kvizbox_admin_token');
    }
    try {
      if (window.PasswordCredential && navigator.credentials?.store) {
        navigator.credentials.store(new PasswordCredential(e.target));
      }
    } catch {}
    gatePass.value = '';
    isVerified = true;
    hideAuthGate();
    attachAsAdmin();
  } catch {
    gateErr.textContent = 'Hálózati hiba a bejelentkezéskor.';
  }
});

logoutBtn?.addEventListener('click', () => {
  localStorage.removeItem('kvizbox_admin_token');
  sessionStorage.removeItem('kvizbox_admin_token');
  window.location.href = '/';
});

verifyInitialAdmin();

openTvBtn.onclick = () => {
  const code = latestState?.lobby?.code || '';
  window.open(`/szilveszter/tv?room=${encodeURIComponent(code)}`, 'szilveszter_tv');
};

modeBtn.onclick = () => {
  const next = latestState?.lobby?.displayMode === 'PHONE_ONLY' ? 'TV_AND_PHONE' : 'PHONE_ONLY';
  emit('gm_action', { type: 'set_display_mode', mode: next });
};

muteTvBtn.onclick = () => {
  tvMuted = !tvMuted;
  muteTvBtn.textContent = tvMuted ? '🔇 TV Némítva' : '🔊 TV Hang';
  emit('gm_action', { type: 'tv_mute', muted: tvMuted });
};

async function refreshJoinInfo(code) {
  if (joinInfo && joinInfo.code === code) return;
  try {
    const r = await fetch(`/api/szilveszter/join-info?room=${encodeURIComponent(code)}&origin=${encodeURIComponent(location.origin)}`);
    const d = await r.json();
    joinInfo = { ...d, code };
    if (latestState) renderLeft(latestState);
  } catch {}
}

socket.on('state_update', (state) => {
  latestState = state;
  const lb = state.lobby;
  roomPill.textContent = `SZOBA: ${lb.code}`;
  tvPill.textContent = lb.tvConnected ? '🟢 TV Kivetítő aktív' : '⚪ TV Nincs nyitva';
  tvPill.className = `hud-pill ${lb.tvConnected ? 'hud-pill-cyan' : ''}`;
  modeBtn.textContent = lb.displayMode === 'PHONE_ONLY' ? '🛋️ Mód: Csak Telefon' : '📺 Mód: TV + Telefon';
  refreshJoinInfo(lb.code);
  renderLeft(state);
  renderRight(state);
});

function renderLeft(state) {
  const lb = state.lobby;
  const teams = lb.teams || [];
  const allTeamOptions = [
    ...(lb.availableTeams || []),
    ...lb.players.map(p => ({ id: p.id, name: `Egyéni: ${p.name}` }))
  ];

  leftEl.innerHTML = `
    <div class="glass-panel" style="padding:10px;display:flex;gap:12px;align-items:center;">
      ${joinInfo?.qrDataUrl ? `<img src="${joinInfo.qrDataUrl}" style="width:88px;height:88px;border-radius:10px;background:#fff;padding:4px;flex-shrink:0;" />` : ''}
      <div style="min-width:0;flex:1;">
        <div style="font-size:0.74rem;color:#38BDF8;font-weight:800;">VENDÉG CSATLAKOZÁS</div>
        <div style="font-family:Montserrat;font-weight:900;font-size:1.35rem;color:#FBBF24;">KÓD: ${lb.code}</div>
        <div style="font-size:0.7rem;color:#94A3B8;word-break:break-all;">${esc(joinInfo?.joinUrl || '')}</div>
        <button id="adm-copy-url" class="btn btn-sm btn-cyan" style="margin-top:4px;">📋 Link másolása</button>
      </div>
    </div>

    <div style="display:flex;flex-direction:column;gap:6px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="font-size:0.86rem;">👥 Játékosok (${lb.players.length}) &amp; Csapatok (${teams.length})</strong>
        <div style="display:flex;gap:4px;">
          <button id="adm-add-bot" class="btn btn-sm">+1 Bot</button>
          <button id="adm-clr-bots" class="btn btn-sm btn-red">🤖 Törlés</button>
        </div>
      </div>
      <div style="display:flex;gap:5px;flex-wrap:wrap;">
        <button class="btn btn-sm adm-shuf ${lb.teamGroupingMode === 'INDIVIDUAL' ? 'btn-gold' : ''}" data-m="INDIVIDUAL">Egyéni</button>
        <button class="btn btn-sm adm-shuf ${lb.teamGroupingMode === 'PAIRS' ? 'btn-gold' : ''}" data-m="PAIRS">Párok</button>
        <button class="btn btn-sm adm-shuf ${lb.teamGroupingMode === 'TEAMS_2' ? 'btn-gold' : ''}" data-m="TEAMS_2">2 Csapat</button>
        <button class="btn btn-sm adm-shuf ${lb.teamGroupingMode === 'TEAMS_3' ? 'btn-gold' : ''}" data-m="TEAMS_3">3 Csapat</button>
        <button class="btn btn-sm adm-shuf ${lb.teamGroupingMode === 'TEAMS_4' ? 'btn-gold' : ''}" data-m="TEAMS_4">4 Csapat</button>
        <button id="adm-rnd-shuf" class="btn btn-sm btn-cyan">🎲 Sorsolás</button>
      </div>
    </div>

    <div style="display:flex;flex-direction:column;gap:10px;">
      ${teams.map(t => {
        const members = t.memberIds.map(id => lb.players.find(p => p.id === id)).filter(Boolean);
        return `<div class="glass-panel" style="padding:8px 10px;border-color:${t.color};">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <strong style="color:${t.color};font-size:0.86rem;">● ${esc(t.name)}</strong>
            <span class="hud-pill" style="padding:2px 8px;font-size:0.72rem;">${t.score} pt</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${members.map(p => `<div style="display:flex;align-items:center;gap:6px;background:rgba(255,255,255,0.04);padding:5px 7px;border-radius:10px;">
              <img src="${p.avatar}" style="width:28px;height:28px;border-radius:6px;" alt="" />
              <div style="flex:1;min-width:0;">
                <div style="font-size:0.8rem;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.connected ? '🟢' : '⚪'} ${esc(p.name)}</div>
                <div style="font-size:0.68rem;color:#FBBF24;">${p.score} pt</div>
              </div>
              <select class="adm-move-team" data-pid="${p.id}" style="background:#0F172A;color:#fff;border:1px solid rgba(255,255,255,0.2);border-radius:6px;padding:3px 5px;font-size:0.7rem;max-width:105px;">
                ${allTeamOptions.map(opt => `<option value="${opt.id}" ${p.teamId === opt.id ? 'selected' : ''}>${esc(opt.name)}</option>`).join('')}
              </select>
              <button class="btn btn-sm adm-adj" data-id="${p.id}" data-d="100" style="padding:3px 6px;">+100</button>
              <button class="btn btn-sm adm-adj" data-id="${p.id}" data-d="-100" style="padding:3px 6px;">-100</button>
              <button class="btn btn-sm btn-red adm-kick" data-id="${p.id}" style="padding:3px 6px;">✕</button>
            </div>`).join('')}
          </div>
        </div>`;
      }).join('') || '<div style="text-align:center;color:#94A3B8;padding:18px;">Még senki nem lépett be. Nyisd meg a TV kivetítőt, vagy adj hozzá botot a próbához!</div>'}
    </div>`;

  leftEl.querySelector('#adm-copy-url')?.addEventListener('click', () => {
    if (joinInfo?.joinUrl) navigator.clipboard?.writeText(joinInfo.joinUrl).catch(() => {});
  });
  leftEl.querySelector('#adm-add-bot').onclick = () => emit('gm_action', { type: 'add_bot' });
  leftEl.querySelector('#adm-clr-bots').onclick = () => emit('gm_action', { type: 'clear_bots' });
  leftEl.querySelector('#adm-rnd-shuf').onclick = () => emit('gm_action', { type: 'shuffle_teams', mode: lb.teamGroupingMode === 'INDIVIDUAL' || lb.teamGroupingMode === 'AUTO' ? 'TEAMS_2' : lb.teamGroupingMode });
  leftEl.querySelectorAll('.adm-shuf').forEach(b => b.onclick = () => emit('gm_action', { type: 'shuffle_teams', mode: b.dataset.m }));
  leftEl.querySelectorAll('.adm-move-team').forEach(sel => sel.onchange = () => emit('gm_action', { type: 'assign_team', playerId: sel.dataset.pid, teamId: sel.value }));
  leftEl.querySelectorAll('.adm-adj').forEach(b => b.onclick = () => emit('gm_action', { type: 'adjust_score', targetId: b.dataset.id, delta: Number(b.dataset.d) }));
  leftEl.querySelectorAll('.adm-kick').forEach(b => b.onclick = () => emit('gm_action', { type: 'kick_player', playerId: b.dataset.id }));
}

function renderGameConfigFields(gameId, lb) {
  const teamOpts = (lb.teams || []).map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('');
  const playerOpts = (lb.players || []).map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');

  switch (gameId) {
    case 'milliomos':
      return `<div class="cfg-row"><span>Kezdő csapat / játékos:</span><select id="opt-startTeamId">${teamOpts}</select></div>
              <div class="cfg-row"><span>Árnyék-tippelés a többieknek:</span><select id="opt-shadowEnabled"><option value="true">Bekapcsolva (+150 pt)</option><option value="false">Kikapcsolva</option></select></div>`;
    case 'honfoglalo':
      return `<div class="cfg-row"><span>Várostrom körök száma:</span><select id="opt-maxWarRounds"><option value="4">4 kör (Gyors)</option><option value="6" selected>6 kör (Normál)</option><option value="8">8 kör (Hosszú)</option></select></div>
              <div class="cfg-row"><span>Kérdés időkorlát:</span><select id="opt-timerSec"><option value="12">12 mp</option><option value="15" selected>15 mp</option><option value="20">20 mp</option></select></div>
              <div class="cfg-row"><span>Pezsgő bónuszmezők:</span><select id="opt-bonusCount"><option value="0">Nincs</option><option value="3" selected>3 db</option><option value="5">5 db</option></select></div>`;
    case 'szerencsekerek':
      return `<div class="cfg-row"><span>Feladványok (körök) száma:</span><select id="opt-rounds"><option value="3" selected>3 kör</option><option value="5">5 kör</option><option value="7">7 kör</option></select></div>
              <div class="cfg-row"><span>Magánhangzó ára:</span><select id="opt-vowelCost"><option value="15000">15.000 Ft</option><option value="25000" selected>25.000 Ft</option><option value="50000">50.000 Ft</option></select></div>`;
    case 'all_az_alku':
      return `<div class="cfg-row"><span>Főjátékos / Csapat:</span><select id="opt-startTeamId">${teamOpts}</select></div>
              <div class="cfg-row"><span>Bankár nagyvonalúsága:</span><select id="opt-generosity"><option value="0.8">Fukar</option><option value="1.0" selected>Normál</option><option value="1.25">Nagyvonalú</option></select></div>`;
    case 'maradj_talpon':
      return `<div class="cfg-row"><span>Kezdő Főjátékos:</span><select id="opt-leaderId">${playerOpts}</select></div>
              <div class="cfg-row"><span>Gondolkodási idő:</span><select id="opt-turnSec"><option value="15">15 mp</option><option value="20" selected>20 mp</option><option value="30">30 mp</option></select></div>
              <div class="cfg-row"><span>Passzok száma:</span><select id="opt-passes"><option value="1">1 passz</option><option value="2" selected>2 passz</option><option value="3">3 passz</option></select></div>`;
    case 'monopoly':
      return `<div class="cfg-row"><span>Indulótőke:</span><select id="opt-startCash"><option value="100000">100.000 Ft</option><option value="150000" selected>150.000 Ft</option><option value="250000">250.000 Ft</option></select></div>
              <div class="cfg-row"><span>Kezdő telkek száma:</span><select id="opt-startProps"><option value="0">0 telek (Klasszikus)</option><option value="2" selected>2 telek (Gyorsított)</option><option value="3">3 telek (Turbó)</option></select></div>
              <div class="cfg-row"><span>Körlimit:</span><select id="opt-rounds"><option value="8">8 kör</option><option value="12" selected>12 kör</option><option value="20">20 kör</option></select></div>`;
    case 'poker':
      return `<div class="cfg-row"><span>Kezdő zsetonok:</span><select id="opt-startChips"><option value="5000">5.000</option><option value="10000" selected>10.000</option><option value="25000">25.000</option></select></div>
              <div class="cfg-row"><span>Nagyvak (BB):</span><select id="opt-bigBlind"><option value="100">100</option><option value="200" selected>200</option><option value="500">500</option></select></div>`;
    case 'activity':
      return `<div class="cfg-row"><span>Köridő:</span><select id="opt-roundSec"><option value="45">45 mp</option><option value="60" selected>60 mp</option><option value="90">90 mp</option></select></div>
              <div class="cfg-row"><span>Pálya hossza:</span><select id="opt-finishLine"><option value="12">12 mező (Gyors)</option><option value="20" selected>20 mező (Normál)</option><option value="30">30 mező (Maraton)</option></select></div>`;
    case 'kvizbox':
      return `<div class="cfg-row"><span>Játékmód:</span><select id="opt-mode"><option value="CHAOS" selected>⚡ Szilveszteri Káosz</option><option value="CLASSIC">🧠 Klasszikus Villámkvíz</option><option value="RELAY">👥 Csapat-váltó</option></select></div>
              <div class="cfg-row"><span>Kérdések száma:</span><select id="opt-questions"><option value="10" selected>10 kérdés</option><option value="15">15 kérdés</option><option value="20">20 kérdés</option></select></div>
              <div class="cfg-row"><span>Időkorlát:</span><select id="opt-timerSec"><option value="10">10 mp</option><option value="14" selected>14 mp</option><option value="20">20 mp</option></select></div>`;
    default:
      return `<div class="cfg-row"><span>Játékmenet:</span><span style="color:#94A3B8;font-size:0.84rem;">Szabványos szilveszteri szabályok</span></div>`;
  }
}

function collectGameOptions() {
  const opts = {};
  rightEl.querySelectorAll('[id^="opt-"]').forEach(el => {
    const key = el.id.replace('opt-', '');
    if (el.value === 'true') opts[key] = true;
    else if (el.value === 'false') opts[key] = false;
    else if (/^\d+(\.\d+)?$/.test(el.value)) opts[key] = Number(el.value);
    else opts[key] = el.value;
  });
  return opts;
}

function renderRight(state) {
  const lb = state.lobby;
  const g = state.game;
  const sec = state.adminSecrets;

  if (g) {
    const cat = GAME_CATALOG.find(x => x.id === g.gameId);
    rightEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <h2 style="color:#FBBF24;">🎬 ÉLŐ ADÁS VEZÉRLÉS: ${cat?.icon || ''} ${esc(cat?.title || g.gameId)}</h2>
        <span class="hud-pill ${lb.paused ? 'hud-pill-gold' : 'hud-pill-cyan'}">${lb.paused ? '⏸️ SZÜNETELTETVE' : '🟢 ÉLŐBEN FUT'}</span>
      </div>

      <div class="glass-panel" style="padding:14px;border-color:#38BDF8;">
        <div style="font-size:0.78rem;color:#94A3B8;font-weight:800;">AKTUÁLIS ÁLLÁS / ÜZENET</div>
        <div style="font-weight:900;font-size:1.08rem;margin-top:4px;">${esc(g.message || g.phase)}</div>
      </div>

      ${sec ? `<div class="glass-panel" style="padding:14px;border:2px solid #F59E0B;background:rgba(245,158,11,0.12);">
        <div style="font-size:0.78rem;color:#FBBF24;font-weight:900;">👑 JÁTÉKMESTER TITKOS SÚGÓ (${esc(sec.label)})</div>
        <div style="font-family:Montserrat;font-weight:900;font-size:1.25rem;color:#FFFFFF;margin-top:4px;">${esc(sec.value)}</div>
      </div>` : ''}

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <button id="adm-pause" class="btn btn-lg ${lb.paused ? 'btn-green' : 'btn-gold'}">${lb.paused ? '▶️ FOLYTATÁS' : '⏸️ SZÜNET'}</button>
        <button id="adm-next" class="btn btn-lg btn-cyan">⏭️ KÖVETKEZŐ KÖR / LÉPTETÉS</button>
        <button id="adm-skip" class="btn btn-lg">🔄 KÉRDÉS / FELADVÁNY CSERE</button>
        <button id="adm-stop" class="btn btn-lg btn-red">⏹️ JÁTÉK LEÁLLÍTÁSA (LOBBY)</button>
      </div>`;

    rightEl.querySelector('#adm-pause').onclick = () => emit('gm_action', { type: 'toggle_pause' });
    rightEl.querySelector('#adm-next').onclick = () => emit('gm_action', { type: 'force_next' });
    rightEl.querySelector('#adm-skip').onclick = () => emit('gm_action', { type: 'skip_question' });
    rightEl.querySelector('#adm-stop').onclick = () => emit('gm_action', { type: 'back_to_lobby' });
    return;
  }

  const activeCat = GAME_CATALOG.find(x => x.id === selectedGameId) || GAME_CATALOG[0];
  rightEl.innerHTML = `
    <h2 style="color:#FBBF24;">🎮 1. VÁLASSZ JÁTÉKOT ÉS ÁLLÍTSD BE</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:8px;">
      ${GAME_CATALOG.map(c => `<button type="button" class="game-tile adm-pick-g" data-gid="${c.id}" style="padding:8px 10px;border-left:4px solid ${c.color};${c.id === selectedGameId ? 'border-color:#FBBF24;background:rgba(245,158,11,0.18);' : ''}">
        <div style="font-size:1.25rem;">${c.icon}</div>
        <div style="font-weight:800;font-size:0.78rem;">${esc(c.title)}</div>
      </button>`).join('')}
    </div>

    <div class="glass-panel" style="padding:14px;display:flex;flex-direction:column;gap:8px;border-color:${activeCat.color};">
      <div style="font-family:Montserrat;font-weight:900;font-size:1.05rem;color:#FBBF24;">⚙️ ${activeCat.icon} ${esc(activeCat.title)} — Testreszabás</div>
      ${renderGameConfigFields(selectedGameId, lb)}
    </div>

    <button id="adm-launch" class="btn btn-gold btn-lg" style="font-size:1.1rem;padding:16px;">🚀 ÉLES INDÍTÁS A TV-N (${esc(activeCat.title)})</button>
  `;

  rightEl.querySelectorAll('.adm-pick-g').forEach(b => b.onclick = () => {
    selectedGameId = b.dataset.gid;
    renderRight(latestState);
  });

  rightEl.querySelector('#adm-launch').onclick = () => {
    const options = collectGameOptions();
    emit('gm_action', { type: 'select_game', gameId: selectedGameId, options });
  };
}
