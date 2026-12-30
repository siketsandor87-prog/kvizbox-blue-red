import { esc, fmtFt, COUNTY_PATHS, VectorGraphics, vibrate } from './fx.js';
import { soundEngine } from './SoundEngine.js';

const MIL_LABELS = ['A', 'B', 'C', 'D'];
const CONSONANTS = ['B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Y', 'Z'];
const VOWELS = ['A', 'Á', 'E', 'É', 'I', 'Í', 'O', 'Ó', 'Ö', 'Ő', 'U', 'Ú', 'Ü', 'Ű'];

function milHexSvg(variant = 'default') {
  const palette = {
    default: { top: '#0c1f52', bot: '#040a1f', stroke: '#38BDF8' },
    locked: { top: '#f59e0b', bot: '#b45309', stroke: '#FEF08A' },
    correct: { top: '#22c55e', bot: '#15803d', stroke: '#BBF7D0' },
    wrong: { top: '#ef4444', bot: '#991b1b', stroke: '#FECACA' }
  }[variant] || { top: '#0c1f52', bot: '#040a1f', stroke: '#38BDF8' };

  const gid = `hg_${variant}_${Math.random().toString(36).slice(2, 6)}`;
  return `<svg class="mil-hex-svg" viewBox="0 0 400 60" preserveAspectRatio="none">
    <defs>
      <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${palette.top}"/>
        <stop offset="100%" stop-color="${palette.bot}"/>
      </linearGradient>
    </defs>
    <line x1="0" y1="30" x2="18" y2="30" stroke="${palette.stroke}" stroke-width="2"/>
    <line x1="382" y1="30" x2="400" y2="30" stroke="${palette.stroke}" stroke-width="2"/>
    <polygon points="18,3 382,3 396,30 382,57 18,57 4,30" fill="url(#${gid})" stroke="${palette.stroke}" stroke-width="2.4"/>
  </svg>`;
}

// ============================================================================
// 1. MILLIOMOS RENDERER
// ============================================================================
function renderMilliomosStage(el, state, compact, { emit } = {}) {
  const g = state.game;
  const q = g.question;
  const maxLvl = g.maxLevel || 15;
  const pyramid = g.prizes.slice(0, maxLvl).reverse().map((p, idx) => {
    const step = maxLvl - idx;
    const isCur = step === g.level;
    const isPassed = step < g.level;
    const isSafe = step === 5 || step === 10 || step === maxLvl;
    return `<div style="display:flex;justify-content:space-between;align-items:center;padding:${compact ? '2px 6px' : '4px 10px'};border-radius:7px;font-size:${compact ? '0.66rem' : '0.88rem'};font-weight:${isCur || isSafe ? '900' : '700'};background:${isCur ? 'linear-gradient(90deg,#F59E0B,#FBBF24)' : 'transparent'};color:${isCur ? '#070B19' : (isSafe ? '#FFFFFF' : '#F59E0B')};box-shadow:${isCur ? '0 0 14px rgba(245,158,11,0.55)' : 'none'};">
      <span>${step}${isPassed ? ' ◆' : ''}</span><span>${fmtFt(p)}</span>
    </div>`;
  }).join('');

  const optionsHtml = q ? q.valaszok.map((ans, i) => {
    let variant = 'default';
    let extraCls = '';
    if (g.hiddenOptions.includes(i)) extraCls += ' hidden-opt';
    if (g.phase === 'LOCKED' && g.selectedIdx === i) variant = 'locked';
    if (g.phase === 'REVEAL') {
      if (g.revealCorrect === i) { variant = 'correct'; extraCls += ' correct'; }
      else if (g.selectedIdx === i) variant = 'wrong';
    }
    const disabled = g.hiddenOptions.includes(i) || g.phase !== 'QUESTION' || !emit;
    return `<button type="button" class="mil-hex-wrap mil-stage-ans${extraCls}" data-i="${i}" ${disabled ? 'disabled' : ''} style="min-height:${compact ? '42px' : '56px'};">
      ${milHexSvg(variant)}
      <div class="mil-hex-content" style="padding:${compact ? '8px max(26px, 8%)' : '12px max(34px, 7%)'};font-size:${compact ? '0.82rem' : 'clamp(0.92rem, 1.3vw, 1.1rem)'};">
        <span style="color:#F59E0B;font-weight:900;">◆ ${MIL_LABELS[i]}:</span>
        <span>${esc(ans)}</span>
      </div>
    </button>`;
  }).join('') : '';

  let overlayHtml = '';
  if (g.audiencePoll) {
    const res = g.audiencePoll.result || [25, 25, 25, 25];
    overlayHtml = `<div class="glass-panel" style="padding:8px 12px;margin-top:4px;border-color:#38BDF8;">
      <div style="font-size:0.75rem;color:#38BDF8;font-weight:800;margin-bottom:4px;">📊 KÖZÖNSÉG SEGÍTSÉGE ${g.audiencePoll.active ? '(Szavazás folyamatban...)' : ''}</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;align-items:end;height:52px;">
        ${res.map((pct, i) => `<div style="text-align:center;">
          <div style="height:${Math.max(4, Math.round(pct * 0.38))}px;background:linear-gradient(180deg,#38BDF8,#2563EB);border-radius:4px 4px 0 0;"></div>
          <div style="font-size:0.7rem;font-weight:800;">${MIL_LABELS[i]}: ${pct}%</div>
        </div>`).join('')}
      </div>
    </div>`;
  }
  if (g.phoneCall && (g.phoneCall.active || g.phoneCall.message)) {
    overlayHtml += `<div class="glass-panel" style="padding:8px 12px;margin-top:4px;border-color:#F59E0B;">
      <div style="font-size:0.78rem;color:#FBBF24;font-weight:800;">📞 ${esc(g.phoneCall.targetName)}: ${esc(g.phoneCall.message || 'Csörög a telefon...')}</div>
    </div>`;
  }

  el.innerHTML = `
    <div class="mil-studio" style="grid-template-columns:${compact ? '1fr' : '1fr 265px'};padding:${compact ? '8px' : '16px'};">
      <div style="display:flex;flex-direction:column;justify-content:space-between;min-height:0;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
          <div class="hud-pill hud-pill-gold" style="font-size:${compact ? '0.72rem' : '0.84rem'};">${esc(g.message)}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="mil-lifeline-oval mil-stage-lf" data-lf="fifty" ${!g.lifelines.fifty || !emit ? 'disabled' : ''}>50:50</button>
            <button type="button" class="mil-lifeline-oval mil-stage-lf" data-lf="audience" ${!g.lifelines.audience || !emit ? 'disabled' : ''}>👥</button>
            <button type="button" class="mil-lifeline-oval mil-stage-lf" data-lf="phone" ${!g.lifelines.phone || !emit ? 'disabled' : ''}>📞</button>
            <button type="button" class="mil-lifeline-oval mil-stage-lf" data-lf="swap" ${!g.lifelines.swap || g.level <= 10 || !emit ? 'disabled' : ''}>🔄</button>
            ${g.level > 1 && emit && g.phase === 'QUESTION' ? `<button type="button" id="mil-stage-walk" class="btn btn-sm btn-gold">💼 Megállok</button>` : ''}
          </div>
        </div>

        ${!compact ? `<div style="display:flex;justify-content:center;align-items:center;flex:1;min-height:0;">
          ${VectorGraphics.createMillionaireCrestSvg(g.level, fmtFt(g.prizes[g.level - 1]))}
        </div>` : `<div style="text-align:center;font-weight:900;color:#FBBF24;font-size:0.86rem;">${g.level}. / ${maxLvl} • ${fmtFt(g.prizes[g.level - 1])}</div>`}

        ${overlayHtml}

        <div style="display:flex;flex-direction:column;gap:${compact ? '6px' : '10px'};">
          <div class="mil-hex-wrap" style="min-height:${compact ? '48px' : '68px'};cursor:default;">
            ${milHexSvg('default')}
            <div class="mil-hex-content" style="justify-content:center;text-align:center;font-size:${compact ? '0.9rem' : 'clamp(1rem, 1.7vw, 1.32rem)'};padding:${compact ? '10px max(28px, 8%)' : '14px max(38px, 6.5%)'};">
              ${esc(q?.kerdes || '')}
            </div>
          </div>
          <div style="display:grid;grid-template-columns:${compact ? '1fr' : '1fr 1fr'};gap:${compact ? '6px' : '10px'};">
            ${optionsHtml}
          </div>
        </div>
      </div>

      ${!compact ? `<div class="glass-panel" style="padding:12px 14px;display:flex;flex-direction:column;justify-content:space-between;background:rgba(4,8,23,0.92);border:2px solid #38BDF8;box-shadow:0 0 24px rgba(56,189,248,0.2);">
        ${pyramid}
      </div>` : ''}
    </div>`;

  if (emit) {
    el.querySelectorAll('.mil-stage-ans').forEach(b => b.onclick = () => {
      vibrate(45);
      emit('game_action', { type: 'select_answer', idx: Number(b.dataset.i) });
    });
    el.querySelectorAll('.mil-stage-lf').forEach(b => b.onclick = () => {
      emit('game_action', { type: 'use_lifeline', lifeline: b.dataset.lf });
    });
    el.querySelector('#mil-stage-walk')?.addEventListener('click', () => emit('game_action', { type: 'walk_away' }));
  }
}

function renderMilliomosCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};
  const q = g.question;

  if (p.isPhoneTarget) {
    el.innerHTML = `<div class="glass-panel" style="padding:14px;display:flex;flex-direction:column;gap:10px;border-color:#F59E0B;">
      <div style="font-weight:900;color:#FBBF24;">📞 TELEFONOS SEGÍTSÉG!</div>
      <div style="font-weight:700;">${esc(q?.kerdes)}</div>
      <input id="mil-phone-msg" class="btn" style="background:#0F172A;text-align:left;" placeholder="Írj gyors tippet a barátodnak..." />
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        ${(q?.valaszok || []).map((v, i) => `<button class="btn btn-cyan mil-phone-pick" data-i="${i}">${MIL_LABELS[i]}: ${esc(v)}</button>`).join('')}
      </div>
    </div>`;
    el.querySelectorAll('.mil-phone-pick').forEach(b => b.onclick = () => {
      const msg = el.querySelector('#mil-phone-msg')?.value || `Szerintem a ${MIL_LABELS[b.dataset.i]}!`;
      emit('game_action', { type: 'phone_reply', suggestedIdx: Number(b.dataset.i), message: msg });
    });
    return;
  }

  if (!p.isActive) {
    if (g.audiencePoll?.active) {
      el.innerHTML = `<div class="glass-panel" style="padding:12px;">
        <div style="font-weight:800;color:#38BDF8;margin-bottom:8px;">📊 KÖZÖNSÉG SZAVAZÁS — ${esc(q?.kerdes)}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          ${(q?.valaszok || []).map((v, i) => `<button class="btn btn-cyan mil-aud" data-i="${i}" ${g.hiddenOptions.includes(i) ? 'disabled' : ''}>${MIL_LABELS[i]}: ${esc(v)}</button>`).join('')}
        </div>
      </div>`;
      el.querySelectorAll('.mil-aud').forEach(b => b.onclick = () => emit('game_action', { type: 'audience_vote', idx: Number(b.dataset.i) }));
      return;
    }

    el.innerHTML = `<div class="glass-panel" style="padding:12px;display:flex;flex-direction:column;gap:8px;">
      <div style="display:flex;justify-content:space-between;">
        <span style="font-weight:800;color:#FBBF24;">🔮 Árnyék-tippelés (+150 pt)</span>
        <span style="font-size:0.8rem;color:#94A3B8;">Pontjaid: ${p.myShadowScore || 0}</span>
      </div>
      <div style="font-weight:700;font-size:0.9rem;">${esc(q?.kerdes)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        ${(q?.valaszok || []).map((v, i) => `<button class="mil-hex-wrap ${g.hiddenOptions.includes(i) ? 'hidden-opt' : ''}" data-i="${i}" ${g.hiddenOptions.includes(i) ? 'disabled' : ''}>
          ${milHexSvg(p.myShadowVote === i ? 'locked' : 'default')}
          <div class="mil-hex-content" style="padding:8px 18px;font-size:0.82rem;"><span style="color:#F59E0B;">${MIL_LABELS[i]}:</span>${esc(v)}</div>
        </button>`).join('')}
      </div>
    </div>`;
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
      vibrate(30);
      emit('game_action', { type: 'shadow_guess', idx: Number(b.dataset.i) });
    });
    return;
  }

  // Active player controls — ALWAYS show Question + Level + Hex Answers!
  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
      <span class="hud-pill hud-pill-gold">${g.level}. / ${g.maxLevel || 15} • ${fmtFt(g.prizes[g.level - 1])}</span>
      <div style="display:flex;gap:5px;flex-wrap:wrap;">
        <button class="mil-lifeline-oval mil-lf" data-lf="fifty" ${!g.lifelines.fifty ? 'disabled' : ''}>50:50</button>
        <button class="mil-lifeline-oval mil-lf" data-lf="audience" ${!g.lifelines.audience ? 'disabled' : ''}>👥</button>
        <button class="mil-lifeline-oval mil-lf" data-lf="phone" ${!g.lifelines.phone || !p.guests?.length ? 'disabled' : ''}>📞</button>
        <button class="mil-lifeline-oval mil-lf" data-lf="swap" ${!g.lifelines.swap || g.level <= 10 ? 'disabled' : ''}>🔄</button>
        ${g.level > 1 ? `<button id="mil-walk" class="btn btn-sm btn-gold">💼 Megállok</button>` : ''}
      </div>
    </div>
    <div class="glass-panel" style="padding:8px 12px;text-align:center;font-weight:800;font-size:0.9rem;border-color:#38BDF8;">
      ${esc(q?.kerdes || '')}
    </div>
    <div style="display:grid;grid-template-columns:1fr;gap:6px;">
      ${(q?.valaszok || []).map((v, i) => {
        let variant = 'default';
        if (g.phase === 'LOCKED' && g.selectedIdx === i) variant = 'locked';
        if (g.phase === 'REVEAL') {
          if (g.revealCorrect === i) variant = 'correct';
          else if (g.selectedIdx === i) variant = 'wrong';
        }
        return `<button class="mil-hex-wrap mil-ans ${g.hiddenOptions.includes(i) ? 'hidden-opt' : ''}" data-i="${i}" ${g.hiddenOptions.includes(i) || g.phase !== 'QUESTION' ? 'disabled' : ''}>
          ${milHexSvg(variant)}
          <div class="mil-hex-content" style="padding:9px 22px;font-size:0.88rem;">
            <span style="color:#F59E0B;font-weight:900;">${MIL_LABELS[i]}:</span><span>${esc(v)}</span>
          </div>
        </button>`;
      }).join('')}
    </div>`;

  el.querySelectorAll('.mil-ans').forEach(b => b.onclick = () => {
    vibrate(45);
    emit('game_action', { type: 'select_answer', idx: Number(b.dataset.i) });
  });
  el.querySelectorAll('.mil-lf').forEach(b => b.onclick = () => {
    emit('game_action', { type: 'use_lifeline', lifeline: b.dataset.lf, targetId: p.guests?.[0]?.id });
  });
  el.querySelector('#mil-walk')?.addEventListener('click', () => emit('game_action', { type: 'walk_away' }));
}

// ============================================================================
// 2. HONFOGLALÓ RENDERER (PARCHMENT MAP + ANIMATED QUESTION & REVEAL MODALS)
// ============================================================================
function renderHonfoglaloStage(el, state, compact, { emit } = {}) {
  const g = state.game;
  const p = state.privateState || {};
  const gradMap = { red: 'url(#hf-g-red)', blue: 'url(#hf-g-blue)', green: 'url(#hf-g-green)', yellow: 'url(#hf-g-yellow)' };
  const colorOf = (ownerId) => {
    if (!ownerId) return 'url(#hf-g-neutral)';
    const unit = g.contenders.find(u => u.id === ownerId);
    return (unit && gradMap[unit.colorKey]) || unit?.color || 'url(#hf-g-neutral)';
  };

  const validPicks = new Set([
    ...(g.phase === 'BASE_PICK' && p.isCurrentTurn ? Object.values(g.counties).filter(c => !c.ownerId).map(c => c.id) : []),
    ...(g.phase === 'EXPAND_PICK' && p.isPicker ? (p.validExpandCounties || []) : []),
    ...(g.phase === 'WAR_SELECT' && p.isCurrentTurn ? (p.validAttackCounties || []) : [])
  ]);

  const paths = Object.entries(COUNTY_PATHS).map(([id, d]) => {
    const c = g.counties[id];
    const fill = colorOf(c?.ownerId);
    const activeCls = validPicks.has(id) ? ' hf-county-active' : '';
    return `<path class="hf-county${activeCls}" data-cid="${id}" d="${d}" fill="${fill}" fill-opacity="${c?.ownerId ? '0.92' : '0.72'}" />`;
  }).join('');

  const markers = Object.values(g.counties).map(c => {
    if (c.isCastle) {
      const unit = g.contenders.find(u => u.id === c.ownerId);
      return `<g transform="translate(${c.x},${c.y})">${VectorGraphics.createCastleSvg(unit?.color || '#EF4444', c.castleHp)}</g>`;
    }
    if (c.ownerId) {
      return `<g transform="translate(${c.x},${c.y})" pointer-events="none">
        <rect x="-15" y="-8" width="30" height="15" rx="4" fill="#0F172A" fill-opacity="0.88" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>
        <text x="0" y="3" text-anchor="middle" font-size="10" font-weight="800" fill="#F8FAFC">200</text>
      </g>`;
    }
    if (c.bonus) {
      return `<text x="${c.x}" y="${c.y + 6}" text-anchor="middle" font-size="18" pointer-events="none">🍾</text>`;
    }
    return '';
  }).join('');

  let cannonSvg = '';
  if (g.cannonAnim && Date.now() - g.cannonAnim.ts < 3500) {
    const from = g.counties[g.cannonAnim.fromCountyId];
    const to = g.counties[g.cannonAnim.toCountyId];
    if (from && to) {
      cannonSvg = `<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke="#FBBF24" stroke-width="4.5" stroke-dasharray="9 6">
        <animate attributeName="stroke-dashoffset" from="45" to="0" dur="0.65s" repeatCount="indefinite"/>
      </line>
      <circle cx="${to.x}" cy="${to.y}" r="20" fill="none" stroke="#EF4444" stroke-width="4">
        <animate attributeName="r" values="6;28;6" dur="0.85s" repeatCount="indefinite"/>
      </circle>`;
    }
  }

  const scoreboard = `<div class="pb-score-strip">${g.contenders.map(u => `
    <div class="pb-score-card ${u.id === g.currentContenderId ? 'active' : ''}" style="border-color:${u.id === g.currentContenderId ? '#FBBF24' : u.color};opacity:${u.eliminated ? 0.35 : 1};flex-direction:row;align-items:center;gap:10px;text-align:left;">
      ${u.avatar ? `<img src="${u.avatar}" alt="" style="width:34px;height:34px;border-radius:8px;object-fit:cover;" />` : ''}
      <div>
        <div class="pb-score-name">${u.id === g.currentContenderId ? '▶ ' : ''}${esc(u.name)}</div>
        <div class="pb-score-val">🪙 ${u.score} ${u.shields ? '🛡️' : ''}${u.doublers ? '⚡' : ''}</div>
      </div>
    </div>`).join('')}</div>`;

  // Center-Stage Animated Question / Reveal Modal
  let modalHtml = '';
  const rem = g.deadline ? Math.max(0, Math.ceil((g.deadline - Date.now()) / 1000)) : 0;

  if ((g.phase === 'EXPAND_GUESS' || g.phase === 'WAR_TIE') && g.question) {
    const maxMs = g.phase === 'WAR_TIE' ? 12000 : 15000;
    const pct = g.deadline ? Math.max(0, Math.min(100, Math.round(((g.deadline - Date.now()) / maxMs) * 100))) : 0;
    const canSubmit = (g.phase === 'EXPAND_GUESS' || p.isDuelist) && !p.hasSubmitted && emit;
    modalHtml = `<div class="stage-modal-backdrop">
      <div class="stage-modal-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="hud-pill hud-pill-cyan">${g.phase === 'WAR_TIE' ? '⚡ VILLÁM-DÖNTETLEN' : '🗺️ TERÜLETFOGLALÁS'}</span>
          <span class="hud-pill" data-live-timer style="background:#DC2626;font-size:0.95rem;">⏱️ ${rem} mp</span>
        </div>
        <div class="countdown-bar-track"><div class="countdown-bar-fill ${rem <= 4 ? 'urgent' : ''}" data-live-bar data-max-ms="${maxMs}" style="width:${pct}%;"></div></div>
        <div style="font-family:Montserrat;font-weight:900;font-size:${compact ? '1.05rem' : '1.45rem'};text-align:center;line-height:1.35;">${esc(g.question.kerdes)}</div>
        ${canSubmit ? `<div style="display:flex;gap:10px;">
          <input id="hf-st-num" type="number" class="btn" style="flex:1;background:#0F172A;font-size:1.25rem;text-align:center;" placeholder="Írd be a számot..." autofocus />
          <button type="button" id="hf-st-send" class="btn btn-gold btn-lg">TIPP!</button>
        </div>` : `<div style="text-align:center;color:#22C55E;font-weight:800;">✅ Tipp elküldve! Várakozás a többiekre...</div>`}
      </div>
    </div>`;
  } else if (g.phase === 'WAR_DUEL' && g.question) {
    const pct = g.deadline ? Math.max(0, Math.min(100, Math.round(((g.deadline - Date.now()) / 14000) * 100))) : 0;
    const canAnswer = p.isDuelist && !p.hasSubmitted && emit;
    modalHtml = `<div class="stage-modal-backdrop">
      <div class="stage-modal-card" style="border-color:#EF4444;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="hud-pill" style="background:#DC2626;">⚔️ VÁROSTROM PÁRBAJ</span>
          <span class="hud-pill" data-live-timer style="background:#DC2626;font-size:0.95rem;">⏱️ ${rem} mp</span>
        </div>
        <div class="countdown-bar-track"><div class="countdown-bar-fill ${rem <= 4 ? 'urgent' : ''}" data-live-bar data-max-ms="14000" style="width:${pct}%;"></div></div>
        <div style="font-family:Montserrat;font-weight:900;font-size:${compact ? '1rem' : '1.35rem'};text-align:center;">${esc(g.question.kerdes)}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          ${(g.question.valaszok || []).map((v, i) => `<button type="button" class="btn btn-cyan hf-st-mcq" data-i="${i}" ${!canAnswer ? 'disabled' : ''} style="padding:14px;font-size:0.98rem;">
            <strong style="color:#FBBF24;">${MIL_LABELS[i]}:</strong> ${esc(v)}
          </button>`).join('')}
        </div>
      </div>
    </div>`;
  } else if ((g.phase === 'EXPAND_GUESS_REVEAL' || g.phase === 'WAR_TIE_REVEAL') && g.lastReveal) {
    const rev = g.lastReveal;
    const maxDiff = Math.max(1, ...rev.entries.map(e => e.diff));
    modalHtml = `<div class="stage-modal-backdrop">
      <div class="stage-modal-card" style="border-color:#22C55E;">
        <div style="text-align:center;">
          <div style="font-size:0.82rem;color:#94A3B8;font-weight:700;">${esc(rev.question)}</div>
          <div style="font-family:Montserrat;font-weight:900;font-size:clamp(1.3rem,2.4vw,1.9rem);color:#22C55E;margin-top:4px;">✅ HELYES VÁLASZ: ${rev.correctAnswer.toLocaleString('hu-HU')}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${rev.entries.map((e, idx) => {
            const barW = Math.max(8, Math.round((1 - e.diff / (maxDiff * 1.15)) * 100));
            return `<div class="glass-panel" style="padding:8px 12px;border-color:${e.color};background:rgba(15,23,42,0.85);">
              <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;">
                <span>${idx === 0 ? '🥇 ' : (idx === 1 ? '🥈 ' : '')}<span style="color:${e.color};">${esc(e.name)}</span></span>
                <span>Tipp: <strong style="color:#FBBF24;">${e.guess.toLocaleString('hu-HU')}</strong> <small style="color:#94A3B8;">(±${e.diff.toLocaleString('hu-HU')})</small> ${e.picks ? `• <span style="color:#22C55E;">+${e.picks} megye</span>` : ''}</span>
              </div>
              <div class="countdown-bar-track" style="height:5px;margin-top:5px;"><div style="height:100%;width:${barW}%;background:${e.color};border-radius:999px;"></div></div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>`;
  } else if (g.phase === 'WAR_DUEL_REVEAL' && g.lastReveal) {
    const rev = g.lastReveal;
    modalHtml = `<div class="stage-modal-backdrop">
      <div class="stage-modal-card" style="border-color:${rev.isTie ? '#F59E0B' : '#22C55E'};">
        <div style="font-family:Montserrat;font-weight:900;font-size:1.15rem;text-align:center;">${esc(rev.question)}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          ${(rev.valaszok || []).map((v, i) => {
            const isCorrect = i === rev.correctIdx;
            const badges = [];
            if (rev.attacker.choiceIdx === i) badges.push(`<span class="hud-pill" style="padding:2px 7px;font-size:0.7rem;border-color:${rev.attacker.color};">${esc(rev.attacker.name)}</span>`);
            if (rev.defender.choiceIdx === i) badges.push(`<span class="hud-pill" style="padding:2px 7px;font-size:0.7rem;border-color:${rev.defender.color};">${esc(rev.defender.name)}</span>`);
            return `<div class="glass-panel" style="padding:10px;border-color:${isCorrect ? '#22C55E' : 'rgba(255,255,255,0.12)'};background:${isCorrect ? 'rgba(34,197,94,0.28)' : 'rgba(15,23,42,0.7)'};">
              <div style="font-weight:800;">${isCorrect ? '✅ ' : ''}${MIL_LABELS[i]}: ${esc(v)}</div>
              <div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px;">${badges.join('')}</div>
            </div>`;
          }).join('')}
        </div>
        <div style="text-align:center;font-weight:900;font-size:1.05rem;color:#FBBF24;">${esc(g.message)}</div>
      </div>
    </div>`;
  }

  el.innerHTML = `
    <div class="hf-parchment-wrap">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">${scoreboard}</div>
        <div class="hud-pill hud-pill-gold" style="font-size:0.86rem;">${esc(g.message)}</div>
      </div>
      <div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;">
        <svg viewBox="0 0 820 500" style="width:100%;height:100%;max-height:100%;filter:drop-shadow(0 10px 26px rgba(0,0,0,0.7));">
          <defs>
            <linearGradient id="hf-g-neutral" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#475569"/><stop offset="100%" stop-color="#1e293b"/></linearGradient>
            <linearGradient id="hf-g-red" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ef4444"/><stop offset="100%" stop-color="#991b1b"/></linearGradient>
            <linearGradient id="hf-g-blue" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1e40af"/></linearGradient>
            <linearGradient id="hf-g-green" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#22c55e"/><stop offset="100%" stop-color="#166534"/></linearGradient>
            <linearGradient id="hf-g-yellow" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#facc15"/><stop offset="100%" stop-color="#a16207"/></linearGradient>
          </defs>
          <text x="55" y="120" fill="#d9af6b" opacity="0.45" font-size="14" font-style="italic" transform="rotate(-35 55 120)">Ausztria</text>
          <text x="340" y="55" fill="#d9af6b" opacity="0.45" font-size="15" font-style="italic">Szlovákia</text>
          <text x="745" y="55" fill="#d9af6b" opacity="0.45" font-size="13" font-style="italic">Ukrajna</text>
          <text x="690" y="370" fill="#d9af6b" opacity="0.45" font-size="15" font-style="italic" transform="rotate(-35 690 370)">Románia</text>
          <text x="450" y="475" fill="#d9af6b" opacity="0.45" font-size="14" font-style="italic">Szerbia</text>
          <text x="150" y="465" fill="#d9af6b" opacity="0.45" font-size="14" font-style="italic" transform="rotate(25 150 465)">Horvátország</text>
          ${paths}
          <path d="M160,322L178,311L205,303L233,287L259,272L263,280L248,293L220,308L189,321L165,327Z" fill="#0ea5e9" stroke="#bae6fd" stroke-width="1.2" opacity="0.9" pointer-events="none"/>
          ${markers}
          ${cannonSvg}
        </svg>
      </div>
      ${modalHtml}
    </div>`;

  if (emit) {
    el.querySelectorAll('.hf-county').forEach(pathEl => pathEl.onclick = () => {
      const cid = pathEl.dataset.cid;
      if (g.phase === 'BASE_PICK' || g.phase === 'EXPAND_PICK') {
        emit('game_action', { type: 'pick_county', countyId: cid });
      } else if (g.phase === 'WAR_SELECT') {
        emit('game_action', { type: 'attack_county', countyId: cid });
      }
    });
    const sendBtn = el.querySelector('#hf-st-send');
    const numIn = el.querySelector('#hf-st-num');
    if (sendBtn && numIn) {
      const submit = () => {
        if (numIn.value !== '') { vibrate(40); emit('game_action', { type: 'submit_guess', value: Number(numIn.value) }); }
      };
      sendBtn.onclick = submit;
      numIn.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
    }
    el.querySelectorAll('.hf-st-mcq').forEach(b => b.onclick = () => {
      vibrate(40);
      emit('game_action', { type: 'submit_mcq', idx: Number(b.dataset.i) });
    });
  }
}

function renderHonfoglaloCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};

  if ((g.phase === 'BASE_PICK' && p.isCurrentTurn) || (g.phase === 'EXPAND_PICK' && p.isPicker)) {
    const ids = g.phase === 'BASE_PICK'
      ? Object.values(g.counties).filter(c => !c.ownerId).map(c => c.id)
      : (p.validExpandCounties || []);
    el.innerHTML = `<div style="font-weight:800;color:#FBBF24;">🏰 Válassz vármegyét (kattints a térképen vagy alul):</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(125px,1fr));gap:6px;">
        ${ids.map(id => `<button class="btn btn-sm btn-cyan hf-pick" data-id="${id}">${esc(g.counties[id]?.name)}</button>`).join('')}
      </div>`;
    el.querySelectorAll('.hf-pick').forEach(b => b.onclick = () => {
      vibrate(35);
      emit('game_action', { type: 'pick_county', countyId: b.dataset.id });
    });
    return;
  }

  if (g.phase === 'WAR_SELECT' && p.isCurrentTurn) {
    const targets = p.validAttackCounties || [];
    el.innerHTML = `<div style="font-weight:800;color:#EF4444;">⚔️ Támadj meg egy szomszédos megyét!</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(125px,1fr));gap:6px;">
        ${targets.map(id => `<button class="btn btn-sm btn-red hf-atk" data-id="${id}">⚔️ ${esc(g.counties[id]?.name)}</button>`).join('')}
      </div>`;
    el.querySelectorAll('.hf-atk').forEach(b => b.onclick = () => {
      vibrate(45);
      emit('game_action', { type: 'attack_county', countyId: b.dataset.id });
    });
    return;
  }

  if ((g.phase === 'EXPAND_GUESS' || (g.phase === 'WAR_TIE' && p.isDuelist)) && !p.hasSubmitted) {
    el.innerHTML = `<div style="font-weight:800;">${esc(g.question?.kerdes)}</div>
      <div style="display:flex;gap:8px;">
        <input id="hf-num" type="number" class="btn" style="flex:1;background:#0F172A;font-size:1.1rem;" placeholder="Írd be a számot..." />
        <button id="hf-send-num" class="btn btn-gold">TIPP!</button>
      </div>`;
    el.querySelector('#hf-send-num').onclick = () => {
      const val = el.querySelector('#hf-num').value;
      if (val !== '') emit('game_action', { type: 'submit_guess', value: Number(val) });
    };
    return;
  }

  if (g.phase === 'WAR_DUEL' && p.isDuelist && !p.hasSubmitted) {
    el.innerHTML = `<div style="font-weight:800;margin-bottom:6px;">${esc(g.question?.kerdes)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        ${(g.question?.valaszok || []).map((v, i) => `<button class="btn btn-cyan hf-mcq" data-i="${i}">${MIL_LABELS[i]}: ${esc(v)}</button>`).join('')}
      </div>`;
    el.querySelectorAll('.hf-mcq').forEach(b => b.onclick = () => {
      vibrate(35);
      emit('game_action', { type: 'submit_mcq', idx: Number(b.dataset.i) });
    });
    return;
  }

  el.innerHTML = `<div class="glass-panel" style="padding:14px;text-align:center;color:#94A3B8;">${esc(g.message)}</div>`;
}

