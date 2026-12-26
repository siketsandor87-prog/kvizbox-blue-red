import { esc, fmtFt, VectorGraphics, vibrate } from './fx.js';

const GROUP_COLORS = {
  brown: '#78350F', lightblue: '#38BDF8', pink: '#EC4899', orange: '#F97316',
  red: '#EF4444', yellow: '#EAB308', green: '#22C55E', darkblue: '#1D4ED8'
};

// Map 28 Monopoly spaces onto 8x8 perimeter grid (row, col 1-indexed)
function spaceGridPos(i) {
  if (i <= 7) return { col: 8 - i, row: 8 };
  if (i <= 14) return { col: 1, row: 8 - (i - 7) };
  if (i <= 21) return { col: 1 + (i - 14), row: 1 };
  return { col: 8, row: 1 + (i - 21) };
}

// ============================================================================
// 6. MONOPOLY 3D TABLETOP RENDERER
// ============================================================================
let selectedMonoSpaceIdx = null;
let mono3dCamera = true;
const lastMonoPosMap = {};
const lastMonoCashMap = {};
const monoCashDeltas = {};

const DICE_PIPS = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8]
};

function create3dDiceHtml(val, isRolling) {
  const v = Math.max(1, Math.min(6, Number(val) || 1));
  const face = (n, cls) => {
    const pips = new Set(DICE_PIPS[n]);
    return `<div class="dice3d-face ${cls}">${Array.from({ length: 9 }).map((_, idx) => pips.has(idx) ? '<span class="dice3d-pip"></span>' : '<span></span>').join('')}</div>`;
  };
  return `<div class="dice3d-scene">
    <div class="dice3d-cube show-${v} ${isRolling ? 'rolling' : ''}">
      ${face(1, 'f1')}${face(2, 'f2')}${face(3, 'f3')}${face(4, 'f4')}${face(5, 'f5')}${face(6, 'f6')}
    </div>
  </div>`;
}

function create3dBuildingSvg(houses) {
  if (!houses) return '';
  if (houses === 5) {
    return `<svg viewBox="0 0 28 24" style="width:18px;height:15px;filter:drop-shadow(0 2px 2px rgba(0,0,0,0.7));">
      <polygon points="2,10 14,2 26,10 26,22 2,22" fill="#dc2626" stroke="#fde047" stroke-width="1.6"/>
      <polygon points="14,2 26,10 26,22 14,22" fill="#991b1b" opacity="0.5"/>
      <rect x="10" y="13" width="8" height="9" fill="#fef08a"/>
    </svg>`;
  }
  return Array.from({ length: houses }).map(() => `<svg viewBox="0 0 20 18" style="width:11px;height:10px;filter:drop-shadow(0 1px 2px rgba(0,0,0,0.7));">
    <polygon points="2,8 10,2 18,8 18,16 2,16" fill="#22c55e" stroke="#bbf7d0" stroke-width="1.5"/>
    <polygon points="10,2 18,8 18,16 10,16" fill="#15803d" opacity="0.45"/>
  </svg>`).join('');
}

function spacePercentPos(spaceIdx, slotIdx, totalInCell) {
  const { col, row } = spaceGridPos(spaceIdx);
  const cx = (col - 0.5) * 12.5;
  const cy = (row - 0.5) * 12.5;
  if (totalInCell <= 1) return { x: cx, y: cy };
  const offsets = [[-2.3, -1.6], [2.3, -1.6], [-2.3, 1.8], [2.3, 1.8], [0, -2.6], [0, 2.6]];
  const off = offsets[slotIdx % offsets.length];
  return { x: cx + off[0], y: cy + off[1] };
}

function monoCornerBadge(sp) {
  if (sp.type === 'START') return '🏁 START';
  if (sp.type === 'JAIL') return '🚔 BÖRTÖN';
  if (sp.type === 'FREE_PARKING') return '🅿️ PARKOLÓ';
  if (sp.type === 'GOTOJAIL') return '🚨 BÖRTÖNBE!';
  return sp.name;
}

function monoSpaceIcon(sp) {
  if (sp.type === 'STATION') return '🚂';
  if (sp.type === 'TAX') return '🥂';
  if (sp.type === 'CHANCE') return '❓';
  if (sp.type === 'COMMUNITY') return '🎁';
  return '';
}

function renderMonopolyDeedCard(sp, g) {
  if (!sp) return '';
  const owner = sp.ownerId ? g.units.find(u => u.id === sp.ownerId) : null;
  const grpCol = GROUP_COLORS[sp.group] || '#38BDF8';
  return `<div class="glass-panel" style="padding:8px 10px;border-color:${grpCol};text-align:left;width:100%;max-width:340px;">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;border-bottom:2px solid ${grpCol};padding-bottom:4px;margin-bottom:5px;">
      <strong style="font-size:0.86rem;color:#F8FAFC;">${monoSpaceIcon(sp)} ${esc(sp.name)}</strong>
      ${sp.price ? `<span style="font-size:0.78rem;font-weight:900;color:#FBBF24;">${fmtFt(sp.price)}</span>` : ''}
    </div>
    ${sp.rent ? `<div style="font-size:0.72rem;color:#CBD5E1;display:flex;justify-content:space-between;">
      <span>Alap bérleti díj: <strong>${fmtFt(sp.rent)}</strong></span>
      ${sp.houseCost ? `<span>Ház ára: <strong>${fmtFt(sp.houseCost)}</strong></span>` : ''}
    </div>` : ''}
    <div style="font-size:0.72rem;margin-top:3px;color:${owner ? owner.color : '#94A3B8'};font-weight:800;">
      ${owner ? `Tulajdonos: ${owner.token} ${esc(owner.name)} ${sp.mortgaged ? '(JELZÁLOG)' : (sp.houses ? `• ${sp.houses === 5 ? '🏨' : '🏠'.repeat(sp.houses)}` : '')}` : (sp.price ? 'Szabad telek (megvásárolható)' : 'Különleges mező')}
    </div>
  </div>`;
}

