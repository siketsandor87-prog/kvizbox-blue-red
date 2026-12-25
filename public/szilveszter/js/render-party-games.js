import { esc, VectorGraphics, vibrate } from './fx.js';

// ============================================================================
// 10. ACTIVITY – ÉLŐ RAJZPAD ÉS KETYEGŐ BOMBA
// ============================================================================
function replayStrokes(canvas, strokes) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const s of strokes) {
    if (s.op === 'start') {
      ctx.beginPath();
      ctx.strokeStyle = s.color || '#0F172A';
      ctx.lineWidth = s.size || 4;
      ctx.moveTo(s.x * canvas.width, s.y * canvas.height);
    } else if (s.op === 'move') {
      ctx.lineTo(s.x * canvas.width, s.y * canvas.height);
      ctx.stroke();
    }
  }
}

function renderActivityStage(el, state, compact) {
  const g = state.game;
  const rem = g.deadline ? Math.max(0, Math.ceil((g.deadline - Date.now()) / 1000)) : 60;
  const pct = g.deadline ? Math.max(0, Math.min(100, Math.round(((g.deadline - Date.now()) / 60000) * 100))) : 100;
  const showBanner = g.lastRoundBanner && (Date.now() - g.lastRoundBanner.ts < 4500);
  const track = Array.from({ length: g.finishLine + 1 }).map((_, idx) => {
    const here = g.teams.filter(t => t.pos === idx);
    const colors = ['#EF4444', '#3B82F6', '#22C55E', '#F59E0B'];
    return `<div style="flex:1;min-width:14px;height:${compact ? '22px' : '32px'};border-radius:6px;background:${idx === g.finishLine ? '#FBBF24' : colors[idx % 4]};opacity:0.88;display:flex;align-items:center;justify-content:center;font-size:0.7rem;font-weight:900;color:#070B19;">
      ${here.map(t => `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${t.color};border:2px solid #fff;"></span>`).join('') || (idx === g.finishLine ? '🏁' : '')}
    </div>`;
  }).join('');

  el.innerHTML = `
    <div style="height:100%;display:flex;flex-direction:column;gap:8px;min-height:0;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <span class="hud-pill hud-pill-gold">${esc(g.actorName)} • ${esc(g.tipus)}</span>
        <div style="display:flex;align-items:center;gap:8px;">
          ${VectorGraphics.createBombSvg(rem, rem <= 10 && g.phase === 'ACTIVE')}
          ${g.stealOpen ? `<span class="hud-pill bomb-pulse" style="background:#DC2626;">💣 RABLÁS!</span>` : ''}
        </div>
      </div>
      ${g.phase === 'ACTIVE' ? `<div class="countdown-bar-track"><div class="countdown-bar-fill ${rem <= 10 ? 'urgent' : ''}" style="width:${pct}%;"></div></div>` : ''}
      ${showBanner ? `<div class="glass-panel card-flip-in" style="padding:8px 14px;text-align:center;border-color:#FBBF24;">
        <strong>${esc(g.lastRoundBanner.text)}</strong> — Feladvány: <span style="color:#FBBF24;font-weight:900;">${esc(g.lastRoundBanner.word)}</span>
      </div>` : ''}
      <div style="display:flex;gap:3px;">${track}</div>
      <div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;">
        ${g.tipus === 'RAJZOLÁS'
          ? `<canvas id="act-tv-canvas" width="640" height="360" style="width:100%;height:100%;max-height:100%;object-fit:contain;border-radius:14px;border:3px solid #EC4899;background:#fff;"></canvas>`
          : `<div class="glass-panel" style="padding:24px;text-align:center;">
              <div style="font-size:2.4rem;">${g.tipus === 'MUTOGATÁS' ? '🎭' : '💬'}</div>
              <div style="font-family:Montserrat;font-weight:900;font-size:1.3rem;margin-top:6px;">${esc(g.tipus)}</div>
              <div style="color:#94A3B8;margin-top:4px;">${esc(g.message)}</div>
            </div>`}
      </div>
    </div>`;

  const tvCanvas = el.querySelector('#act-tv-canvas');
  if (tvCanvas) replayStrokes(tvCanvas, g.strokes || []);
}

let actColor = '#0F172A';
let actSize = 4;

function renderActivityCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};
  if (!p.isActor) {
    el.innerHTML = `<div class="glass-panel" style="padding:16px;text-align:center;">
      <div style="font-weight:900;color:#EC4899;">${esc(g.actorName)} (${esc(g.tipus)})</div>
      <div style="color:#94A3B8;margin-top:6px;">${g.stealOpen ? '💣 UTOLSÓ 10 MP! Kiabáljátok be, ha tudjátok!' : 'Figyeld és találd ki a feladványt!'}</div>
    </div>`;
    return;
  }

  if (g.phase === 'READY') {
    el.innerHTML = `<div class="glass-panel" style="padding:14px;text-align:center;border-color:#EC4899;">
      <div style="font-size:0.85rem;color:#F9A8D4;font-weight:800;">TITKOS KÁRTYÁD (${esc(p.card?.tipus)}):</div>
      <div style="font-family:Montserrat;font-weight:900;font-size:1.25rem;margin:8px 0;color:#FBBF24;">${esc(p.card?.feladvany)}</div>
      <button id="act-start" class="btn btn-gold btn-lg" style="width:100%;">⏱️ START (60 mp)</button>
    </div>`;
    el.querySelector('#act-start').onclick = () => { vibrate(40); emit('game_action', { type: 'start_round' }); };
    return;
  }

  const drawPad = p.card?.tipus === 'RAJZOLÁS' ? `
    <div style="display:flex;gap:6px;align-items:center;justify-content:space-between;flex-wrap:wrap;">
      <div style="display:flex;gap:5px;">
        ${['#0F172A', '#EF4444', '#3B82F6', '#22C55E', '#F59E0B', '#A855F7'].map(c => `<button class="color-dot act-col" data-c="${c}" style="background:${c};width:24px;height:24px;"></button>`).join('')}
      </div>
      <div style="display:flex;gap:4px;">
        <button id="act-undo" class="btn btn-sm">↩️</button>
        <button id="act-clr" class="btn btn-sm btn-red">🗑️</button>
      </div>
    </div>
    <canvas id="act-phone-canvas" width="480" height="270" style="width:100%;height:190px;background:#fff;border-radius:12px;touch-action:none;border:2px solid #EC4899;"></canvas>` : '';

  el.innerHTML = `
    <div style="text-align:center;font-weight:900;color:#FBBF24;">${esc(p.card?.tipus)}: ${esc(p.card?.feladvany)}</div>
    ${drawPad}
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
      <button id="act-ok" class="btn btn-green">✅ KITALÁLTÁK (+3)</button>
      <button id="act-pass" class="btn btn-red">⏭️ PASSZ</button>
    </div>
    ${g.stealOpen && p.otherTeams?.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;">
      ${p.otherTeams.map(t => `<button class="btn btn-sm btn-gold act-steal" data-id="${t.id}">🏴‍☠️ ${esc(t.name)} rabolta (+2)</button>`).join('')}
    </div>` : ''}`;

  el.querySelector('#act-ok').onclick = () => emit('game_action', { type: 'guessed_own' });
  el.querySelector('#act-pass').onclick = () => emit('game_action', { type: 'pass_round' });
  el.querySelectorAll('.act-steal').forEach(b => b.onclick = () => emit('game_action', { type: 'stolen_by', teamId: b.dataset.id }));

  const pad = el.querySelector('#act-phone-canvas');
  if (pad) {
    const ctx = pad.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, pad.width, pad.height);
    let drawing = false;
    const pos = (e) => {
      const r = pad.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      return { x: (t.clientX - r.left) / r.width, y: (t.clientY - r.top) / r.height };
    };
    const start = (e) => {
      e.preventDefault();
      drawing = true;
      const pt = pos(e);
      ctx.beginPath();
      ctx.strokeStyle = actColor;
      ctx.lineWidth = actSize;
      ctx.lineCap = 'round';
      ctx.moveTo(pt.x * pad.width, pt.y * pad.height);
      emit('game_action', { type: 'draw_stroke', op: 'start', x: pt.x, y: pt.y, color: actColor, size: actSize });
    };
    const move = (e) => {
      if (!drawing) return;
      e.preventDefault();
      const pt = pos(e);
      ctx.lineTo(pt.x * pad.width, pt.y * pad.height);
      ctx.stroke();
      emit('game_action', { type: 'draw_stroke', op: 'move', x: pt.x, y: pt.y });
    };
    const end = () => { drawing = false; };
    pad.addEventListener('mousedown', start);
    pad.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end);
    pad.addEventListener('touchstart', start, { passive: false });
    pad.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('touchend', end);

    el.querySelectorAll('.act-col').forEach(b => b.onclick = () => { actColor = b.dataset.c; });
    el.querySelector('#act-clr').onclick = () => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, pad.width, pad.height);
      emit('game_action', { type: 'draw_stroke', op: 'clear' });
    };
    el.querySelector('#act-undo').onclick = () => emit('game_action', { type: 'draw_stroke', op: 'undo' });
  }
}

