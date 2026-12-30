import { GAME_CATALOG } from './catalog.js';
import { soundEngine } from './SoundEngine.js';
import { burstConfetti, burstSparks, esc, renderPodiumOverlay } from './fx.js';
import { initThemeSwitcher } from './ThemeEngine.js';
import { tvShowRenderers } from './render-tv-shows.js';
import { boardCardRenderers } from './render-board-cards.js';
import { partyGameRenderers } from './render-party-games.js';
import { ezustToRenderer } from './render-ezust-to.js';

const ALL_RENDERERS = { ...tvShowRenderers, ...boardCardRenderers, ...partyGameRenderers, ezust_to: ezustToRenderer };

const socket = io('/szilveszter');
const stageEl = document.getElementById('tv-stage');
const roomPill = document.getElementById('tv-room-pill');
const modePill = document.getElementById('tv-mode-pill');
const muteBtn = document.getElementById('tv-mute-btn');
const backGamesBtn = document.getElementById('tv-back-games');
const gmModal = document.getElementById('tv-gm-modal');

let latestState = null;
let joinInfo = null;
let lastGameOverKey = null;

function emit(ev, data) { socket.emit(ev, data); }

backGamesBtn.onclick = () => emit('gm_action', { type: 'back_to_lobby' });

function updateMuteLabel() {
  muteBtn.textContent = soundEngine.muted ? '🔇 Némítva' : '🔊 Hang';
}
updateMuteLabel();
initThemeSwitcher(document.getElementById('tv-theme-btn'));
muteBtn.onclick = () => {
  soundEngine.setMuted(!soundEngine.muted);
  updateMuteLabel();
};

document.getElementById('tv-gm-btn').onclick = () => gmModal.classList.remove('hidden');
document.getElementById('gm-close').onclick = () => gmModal.classList.add('hidden');
document.getElementById('gm-lobby').onclick = () => { emit('gm_action', { type: 'back_to_lobby' }); gmModal.classList.add('hidden'); };
document.getElementById('gm-next').onclick = () => { emit('gm_action', { type: 'force_next' }); gmModal.classList.add('hidden'); };
document.getElementById('gm-pause').onclick = () => emit('gm_action', { type: 'toggle_pause' });
document.getElementById('gm-bots').onclick = () => emit('gm_action', { type: 'toggle_bots' });

const urlCode = new URLSearchParams(location.search).get('room');
socket.on('connect', () => {
  emit('tv_attach', { code: urlCode || undefined });
});

socket.on('sound_event', ({ sound, delayMs }) => {
  if (sound === 'mute_on') { soundEngine.setMuted(true); updateMuteLabel(); return; }
  if (sound === 'mute_off') { soundEngine.setMuted(false); updateMuteLabel(); return; }
  soundEngine.play(sound, delayMs || 0);
  if (sound === 'win' || sound === 'jackpot') burstSparks(0.5, 0.35, '#FBBF24', 44);
  else if (sound === 'correct') burstSparks(0.5, 0.4, '#22C55E', 24);
});

