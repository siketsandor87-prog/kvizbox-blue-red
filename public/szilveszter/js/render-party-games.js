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
  const maxMs = g.roundMs || 60000;
  const rem = g.deadline ? Math.max(0, Math.ceil((g.deadline - Date.now()) / 1000)) : Math.round(maxMs / 1000);
  const pct = g.deadline ? Math.max(0, Math.min(100, Math.round(((g.deadline - Date.now()) / maxMs) * 100))) : 100;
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
          ${g.phase === 'ACTIVE' ? `<span class="hud-pill" data-live-timer style="background:${rem <= 10 ? '#DC2626' : 'rgba(15,23,42,0.85)'};">⏱️ ${rem} mp</span>` : ''}
          ${g.stealOpen ? `<span class="hud-pill bomb-pulse" style="background:#DC2626;">💣 RABLÁS!</span>` : ''}
        </div>
      </div>
      ${g.phase === 'ACTIVE' ? `<div class="countdown-bar-track"><div class="countdown-bar-fill ${rem <= 10 ? 'urgent' : ''}" data-live-bar data-max-ms="${maxMs}" style="width:${pct}%;"></div></div>` : ''}
      ${showBanner ? `<div class="glass-panel card-flip-in" style="padding:8px 14px;text-align:center;border-color:#FBBF24;">
        <strong>${esc(g.lastRoundBanner.text)}</strong> — Feladvány: <span style="color:#FBBF24;font-weight:900;">${esc(g.lastRoundBanner.word)}</span>
      </div>` : ''}
      <div style="display:flex;gap:3px;">${track}</div>
      <div class="pb-score-strip">
        ${g.teams.map(t => `<div class="pb-score-card ${t.id === g.turnTeamId ? 'active' : ''}" style="border-color:${t.id === g.turnTeamId ? '#FBBF24' : t.color};min-width:clamp(100px,11vw,155px);padding:5px 10px;">
          <div class="pb-score-name">${t.id === g.turnTeamId ? '▶ ' : ''}${esc(t.name)}</div>
          <div class="pb-score-val">${t.pos}/${g.finishLine}</div>
        </div>`).join('')}
      </div>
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
      <button id="act-start" class="btn btn-gold btn-lg" style="width:100%;">⏱️ START (${Math.round((g.roundMs || 60000) / 1000)} mp)</button>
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
      <button id="act-ok" class="btn btn-green">✅ KITALÁLTÁK (+${g.stepBonus || 3})</button>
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
// 11. KVÍZBOX – SZILVESZTERI KÁOSZ KIADÁS (NEON ARÉNA STÚDIÓ)
// ============================================================================
function renderKvizboxStage(el, state, compact, { emit } = {}) {
  const g = state.game;
  const p = state.privateState || {};
  const q = g.question;
  const maxMs = g.timerMs || 14000;
  const rem = g.deadline ? Math.max(0, Math.ceil((g.deadline - Date.now()) / 1000)) : 0;
  const pct = g.deadline ? Math.max(0, Math.min(100, Math.round(((g.deadline - Date.now()) / maxMs) * 100))) : 0;
  const optColors = ['#EF4444', '#3B82F6', '#F59E0B', '#10B981'];
  const letters = ['A', 'B', 'C', 'D'];
  const medals = ['🥇', '🥈', '🥉'];

  const resultsHtml = g.phase === 'REVEAL' && g.lastRoundResults?.length
    ? `<div class="stage-modal-card" style="padding:10px 14px;border-radius:16px;background:rgba(15,23,42,0.88);border:1px solid rgba(56,189,248,0.45);display:flex;gap:8px;flex-wrap:wrap;justify-content:center;max-width:980px;width:100%;margin:0 auto;">
        ${g.lastRoundResults.map(r => `<span class="hud-pill" style="border-color:${r.correct ? '#22C55E' : '#EF4444'};background:${r.correct ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.18)'};">
          ${r.correct ? '✅' : '❌'} ${esc(r.name)}: ${r.choiceIdx !== null ? letters[r.choiceIdx] : '—'} (${r.delta >= 0 ? `+${r.delta}` : r.delta} pt)
        </span>`).join('')}
      </div>` : '';

  el.innerHTML = `
    <div style="position:relative;width:100%;height:100%;display:flex;flex-direction:column;justify-content:space-between;gap:${compact ? '10px' : '14px'};padding:${compact ? '10px 12px' : '18px 26px'};border-radius:20px;overflow:hidden;background:linear-gradient(180deg,rgba(7,11,25,0.72),rgba(7,11,25,0.92)),url('/szilveszter/img/arena_bg.jpg') center/cover no-repeat;border:1px solid rgba(56,189,248,0.3);box-shadow:0 20px 50px rgba(0,0,0,0.65);">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;max-width:980px;width:100%;margin:0 auto;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="hud-pill" style="background:rgba(15,23,42,0.88);border-color:rgba(56,189,248,0.55);color:#7DD3FC;font-family:Montserrat;font-weight:900;">⚡ KVÍZBOX KÁOSZ</span>
          <span class="hud-pill hud-pill-gold">${esc(q?.kategoria || 'KVÍZ')}</span>
          ${g.chaosMod ? `<span class="hud-pill" style="background:linear-gradient(135deg,#7C3AED,#EC4899);border-color:#F5D0FE;color:#fff;font-weight:900;">⚡ ${esc(g.chaosMod.name)}</span>` : ''}
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="hud-pill" style="background:rgba(15,23,42,0.88);">${g.qIndex} / ${g.totalQ}</span>
          ${g.phase === 'QUESTION' ? `<span class="hud-pill" data-live-timer style="background:${rem <= 4 ? '#DC2626' : 'rgba(239,68,68,0.22)'};border-color:#EF4444;min-width:74px;justify-content:center;">⏱️ ${rem} mp</span>` : ''}
        </div>
      </div>

      ${g.phase === 'QUESTION' ? `<div style="max-width:980px;width:100%;margin:0 auto;"><div class="countdown-bar-track"><div class="countdown-bar-fill ${rem <= 4 ? 'urgent' : ''}" data-live-bar data-max-ms="${maxMs}" style="width:${pct}%;"></div></div></div>` : ''}

      ${g.phase === 'GAME_OVER' ? `<div class="stage-modal-card" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;max-width:680px;margin:0 auto;width:100%;">
        <div style="font-size:3rem;">🏆</div>
        <div style="font-family:Montserrat;font-weight:900;font-size:1.7rem;color:#FBBF24;">KVÍZBOX KÁOSZ VÉGEREDMÉNY</div>
        <div style="display:flex;flex-direction:column;gap:8px;width:100%;">
          ${g.leaderboard.map((r, idx) => `<div class="glass-panel" style="padding:10px 16px;display:flex;justify-content:space-between;align-items:center;border-color:${idx === 0 ? '#FBBF24' : 'rgba(255,255,255,0.14)'};">
            <span style="font-weight:800;font-size:1.05rem;">${medals[idx] || `${idx + 1}.`} ${esc(r.name)}</span>
            <strong style="font-family:Montserrat;color:#38BDF8;font-size:1.1rem;">${r.score} pt</strong>
          </div>`).join('')}
        </div>
      </div>` : g.phase === 'CHAOS_INTRO' ? `<div class="stage-modal-card" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;max-width:760px;margin:0 auto;">
        <div style="font-size:3.2rem;margin-bottom:6px;">⚡</div>
        <div style="font-size:0.82rem;letter-spacing:2px;color:#C4B5FD;font-weight:900;">KÁOSZ MÓDOSÍTÓ AKTIVÁLVA</div>
        <div style="font-family:Montserrat;font-weight:900;font-size:clamp(1.5rem,3vw,2.2rem);color:#FBBF24;margin-top:4px;">${esc(g.chaosMod?.name)}</div>
        <div style="color:#E2E8F0;margin-top:10px;font-size:1.05rem;">${esc(g.chaosMod?.desc)}</div>
      </div>` : `<div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:${compact ? '10px' : '16px'};max-width:980px;width:100%;margin:0 auto;">
        <div class="glass-panel" style="padding:${compact ? '14px 16px' : '22px 28px'};text-align:center;font-family:Montserrat;font-weight:800;font-size:${compact ? '1rem' : 'clamp(1.15rem,2.1vw,1.65rem)'};line-height:1.35;background:rgba(15,23,42,0.88);border:2px solid rgba(56,189,248,0.45);box-shadow:0 12px 32px rgba(0,0,0,0.45);">
          ${esc(q?.kerdes || '')}
        </div>

        <div class="${p.mirrorMode ? 'mirror-upside-down' : ''}" style="display:grid;grid-template-columns:${compact ? '1fr' : '1fr 1fr'};gap:${compact ? '10px' : '14px'};">
          ${(q?.valaszok || []).map((v, i) => {
            const c = optColors[i];
            const isCorrect = q.helyes !== null && q.helyes === i;
            const isPicked = p.myAnswer === i;
            const dimmed = (q.helyes !== null && !isCorrect) || (q.helyes === null && p.myAnswer !== null && !isPicked);
            const bg = isCorrect
              ? 'linear-gradient(135deg,rgba(22,163,74,0.92),rgba(21,128,61,0.9))'
              : 'linear-gradient(135deg,rgba(15,23,42,0.94),rgba(30,41,59,0.9))';
            const borderCol = isCorrect ? '#4ADE80' : (isPicked ? '#FBBF24' : c);
            return `<button type="button" class="btn kb-stage-ans" data-i="${i}" ${!emit || g.phase !== 'QUESTION' || p.myAnswer !== null ? 'disabled' : ''} style="display:flex;align-items:center;gap:14px;justify-content:flex-start;text-align:left;padding:${compact ? '12px 14px' : '16px 20px'};min-height:${compact ? '58px' : '78px'};border-radius:16px;background:${bg};border:2px solid ${borderCol};border-left:7px solid ${borderCol};opacity:${dimmed ? 0.36 : 1};box-shadow:${isCorrect || isPicked ? `0 0 22px ${borderCol}66` : '0 8px 20px rgba(0,0,0,0.35)'};">
              <span style="width:36px;height:36px;border-radius:999px;background:${isCorrect ? '#22C55E' : c};color:#fff;display:inline-flex;align-items:center;justify-content:center;font-family:Montserrat;font-weight:900;font-size:1rem;flex-shrink:0;">${letters[i]}</span>
              <span style="flex:1;font-weight:800;font-size:${compact ? '0.92rem' : 'clamp(0.95rem,1.4vw,1.18rem)'};color:#F8FAFC;line-height:1.25;">${esc(v)}</span>
              ${isCorrect ? '<span style="font-size:1.2rem;">✅</span>' : (isPicked ? '<span style="font-size:1rem;">🔒</span>' : '')}
            </button>`;
          }).join('')}
        </div>

        ${resultsHtml}
      </div>`}

      <div class="pb-score-strip" style="max-width:980px;margin:0 auto;">
        ${g.leaderboard.slice(0, 6).map((r, idx) => `<div class="pb-score-card ${idx === 0 ? 'active' : ''}" style="border-color:${idx === 0 ? '#FBBF24' : 'rgba(255,255,255,0.22)'};min-width:clamp(110px,12vw,165px);padding:6px 12px;">
          <div class="pb-score-name">${medals[idx] || `${idx + 1}.`} ${esc(r.name)}</div>
          <div class="pb-score-val">${r.score} pt</div>
        </div>`).join('')}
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
  const optColors = ['#EF4444', '#3B82F6', '#F59E0B', '#10B981'];
  const letters = ['A', 'B', 'C', 'D'];

  if (g.phase !== 'QUESTION') {
    el.innerHTML = `<div class="glass-panel" style="padding:16px;text-align:center;">
      <div style="font-weight:900;color:#FBBF24;font-size:1.05rem;">Pontjaid: ${p.myScore || 0}</div>
      <div style="color:#CBD5E1;margin-top:6px;">${esc(g.message)}</div>
    </div>`;
    return;
  }

  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.84rem;">
      <span>Pontjaid: <strong style="color:#FBBF24;">${p.myScore || 0}</strong></span>
      ${p.mirrorMode ? `<span style="color:#C4B5FD;font-weight:800;">🙃 TÜKÖRKÉP KÁOSZ!</span>` : ''}
    </div>
    <div class="glass-panel" style="padding:10px 12px;text-align:center;font-weight:800;font-size:0.9rem;">
      ${esc(g.question?.kerdes || '')}
    </div>
    <div class="${p.mirrorMode ? 'mirror-upside-down' : ''}" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;flex:1;">
      ${(p.valaszok || []).map((v, i) => {
        const c = optColors[i];
        const isPicked = p.myAnswer === i;
        return `<button class="btn kb-ans" data-i="${i}" style="display:flex;align-items:center;gap:10px;justify-content:flex-start;text-align:left;background:rgba(15,23,42,0.92);border:2px solid ${isPicked ? '#FBBF24' : c};border-left:6px solid ${c};min-height:66px;padding:10px 12px;opacity:${p.myAnswer !== null && !isPicked ? 0.38 : 1};" ${p.myAnswer !== null ? 'disabled' : ''}>
          <span style="width:28px;height:28px;border-radius:999px;background:${c};color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:900;font-size:0.84rem;flex-shrink:0;">${letters[i]}</span>
          <span style="font-weight:800;font-size:0.86rem;line-height:1.2;">${esc(v)}</span>
        </button>`;
      }).join('')}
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