// ============================================================================
// 3. SZERENCSEKERÉK RENDERER
// ============================================================================
let lastWheelAngle = 0;

function drawWheelCanvas(canvas, wedges, angleDeg) {
  const ctx = canvas.getContext('2d');
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const r = Math.min(cx, cy) - 10;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const n = wedges.length;
  const arc = (Math.PI * 2) / n;
  const palette = ['#2563EB', '#EAB308', '#16A34A', '#EC4899', '#06B6D4', '#8B5CF6'];

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);

  for (let i = 0; i < n; i++) {
    const start = i * arc - Math.PI / 2;
    const w = wedges[i];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, start, start + arc);
    ctx.closePath();
    ctx.fillStyle = w === 'CSŐD' ? '#111827' : w === 'RABLÁS' ? '#DC2626' : palette[i % palette.length];
    ctx.fill();
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.save();
    ctx.rotate(start + arc / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `bold ${r > 130 ? 14 : 10}px Montserrat, sans-serif`;
    const lbl = typeof w === 'number' ? `${w / 1000}K` : w;
    ctx.fillText(lbl, r - (r > 130 ? 16 : 10), 4);
    ctx.restore();
  }
  ctx.restore();

  // Chrome rim pegs
  for (let i = 0; i < n; i++) {
    const a = (i * arc - Math.PI / 2) + (angleDeg * Math.PI) / 180;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r + 3), cy + Math.sin(a) * (r + 3), r > 130 ? 3.5 : 2, 0, Math.PI * 2);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, r > 130 ? 34 : 20, 0, Math.PI * 2);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.strokeStyle = '#FBBF24';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - 10, 4);
  ctx.lineTo(cx + 10, 4);
  ctx.lineTo(cx, 22);
  ctx.closePath();
  ctx.fillStyle = '#FBBF24';
  ctx.fill();
}