setInterval(() => {
  const g = latestState?.game;
  if (!g?.deadline) return;
  const rem = Math.max(0, Math.ceil((g.deadline - Date.now()) / 1000));
  stageEl.querySelectorAll('[data-live-timer]').forEach(el => { el.textContent = `⏱️ ${rem} mp`; });
  stageEl.querySelectorAll('[data-live-bomb-sec]').forEach(el => { el.textContent = String(rem); });
  stageEl.querySelectorAll('[data-live-bar]').forEach(fillEl => {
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
  const c = stageEl.querySelector('#act-tv-canvas');
  if (c) partyGameRenderers.activity.replayStrokes(c, latestState.game.strokes);
});

async function refreshJoinInfo(code) {
  if (joinInfo && joinInfo.code === code) return;
  try {
    const r = await fetch(`/api/szilveszter/join-info?room=${encodeURIComponent(code)}&origin=${encodeURIComponent(location.origin)}`);
    const d = await r.json();
    joinInfo = { ...d, code };
    if (!latestState?.game) renderLobby(latestState);
  } catch {}
}

socket.on('state_update', (state) => {
  latestState = state;
  const lb = state.lobby;
  roomPill.textContent = `SZOBA: ${lb.code}`;
  const modeMap = { INDIVIDUAL: 'Egyéni', PAIRS: 'Páros', CLANS: '4 Klán' };
  modePill.textContent = `👥 ${lb.players.length} fő • ${modeMap[lb.mode] || lb.mode}${lb.paused ? ' • ⏸️ SZÜNET' : ''}`;
  refreshJoinInfo(lb.code);

  // Update GM score panel
  const gmScores = document.getElementById('gm-scores');
  gmScores.innerHTML = lb.players.map(p => `
    <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,0.05);padding:6px 10px;border-radius:10px;">
      <span>${esc(p.name)} (${p.score} pt)</span>
      <div style="display:flex;gap:4px;">
        <button class="btn btn-sm btn-red gm-adj" data-id="${p.id}" data-d="-100">-100</button>
        <button class="btn btn-sm btn-green gm-adj" data-id="${p.id}" data-d="100">+100</button>
      </div>
    </div>`).join('');
  gmScores.querySelectorAll('.gm-adj').forEach(b => b.onclick = () => emit('gm_action', { type: 'adjust_score', targetId: b.dataset.id, delta: Number(b.dataset.d) }));

  if (!state.game) {
    backGamesBtn.classList.add('hidden');
    renderLobby(state);
  } else {
    backGamesBtn.classList.remove('hidden');
    const renderer = ALL_RENDERERS[state.game.gameId];
    if (renderer) {
      renderer.renderStage(stageEl, state, false, { emit });
      if (state.game.phase === 'GAME_OVER') {
        const key = `${state.game.gameId}:${state.game.message}`;
        if (lastGameOverKey !== key) {
          lastGameOverKey = key;
          burstConfetti(120);
          burstSparks(0.5, 0.32, '#FBBF24', 48);
        }
        const entries = lb.teams?.length
          ? lb.teams.map(t => {
              const firstMember = (t.memberIds || []).map(id => lb.players.find(p => p.id === id)).find(Boolean);
              return { name: t.name, score: t.score, color: t.color, avatar: firstMember?.avatar || '' };
            })
          : lb.players.map(p => ({ name: p.name, score: p.score, color: p.color, avatar: p.avatar }));
        renderPodiumOverlay(stageEl, entries, state.game.message || 'VÉGEREDMÉNY', () => emit('gm_action', { type: 'back_to_lobby' }));
      } else {
        lastGameOverKey = null;
      }
    }
  }
});

function addGameOverBanner() {
  if (stageEl.querySelector('#tv-go-bar')) return;
  const bar = document.createElement('div');
  bar.id = 'tv-go-bar';
  bar.style.cssText = 'position:absolute;bottom:16px;left:50%;transform:translateX(-50%);display:flex;gap:10px;z-index:50;';
  bar.innerHTML = `<button id="tv-go-lobby" class="btn btn-gold btn-lg">🏆 Vissza a Játékválasztóba</button>`;
  bar.querySelector('#tv-go-lobby').onclick = () => emit('gm_action', { type: 'back_to_lobby' });
  stageEl.appendChild(bar);
}

function renderLobby(state) {
  if (!state) return;
  const lb = state.lobby;
  const teams = lb.teams || [];

  stageEl.innerHTML = `
    <div class="lobby-grid" style="grid-template-columns:360px 1fr;">
      <div class="glass-panel tv-qr-card" style="padding:18px;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;text-align:center;">
        <div style="font-size:0.85rem;color:#38BDF8;font-weight:900;letter-spacing:1.5px;">CSATLAKOZÁS TELEFONNAL</div>
        <div style="font-family:Montserrat;font-weight:900;font-size:2.6rem;color:#FBBF24;letter-spacing:6px;">${lb.code}</div>
        ${joinInfo?.qrDataUrl ? `<img src="${joinInfo.qrDataUrl}" style="width:220px;height:220px;border-radius:16px;background:#fff;padding:8px;box-shadow:0 12px 32px rgba(0,0,0,0.6);" />` : ''}
        <div style="font-size:0.82rem;color:#CBD5E1;word-break:break-all;">${esc(joinInfo?.joinUrl || '')}</div>
        <div class="hud-pill hud-pill-gold" style="margin-top:4px;">👥 ${lb.players.length} játékos • ${teams.length} csapat</div>
      </div>

      <div style="display:flex;flex-direction:column;gap:12px;min-height:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <h2 style="color:#FBBF24;">🥂 CSAPATOK &amp; RÉSZTVEVŐK</h2>
          <span class="hud-pill hud-pill-cyan">🎛️ A Játékmester az Admin felületről indítja a játékot</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;overflow-y:auto;">
          ${teams.map(t => {
            const members = t.memberIds.map(id => lb.players.find(p => p.id === id)).filter(Boolean);
            return `<div class="glass-panel" style="padding:12px;border:2px solid ${t.color};display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong style="color:${t.color};font-size:1rem;">● ${esc(t.name)}</strong>
                <span class="hud-pill" style="padding:2px 8px;font-size:0.75rem;">${t.score} pt</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:6px;">
                ${members.map(p => `<div class="player-chip">
                  <img src="${p.avatar}" alt="" />
                  <div style="font-weight:800;font-size:0.88rem;">${esc(p.name)}</div>
                </div>`).join('')}
              </div>
            </div>`;
          }).join('') || `<div class="glass-panel" style="padding:28px;text-align:center;color:#94A3B8;grid-column:1/-1;">
            <div style="font-size:2.2rem;margin-bottom:8px;">📱</div>
            <div style="font-weight:800;font-size:1.05rem;">Olvassátok be a QR-kódot a telefonotokkal!</div>
          </div>`}
        </div>
      </div>
    </div>`;
}