// ============================================================================
// 11. KVÍZBOX – SZILVESZTERI KÁOSZ KIADÁS (BLUE-RED ARCADE CABINET)
// ============================================================================
function renderKvizboxStage(el, state, compact, { emit } = {}) {
  const g = state.game;
  const p = state.privateState || {};
  const q = g.question;
  const rem = g.deadline ? Math.max(0, Math.ceil((g.deadline - Date.now()) / 1000)) : 0;
  const pct = g.deadline ? Math.max(0, Math.min(100, Math.round(((g.deadline - Date.now()) / 14000) * 100))) : 0;
  const panelColors = ['#ef4444', '#2563eb', '#eab308', '#16a34a'];
  const letters = ['A', 'B', 'C', 'D'];

  const resultsHtml = g.phase === 'REVEAL' && g.lastRoundResults?.length
    ? `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">
        ${g.lastRoundResults.map(r => `<span class="hud-pill" style="border-color:${r.correct ? '#22C55E' : '#EF4444'};background:${r.correct ? 'rgba(34,197,94,0.22)' : 'rgba(239,68,68,0.18)'};">
          ${esc(r.name)}: ${r.choiceIdx !== null ? letters[r.choiceIdx] : '—'} (${r.delta >= 0 ? `+${r.delta}` : r.delta})
        </span>`).join('')}
      </div>` : '';

  el.innerHTML = `
    <div class="kb-cabinet">
      <div class="kb-marquee">
        <span style="color:#fff;">KVIZBOX</span>
        <span style="color:#38BDF8;">BLUE</span>-<span style="color:#EF4444;">RED</span>
        <span style="font-size:0.75rem;color:#FBBF24;margin-left:8px;">(${g.qIndex}/${g.totalQ})</span>
      </div>
      <div class="kb-bezel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
          <span class="hud-pill hud-pill-gold">${esc(q?.kategoria || 'KVÍZ')}</span>
          ${g.chaosMod ? `<span class="hud-pill" style="background:#7C3AED;border-color:#C4B5FD;">⚡ ${esc(g.chaosMod.name)}</span>` : ''}
          <span class="hud-pill" style="background:#DC2626;">⏱️ ${rem} mp</span>
        </div>
        ${g.phase === 'QUESTION' ? `<div class="countdown-bar-track"><div class="countdown-bar-fill ${rem <= 4 ? 'urgent' : ''}" style="width:${pct}%;"></div></div>` : ''}

        ${g.phase === 'CHAOS_INTRO' ? `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;">
          <div style="font-size:2.4rem;">⚡</div>
          <div style="font-family:Montserrat;font-weight:900;font-size:1.5rem;color:#FBBF24;">${esc(g.chaosMod?.name)}</div>
          <div style="color:#E2E8F0;margin-top:6px;">${esc(g.chaosMod?.desc)}</div>
        </div>` : `<div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">
          <div class="glass-panel" style="padding:${compact ? '10px' : '16px'};text-align:center;font-weight:800;font-size:${compact ? '0.92rem' : '1.25rem'};">
            ${esc(q?.kerdes || '')}
          </div>
          <div class="${p.mirrorMode ? 'mirror-upside-down' : ''}" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:1;">
            ${(q?.valaszok || []).map((v, i) => `<button type="button" class="btn kb-stage-ans" data-i="${i}" ${!emit || g.phase !== 'QUESTION' || p.myAnswer !== null ? 'disabled' : ''} style="padding:${compact ? '10px' : '14px'};border-radius:12px;background:${panelColors[i]};font-weight:800;font-size:${compact ? '0.88rem' : '1.05rem'};text-align:center;border:3px solid ${q.helyes === i || p.myAnswer === i ? '#FFFFFF' : 'rgba(255,255,255,0.28)'};opacity:${(q.helyes !== null && q.helyes !== i) || (p.myAnswer !== null && p.myAnswer !== i) ? 0.38 : 1};">
              ${letters[i]}: ${esc(v)}
            </button>`).join('')}
          </div>
          ${resultsHtml}
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">
            ${g.leaderboard.slice(0, 5).map((r, idx) => `<span class="hud-pill">${idx + 1}. ${esc(r.name)}: <strong>${r.score}</strong></span>`).join('')}
          </div>
        </div>`}
      </div>
    </div>`;

  if (emit && g.phase === 'QUESTION') {
    el.querySelectorAll('.kb-stage-ans').forEach(b => b.onclick = () => {
      vibrate(40);
      emit('game_action', { type: 'answer', idx: Number(b.dataset.i) });
    });
  }
}

function renderKvizboxCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};
  const panelColors = ['#ef4444', '#2563eb', '#eab308', '#16a34a'];

  if (g.phase !== 'QUESTION') {
    el.innerHTML = `<div class="glass-panel" style="padding:14px;text-align:center;">
      <div style="font-weight:800;color:#FBBF24;">Pontjaid: ${p.myScore || 0}</div>
      <div style="color:#94A3B8;margin-top:4px;">${esc(g.message)}</div>
    </div>`;
    return;
  }

  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;font-size:0.8rem;">
      <span>Pontjaid: <strong>${p.myScore || 0}</strong></span>
      ${p.mirrorMode ? `<span style="color:#C4B5FD;font-weight:800;">🙃 TÜKÖRKÉP KÁOSZ!</span>` : ''}
    </div>
    <div class="glass-panel" style="padding:8px 10px;text-align:center;font-weight:800;font-size:0.86rem;">
      ${esc(g.question?.kerdes || '')}
    </div>
    <div class="${p.mirrorMode ? 'mirror-upside-down' : ''}" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:1;">
      ${(p.valaszok || []).map((v, i) => `<button class="btn kb-ans" data-i="${i}" style="background:${panelColors[i]};min-height:68px;opacity:${p.myAnswer !== null && p.myAnswer !== i ? 0.4 : 1};" ${p.myAnswer !== null ? 'disabled' : ''}>
        ${esc(v)}
      </button>`).join('')}
    </div>`;

  el.querySelectorAll('.kb-ans').forEach(b => b.onclick = () => {
    vibrate(40);
    emit('game_action', { type: 'answer', idx: Number(b.dataset.i) });
  });
}

export const partyGameRenderers = {
  activity: { renderStage: renderActivityStage, renderController: renderActivityCtrl, replayStrokes },
  kvizbox: { renderStage: renderKvizboxStage, renderController: renderKvizboxCtrl }
};