function renderMonopolyStage(el, state, compact, { emit } = {}) {
  const g = state.game;
  const p = state.privateState || {};
  const isRolling = g.diceRollTs && Date.now() - g.diceRollTs < 1200;
  const activeUnit = g.units.find(u => u.id === g.turnUnitId) || g.units[0];
  const myUnit = p.myUnit || {};

  const cells = g.spaces.map((sp, i) => {
    const { col, row } = spaceGridPos(i);
    const owner = sp.ownerId ? g.units.find(u => u.id === sp.ownerId) : null;
    const hdrColor = GROUP_COLORS[sp.group] || (sp.type === 'STATION' ? '#64748B' : 'transparent');
    const housesHtml = create3dBuildingSvg(sp.houses);
    const isCorner = i === 0 || i === 7 || i === 14 || i === 21;
    const isSelected = selectedMonoSpaceIdx === i;

    return `<button type="button" class="mono-cell mono-cell-btn" data-sidx="${i}" style="grid-column:${col};grid-row:${row};cursor:pointer;text-align:left;color:#F8FAFC;${isCorner ? 'background:linear-gradient(145deg,#1e4633,#0d251b);border-color:#F59E0B;' : ''}${owner ? `border:2px solid ${owner.color};box-shadow:inset 0 0 10px ${owner.color}44;` : ''}${isSelected ? 'outline:2px solid #38BDF8;' : ''}${sp.mortgaged ? 'opacity:0.55;' : ''}">
      ${hdrColor !== 'transparent' ? `<div style="height:6px;background:${hdrColor};border-radius:3px;width:100%;"></div>` : ''}
      <div style="font-weight:800;line-height:1.05;font-size:${compact ? '0.46rem' : '0.6rem'};">
        ${isCorner ? monoCornerBadge(sp) : `${monoSpaceIcon(sp)} ${esc(sp.name.split('(')[0].slice(0, 14))}`}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;width:100%;min-height:14px;">
        <span style="display:flex;gap:1px;align-items:center;">${housesHtml}</span>
        <span style="font-size:0.58rem;font-weight:900;color:#FBBF24;">
          ${sp.mortgaged ? '🏦' : (sp.price ? `${Math.round(sp.price / 1000)}k` : '')}
        </span>
      </div>
    </button>`;
  }).join('');

  // Track cash deltas for floating popups
  const nowTs = Date.now();
  g.units.forEach(u => {
    if (lastMonoCashMap[u.id] !== undefined && lastMonoCashMap[u.id] !== u.cash) {
      monoCashDeltas[u.id] = { delta: u.cash - lastMonoCashMap[u.id], ts: nowTs };
    }
    lastMonoCashMap[u.id] = u.cash;
  });

  // Build 3D floating pawn layer (initially placed at previous pos if moving, then stepped!)
  const aliveUnits = g.units.filter(u => !u.bankrupt);
  const posGroups = {};
  aliveUnits.forEach(u => {
    posGroups[u.pos] = posGroups[u.pos] || [];
    posGroups[u.pos].push(u.id);
  });

  const pawnsHtml = aliveUnits.map(u => {
    const prevPos = lastMonoPosMap[u.id];
    const startPos = (prevPos !== undefined && prevPos !== u.pos) ? prevPos : u.pos;
    const grp = posGroups[startPos] || [u.id];
    const slotIdx = Math.max(0, grp.indexOf(u.id));
    const { x, y } = spacePercentPos(startPos, slotIdx, grp.length);
    const deltaObj = monoCashDeltas[u.id];
    const showDelta = deltaObj && (nowTs - deltaObj.ts < 1800);
    return `<div class="mono-pawn-3d ${u.id === g.turnUnitId ? 'is-active' : ''}" data-uid="${u.id}" style="left:${x}%;top:${y}%;">
      ${showDelta ? `<div class="mono-cash-float" style="background:${deltaObj.delta >= 0 ? '#16a34a' : '#dc2626'};color:#fff;">${deltaObj.delta >= 0 ? '+' : ''}${fmtFt(deltaObj.delta)}</div>` : ''}
      <div class="mono-pawn-fig" style="background:${u.color};">${u.token}</div>
      <div class="mono-pawn-base"></div>
    </div>`;
  }).join('');

  let centerActionHtml = '';
  if (g.phase === 'GAME_OVER') {
    const ranked = g.units.slice().sort((a, b) => (b.worth || 0) - (a.worth || 0));
    centerActionHtml = `<div class="stage-modal-card" style="padding:12px;width:100%;max-width:380px;">
      <div style="font-family:Montserrat;font-weight:900;color:#FBBF24;font-size:1.1rem;">🏆 VÉGEREDMÉNY</div>
      ${ranked.map((u, idx) => `<div style="display:flex;justify-content:space-between;font-size:0.84rem;padding:4px 6px;border-radius:8px;background:rgba(255,255,255,0.06);">
        <span>${idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'} ${u.token} ${esc(u.name)}</span>
        <strong style="color:#22C55E;">${fmtFt(u.worth)}</strong>
      </div>`).join('')}
    </div>`;
  } else if (emit) {
    if (g.phase === 'AUCTION' && g.auction) {
      centerActionHtml = `<div class="glass-panel" style="padding:10px 12px;border-color:#F59E0B;width:100%;max-width:360px;">
        <div style="font-weight:900;color:#FBBF24;">🔨 ÁRVERÉS: ${esc(g.auction.spaceName)} — ${fmtFt(g.auction.highBid)}</div>
        <div style="font-size:0.76rem;color:#CBD5E1;margin-bottom:6px;">Vezet: ${esc(g.auction.highBidderName)}</div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-gold mono-st-bid" data-inc="2000">+2.000 Ft</button>
          <button type="button" class="btn btn-sm btn-gold mono-st-bid" data-inc="5000">+5.000 Ft</button>
          <button type="button" class="btn btn-sm btn-gold mono-st-bid" data-inc="10000">+10.000 Ft</button>
        </div>
      </div>`;
    } else if (p.isMyTurn && g.phase === 'ROLL') {
      if (myUnit.inJail) {
        centerActionHtml = `<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
          ${myUnit.jailFreeCards > 0 ? `<button type="button" id="mono-st-bail" class="btn btn-green">🎟️ Szabadulókártya</button>` : `<button type="button" id="mono-st-bail" class="btn btn-cyan" ${p.myCash < 5000 ? 'disabled' : ''}>💸 Óvadék (5.000 Ft)</button>`}
          <button type="button" id="mono-st-roll" class="btn btn-gold">🎲 Dupla próba (${myUnit.jailTurns || 0}/3)</button>
        </div>`;
      } else {
        centerActionHtml = `<button type="button" id="mono-st-roll" class="btn btn-gold btn-lg">🎲 DOBJ A KOCKÁVAL!</button>`;
      }
    } else if (p.isMyTurn && g.phase === 'BUY_OR_AUCTION' && p.landedSpace) {
      centerActionHtml = `<div style="display:flex;flex-direction:column;gap:8px;align-items:center;width:100%;">
        ${renderMonopolyDeedCard(p.landedSpace, g)}
        <div style="display:flex;gap:8px;justify-content:center;">
          <button type="button" id="mono-st-buy" class="btn btn-sm btn-green" ${p.myCash < p.landedSpace.price ? 'disabled' : ''}>🏡 MEGVESZEM (${fmtFt(p.landedSpace.price)})</button>
          <button type="button" id="mono-st-auc" class="btn btn-sm btn-red">🔨 ÁRVERÉS</button>
        </div>
      </div>`;
    } else if (p.isMyTurn && g.phase === 'DEBT' && myUnit.debt) {
      centerActionHtml = `<div class="glass-panel" style="padding:10px;border-color:#EF4444;background:rgba(127,29,29,0.5);width:100%;max-width:360px;">
        <div style="font-weight:900;color:#FCA5A5;">⚠️ TARTOZÁS: ${fmtFt(myUnit.debt.amount)} (${esc(myUnit.debt.label)})</div>
        <div style="font-size:0.74rem;color:#E2E8F0;margin:4px 0;">Adj el házat vagy jelzálogosíts telket jobbra/alul!</div>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:6px;">
          <button type="button" id="mono-st-paydebt" class="btn btn-sm btn-green" ${p.myCash < myUnit.debt.amount ? 'disabled' : ''}>💸 Rendezés</button>
          <button type="button" id="mono-st-bankrupt" class="btn btn-sm btn-red">🏳️ Csőd</button>
        </div>
      </div>`;
    } else if (p.isMyTurn && g.phase === 'END_TURN') {
      centerActionHtml = `<button type="button" id="mono-st-end" class="btn ${g.rolledDouble ? 'btn-gold' : 'btn-green'} btn-lg">
        ${g.rolledDouble ? '🎲 ÚJRADOBÁS (DUPLA!)' : '✅ KÖR VÉGE'}
      </button>`;
    }
  }

  const inspectedSpace = selectedMonoSpaceIdx !== null ? g.spaces[selectedMonoSpaceIdx] : null;
  const cardModalHtml = g.currentCard ? `<div class="glass-panel mono-card-flip-3d" style="padding:10px 14px;border:2px solid #FBBF24;background:rgba(30,41,59,0.96);max-width:340px;box-shadow:0 12px 28px rgba(0,0,0,0.75);">
    <div style="font-size:0.7rem;font-weight:900;color:#FBBF24;letter-spacing:1px;">🃏 ${esc(g.currentCard.deckName || 'KÁRTYA')}</div>
    <div style="font-weight:800;font-size:0.86rem;color:#F8FAFC;margin-top:3px;">${esc(g.currentCard.text)}</div>
  </div>` : '';

  el.innerHTML = `
    <div class="casino-room-bg" style="display:grid;grid-template-columns:${compact ? '1fr' : '1fr 270px'};gap:10px;min-height:0;position:relative;">
      <div class="mono-3d-viewport">
        <div class="mono-board ${mono3dCamera && !compact ? 'is-3d' : ''}">
          ${cells}
          <div class="mono-center" style="justify-content:space-between;padding:12px;">
            <div style="display:flex;justify-content:space-between;width:100%;align-items:flex-start;">
              ${!compact ? `<div class="mono-deck-3d mono-deck-chance">❓ SZERENCSE</div>` : '<span></span>'}
              ${!compact ? `<div class="mono-deck-3d mono-deck-comm">🎁 BULIKASSZA</div>` : '<span></span>'}
            </div>
            <div style="font-family:Montserrat;font-weight:900;font-size:1.5rem;letter-spacing:4px;color:rgba(245,158,11,0.14);user-select:none;">MONOPOLY</div>
            <div></div>
          </div>
          <div class="mono-pawn-layer">${pawnsHtml}</div>
        </div>
        <div class="mono-hud-overlay">
          <div class="mono-hud-inner">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;">
              <span style="font-family:Montserrat;font-weight:900;color:#FBBF24;font-size:${compact ? '0.82rem' : '1.05rem'};text-shadow:0 2px 8px rgba(0,0,0,0.85);">${activeUnit ? `${activeUnit.token} ${esc(activeUnit.name)}` : 'MONOPOLY'}</span>
              <span class="hud-pill" style="padding:2px 8px;font-size:0.7rem;background:rgba(15,23,42,0.85);">${g.round}/${g.maxRounds}. kör</span>
              <span class="hud-pill" style="padding:2px 8px;font-size:0.7rem;border-color:#22C55E;background:rgba(15,23,42,0.85);">🅿️ ${fmtFt(g.freeParkingPot)}</span>
              ${!compact ? `<button type="button" id="mono-cam-toggle" class="btn btn-sm" style="padding:2px 8px;font-size:0.68rem;">${mono3dCamera ? '🎥 3D' : '📐 2D'}</button>` : ''}
            </div>
            <div style="display:flex;gap:14px;align-items:center;justify-content:center;padding:4px 0;">
              ${create3dDiceHtml(g.lastDice[0], isRolling)}${create3dDiceHtml(g.lastDice[1], isRolling)}
            </div>
            <div class="hud-pill hud-pill-gold" style="font-size:0.78rem;max-width:100%;white-space:normal;text-align:center;background:rgba(15,23,42,0.88);">${esc(g.message)}</div>
            ${cardModalHtml}
            ${centerActionHtml}
            ${inspectedSpace ? renderMonopolyDeedCard(inspectedSpace, g) : ''}
            ${!compact && g.log?.length ? `<div style="font-size:0.68rem;color:#E2E8F0;max-height:52px;overflow:hidden;width:100%;background:rgba(7,11,25,0.55);border-radius:8px;padding:4px 8px;">
              ${g.log.slice(0, 3).map(l => `<div>${esc(l)}</div>`).join('')}
            </div>` : ''}
          </div>
        </div>
      </div>
      ${!compact ? `<div style="display:flex;flex-direction:column;gap:8px;overflow-y:auto;min-height:0;">
        ${g.units.map(u => `<div class="glass-panel" style="padding:8px 10px;border-color:${u.id === g.turnUnitId ? '#FBBF24' : u.color};background:${u.id === g.turnUnitId ? 'rgba(245,158,11,0.16)' : 'rgba(15,23,42,0.75)'};opacity:${u.bankrupt ? 0.4 : 1};">
          <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:0.84rem;">
            <span>${u.token} ${esc(u.name)} ${u.inJail ? '🚔' : ''}${u.bankrupt ? '🏳️' : ''}</span>
            <span style="color:#22C55E;">${fmtFt(u.cash)}</span>
          </div>
          <div style="font-size:0.7rem;color:#94A3B8;display:flex;justify-content:space-between;margin-top:2px;">
            <span>Vagyon: ${fmtFt(u.worth)}</span>
            <span>🏡 ${g.spaces.filter(s => s.ownerId === u.id).length} telek</span>
          </div>
        </div>`).join('')}
        ${emit && p.myProps?.length ? `<div class="glass-panel" style="padding:8px 10px;display:flex;flex-direction:column;gap:6px;">
          <div style="font-size:0.76rem;font-weight:900;color:#38BDF8;">🏡 Ingatlanaim (${p.myProps.length})</div>
          ${p.myProps.map(s => {
            const canBuild = p.buildable?.some(b => b.index === s.index);
            const canSell = s.houses > 0;
            const canMort = s.houses === 0 && !s.mortgaged;
            const canUnmort = s.mortgaged;
            return `<div style="padding:5px 7px;border-radius:8px;background:rgba(255,255,255,0.05);border-left:4px solid ${GROUP_COLORS[s.group] || '#64748B'};font-size:0.74rem;">
              <div style="display:flex;justify-content:space-between;font-weight:800;">
                <span>${esc(s.name)} ${s.houses ? (s.houses === 5 ? '🏨' : '🏠'.repeat(s.houses)) : ''}</span>
                <span>${s.mortgaged ? '🏦' : fmtFt(s.price)}</span>
              </div>
              ${p.isMyTurn ? `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px;">
                ${canBuild ? `<button type="button" class="btn btn-sm btn-cyan mono-st-bld" data-idx="${s.index}" style="padding:2px 6px;font-size:0.68rem;">+🏠 (${fmtFt(s.houseCost)})</button>` : ''}
                ${canSell ? `<button type="button" class="btn btn-sm mono-st-sellh" data-idx="${s.index}" style="padding:2px 6px;font-size:0.68rem;">-🏠</button>` : ''}
                ${canMort ? `<button type="button" class="btn btn-sm mono-st-mort" data-idx="${s.index}" style="padding:2px 6px;font-size:0.68rem;">🏦 Jelzálog (+${fmtFt(Math.round(s.price * 0.5))})</button>` : ''}
                ${canUnmort ? `<button type="button" class="btn btn-sm btn-green mono-st-unmort" data-idx="${s.index}" style="padding:2px 6px;font-size:0.68rem;" ${p.myCash < Math.round(s.price * 0.55) ? 'disabled' : ''}>🔓 Kiváltás (${fmtFt(Math.round(s.price * 0.55))})</button>` : ''}
              </div>` : ''}
            </div>`;
          }).join('')}
        </div>` : ''}
      </div>` : ''}
    </div>`;

  // Step-by-step hopping animation for moving 3D pawns
  aliveUnits.forEach(u => {
    const prevPos = lastMonoPosMap[u.id];
    lastMonoPosMap[u.id] = u.pos;
    if (prevPos !== undefined && prevPos !== u.pos) {
      const pawnEl = el.querySelector(`.mono-pawn-3d[data-uid="${u.id}"]`);
      if (!pawnEl) return;
      const steps = (u.pos - prevPos + 28) % 28;
      const hopCount = Math.min(steps, 14);
      for (let s = 1; s <= hopCount; s++) {
        setTimeout(() => {
          const curSpace = s === hopCount ? u.pos : (prevPos + s) % 28;
          const grp = s === hopCount ? (posGroups[u.pos] || [u.id]) : [u.id];
          const slotIdx = s === hopCount ? Math.max(0, grp.indexOf(u.id)) : 0;
          const { x, y } = spacePercentPos(curSpace, slotIdx, grp.length);
          pawnEl.style.left = `${x}%`;
          pawnEl.style.top = `${y}%`;
          pawnEl.classList.remove('hop');
          void pawnEl.offsetWidth;
          pawnEl.classList.add('hop');
        }, s * 105);
      }
    }
  });

  el.querySelector('#mono-cam-toggle')?.addEventListener('click', () => {
    mono3dCamera = !mono3dCamera;
    renderMonopolyStage(el, state, compact, { emit });
  });

  el.querySelectorAll('.mono-cell-btn').forEach(b => b.onclick = () => {
    const idx = Number(b.dataset.sidx);
    selectedMonoSpaceIdx = selectedMonoSpaceIdx === idx ? null : idx;
    renderMonopolyStage(el, state, compact, { emit });
  });

  if (emit) {
    el.querySelector('#mono-st-roll')?.addEventListener('click', () => { vibrate(50); emit('game_action', { type: 'roll_dice' }); });
    el.querySelector('#mono-st-bail')?.addEventListener('click', () => emit('game_action', { type: 'pay_bail' }));
    el.querySelector('#mono-st-buy')?.addEventListener('click', () => emit('game_action', { type: 'buy_property' }));
    el.querySelector('#mono-st-auc')?.addEventListener('click', () => emit('game_action', { type: 'start_auction' }));
    el.querySelector('#mono-st-end')?.addEventListener('click', () => emit('game_action', { type: 'end_turn' }));
    el.querySelector('#mono-st-paydebt')?.addEventListener('click', () => emit('game_action', { type: 'pay_debt' }));
    el.querySelector('#mono-st-bankrupt')?.addEventListener('click', () => emit('game_action', { type: 'declare_bankruptcy' }));
    el.querySelectorAll('.mono-st-bid').forEach(b => b.onclick = () => emit('game_action', { type: 'auction_bid', inc: Number(b.dataset.inc) }));
    el.querySelectorAll('.mono-st-bld').forEach(b => b.onclick = () => emit('game_action', { type: 'build_house', spaceIdx: Number(b.dataset.idx) }));
    el.querySelectorAll('.mono-st-sellh').forEach(b => b.onclick = () => emit('game_action', { type: 'sell_house', spaceIdx: Number(b.dataset.idx) }));
    el.querySelectorAll('.mono-st-mort').forEach(b => b.onclick = () => emit('game_action', { type: 'mortgage_property', spaceIdx: Number(b.dataset.idx) }));
    el.querySelectorAll('.mono-st-unmort').forEach(b => b.onclick = () => emit('game_action', { type: 'unmortgage_property', spaceIdx: Number(b.dataset.idx) }));
  }
}

function renderMonopolyCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};
  const myUnit = p.myUnit || {};

  if (g.phase === 'AUCTION' && g.auction) {
    el.innerHTML = `<div class="glass-panel" style="padding:12px;border-color:#F59E0B;">
      <div style="font-weight:900;">🔨 ÁRVERÉS: ${esc(g.auction.spaceName)}</div>
      <div>Jelenlegi: <strong>${fmtFt(g.auction.highBid)}</strong> (${esc(g.auction.highBidderName)})</div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:8px;">
        <button class="btn btn-gold mono-bid" data-inc="2000">+2k</button>
        <button class="btn btn-gold mono-bid" data-inc="5000">+5k</button>
        <button class="btn btn-gold mono-bid" data-inc="10000">+10k</button>
      </div>
    </div>`;
    el.querySelectorAll('.mono-bid').forEach(b => b.onclick = () => emit('game_action', { type: 'auction_bid', inc: Number(b.dataset.inc) }));
    return;
  }

  let mainHtml = `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
    <span class="hud-pill hud-pill-gold">💰 ${fmtFt(p.myCash)}</span>
    ${p.landedSpace ? `<span class="hud-pill">📍 ${esc(p.landedSpace.name)}</span>` : ''}
  </div>`;

  if (g.currentCard) {
    mainHtml += `<div class="glass-panel" style="padding:8px 10px;border-color:#FBBF24;font-size:0.8rem;">
      <strong style="color:#FBBF24;">🃏 ${esc(g.currentCard.deckName || 'KÁRTYA')}:</strong> ${esc(g.currentCard.text)}
    </div>`;
  }

  if (p.isMyTurn && g.phase === 'ROLL') {
    if (myUnit.inJail) {
      mainHtml += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        ${myUnit.jailFreeCards > 0 ? `<button id="mono-bail" class="btn btn-green">🎟️ Szabadulókártya</button>` : `<button id="mono-bail" class="btn btn-cyan" ${p.myCash < 5000 ? 'disabled' : ''}>💸 Óvadék (5k)</button>`}
        <button id="mono-roll" class="btn btn-gold">🎲 Dupla próba</button>
      </div>`;
    } else {
      mainHtml += `<button id="mono-roll" class="btn btn-gold btn-lg">🎲 DOBJ A KOCKÁVAL!</button>`;
    }
  } else if (p.isMyTurn && g.phase === 'BUY_OR_AUCTION' && p.landedSpace) {
    mainHtml += `${renderMonopolyDeedCard(p.landedSpace, g)}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button id="mono-buy" class="btn btn-green" ${p.myCash < p.landedSpace.price ? 'disabled' : ''}>🏡 MEGVESZEM</button>
        <button id="mono-auc" class="btn btn-red">🔨 ÁRVERÉS</button>
      </div>`;
  } else if (p.isMyTurn && g.phase === 'DEBT' && myUnit.debt) {
    mainHtml += `<div class="glass-panel" style="padding:10px;border-color:#EF4444;">
      <div style="font-weight:900;color:#FCA5A5;">⚠️ Tartozás: ${fmtFt(myUnit.debt.amount)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;">
        <button id="mono-paydebt" class="btn btn-green" ${p.myCash < myUnit.debt.amount ? 'disabled' : ''}>💸 Rendezés</button>
        <button id="mono-bankrupt" class="btn btn-red">🏳️ Csőd</button>
      </div>
    </div>`;
  } else if (p.isMyTurn && g.phase === 'END_TURN') {
    mainHtml += `<button id="mono-end" class="btn ${g.rolledDouble ? 'btn-gold' : 'btn-green'} btn-lg">${g.rolledDouble ? '🎲 ÚJRADOBÁS (DUPLA!)' : '✅ KÖR VÉGE'}</button>`;
  } else {
    mainHtml += `<div style="color:#94A3B8;text-align:center;font-size:0.84rem;">${esc(g.message)}</div>`;
  }

  if (p.myProps?.length) {
    mainHtml += `<div style="font-size:0.78rem;font-weight:800;margin-top:4px;color:#38BDF8;">🏡 Telkeim (${p.myProps.length}):</div>
      <div style="display:flex;flex-direction:column;gap:5px;max-height:150px;overflow-y:auto;">
        ${p.myProps.map(s => `<div class="glass-panel" style="padding:6px 8px;border-left:4px solid ${GROUP_COLORS[s.group] || '#64748B'};font-size:0.75rem;display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
          <span><strong>${esc(s.name)}</strong> ${s.houses ? (s.houses === 5 ? '🏨' : '🏠'.repeat(s.houses)) : ''} ${s.mortgaged ? '🏦' : ''}</span>
          ${p.isMyTurn ? `<span style="display:flex;gap:4px;">
            ${p.buildable?.some(b => b.index === s.index) ? `<button class="btn btn-sm btn-cyan mono-bld" data-idx="${s.index}">+🏠</button>` : ''}
            ${s.houses > 0 ? `<button class="btn btn-sm mono-sellh" data-idx="${s.index}">-🏠</button>` : ''}
            ${s.houses === 0 && !s.mortgaged ? `<button class="btn btn-sm mono-mort" data-idx="${s.index}">🏦</button>` : ''}
            ${s.mortgaged ? `<button class="btn btn-sm btn-green mono-unmort" data-idx="${s.index}">🔓</button>` : ''}
          </span>` : ''}
        </div>`).join('')}
      </div>`;
  }

  el.innerHTML = mainHtml;
  el.querySelector('#mono-roll')?.addEventListener('click', () => { vibrate(50); emit('game_action', { type: 'roll_dice' }); });
  el.querySelector('#mono-bail')?.addEventListener('click', () => emit('game_action', { type: 'pay_bail' }));
  el.querySelector('#mono-buy')?.addEventListener('click', () => emit('game_action', { type: 'buy_property' }));
  el.querySelector('#mono-auc')?.addEventListener('click', () => emit('game_action', { type: 'start_auction' }));
  el.querySelector('#mono-end')?.addEventListener('click', () => emit('game_action', { type: 'end_turn' }));
  el.querySelector('#mono-paydebt')?.addEventListener('click', () => emit('game_action', { type: 'pay_debt' }));
  el.querySelector('#mono-bankrupt')?.addEventListener('click', () => emit('game_action', { type: 'declare_bankruptcy' }));
  el.querySelectorAll('.mono-bld').forEach(b => b.onclick = () => emit('game_action', { type: 'build_house', spaceIdx: Number(b.dataset.idx) }));
  el.querySelectorAll('.mono-sellh').forEach(b => b.onclick = () => emit('game_action', { type: 'sell_house', spaceIdx: Number(b.dataset.idx) }));
  el.querySelectorAll('.mono-mort').forEach(b => b.onclick = () => emit('game_action', { type: 'mortgage_property', spaceIdx: Number(b.dataset.idx) }));
  el.querySelectorAll('.mono-unmort').forEach(b => b.onclick = () => emit('game_action', { type: 'unmortgage_property', spaceIdx: Number(b.dataset.idx) }));
}

// ============================================================================
// 7. RÖMI RENDERER
// ============================================================================
let romiSelectedIds = new Set();
let romiSortMode = 'RANK';

function renderRomiStage(el, state, compact) {
  const g = state.game;
  const topCardHtml = g.topDiscard
    ? VectorGraphics.createPlayingCard(g.topDiscard.suit, g.topDiscard.rank)
    : '';

  el.innerHTML = `
    <div class="casino-felt">
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${g.seats.map(s => `<div class="hud-pill" style="border-color:${s.id === g.turnSeatId ? '#FBBF24' : s.color};">
            ${esc(s.name)} (${s.count} lap) ${s.hasOpened ? '✅' : ''}
          </div>`).join('')}
        </div>
        <div class="hud-pill hud-pill-gold">${esc(g.message)}</div>
      </div>

      <div style="display:flex;justify-content:center;align-items:center;gap:18px;">
        <div style="width:${compact ? '52px' : '74px'};">${VectorGraphics.createPlayingCard('', '', true)}<div style="text-align:center;font-size:0.7rem;">Pakli (${g.stockCount})</div></div>
        <div style="width:${compact ? '52px' : '74px'};">${topCardHtml}<div style="text-align:center;font-size:0.7rem;">Dobópakli</div></div>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;max-height:110px;overflow-y:auto;">
        ${g.tableMelds.map(m => `<div class="glass-panel" style="padding:4px 6px;display:flex;gap:2px;">
          ${m.cards.map(c => `<div style="width:${compact ? '28px' : '40px'};">${VectorGraphics.createPlayingCard(c.suit, c.rank)}</div>`).join('')}
        </div>`).join('') || '<div style="color:#86EFAC;font-size:0.8rem;">Még nincs lerakott sorozat az asztalon</div>'}
      </div>
    </div>`;
}

function renderRomiCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};
  const hand = (p.hand || []).slice().sort((a, b) => {
    if (romiSortMode === 'SUIT') return a.suit.localeCompare(b.suit) || a.rank.localeCompare(b.rank);
    const rv = r => r === 'JOKER' ? 99 : r === 'A' ? 14 : r === 'K' ? 13 : r === 'Q' ? 12 : r === 'J' ? 11 : Number(r);
    return rv(a.rank) - rv(b.rank);
  });

  const selPts = hand.filter(c => romiSelectedIds.has(c.id)).reduce((sum, c) => {
    if (c.isJoker) return sum + 10;
    if (c.rank === 'A') return sum + 11;
    if (['J', 'Q', 'K'].includes(c.rank)) return sum + 10;
    return sum + Number(c.rank || 0);
  }, 0);

  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
      <div style="display:flex;gap:6px;">
        <button id="romi-sort-suit" class="btn btn-sm">Szín szerint</button>
        <button id="romi-sort-rank" class="btn btn-sm">Érték szerint</button>
      </div>
      ${p.isMyTurn && g.phase === 'DRAW' ? `<div style="display:flex;gap:6px;">
        <button id="romi-draw-s" class="btn btn-sm btn-gold">🃏 Húzás pakliból</button>
        <button id="romi-draw-d" class="btn btn-sm btn-cyan">♻️ Felvétel dobóból</button>
      </div>` : ''}
    </div>

    <div class="card-fan">
      ${hand.map(c => `<button class="card-btn romi-card ${romiSelectedIds.has(c.id) ? 'selected' : ''}" data-id="${c.id}">
        ${VectorGraphics.createPlayingCard(c.suit, c.rank)}
      </button>`).join('')}
    </div>

    ${p.isMyTurn && g.phase === 'MELD_OR_DISCARD' ? `<div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button id="romi-meld" class="btn btn-sm btn-green" ${romiSelectedIds.size < 3 ? 'disabled' : ''}>✨ LERAKÁS (${romiSelectedIds.size} lap • ${selPts}${!p.hasOpened ? `/${g.openPoints || 51}` : ''} pt)</button>
      <button id="romi-disc" class="btn btn-sm btn-red" ${romiSelectedIds.size !== 1 ? 'disabled' : ''}>🗑️ KIDOBÁS</button>
    </div>` : `<div style="font-size:0.8rem;color:#94A3B8;text-align:center;">${p.hasOpened ? '✅ Már nyitottál' : `Első lerakás: min. ${g.openPoints || 51} pont`}</div>`}
    ${p.isMyTurn && g.phase === 'MELD_OR_DISCARD' && p.hasOpened && romiSelectedIds.size === 1 && g.tableMelds?.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:0.74rem;">
      <span style="color:#7DD3FC;font-weight:800;">➕ Rárakás sorozatra:</span>
      ${g.tableMelds.map(m => `<button type="button" class="btn btn-sm btn-cyan romi-layoff" data-mid="${m.id}">${m.cards.map(c => c.isJoker ? '★' : c.rank + c.suit).join(' ')}</button>`).join('')}
    </div>` : ''}`;

  el.querySelector('#romi-sort-suit').onclick = () => { romiSortMode = 'SUIT'; renderRomiCtrl(el, state, { emit }); };
  el.querySelector('#romi-sort-rank').onclick = () => { romiSortMode = 'RANK'; renderRomiCtrl(el, state, { emit }); };
  el.querySelector('#romi-draw-s')?.addEventListener('click', () => emit('game_action', { type: 'draw_stock' }));
  el.querySelector('#romi-draw-d')?.addEventListener('click', () => emit('game_action', { type: 'draw_discard' }));

  el.querySelectorAll('.romi-card').forEach(b => b.onclick = () => {
    const id = b.dataset.id;
    if (romiSelectedIds.has(id)) romiSelectedIds.delete(id); else romiSelectedIds.add(id);
    renderRomiCtrl(el, state, { emit });
  });

  el.querySelector('#romi-meld')?.addEventListener('click', () => {
    emit('game_action', { type: 'lay_meld', cardIds: Array.from(romiSelectedIds), allowAccumulate: true });
    romiSelectedIds.clear();
  });
  el.querySelector('#romi-disc')?.addEventListener('click', () => {
    const id = Array.from(romiSelectedIds)[0];
    emit('game_action', { type: 'discard', cardId: id });
    romiSelectedIds.clear();
  });
  el.querySelectorAll('.romi-layoff').forEach(b => b.onclick = () => {
    const cardId = Array.from(romiSelectedIds)[0];
    if (cardId) emit('game_action', { type: 'lay_off', cardId, meldId: b.dataset.mid });
    romiSelectedIds.clear();
  });
}

// ============================================================================
// 8. UNO RENDERER
// ============================================================================
const UNO_BG = {
  red: 'radial-gradient(circle,#991b1b,#450a0a)',
  blue: 'radial-gradient(circle,#1e40af,#0f172a)',
  green: 'radial-gradient(circle,#166534,#052e16)',
  yellow: 'radial-gradient(circle,#a16207,#422006)'
};

function renderUnoStage(el, state, compact) {
  const g = state.game;
  el.innerHTML = `
    <div style="height:100%;border-radius:18px;padding:12px;background:${UNO_BG[g.activeColor] || UNO_BG.blue};display:flex;flex-direction:column;justify-content:space-between;transition:background 0.4s;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <span class="hud-pill hud-pill-gold">${esc(g.message)}</span>
        <span class="hud-pill">${g.direction === 1 ? '↻ Óramutató szerint' : '↺ Visszafelé'} ${g.pendingDraw > 0 ? `• ⚡ +${g.pendingDraw}` : ''}</span>
      </div>

      <div style="display:flex;justify-content:center;align-items:center;gap:20px;position:relative;">
        <div class="card-flip-in" style="width:${compact ? '68px' : '118px'};filter:drop-shadow(0 12px 24px rgba(0,0,0,0.6));">
          ${VectorGraphics.createUnoCard(g.topCard.color, g.topCard.value)}
        </div>
        ${g.lastEffect ? `<div class="hud-pill" style="background:rgba(239,68,68,0.85);border-color:#FBBF24;font-size:1.1rem;font-weight:900;">⚡ ${esc(g.lastEffect)}</div>` : ''}
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
        ${g.seats.map(s => `<div class="hud-pill" style="border-color:${s.id === g.turnSeatId ? '#FBBF24' : 'rgba(255,255,255,0.2)'};${s.id === g.turnSeatId ? 'transform:scale(1.06);background:rgba(245,158,11,0.25);' : ''}">
          ${esc(s.name)} • <strong>${s.count} lap</strong>
        </div>`).join('')}
      </div>
    </div>`;
}

let unoChosenColor = 'red';
function renderUnoCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};
  const needColorPick = p.hand?.some(c => c.playable && c.color === 'wild');

  el.innerHTML = `
    <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;">
      ${p.isMyTurn ? `<button id="uno-draw" class="btn btn-sm btn-cyan">🃏 Húzás (${p.pendingDraw > 0 ? `+${p.pendingDraw}` : '1'})</button>` : `<span style="color:#94A3B8;font-size:0.82rem;">${esc(g.message)}</span>`}
      <div style="display:flex;gap:6px;">
        ${p.canSayUno ? `<button id="uno-say" class="btn btn-sm btn-gold">🔥 UNO!</button>` : ''}
        ${p.canCatchUno ? `<button id="uno-catch" class="btn btn-sm btn-red">🚨 LEBUKTATÁS!</button>` : ''}
      </div>
    </div>
    ${needColorPick ? `<div style="display:flex;gap:8px;align-items:center;font-size:0.75rem;">
      <span>Szín ha Jokert raksz:</span>
      ${['red', 'blue', 'green', 'yellow'].map(c => `<button class="color-dot uno-col" data-c="${c}" style="background:${c};width:24px;height:24px;${unoChosenColor === c ? 'outline:3px solid #fff;' : ''}"></button>`).join('')}
    </div>` : ''}
    <div class="card-fan">
      ${(p.hand || []).map(c => `<button class="card-btn uno-card-btn" data-id="${c.id}" data-wild="${c.color === 'wild' ? '1' : '0'}" ${!c.playable ? 'style="opacity:0.45;"' : ''}>
        ${VectorGraphics.createUnoCard(c.color, c.value)}
      </button>`).join('')}
    </div>`;

  el.querySelectorAll('.uno-col').forEach(b => b.onclick = () => {
    unoChosenColor = b.dataset.c;
    renderUnoCtrl(el, state, { emit });
  });
  el.querySelector('#uno-draw')?.addEventListener('click', () => emit('game_action', { type: 'draw_card' }));
  el.querySelector('#uno-say')?.addEventListener('click', () => emit('game_action', { type: 'say_uno' }));
  el.querySelector('#uno-catch')?.addEventListener('click', () => emit('game_action', { type: 'catch_uno' }));
  el.querySelectorAll('.uno-card-btn').forEach(b => b.onclick = () => {
    vibrate(35);
    emit('game_action', { type: 'play_card', cardId: b.dataset.id, chosenColor: unoChosenColor });
  });
}

// ============================================================================
// 9. TEXAS HOLD'EM PÓKER RENDERER
// ============================================================================
function renderPokerStage(el, state, compact) {
  const g = state.game;
  const commHtml = Array.from({ length: 5 }).map((_, i) => {
    const c = g.community[i];
    return `<div style="width:${compact ? '42px' : '72px'};">
      ${c ? VectorGraphics.createPlayingCard(c.suit, c.rank) : VectorGraphics.createPlayingCard('', '', true)}
    </div>`;
  }).join('');

  el.innerHTML = `
    <div class="casino-felt" style="border-radius:42px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="hud-pill hud-pill-gold">💰 KASSZA (POT): ${g.pot.toLocaleString('hu-HU')}</span>
        <span class="hud-pill">${esc(g.message)}</span>
      </div>

      <div style="display:flex;justify-content:center;gap:8px;align-items:center;">
        ${commHtml}
      </div>

      ${g.showdownInfo ? `<div class="glass-panel card-flip-in" style="padding:10px 16px;text-align:center;border:2px solid #FBBF24;background:rgba(15,23,42,0.92);">
        🏆 <strong style="color:#FBBF24;">${esc(g.showdownInfo.winnerName)}</strong> — ${esc(g.showdownInfo.handName)} (+${g.showdownInfo.pot.toLocaleString('hu-HU')} zseton)
      </div>` : ''}

      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
        ${g.seats.map(s => `<div class="glass-panel" style="padding:6px 10px;border-color:${s.id === g.turnSeatId ? '#22C55E' : 'rgba(255,255,255,0.18)'};opacity:${s.folded ? 0.35 : 1};">
          <div style="font-weight:800;font-size:0.8rem;">${s.isDealer ? 'Ⓓ ' : ''}${esc(s.name)}</div>
          <div style="font-size:0.75rem;color:#FBBF24;">🪙 ${s.chips.toLocaleString('hu-HU')} ${s.bet > 0 ? `(Tét: ${s.bet})` : ''}</div>
          ${s.hand ? `<div style="display:flex;gap:3px;margin-top:3px;">${s.hand.map(c => `<div style="width:28px;">${VectorGraphics.createPlayingCard(c.suit, c.rank)}</div>`).join('')}</div>` : ''}
        </div>`).join('')}
      </div>
    </div>`;
}

let pokerPeekOpen = false;
function renderPokerCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};
  const hand = p.hand || [];

  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
      <span class="hud-pill hud-pill-gold">🪙 Zsetonjaid: ${Number(p.chips || 0).toLocaleString('hu-HU')} • Pot: ${Number(g.pot || 0).toLocaleString('hu-HU')}</span>
      <button type="button" id="pk-toggle-peek" class="btn btn-sm">${pokerPeekOpen ? '🙈 Elrejtés' : '👁️ Lapok mutatása'}</button>
    </div>

    ${g.community?.length ? `<div style="display:flex;justify-content:center;gap:5px;">
      ${g.community.map(c => `<div style="width:36px;">${VectorGraphics.createPlayingCard(c.suit, c.rank)}</div>`).join('')}
    </div>` : ''}

    <div style="display:flex;justify-content:center;gap:14px;">
      ${hand.map(c => `<div class="peek-card-wrap ${pokerPeekOpen ? 'peeking' : ''}" id="pk-${c.rank}-${c.suit}">
        ${VectorGraphics.createPlayingCard(c.suit, c.rank)}
        <div class="peek-cover">${VectorGraphics.createPlayingCard('', '', true)}</div>
      </div>`).join('')}
    </div>

    ${p.isMyTurn ? `<div style="display:flex;flex-direction:column;gap:8px;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button id="pk-fold" class="btn btn-red">DOBÁS (Fold)</button>
        <button id="pk-call" class="btn btn-green">${p.toCall > 0 ? `TARTÁS (${p.toCall})` : 'PASSZ (Check)'}</button>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <input id="pk-slider" type="range" min="${p.minRaise}" max="${Math.max(p.minRaise, p.chips)}" step="100" value="${p.minRaise}" style="flex:1;" />
        <button id="pk-raise" class="btn btn-gold btn-sm">EMELÉS (${p.minRaise})</button>
      </div>
    </div>` : `<div style="text-align:center;color:#94A3B8;">${esc(g.message)}</div>`}`;

  el.querySelector('#pk-toggle-peek')?.addEventListener('click', () => {
    pokerPeekOpen = !pokerPeekOpen;
    renderPokerCtrl(el, state, { emit });
  });
  el.querySelectorAll('.peek-card-wrap').forEach(w => {
    const show = () => w.classList.add('peeking');
    const hide = () => { if (!pokerPeekOpen) w.classList.remove('peeking'); };
    w.addEventListener('mousedown', show);
    w.addEventListener('mouseup', hide);
    w.addEventListener('mouseleave', hide);
    w.addEventListener('touchstart', show, { passive: true });
    w.addEventListener('touchend', hide);
  });

  const slider = el.querySelector('#pk-slider');
  const raiseBtn = el.querySelector('#pk-raise');
  if (slider && raiseBtn) {
    slider.oninput = () => { raiseBtn.textContent = `EMELÉS (${slider.value})`; };
    raiseBtn.onclick = () => emit('game_action', { type: 'raise', amount: Number(slider.value) });
  }
  el.querySelector('#pk-fold')?.addEventListener('click', () => emit('game_action', { type: 'fold' }));
  el.querySelector('#pk-call')?.addEventListener('click', () => emit('game_action', { type: 'check_call' }));
}

export const boardCardRenderers = {
  monopoly: { renderStage: renderMonopolyStage, renderController: renderMonopolyCtrl },
  romi: { renderStage: renderRomiStage, renderController: renderRomiCtrl },
  uno: { renderStage: renderUnoStage, renderController: renderUnoCtrl },
  poker: { renderStage: renderPokerStage, renderController: renderPokerCtrl }
};