function renderSzerencsekerekStage(el, state, compact, { emit } = {}) {
  const g = state.game;
  const words = g.maskedChars.join('').split(' ');
  const rows = [[]];
  words.forEach(w => {
    const cur = rows[rows.length - 1];
    if (cur.join(' ').length + w.length + 1 > 14 && cur.length > 0) rows.push([w]);
    else cur.push(w);
  });

  const boardHtml = rows.map(r => `<div class="szk-row">
    ${Array.from(r.join(' ')).map(ch => {
      if (ch === ' ') return `<div class="szk-tile blank"></div>`;
      if (ch === '_') return `<div class="szk-tile hidden-char">_</div>`;
      return `<div class="szk-tile revealed">${esc(ch)}</div>`;
    }).join('')}
  </div>`).join('');

  el.innerHTML = `
    <div class="tvshow-studio-bg szk-layout">
      <div style="display:flex;flex-direction:column;align-items:center;gap:6px;">
        <canvas id="szk-wheel" class="szk-wheel-canvas" width="350" height="350" style="cursor:pointer;filter:drop-shadow(0 0 24px rgba(168,85,247,0.5));"></canvas>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;min-width:0;align-items:center;">
        <div style="display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:10px;width:100%;">
          <span style="padding:7px 24px;border-radius:999px;background:#38BDF8;color:#070B19;font-family:Montserrat;font-weight:900;font-size:clamp(0.86rem,1.4vw,1.15rem);letter-spacing:1px;">${esc(g.kategoria)}</span>
          <span class="hud-pill hud-pill-gold">${esc(g.message)}</span>
        </div>
        <div class="szk-board" style="width:100%;">${boardHtml}</div>
        <div class="pb-score-strip">
          ${g.teams.map(t => {
            const active = t.id === g.turnTeamId;
            return `<div class="pb-score-card ${active ? 'active' : ''}" style="border-color:${active ? '#FBBF24' : t.color};">
              <div class="pb-score-name">${active ? '▶ ' : ''}${esc(t.name)}</div>
              <div class="pb-score-val">${fmtFt(t.roundBank)}</div>
              <div class="pb-score-sub">Össz: ${fmtFt(t.totalBank)}</div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>`;

  const canvas = el.querySelector('#szk-wheel');
  if (emit && g.phase === 'SPIN') {
    canvas.onclick = () => emit('game_action', { type: 'spin_wheel', power: 0.85 });
  }
  if (g.phase === 'SPINNING' && g.spinAnim) {
    const start = performance.now();
    const { fromAngle, toAngle, duration } = g.spinAnim;
    const wedgeDeg = 360 / (g.wedges?.length || 24);
    let lastTick = Math.floor(fromAngle / wedgeDeg);
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const cur = fromAngle + (toAngle - fromAngle) * ease;
      lastWheelAngle = cur;
      const tick = Math.floor(cur / wedgeDeg);
      if (tick !== lastTick) {
        lastTick = tick;
        soundEngine.play('wheel_tick');
      }
      drawWheelCanvas(canvas, g.wedges, cur);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  } else {
    lastWheelAngle = g.wheelAngle || lastWheelAngle;
    drawWheelCanvas(canvas, g.wedges, lastWheelAngle);
  }
}

function renderSzerencsekerekCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};
  if (!p.isMyTurn) {
    el.innerHTML = `<div class="glass-panel" style="padding:14px;text-align:center;color:#94A3B8;">${esc(g.message)}</div>`;
    return;
  }

  let body = '';
  if (g.phase === 'SPIN') {
    body = `<button id="szk-spin" class="btn btn-gold btn-lg" style="width:100%;">🎡 PÖRGESS! (Suhints vagy koppints)</button>`;
  } else if (g.phase === 'GUESS_CONSONANT') {
    body = `<div style="font-weight:800;color:#FBBF24;">Mássalhangzó (${fmtFt(g.activeWedgeValue)}):</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;">
        ${CONSONANTS.map(c => `<button class="btn btn-sm btn-cyan szk-con" data-c="${c}" ${g.revealed.includes(c) ? 'disabled' : ''}>${c}</button>`).join('')}
      </div>`;
  } else if (g.phase === 'ROB_TARGET') {
    body = `<div style="font-weight:800;color:#EF4444;">Kit rabolsz ki?</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${g.teams.filter(t => t.id !== g.turnTeamId).map(t => `<button class="btn btn-red szk-rob" data-id="${t.id}">${esc(t.name)} (${fmtFt(t.roundBank)})</button>`).join('')}
      </div>`;
  }

  const vCost = g.vowelCost ?? 25000;
  el.innerHTML = `${body}
    <div style="margin-top:6px;">
      <div style="font-size:0.75rem;color:#94A3B8;margin-bottom:4px;">Magánhangzó vásárlása (${fmtFt(vCost)}) — Kasszád: ${fmtFt(p.myRoundBank)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px;">
        ${VOWELS.map(v => `<button class="btn btn-sm szk-vow" data-v="${v}" ${g.revealed.includes(v) || p.myRoundBank < vCost ? 'disabled' : ''}>${v}</button>`).join('')}
      </div>
    </div>
    <div style="display:flex;gap:6px;margin-top:8px;">
      <input id="szk-solve-in" class="btn" style="flex:1;background:#0F172A;text-align:left;" placeholder="Megfejtés beírása..." />
      <button id="szk-solve-btn" class="btn btn-green">💡 MEGFEJTEM</button>
    </div>`;

  el.querySelector('#szk-spin')?.addEventListener('click', () => { vibrate(50); emit('game_action', { type: 'spin_wheel', power: 0.85 }); });
  el.querySelectorAll('.szk-con').forEach(b => b.onclick = () => emit('game_action', { type: 'guess_letter', letter: b.dataset.c }));
  el.querySelectorAll('.szk-vow').forEach(b => b.onclick = () => emit('game_action', { type: 'buy_vowel', letter: b.dataset.v }));
  el.querySelectorAll('.szk-rob').forEach(b => b.onclick = () => emit('game_action', { type: 'rob_team', targetTeamId: b.dataset.id }));
  el.querySelector('#szk-solve-btn')?.addEventListener('click', () => {
    const val = el.querySelector('#szk-solve-in').value.trim();
    if (val) emit('game_action', { type: 'solve_puzzle', solution: val });
  });
}

// ============================================================================
// 4. ÁLL AZ ALKU RENDERER
// ============================================================================
let lastAlkuPopupTs = null;
let alkuPopupTimer = null;

function renderAlkuStage(el, state, compact, { emit } = {}) {
  const g = state.game;
  const half = Math.ceil(g.amounts.length / 2);
  const left = g.amounts.slice(0, half);
  const right = g.amounts.slice(half);
  const elim = new Set(g.eliminatedAmounts);

  const col = (arr, bg) => arr.map(a => `
    <div style="padding:${compact ? '2px 5px' : '6px 12px'};border-radius:7px;font-size:${compact ? '0.62rem' : '0.92rem'};font-weight:800;background:${bg};opacity:${elim.has(a) ? 0.2 : 1};text-decoration:${elim.has(a) ? 'line-through' : 'none'};text-align:right;">
      ${fmtFt(a)}
    </div>`).join('');

  const casesHtml = g.cases.map(c => `
    <button type="button" class="alku-stage-case" data-num="${c.num}" ${c.opened || !emit ? 'disabled' : ''} style="background:transparent;border:none;padding:0;position:relative;cursor:${c.opened ? 'default' : 'pointer'};">
      ${VectorGraphics.createBriefcaseSvg(c.num, c.isOwn, c.opened, c.opened ? fmtFt(c.amount) : '', c.guardianName || '')}
      ${c.bluff && !c.opened ? `<div style="position:absolute;top:-8px;left:50%;transform:translateX(-50%);background:#F59E0B;color:#000;font-size:0.62rem;padding:1px 6px;border-radius:6px;white-space:nowrap;font-weight:900;box-shadow:0 2px 6px rgba(0,0,0,0.5);">${esc(c.bluff)}</div>` : ''}
    </button>`).join('');

  const bankerOverlay = g.phase === 'BANKER_CALL'
    ? `<div class="glass-panel" style="padding:12px;border:2px solid #EF4444;background:rgba(127,29,29,0.85);text-align:center;box-shadow:0 0 28px rgba(239,68,68,0.45);">
        <div style="font-size:0.85rem;font-weight:900;color:#FCA5A5;">📞 HÍV A BANKÁR!</div>
        <div style="font-size:1.5rem;font-weight:900;color:#FBBF24;margin-bottom:8px;">${fmtFt(g.bankerOffer)}</div>
        ${emit ? `<div style="display:flex;gap:10px;justify-content:center;">
          <button type="button" id="alku-st-yes" class="btn btn-green">🤝 ÁLL AZ ALKU</button>
          <button type="button" id="alku-st-no" class="btn btn-red">❌ NEM ÁLL AZ ALKU</button>
        </div>` : ''}
      </div>` : '';

  const showToast = Boolean(g.lastOpenedCase && g.lastOpenedCase.ts !== lastAlkuPopupTs && g.phase !== 'BANKER_CALL');
  const openedPopup = showToast
    ? `<div id="alku-reveal-toast" style="position:absolute;top:52px;left:50%;transform:translateX(-50%);z-index:35;pointer-events:auto;">
        <div class="stage-modal-card" style="padding:10px 18px;min-width:230px;max-width:340px;text-align:center;border-color:${g.lastOpenedCase.amount >= 1000000 ? '#EF4444' : '#22C55E'};box-shadow:0 12px 30px rgba(0,0,0,0.75);position:relative;">
          <button type="button" id="alku-toast-close" aria-label="Bezárás" style="position:absolute;top:6px;right:8px;background:rgba(255,255,255,0.12);border:none;color:#E2E8F0;border-radius:999px;width:22px;height:22px;cursor:pointer;font-weight:900;font-size:0.75rem;line-height:22px;">✕</button>
          <div style="font-size:0.8rem;color:#94A3B8;font-weight:800;padding-right:18px;">💼 #${g.lastOpenedCase.num} TÁSKA TARTALMA</div>
          <div style="font-family:Montserrat;font-weight:900;font-size:1.65rem;color:${g.lastOpenedCase.amount >= 1000000 ? '#EF4444' : '#22C55E'};margin-top:2px;">${fmtFt(g.lastOpenedCase.amount)}</div>
        </div>
      </div>` : '';

  el.innerHTML = `
    <div class="tvshow-studio-bg alku-layout">
      <div style="display:flex;flex-direction:column;gap:4px;height:100%;justify-content:space-between;">${col(left, '#1D4ED8')}</div>
      <div style="display:flex;flex-direction:column;gap:10px;min-height:0;">
        <div class="hud-pill hud-pill-gold" style="justify-content:center;">${esc(g.message)}</div>
        ${bankerOverlay}
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(${compact ? '52px' : '100px'},1fr));gap:10px;">
          ${casesHtml}
        </div>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;height:100%;justify-content:space-between;">${col(right, '#B91C1C')}</div>
      ${openedPopup}
    </div>`;

  if (emit) {
    el.querySelectorAll('.alku-stage-case').forEach(b => b.onclick = () => {
      emit('game_action', { type: g.phase === 'PICK_OWN' ? 'pick_case' : 'open_case', caseNum: Number(b.dataset.num) });
    });
    el.querySelector('#alku-st-yes')?.addEventListener('click', () => emit('game_action', { type: 'banker_decision', accept: true }));
    el.querySelector('#alku-st-no')?.addEventListener('click', () => emit('game_action', { type: 'banker_decision', accept: false }));
  }

  if (showToast && g.lastOpenedCase) {
    const shownTs = g.lastOpenedCase.ts;
    const dismiss = () => {
      lastAlkuPopupTs = shownTs;
      el.querySelector('#alku-reveal-toast')?.remove();
    };
    el.querySelector('#alku-toast-close')?.addEventListener('click', dismiss);
    clearTimeout(alkuPopupTimer);
    alkuPopupTimer = setTimeout(dismiss, 2200);
  }
}

function renderAlkuCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};

  if (!p.isActive) {
    const guarded = p.myGuardedCases || [];
    el.innerHTML = `<div style="font-weight:800;color:#FBBF24;">💼 Táskaőr vagy! (Titkos tartalom)</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${guarded.map(c => `<div class="glass-panel" style="padding:10px;flex:1;min-width:140px;">
          <div style="font-weight:900;">#${c.num} Táska: <span style="color:#38BDF8;">${fmtFt(c.amount)}</span></div>
          <div style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap;">
            <button class="btn btn-sm alku-bluff" data-num="${c.num}" data-txt="🔥 Milliók!">🔥 Milliók!</button>
            <button class="btn btn-sm alku-bluff" data-num="${c.num}" data-txt="🧊 Aprópénz...">🧊 Apró</button>
          </div>
        </div>`).join('') || '<div style="color:#94A3B8;">Figyeld a játékot a képernyőn!</div>'}
      </div>`;
    el.querySelectorAll('.alku-bluff').forEach(b => b.onclick = () => emit('game_action', { type: 'guardian_bluff', caseNum: Number(b.dataset.num), text: b.dataset.txt }));
    return;
  }

  if (g.phase === 'BANKER_CALL') {
    el.innerHTML = `<div style="text-align:center;font-weight:900;font-size:1.1rem;color:#FBBF24;">Bankár ajánlata: ${fmtFt(g.bankerOffer)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <button id="alku-yes" class="btn btn-green btn-lg">🤝 ÁLL AZ ALKU</button>
        <button id="alku-no" class="btn btn-red btn-lg">❌ NEM ÁLL AZ ALKU</button>
      </div>`;
    el.querySelector('#alku-yes').onclick = () => emit('game_action', { type: 'banker_decision', accept: true });
    el.querySelector('#alku-no').onclick = () => emit('game_action', { type: 'banker_decision', accept: false });
    return;
  }

  const avail = g.cases.filter(c => !c.opened && !c.isOwn);
  el.innerHTML = `<div style="font-weight:800;color:#FBBF24;">${g.phase === 'PICK_OWN' ? 'Válaszd ki a SAJÁT táskádat:' : `Nyiss ki még ${g.toOpenLeft} táskát:`}</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(58px,1fr));gap:6px;">
      ${avail.map(c => `<button class="btn btn-sm btn-cyan alku-case" data-num="${c.num}">#${c.num}</button>`).join('')}
    </div>`;
  el.querySelectorAll('.alku-case').forEach(b => b.onclick = () => {
    vibrate(35);
    emit('game_action', { type: g.phase === 'PICK_OWN' ? 'pick_case' : 'open_case', caseNum: Number(b.dataset.num) });
  });
}

// ============================================================================
// 5. MARADJ TALPON! RENDERER (CIRCULAR RADIAL ARENA + TAP LETTER PICKER)
// ============================================================================
let mtPickerKey = '';
let mtPicked = [];
let mtLastWrongMsg = '';

function syncMaradjPickerState(g) {
  const key = g.puzzle?.puzzleKey || `${g.puzzle?.minta || ''}:${g.puzzle?.meghatarozas || ''}`;
  if (key !== mtPickerKey) {
    mtPickerKey = key;
    mtPicked = [];
    mtLastWrongMsg = '';
  }
  if (g.message && g.message.startsWith('Nem jó!') && g.message !== mtLastWrongMsg) {
    mtLastWrongMsg = g.message;
    mtPicked = [];
  }
}

function renderMaradjWordPicker(g, p, compact) {
  const minta = String(g.puzzle?.minta || '');
  const bank = g.puzzle?.letterBank || [];
  const usedBankIdxs = new Set(mtPicked.map(x => x.bankIdx));
  let blankCursor = 0;

  const wordTilesHtml = Array.from(minta).map(ch => {
    if (ch === ' ') return `<span style="width:12px;display:inline-block;"></span>`;
    if (ch === '_') {
      const slotIdx = blankCursor++;
      const picked = mtPicked[slotIdx];
      const isNext = slotIdx === mtPicked.length;
      return `<button type="button" class="mt-slot-tile" data-slot="${slotIdx}" ${!picked ? 'disabled' : ''} style="min-width:${compact ? '30px' : '40px'};height:${compact ? '36px' : '46px'};border-radius:10px;border:2px solid ${isNext ? '#38BDF8' : (picked ? '#22C55E' : 'rgba(56,189,248,0.45)')};background:${picked ? 'rgba(34,197,94,0.25)' : 'rgba(15,23,42,0.92)'};color:#FFFFFF;font-family:Montserrat;font-weight:900;font-size:${compact ? '1.05rem' : '1.35rem'};cursor:${picked ? 'pointer' : 'default'};box-shadow:${isNext ? '0 0 12px rgba(56,189,248,0.55)' : 'none'};">${picked ? esc(picked.char) : '_'}</button>`;
    }
    return `<span style="min-width:${compact ? '28px' : '38px'};height:${compact ? '36px' : '46px'};display:inline-flex;align-items:center;justify-content:center;border-radius:10px;border:2px solid rgba(251,191,36,0.55);background:rgba(245,158,11,0.18);color:#FBBF24;font-family:Montserrat;font-weight:900;font-size:${compact ? '1.05rem' : '1.35rem'};">${esc(ch)}</span>`;
  }).join('');

  const bankHtml = bank.map((ch, idx) => {
    const used = usedBankIdxs.has(idx);
    return `<button type="button" class="btn mt-bank-btn" data-bidx="${idx}" data-char="${esc(ch)}" ${used ? 'disabled' : ''} style="min-width:${compact ? '40px' : '48px'};height:${compact ? '40px' : '46px'};padding:0 10px;font-family:Montserrat;font-weight:900;font-size:1.1rem;background:${used ? 'rgba(15,23,42,0.35)' : 'linear-gradient(145deg,#0284c7,#1d4ed8)'};border:2px solid ${used ? 'rgba(255,255,255,0.1)' : '#7DD3FC'};opacity:${used ? 0.28 : 1};">${esc(ch)}</button>`;
  }).join('');

  return `<div style="display:flex;flex-direction:column;gap:8px;align-items:center;width:100%;">
    <div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center;align-items:center;">${wordTilesHtml}</div>
    <div style="font-size:0.74rem;color:#94A3B8;font-weight:700;">Koppints a hiányzó betűkre! (${mtPicked.length}/${g.puzzle?.missingCount || blankCursor})</div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;max-width:560px;">${bankHtml}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
      <button type="button" class="btn btn-sm mt-bksp" ${mtPicked.length === 0 ? 'disabled' : ''}>⌫ Törlés</button>
      <button type="button" class="btn btn-sm mt-clr" ${mtPicked.length === 0 ? 'disabled' : ''}>🔄 Újra</button>
      ${p.isLeader && p.passesLeft > 0 ? `<button type="button" class="btn btn-gold btn-sm mt-pass-btn">⏭️ PASSZ (${p.passesLeft})</button>` : ''}
    </div>
  </div>`;
}

function bindMaradjWordPicker(el, state, emit, rerender) {
  const g = state.game;
  const missingCount = g.puzzle?.missingCount || Array.from(String(g.puzzle?.minta || '')).filter(c => c === '_').length;

  el.querySelectorAll('.mt-bank-btn').forEach(b => b.onclick = () => {
    const bankIdx = Number(b.dataset.bidx);
    const char = b.dataset.char || '';
    if (mtPicked.some(x => x.bankIdx === bankIdx) || mtPicked.length >= missingCount) return;
    vibrate(25);
    mtPicked.push({ bankIdx, char });
    rerender();
    if (mtPicked.length === missingCount && missingCount > 0) {
      const guess = mtPicked.map(x => x.char).join('');
      setTimeout(() => emit('game_action', { type: 'submit_word', word: guess }), 120);
    }
  });

  el.querySelectorAll('.mt-slot-tile').forEach(b => b.onclick = () => {
    const slot = Number(b.dataset.slot);
    if (slot >= 0 && slot < mtPicked.length) {
      mtPicked.splice(slot, 1);
      rerender();
    }
  });

  el.querySelector('.mt-bksp')?.addEventListener('click', () => {
    if (mtPicked.length > 0) {
      mtPicked.pop();
      rerender();
    }
  });

  el.querySelector('.mt-clr')?.addEventListener('click', () => {
    mtPicked = [];
    rerender();
  });

  el.querySelector('.mt-pass-btn')?.addEventListener('click', () => emit('game_action', { type: 'pass_word' }));
}

function renderMaradjTalponStage(el, state, compact, { emit } = {}) {
  const g = state.game;
  const p = state.privateState || {};
  syncMaradjPickerState(g);
  const rem = g.deadline ? Math.max(0, Math.ceil((g.deadline - Date.now()) / 1000)) : 0;
  const maxMs = g.turnMs || 25000;
  const pct = g.deadline ? Math.max(0, Math.min(100, Math.round(((g.deadline - Date.now()) / maxMs) * 100))) : 0;
  const leader = g.ring.find(x => x.id === g.leaderId);
  const challengers = g.ring.filter(x => x.id !== g.leaderId);

  const ringHtml = challengers.map((c, idx) => {
    const angle = (idx / Math.max(1, challengers.length)) * Math.PI * 2 - Math.PI / 2;
    const rx = compact ? 38 : 37;
    const ry = compact ? 36 : 36;
    const left = 50 + Math.cos(angle) * rx;
    const top = 50 + Math.sin(angle) * ry;
    const cls = c.dropping ? 'dropping' : (!c.alive ? 'eliminated' : '');
    const isTarget = c.id === g.challengerId;
    return `<button type="button" class="glass-panel mt-ring-disc mt-stage-pick ${cls}" data-id="${c.id}" ${!c.alive || g.phase !== 'PICK_CHALLENGER' || !emit ? 'disabled' : ''} style="left:${left}%;top:${top}%;padding:${compact ? '6px 12px' : '9px 16px'};border:2.5px solid ${isTarget ? '#EF4444' : '#38BDF8'};background:${isTarget ? 'rgba(220,38,38,0.65)' : 'rgba(7,11,25,0.95)'};color:#FFFFFF;box-shadow:0 6px 18px rgba(0,0,0,0.65);cursor:${c.alive && g.phase === 'PICK_CHALLENGER' ? 'pointer' : 'default'};">
      <div style="font-size:clamp(0.82rem,1.25vw,1.05rem);font-weight:900;white-space:nowrap;color:#FFFFFF;">${esc(c.name)}</div>
    </button>`;
  }).join('');

  el.innerHTML = `
    <div style="height:100%;display:flex;flex-direction:column;gap:8px;min-height:0;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <span class="hud-pill hud-pill-gold">${esc(g.message)}</span>
        ${g.phase === 'DUEL' ? `<span class="hud-pill" data-live-timer style="background:#DC2626;font-size:1rem;">⏱️ ${rem} mp</span>` : ''}
      </div>
      ${g.phase === 'DUEL' ? `<div class="countdown-bar-track"><div class="countdown-bar-fill ${rem <= 5 ? 'urgent' : ''}" data-live-bar data-max-ms="${maxMs}" style="width:${pct}%;"></div></div>` : ''}

      ${g.puzzle && g.phase === 'DUEL' ? `<div class="glass-panel" style="padding:10px 16px;text-align:center;border-color:#06B6D4;display:flex;flex-direction:column;gap:8px;">
        <div style="font-size:0.95rem;color:#7DD3FC;font-weight:700;">${esc(g.puzzle.meghatarozas)}</div>
        ${emit && p.isActiveTurn
          ? renderMaradjWordPicker(g, p, compact)
          : `<div style="font-family:Montserrat;font-weight:900;font-size:${compact ? '1.25rem' : 'clamp(1.5rem, 2.8vw, 2.4rem)'};letter-spacing:6px;color:#FBBF24;">${esc(g.puzzle.minta)}</div>`}
      </div>` : ''}

      ${g.phase === 'DROP_ANIM' && g.revealedWord ? `<div class="glass-panel card-flip-in" style="padding:12px 18px;text-align:center;border:2px solid #EF4444;background:rgba(127,29,29,0.85);">
        <div style="font-size:0.85rem;color:#FCA5A5;">💥 CSAPÓAJTÓ! A helyes megfejtés:</div>
        <div style="font-family:Montserrat;font-weight:900;font-size:1.7rem;color:#FBBF24;letter-spacing:4px;">${esc(g.revealedWord)}</div>
      </div>` : ''}

      <div class="mt-arena arena-studio-bg" style="flex:1;min-height:0;border-radius:18px;border:1px solid rgba(56,189,248,0.35);">
        ${leader ? `<div class="glass-panel mt-ring-disc ${leader.dropping ? 'dropping' : ''}" style="left:50%;top:50%;padding:${compact ? '8px 14px' : '14px 22px'};border:3px solid #FBBF24;background:radial-gradient(circle,#1e3a8a,#070B19);text-align:center;box-shadow:0 0 28px rgba(245,158,11,0.45);">
          <div style="font-size:0.65rem;color:#FBBF24;font-weight:900;">👑 FŐJÁTÉKOS</div>
          <div style="font-weight:900;font-size:${compact ? '0.82rem' : '1rem'};">${esc(leader.name)}</div>
        </div>` : ''}
        ${ringHtml}
      </div>
    </div>`;

  if (emit) {
    if (g.phase === 'PICK_CHALLENGER') {
      el.querySelectorAll('.mt-stage-pick').forEach(b => b.onclick = () => emit('game_action', { type: 'pick_challenger', targetId: b.dataset.id }));
    }
    if (g.phase === 'DUEL' && p.isActiveTurn) {
      bindMaradjWordPicker(el, state, emit, () => renderMaradjTalponStage(el, state, compact, { emit }));
    }
  }
}

function renderMaradjTalponCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};
  syncMaradjPickerState(g);

  if (g.phase === 'PICK_CHALLENGER' && p.isLeader) {
    el.innerHTML = `<div style="font-weight:800;color:#FBBF24;">Válassz kihívót a körből!</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        ${(p.challengers || []).map(c => `<button class="btn btn-cyan mt-pick" data-id="${c.id}">⚔️ ${esc(c.name)}</button>`).join('')}
      </div>`;
    el.querySelectorAll('.mt-pick').forEach(b => b.onclick = () => emit('game_action', { type: 'pick_challenger', targetId: b.dataset.id }));
    return;
  }

  if (g.phase === 'DUEL' && p.isActiveTurn) {
    el.innerHTML = `<div style="font-weight:800;color:#38BDF8;text-align:center;">${esc(g.puzzle?.meghatarozas)}</div>
      ${renderMaradjWordPicker(g, p, true)}`;
    bindMaradjWordPicker(el, state, emit, () => renderMaradjTalponCtrl(el, state, { emit }));
    return;
  }

  el.innerHTML = `<div class="glass-panel" style="padding:14px;text-align:center;color:#94A3B8;">${esc(g.message)}</div>`;
}

export const tvShowRenderers = {
  milliomos: { renderStage: renderMilliomosStage, renderController: renderMilliomosCtrl },
  honfoglalo: { renderStage: renderHonfoglaloStage, renderController: renderHonfoglaloCtrl },
  szerencsekerek: { renderStage: renderSzerencsekerekStage, renderController: renderSzerencsekerekCtrl },
  all_az_alku: { renderStage: renderAlkuStage, renderController: renderAlkuCtrl },
  maradj_talpon: { renderStage: renderMaradjTalponStage, renderController: renderMaradjTalponCtrl }
};
