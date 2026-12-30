import { GAME_CATALOG } from './catalog.js';
import { esc } from './fx.js';
import { applyTheme, getTheme, THEME_PACKS } from './ThemeEngine.js';

applyTheme(getTheme());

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
let adminReports = [];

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

const savedOptionsByGame = {};

function renderGameConfigFields(gameId, lb) {
  const teamOpts = (lb.teams || []).map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('');
  const playerOpts = (lb.players || []).map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');

  switch (gameId) {
    case 'milliomos':
      return `<div class="cfg-row"><span>Kezdő csapat / játékos:</span><select id="opt-startTeamId">${teamOpts}</select></div>
              <div class="cfg-row"><span>Kezdő szint:</span><select id="opt-startLevel"><option value="1" selected>1. kérdés (5.000 Ft)</option><option value="3">3. kérdés (20.000 Ft)</option><option value="5">5. kérdés (100.000 Ft)</option></select></div>
              <div class="cfg-row"><span>Cél szint (Főnyeremény):</span><select id="opt-maxLevel"><option value="10">10. szint (1.5M Ft - Gyors)</option><option value="15" selected>15. szint (50M Ft - Teljes)</option></select></div>
              <div class="cfg-row"><span>Segítségek:</span><select id="opt-lifelinesMode"><option value="ALL" selected>Mind a 4 segítség</option><option value="CLASSIC">Klasszikus 3 (Csere nélkül)</option><option value="FIFTY_ONLY">Csak 50:50 (Nehéz)</option><option value="NONE">Nincs segítség (Hardcore)</option></select></div>
              <div class="cfg-row"><span>Garantált szintek:</span><select id="opt-safetyNet"><option value="STANDARD" selected>5. és 10. szint</option><option value="FIVE_ONLY">Csak 5. szint</option><option value="NONE">Nincs biztos szint</option></select></div>
              <div class="cfg-row"><span>Árnyék-tippelés a többieknek:</span><select id="opt-shadowEnabled"><option value="true" selected>Bekapcsolva (+150 pt)</option><option value="false">Kikapcsolva</option></select></div>`;
    case 'honfoglalo':
      return `<div class="cfg-row"><span>Várostrom körök száma:</span><select id="opt-maxWarRounds"><option value="4">4 kör (Gyors)</option><option value="6" selected>6 kör (Normál)</option><option value="8">8 kör (Hosszú)</option><option value="10">10 kör (Maraton)</option></select></div>
              <div class="cfg-row"><span>Kérdés időkorlát:</span><select id="opt-timerSec"><option value="10">10 mp (Villám)</option><option value="15" selected>15 mp (Normál)</option><option value="20">20 mp</option><option value="30">30 mp</option></select></div>
              <div class="cfg-row"><span>Pezsgő bónuszmezők:</span><select id="opt-bonusCount"><option value="0">Nincs</option><option value="3" selected>3 db</option><option value="5">5 db</option><option value="8">8 db (Sok bónusz)</option></select></div>
              <div class="cfg-row"><span>Vár életereje (tornyok):</span><select id="opt-castleHp"><option value="2">2 torony (Gyors ostrom)</option><option value="3" selected>3 torony (Klasszikus)</option><option value="4">4 torony (Erős vár)</option></select></div>
              <div class="cfg-row"><span>Kezdő megyék száma:</span><select id="opt-startingCounties"><option value="1" selected>1 megye (Csak a bázis)</option><option value="2">2 megye (Bázis + 1 szomszéd)</option><option value="3">3 megye (Bázis + 2 szomszéd)</option></select></div>`;
    case 'szerencsekerek':
      return `<div class="cfg-row"><span>Feladványok (körök) száma:</span><select id="opt-rounds"><option value="2">2 kör (Villám)</option><option value="3" selected>3 kör (Normál)</option><option value="5">5 kör</option><option value="7">7 kör (Hosszú)</option></select></div>
              <div class="cfg-row"><span>Magánhangzó ára:</span><select id="opt-vowelCost"><option value="0">Ingyenes (0 Ft)</option><option value="15000">15.000 Ft</option><option value="25000" selected>25.000 Ft</option><option value="50000">50.000 Ft</option></select></div>
              <div class="cfg-row"><span>Kezdő kassza / kör:</span><select id="opt-startBonus"><option value="0" selected>0 Ft</option><option value="50000">50.000 Ft</option><option value="100000">100.000 Ft</option></select></div>
              <div class="cfg-row"><span>Csőd büntetés:</span><select id="opt-bankruptPenalty"><option value="FULL" selected>Teljes nullázás</option><option value="HALF">Csak felezés</option></select></div>
              <div class="cfg-row"><span>Kerék nyereményszorzó:</span><select id="opt-wheelMultiplier"><option value="1" selected>1× (Normál)</option><option value="2">2× (Dupla pénz)</option><option value="3">3× (Mega Show)</option></select></div>`;
    case 'all_az_alku':
      return `<div class="cfg-row"><span>Főjátékos / Csapat:</span><select id="opt-startTeamId">${teamOpts}</select></div>
              <div class="cfg-row"><span>Bankár nagyvonalúsága:</span><select id="opt-generosity"><option value="0.75">Fukar (0.75×)</option><option value="1.0" selected>Normál (1.0×)</option><option value="1.25">Nagyvonalú (1.25×)</option><option value="1.5">Bőkezű (1.5×)</option></select></div>
              <div class="cfg-row"><span>Aktatáskák száma:</span><select id="opt-caseCount"><option value="12">12 táska (Gyors)</option><option value="16">16 táska (Közepes)</option><option value="22" selected>22 táska (Teljes TV Show)</option></select></div>
              <div class="cfg-row"><span>Táskaőr blöffölés:</span><select id="opt-allowBluff"><option value="true" selected>Bekapcsolva</option><option value="false">Kikapcsolva</option></select></div>
              <div class="cfg-row"><span>Végső táskacsere opció:</span><select id="opt-finalSwap"><option value="true" selected>Bekapcsolva</option><option value="false">Kikapcsolva</option></select></div>`;
    case 'maradj_talpon':
      return `<div class="cfg-row"><span>Kezdő Főjátékos:</span><select id="opt-leaderId">${playerOpts}</select></div>
              <div class="cfg-row"><span>Gondolkodási idő:</span><select id="opt-turnSec"><option value="15">15 mp (Gyors)</option><option value="20" selected>20 mp (Normál)</option><option value="25">25 mp</option><option value="30">30 mp (Kényelmes)</option></select></div>
              <div class="cfg-row"><span>Passzok száma:</span><select id="opt-passes"><option value="1">1 passz</option><option value="2" selected>2 passz</option><option value="3">3 passz</option><option value="4">4 passz</option></select></div>
              <div class="cfg-row"><span>Aréna feltöltése botokkal:</span><select id="opt-padBots"><option value="true" selected>Igen (min. 7 fő)</option><option value="false">Nem (Csak a játékosok)</option></select></div>
              <div class="cfg-row"><span>Segítő betűk száma:</span><select id="opt-extraHints"><option value="0" selected>Normál minta</option><option value="1">+1 kezdőbetű felfedve</option></select></div>`;
    case 'monopoly':
      return `<div class="cfg-row"><span>Indulótőke:</span><select id="opt-startCash"><option value="100000">100.000 Ft</option><option value="150000" selected>150.000 Ft</option><option value="250000">250.000 Ft</option><option value="500000">500.000 Ft</option></select></div>
              <div class="cfg-row"><span>Kezdő telkek száma:</span><select id="opt-startProps"><option value="0">0 telek (Klasszikus)</option><option value="2" selected>2 telek (Gyorsított)</option><option value="3">3 telek (Turbó)</option><option value="4">4 telek (Mega)</option></select></div>
              <div class="cfg-row"><span>Körlimit:</span><select id="opt-rounds"><option value="8">8 kör</option><option value="12" selected>12 kör</option><option value="20">20 kör</option><option value="30">30 kör</option></select></div>
              <div class="cfg-row"><span>START mező jutalom:</span><select id="opt-passGoBonus"><option value="20000" selected>20.000 Ft</option><option value="30000">30.000 Ft</option><option value="50000">50.000 Ft</option></select></div>
              <div class="cfg-row"><span>Bérleti díj szorzó:</span><select id="opt-rentMultiplier"><option value="1" selected>1× (Normál)</option><option value="1.5">1.5× (Pörgős)</option><option value="2">2× (Brutális)</option></select></div>`;
    case 'ezust_to':
      return `<div class="cfg-row"><span>Cél aranyrögök száma:</span><select id="opt-targetTreasures"><option value="2">2 aranyrög (Gyors)</option><option value="3" selected>3 aranyrög (Normál)</option><option value="4">4 aranyrög (Hosszú)</option></select></div>
              <div class="cfg-row"><span>Körlimit:</span><select id="opt-maxRounds"><option value="10">10 kör</option><option value="14" selected>14 kör</option><option value="20">20 kör</option></select></div>
              <div class="cfg-row"><span>Kezdő arany:</span><select id="opt-startGold"><option value="40">40 arany</option><option value="60" selected>60 arany</option><option value="100">100 arany</option></select></div>`;
    case 'romi':
      return `<div class="cfg-row"><span>Kezdő csapat / játékos:</span><select id="opt-startTeamId">${teamOpts}</select></div>
              <div class="cfg-row"><span>Nyitási ponthatár:</span><select id="opt-openPoints"><option value="30">30 pont (Könnyű)</option><option value="40">40 pont</option><option value="51" selected>51 pont (Klasszikus)</option><option value="60">60 pont (Nehéz)</option></select></div>
              <div class="cfg-row"><span>Kezdő lapok száma:</span><select id="opt-handSize"><option value="10">10 lap (Gyors)</option><option value="14" selected>14 lap (Normál)</option></select></div>
              <div class="cfg-row"><span>Jokerek száma a pakliban:</span><select id="opt-jokerCount"><option value="0">0 Joker (Nehéz)</option><option value="2" selected>2 Joker (Klasszikus)</option><option value="4">4 Joker (Buli mód)</option></select></div>
              <div class="cfg-row"><span>Győzelmi bajnoki pont:</span><select id="opt-winPoints"><option value="250">250 pt</option><option value="400" selected>400 pt</option><option value="600">600 pt</option></select></div>`;
    case 'uno':
      return `<div class="cfg-row"><span>Kezdő lapok száma:</span><select id="opt-startHand"><option value="5">5 lap (Gyors)</option><option value="7" selected>7 lap (Klasszikus)</option><option value="9">9 lap (Hosszú)</option></select></div>
              <div class="cfg-row"><span>+2 / +4 halmozás:</span><select id="opt-allowStacking"><option value="true" selected>Bekapcsolva (Káosz)</option><option value="false">Kikapcsolva (Szigorú)</option></select></div>
              <div class="cfg-row"><span>UNO! elmulasztás büntetés:</span><select id="opt-unoPenalty"><option value="2" selected>2 lap húzás</option><option value="4">4 lap húzás (Szigorú)</option></select></div>
              <div class="cfg-row"><span>Wild / Színválasztó sűrűség:</span><select id="opt-wildFreq"><option value="NORMAL" selected>Normál (108 lap)</option><option value="DOUBLE">Dupla Wild káosz</option></select></div>
              <div class="cfg-row"><span>Győzelmi bajnoki pont:</span><select id="opt-winPoints"><option value="200">200 pt</option><option value="400" selected>400 pt</option><option value="600">600 pt</option></select></div>`;
    case 'poker':
      return `<div class="cfg-row"><span>Kezdő zsetonok:</span><select id="opt-startChips"><option value="5000">5.000</option><option value="10000" selected>10.000</option><option value="25000">25.000</option><option value="50000">50.000</option></select></div>
              <div class="cfg-row"><span>Nagyvak (BB):</span><select id="opt-bigBlind"><option value="100">100</option><option value="200" selected>200</option><option value="500">500</option><option value="1000">1.000</option></select></div>
              <div class="cfg-row"><span>Leosztások száma:</span><select id="opt-maxHands"><option value="5">5 leosztás (Villám)</option><option value="10" selected>10 leosztás (Normál)</option><option value="20">20 leosztás</option><option value="0">Végtelen (Kiesésig)</option></select></div>
              <div class="cfg-row"><span>Vakemelés (3 leosztásonként):</span><select id="opt-blindEscalation"><option value="true" selected>Bekapcsolva (2×)</option><option value="false">Fix vakok</option></select></div>
              <div class="cfg-row"><span>Győzelmi bajnoki pont:</span><select id="opt-winPoints"><option value="300">300 pt</option><option value="500" selected>500 pt</option><option value="800">800 pt</option></select></div>`;
    case 'activity':
      return `<div class="cfg-row"><span>Köridő:</span><select id="opt-roundSec"><option value="45">45 mp (Gyors)</option><option value="60" selected>60 mp (Normál)</option><option value="75">75 mp</option><option value="90">90 mp (Kényelmes)</option></select></div>
              <div class="cfg-row"><span>Pálya hossza:</span><select id="opt-finishLine"><option value="12">12 mező (Gyors)</option><option value="20" selected>20 mező (Normál)</option><option value="30">30 mező (Maraton)</option></select></div>
              <div class="cfg-row"><span>Utolsó másodperces rablás:</span><select id="opt-stealSec"><option value="0">Kikapcsolva</option><option value="10" selected>Utolsó 10 mp</option><option value="15">Utolsó 15 mp</option></select></div>
              <div class="cfg-row"><span>Feladvány típusok:</span><select id="opt-allowedTypes"><option value="ALL" selected>Mind (Rajz + Mutogatás + Körülírás)</option><option value="DRAW_ONLY">Csak Élő Rajzpad</option><option value="NO_DRAW">Rajzolás nélkül (Mutogatás/Szó)</option></select></div>
              <div class="cfg-row"><span>Lépés helyes találatért:</span><select id="opt-stepBonus"><option value="2">2 mező</option><option value="3" selected>3 mező (Normál)</option><option value="4">4 mező (Gyors)</option></select></div>`;
    case 'kvizbox':
      return `<div class="cfg-row"><span>Játékmód:</span><select id="opt-mode"><option value="CHAOS" selected>⚡ Szilveszteri Káosz</option><option value="CLASSIC">🧠 Klasszikus Villámkvíz</option><option value="RELAY">👥 Csapat-váltó</option></select></div>
              <div class="cfg-row"><span>Kérdések száma:</span><select id="opt-questions"><option value="8">8 kérdés</option><option value="10" selected>10 kérdés</option><option value="15">15 kérdés</option><option value="20">20 kérdés</option><option value="30">30 kérdés</option></select></div>
              <div class="cfg-row"><span>Időkorlát:</span><select id="opt-timerSec"><option value="10">10 mp (Villám)</option><option value="14" selected>14 mp (Normál)</option><option value="20">20 mp</option><option value="30">30 mp</option></select></div>
              <div class="cfg-row"><span>Káosz esemény gyakorisága:</span><select id="opt-chaosFreq"><option value="1">Minden kérdésnél (Őrület)</option><option value="2">Minden 2. kérdésnél</option><option value="3" selected>Minden 3. kérdésnél (Normál)</option></select></div>
              <div class="cfg-row"><span>Gyorsasági bónuszpont:</span><select id="opt-speedBonus"><option value="true" selected>Bekapcsolva (Gyorsabb = több pont)</option><option value="false">Fix pontszám (1000 pt)</option></select></div>`;
    default:
      return '';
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

function restoreSavedOptions(gameId) {
  const saved = savedOptionsByGame[gameId];
  if (!saved) return;
  rightEl.querySelectorAll('[id^="opt-"]').forEach(el => {
    const key = el.id.replace('opt-', '');
    if (key in saved) {
      const val = String(saved[key]);
      if ([...el.options].some(o => o.value === val)) el.value = val;
    }
  });
}

let activeAdminTab = 'games'; // 'games' | 'leaderboards' | 'system'
let selectedLbGameId = 'sz_milliomos';
let lbEntries = [];

const ALL_LB_GAMES = [
  { id: 'sz_milliomos', name: '💰 Legyen Ön is Milliomos!' },
  { id: 'sz_honfoglalo', name: '🏰 Honfoglaló' },
  { id: 'sz_szerencsekerek', name: '🎡 Szerencsekerék' },
  { id: 'sz_all_az_alku', name: '💼 Áll az alku!' },
  { id: 'sz_maradj_talpon', name: '⏱️ Maradj talpon!' },
  { id: 'sz_monopoly', name: '🎩 Monopoly Szilveszter' },
  { id: 'sz_ezust_to', name: '🏔️ Az Ezüst-tó kincse' },
  { id: 'sz_romi', name: '🃏 Römi (106 lap)' },
  { id: 'sz_uno', name: '🌈 UNO Káosz' },
  { id: 'sz_poker', name: "♠️ Texas Hold'em Póker" },
  { id: 'sz_activity', name: '🎨 Activity Élő Rajzpaddal' },
  { id: 'sz_kvizbox', name: '⚡ Kvízbox Káosz' },
  { id: 'kvizbox', name: '🔴🔵 KvízBox Blue-Red' },
  { id: 'zuma', name: '🐸 Zuma Deluxe' },
  { id: 'zuma2', name: '⚡ Zuma 2: Modern' },
  { id: 'opl_arena-survivor', name: '⚔️ Aréna Túlélő' },
  { id: 'opl_buzzwort', name: '🚫 Tabu (Buzzwort)' },
  { id: 'opl_chaos-kommando', name: '💣 Káosz-Kommandó' },
  { id: 'opl_drift-racer', name: '🏎️ Drift Verseny' },
  { id: 'opl_card-table', name: '🃏 Kártyaasztal' },
  { id: 'opl_magic-arena', name: '🧙 Magic Aréna 3D' },
  { id: 'opl_magic-duell', name: '✨ Varázspárbaj' },
  { id: 'opl_minions-td', name: '🏰 Minions TD' },
  { id: 'opl_air-hockey', name: '🏒 Léghoki' },
  { id: 'opl_dungeon-guild', name: '🐉 Dungeon-Gilde 3D' },
  { id: 'opl_dungeon-party', name: '🗡️ Dungeon Party' },
  { id: 'opl_imposter', name: '🕵️ Imposztor' },
  { id: 'opl_light-trails', name: '🏍️ Fénymotorok' },
  { id: 'opl_pantomime', name: '🎭 Pantomim' },
  { id: 'opl_schattenjagd', name: '🌑 Árnyékvadászat' },
  { id: 'opl_studenten-activity', name: '🎲 Activity Plus' },
  { id: 'avalon', name: '🏰 Avalon Online' },
  { id: 'coup', name: '👑 Árulás (Coup)' },
  { id: 'justone', name: '🔤 Csak Egy (Just One)' },
  { id: 'codenames', name: '🕵️ Fedőnevek (Codenames)' },
  { id: 'tanks', name: '🪖 3D Tankcsata' },
  { id: 'tankhunt', name: '🔫 TankHunt 2D' },
  { id: 'wstanks', name: '🎯 WebSocket Tankok' },
  { id: 'battleship', name: '🚢 Torpedó Pro' },
  { id: 'connect4', name: '🔴 Connect 4 Online' },
  { id: 'catan', name: '🏝️ Catan Telepesei' },
  { id: 'spyfall', name: '🕵️ Kémjátszma (SpyFall)' },
  { id: 'ludo', name: '🎲 Ki nevet a végén? (Ludo)' },
  { id: 'lan', name: '♟️ Klasszikus Társasok' },
  { id: 'gamenight', name: '🔪 Nappali Buli (GameNight)' }
];

function renderTabBar() {
  return `
    <div style="display:flex;gap:8px;flex-wrap:wrap;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,0.12);margin-bottom:4px;">
      <button type="button" class="btn btn-sm adm-tab-btn ${activeAdminTab === 'games' ? 'btn-gold' : ''}" data-tab="games">🎮 Játékok &amp; Beállítások</button>
      <button type="button" class="btn btn-sm adm-tab-btn ${activeAdminTab === 'leaderboards' ? 'btn-gold' : ''}" data-tab="leaderboards">🏆 Ranglisták kezelése</button>
      <button type="button" class="btn btn-sm adm-tab-btn ${activeAdminTab === 'reports' ? 'btn-gold' : ''}" data-tab="reports">📋 Riportok</button>
      <button type="button" class="btn btn-sm adm-tab-btn ${activeAdminTab === 'system' ? 'btn-gold' : ''}" data-tab="system">⚙️ Rendszer &amp; Téma</button>
    </div>`;
}

function bindTabBar() {
  rightEl.querySelectorAll('.adm-tab-btn').forEach(b => {
    b.onclick = () => {
      activeAdminTab = b.dataset.tab;
      if (activeAdminTab === 'leaderboards') loadAdminLeaderboard();
      else if (activeAdminTab === 'reports') loadAdminReports();
      else renderRight(latestState);
    };
  });
}

async function loadAdminLeaderboard() {
  try {
    const r = await fetch(`/api/game-leaderboard/${encodeURIComponent(selectedLbGameId)}`);
    const d = await r.json();
    lbEntries = d?.entries || [];
  } catch {
    lbEntries = [];
  }
  renderRight(latestState);
}

function renderLeaderboardsTab() {
  const opts = ALL_LB_GAMES.map(g => `<option value="${g.id}" ${g.id === selectedLbGameId ? 'selected' : ''}>${esc(g.name)}</option>`).join('');
  rightEl.innerHTML = `
    ${renderTabBar()}
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
      <select id="adm-lb-game" style="flex:1;min-width:220px;background:#0F172A;color:#fff;border:1px solid rgba(56,189,248,0.5);border-radius:10px;padding:9px 12px;font-weight:800;">${opts}</select>
      <button id="adm-lb-refresh" type="button" class="btn btn-sm btn-cyan">↻ Frissítés</button>
      <button id="adm-lb-clear" type="button" class="btn btn-sm btn-red">🗑️ Teljes lista törlése</button>
    </div>
    <div class="glass-panel" style="padding:12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      <input id="adm-lb-add-name" placeholder="Új játékos neve..." maxlength="22" style="flex:1;min-width:140px;background:#070B19;color:#fff;border:1px solid rgba(255,255,255,0.2);border-radius:8px;padding:7px 10px;" />
      <input id="adm-lb-add-score" type="number" min="0" placeholder="Pontszám" style="width:110px;background:#070B19;color:#fff;border:1px solid rgba(255,255,255,0.2);border-radius:8px;padding:7px 10px;" />
      <button id="adm-lb-add-btn" type="button" class="btn btn-sm btn-gold">➕ Hozzáadás</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;">
      ${lbEntries.map((e, idx) => `
        <div class="cfg-row" data-idx="${idx}" style="gap:8px;flex-wrap:wrap;">
          <input class="adm-lb-n" value="${esc(e.name)}" maxlength="22" style="flex:1;min-width:120px;" />
          <input class="adm-lb-s" type="number" min="0" value="${e.bestScore || 0}" title="Legjobb pont" style="width:95px;" />
          <input class="adm-lb-w" type="number" min="0" value="${e.wins || 0}" title="Győzelmek" style="width:65px;" />
          <input class="adm-lb-p" type="number" min="0" value="${e.plays || 0}" title="Meccsek" style="width:65px;" />
          <button type="button" class="btn btn-sm btn-green adm-lb-save" data-idx="${idx}">💾 Mentés</button>
          <button type="button" class="btn btn-sm btn-red adm-lb-del" data-idx="${idx}">🗑️</button>
        </div>
      `).join('') || '<div style="text-align:center;color:#94A3B8;padding:24px;">Nincs rögzített eredmény ehhez a játékhoz.</div>'}
    </div>
  `;
  bindTabBar();

  rightEl.querySelector('#adm-lb-game').onchange = (e) => {
    selectedLbGameId = e.target.value;
    loadAdminLeaderboard();
  };
  rightEl.querySelector('#adm-lb-refresh').onclick = () => loadAdminLeaderboard();
  rightEl.querySelector('#adm-lb-clear').onclick = async () => {
    if (!confirm('Biztosan törlöd ennek a játéknak a teljes ranglistáját?')) return;
    await fetch(`/api/admin/game-leaderboard/${encodeURIComponent(selectedLbGameId)}`, {
      method: 'DELETE',
      headers: { 'x-admin-token': adminToken }
    });
    showToast('🗑️ Ranglista törölve');
    loadAdminLeaderboard();
  };
  rightEl.querySelector('#adm-lb-add-btn').onclick = async () => {
    const name = rightEl.querySelector('#adm-lb-add-name').value.trim();
    const score = Number(rightEl.querySelector('#adm-lb-add-score').value) || 0;
    if (!name) return;
    await fetch(`/api/game-leaderboard/${encodeURIComponent(selectedLbGameId)}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, score, won: true })
    });
    showToast('✅ Bejegyzés hozzáadva');
    loadAdminLeaderboard();
  };
  rightEl.querySelectorAll('.adm-lb-save').forEach(btn => {
    btn.onclick = async () => {
      const idx = Number(btn.dataset.idx);
      const entry = lbEntries[idx];
      const row = rightEl.querySelector(`.cfg-row[data-idx="${idx}"]`);
      if (!entry || !row) return;
      const newName = row.querySelector('.adm-lb-n').value.trim();
      if (!newName) return;
      await fetch(`/api/admin/game-leaderboard/${encodeURIComponent(selectedLbGameId)}/entry`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': adminToken },
        body: JSON.stringify({
          oldName: entry.name,
          name: newName,
          bestScore: Number(row.querySelector('.adm-lb-s').value) || 0,
          wins: Number(row.querySelector('.adm-lb-w').value) || 0,
          plays: Number(row.querySelector('.adm-lb-p').value) || 0
        })
      });
      showToast('💾 Ranglista frissítve');
      loadAdminLeaderboard();
    };
  });
  rightEl.querySelectorAll('.adm-lb-del').forEach(btn => {
    btn.onclick = async () => {
      const entry = lbEntries[Number(btn.dataset.idx)];
      if (!entry || !confirm(`Törlöd ${entry.name} eredményét?`)) return;
      await fetch(`/api/admin/game-leaderboard/${encodeURIComponent(selectedLbGameId)}/entry`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', 'x-admin-token': adminToken },
        body: JSON.stringify({ name: entry.name })
      });
      showToast('🗑️ Bejegyzés törölve');
      loadAdminLeaderboard();
    };
  });
}

async function loadAdminReports() {
  try {
    const r = await fetch('/api/admin/reports', { headers: { 'x-admin-token': adminToken } });
    const d = await r.json();
    adminReports = d?.reports || [];
  } catch {
    adminReports = [];
  }
  renderRight(latestState);
}

function renderReportsTab() {
  rightEl.innerHTML = `
    ${renderTabBar()}
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
      <strong style="color:#FBBF24;flex:1;">📋 Játékos &amp; Automatikus Hiba Riportok (${adminReports.length})</strong>
      <button id="adm-rep-refresh" type="button" class="btn btn-sm btn-cyan">↻ Frissítés</button>
      <button id="adm-rep-copy" type="button" class="btn btn-sm btn-gold">📋 Összes másolása</button>
      <button id="adm-rep-clear" type="button" class="btn btn-sm btn-red">🗑️ Riportok törlése</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;max-height:520px;overflow-y:auto;">
      ${adminReports.map(rep => `
        <div class="glass-panel" style="padding:10px 12px;border-left:4px solid ${rep.kind === 'AUTO-HIBA' ? '#EF4444' : '#38BDF8'};">
          <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:0.78rem;">
            <span><strong style="color:${rep.kind === 'AUTO-HIBA' ? '#FCA5A5' : '#7DD3FC'};">[${esc(rep.kind)}]</strong> ${esc(rep.page)} ${rep.roomCode ? `• Szoba: ${esc(rep.roomCode)}` : ''} ${rep.playerName ? `• ${esc(rep.playerName)}` : ''}</span>
            <span style="color:#94A3B8;">${esc((rep.ts || '').replace('T', ' ').slice(0, 19))} • ${esc(rep.viewport || '')}</span>
          </div>
          <div style="font-weight:800;margin-top:4px;font-size:0.9rem;">${esc(rep.message)}</div>
          ${rep.stack ? `<pre style="margin:6px 0 0;font-size:0.72rem;color:#FCA5A5;white-space:pre-wrap;background:#070B19;padding:6px;border-radius:6px;">${esc(rep.stack)}</pre>` : ''}
          ${rep.events?.length ? `<details style="margin-top:6px;font-size:0.75rem;color:#94A3B8;"><summary style="cursor:pointer;">Utolsó ${rep.events.length} művelet</summary><div style="margin-top:4px;font-family:monospace;">${rep.events.map(e => `${esc(e.ts)} [${esc(e.type)}] ${esc(e.detail)}`).join('<br>')}</div></details>` : ''}
        </div>
      `).join('') || '<div style="text-align:center;color:#94A3B8;padding:28px;">Még nincs rögzített hiba vagy játékos riport.</div>'}
    </div>`;
  bindTabBar();
  rightEl.querySelector('#adm-rep-refresh').onclick = () => loadAdminReports();
  rightEl.querySelector('#adm-rep-copy').onclick = () => {
    const txt = adminReports.map(r => `[${r.ts}] [${r.kind}] ${r.page} (${r.roomCode || '-'}) - ${r.message}\n${r.stack || ''}`).join('\n---\n');
    navigator.clipboard?.writeText(txt || 'Nincs riport.').catch(() => {});
    showToast('📋 Riportok vágólapra másolva!');
  };
  rightEl.querySelector('#adm-rep-clear').onclick = async () => {
    if (!confirm('Biztosan törlöd az összes riportot?')) return;
    await fetch('/api/admin/reports', { method: 'DELETE', headers: { 'x-admin-token': adminToken } });
    adminReports = [];
    showToast('🗑️ Riportok törölve');
    renderReportsTab();
  };
}

function renderSystemTab() {
  const curTheme = getTheme();
  const themes = THEME_PACKS;
  rightEl.innerHTML = `
    ${renderTabBar()}
    <div class="glass-panel" style="padding:14px;display:flex;flex-direction:column;gap:10px;">
      <h3 style="color:#FBBF24;">🎨 Stúdió &amp; TV Kivetítő Téma</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${themes.map(t => `<button type="button" class="btn btn-sm adm-theme-btn ${t.id === curTheme ? 'btn-gold' : ''}" data-tid="${esc(t.id)}">${esc(t.name || t.id)}</button>`).join('')}
      </div>
    </div>
    <div class="glass-panel" style="padding:14px;display:flex;flex-direction:column;gap:10px;">
      <h3 style="color:#38BDF8;">🚢 Csapat-Torpedó Alapbeállítások (2–20 fő)</h3>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
        <label style="font-size:0.85rem;">Célzási idő (mp):
          <input id="adm-tp-aim" type="number" min="5" max="30" value="10" style="width:70px;padding:6px;border-radius:8px;background:#0f172a;color:#fff;border:1px solid #334155;" />
        </label>
        <label style="font-size:0.85rem;">Min. hajó/csapat:
          <input id="adm-tp-ships" type="number" min="5" max="12" value="5" style="width:70px;padding:6px;border-radius:8px;background:#0f172a;color:#fff;border:1px solid #334155;" />
        </label>
        <label style="font-size:0.85rem;">Rácsméret:
          <select id="adm-tp-grid" style="padding:6px;border-radius:8px;background:#0f172a;color:#fff;border:1px solid #334155;">
            <option value="auto">Automatikus</option>
            <option value="10">10×10</option>
            <option value="12">12×12</option>
            <option value="14">14×14</option>
          </select>
        </label>
        <button id="adm-tp-save" type="button" class="btn btn-sm btn-gold">💾 Mentés</button>
      </div>
    </div>
    <div class="glass-panel" style="padding:14px;display:flex;flex-direction:column;gap:10px;">
      <h3 style="color:#38BDF8;">📺 Admin TV + Telefonos Indító Központok</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a href="/opl/" class="btn btn-sm btn-gold" style="text-decoration:none;">🎮 PartyBox Aréna TV (16 játék)</a>
        <a href="/torpedo.html?mode=tv" class="btn btn-sm btn-cyan" style="text-decoration:none;">🚢 Csapat-Torpedó TV (2–20 fő)</a>
        <a href="/avalon.html" class="btn btn-sm" style="text-decoration:none;">🏰 Avalon Online</a>
        <a href="/coup.html" class="btn btn-sm" style="text-decoration:none;">👑 Árulás (Coup)</a>
        <a href="/codenames.html" class="btn btn-sm" style="text-decoration:none;">🕵️ Fedőnevek</a>
        <a href="/catan/" class="btn btn-sm" style="text-decoration:none;">🏝️ Catan Telepesei</a>
        <a href="/spyfall/" class="btn btn-sm" style="text-decoration:none;">🕵️ Kémjátszma</a>
      </div>
    </div>
  `;
  bindTabBar();
  fetch('/api/torpedo/settings').then(r => r.json()).then(d => {
    if (d?.ok && d.settings) {
      const aimEl = rightEl.querySelector('#adm-tp-aim');
      const shipsEl = rightEl.querySelector('#adm-tp-ships');
      const gridEl = rightEl.querySelector('#adm-tp-grid');
      if (aimEl) aimEl.value = String(d.settings.aimSeconds ?? 10);
      if (shipsEl) shipsEl.value = String(d.settings.minShips ?? 5);
      if (gridEl) gridEl.value = String(d.settings.gridSize ?? 'auto');
    }
  }).catch(() => {});
  rightEl.querySelector('#adm-tp-save')?.addEventListener('click', async () => {
    const aimSeconds = Number(rightEl.querySelector('#adm-tp-aim')?.value) || 10;
    const minShips = Number(rightEl.querySelector('#adm-tp-ships')?.value) || 5;
    const gridSize = rightEl.querySelector('#adm-tp-grid')?.value || 'auto';
    const r = await fetch('/api/torpedo/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': adminToken },
      body: JSON.stringify({ aimSeconds, minShips, gridSize })
    });
    const d = await r.json().catch(() => null);
    if (d?.ok) showToast('🚢 Csapat-Torpedó beállítások mentve!');
    else showToast(d?.error || 'Mentési hiba!');
  });
  rightEl.querySelectorAll('.adm-theme-btn').forEach(b => {
    b.onclick = () => {
      applyTheme(b.dataset.tid);
      showToast('🎨 Téma alkalmazva');
      renderSystemTab();
    };
  });
}

function renderRight(state) {
  if (activeAdminTab === 'leaderboards') {
    renderLeaderboardsTab();
    return;
  }
  if (activeAdminTab === 'reports') {
    renderReportsTab();
    return;
  }
  if (activeAdminTab === 'system') {
    renderSystemTab();
    return;
  }
  const lb = state?.lobby;
  const g = state?.game;
  const sec = state?.adminSecrets;

  if (g) {
    const cat = GAME_CATALOG.find(x => x.id === g.gameId);
    rightEl.innerHTML = `
      ${renderTabBar()}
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
    bindTabBar();
    return;
  }

  const activeCat = GAME_CATALOG.find(x => x.id === selectedGameId) || GAME_CATALOG[0];
  rightEl.innerHTML = `
    ${renderTabBar()}
    <h2 style="color:#FBBF24;">🎮 1. VÁLASSZ JÁTÉKOT ÉS ÁLLÍTSD BE</h2>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:8px;">
      ${GAME_CATALOG.map(c => `<button type="button" class="game-tile adm-pick-g" data-gid="${c.id}" style="padding:8px 10px;border-left:4px solid ${c.color};${c.id === selectedGameId ? 'border-color:#FBBF24;background:rgba(245,158,11,0.18);' : ''}">
        <div style="font-size:1.25rem;">${c.icon}</div>
        <div style="font-weight:800;font-size:0.78rem;">${esc(c.title)}</div>
      </button>`).join('')}
    </div>

    <div class="glass-panel" style="padding:14px;display:flex;flex-direction:column;gap:10px;border-color:${activeCat.color};">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div style="font-family:Montserrat;font-weight:900;font-size:1.05rem;color:#FBBF24;">⚙️ ${activeCat.icon} ${esc(activeCat.title)} — Testreszabás</div>
        <button id="adm-reset-opts" type="button" class="btn btn-sm">🔄 Alapértelmezett</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px;">
        ${renderGameConfigFields(selectedGameId, lb)}
      </div>
    </div>

    <button id="adm-launch" class="btn btn-gold btn-lg" style="font-size:1.1rem;padding:16px;">🚀 ÉLES INDÍTÁS A TV-N (${esc(activeCat.title)})</button>
  `;

  restoreSavedOptions(selectedGameId);

  rightEl.querySelectorAll('[id^="opt-"]').forEach(el => {
    el.onchange = () => {
      savedOptionsByGame[selectedGameId] = collectGameOptions();
    };
  });

  rightEl.querySelector('#adm-reset-opts')?.addEventListener('click', () => {
    delete savedOptionsByGame[selectedGameId];
    renderRight(latestState);
  });

  rightEl.querySelectorAll('.adm-pick-g').forEach(b => b.onclick = () => {
    selectedGameId = b.dataset.gid;
    renderRight(latestState);
  });

  rightEl.querySelector('#adm-launch').onclick = () => {
    const options = collectGameOptions();
    savedOptionsByGame[selectedGameId] = options;
    emit('gm_action', { type: 'select_game', gameId: selectedGameId, options });
  };
  bindTabBar();
}
