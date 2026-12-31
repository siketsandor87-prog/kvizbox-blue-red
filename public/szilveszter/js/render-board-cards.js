import { burstConfetti, burstSparks, esc, fmtFt, VectorGraphics, vibrate } from './fx.js';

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
let lastPokerShowdownTs = null;
let selectedMonoSpaceIdx = null;
let mono3dCamera = false;
let monoTradeCash = 20000;
let monoTradeSwapIdx = '';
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

function renderMonopolyActionBlock(g, p, activeUnit, myUnit, { isSidebar = false } = {}) {
  if (g.phase === 'GAME_OVER') {
    const ranked = g.units.slice().sort((a, b) => (b.worth || 0) - (a.worth || 0));
    return `<div class="stage-modal-card" style="padding:12px;width:100%;">
      <div style="font-family:Montserrat;font-weight:900;color:#FBBF24;font-size:1.05rem;">🏆 VÉGEREDMÉNY</div>
      ${ranked.map((u, idx) => `<div style="display:flex;justify-content:space-between;font-size:0.84rem;padding:4px 6px;border-radius:8px;background:rgba(255,255,255,0.06);">
        <span>${idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'} ${u.token} ${esc(u.name)}</span>
        <strong style="color:#22C55E;">${fmtFt(u.worth)}</strong>
      </div>`).join('')}
    </div>`;
  }

  let html = '';

  // Incoming trade offer banner for recipient
  if (p.tradeOffer && p.tradeOffer.toId === p.myUnitId) {
    const o = p.tradeOffer;
    const offerParts = [];
    if (o.offerSpaceName) offerParts.push(`🏡 ${esc(o.offerSpaceName)}`);
    if (o.offerCash > 0) offerParts.push(`💰 ${fmtFt(o.offerCash)}`);
    html += `<div class="glass-panel" style="padding:10px;border:2px solid #38BDF8;background:rgba(14,116,144,0.35);width:100%;">
      <div style="font-weight:900;color:#38BDF8;font-size:0.82rem;">🤝 AJÁNLAT (${esc(o.fromName)})</div>
      <div style="font-size:0.78rem;margin:4px 0;color:#F8FAFC;">Adja: <strong>${offerParts.join(' + ')}</strong><br/>Kéri: <strong>🏡 ${esc(o.reqSpaceName)}</strong></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px;">
        <button type="button" class="btn btn-sm btn-green mono-tr-acc">✅ Elfogadom</button>
        <button type="button" class="btn btn-sm btn-red mono-tr-dec">❌ Elutasítom</button>
      </div>
    </div>`;
  }

  if (g.phase === 'AUCTION' && g.auction) {
    const secLeft = Math.max(0, Math.ceil((g.auction.deadline - Date.now()) / 1000));
    html += `<div class="glass-panel" style="padding:10px 12px;border-color:#F59E0B;width:100%;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-weight:900;color:#FBBF24;font-size:0.86rem;">🔨 ÁRVERÉS</span>
        <span class="hud-pill" style="padding:2px 7px;font-size:0.7rem;">⏱️ ${secLeft}s</span>
      </div>
      <div style="font-weight:800;font-size:0.88rem;margin-top:3px;">${esc(g.auction.spaceName)} — <span style="color:#22C55E;">${fmtFt(g.auction.highBid)}</span></div>
      <div style="font-size:0.74rem;color:#CBD5E1;margin-bottom:6px;">Vezet: ${esc(g.auction.highBidderName)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
        <button type="button" class="btn btn-sm btn-gold mono-st-bid" data-inc="2000">+2k</button>
        <button type="button" class="btn btn-sm btn-gold mono-st-bid" data-inc="5000">+5k</button>
        <button type="button" class="btn btn-sm btn-gold mono-st-bid" data-inc="10000">+10k</button>
      </div>
    </div>`;
  } else if (p.isMyTurn && g.phase === 'CARD_CHOICE' && g.pendingChoice) {
    const c = g.pendingChoice;
    html += `<div class="glass-panel" style="padding:10px;border:2px solid #FBBF24;background:rgba(30,41,59,0.95);width:100%;">
      <div style="font-size:0.72rem;font-weight:900;color:#FBBF24;letter-spacing:0.6px;">🃏 ${esc(c.deckName)}</div>
      <div style="font-weight:800;font-size:0.84rem;margin:4px 0 8px;">${esc(c.text)}</div>
      <div class="mono-choice-grid" style="${isSidebar ? 'grid-template-columns:1fr;' : ''}">
        <button type="button" class="mono-choice-btn mono-ch-btn" data-ch="A">
          <strong style="color:#38BDF8;font-size:0.82rem;">${esc(c.optA.label)}</strong>
          <span style="font-size:0.72rem;color:#CBD5E1;">${esc(c.optA.desc)}</span>
        </button>
        <button type="button" class="mono-choice-btn mono-ch-btn" data-ch="B">
          <strong style="color:#FBBF24;font-size:0.82rem;">${esc(c.optB.label)}</strong>
          <span style="font-size:0.72rem;color:#CBD5E1;">${esc(c.optB.desc)}</span>
        </button>
      </div>
    </div>`;
  } else if (p.isMyTurn && g.phase === 'STATION_TRAVEL') {
    html += `<div class="glass-panel" style="padding:10px;border-color:#38BDF8;width:100%;">
      <div style="font-weight:900;color:#38BDF8;font-size:0.84rem;">🚂 EXPRESSZ ÁTSZÁLLÁS</div>
      <div style="font-size:0.74rem;color:#CBD5E1;margin:3px 0 7px;">Saját pályaudvarra léptél! Utazz át egy másikra vagy maradj:</div>
      <div style="display:flex;flex-direction:column;gap:5px;">
        ${(g.stationChoices || []).map(st => `<button type="button" class="btn btn-sm btn-cyan mono-st-go" data-idx="${st.index}">🚂 ${esc(st.name)}</button>`).join('')}
        <button type="button" class="btn btn-sm mono-st-stay">⏹️ Maradok itt</button>
      </div>
    </div>`;
  } else if (p.isMyTurn && g.phase === 'ROLL') {
    if (myUnit.inJail) {
      html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;">
        ${myUnit.jailFreeCards > 0 ? `<button type="button" class="btn btn-green mono-act-bail">🎟️ Szabadulókártya</button>` : `<button type="button" class="btn btn-cyan mono-act-bail" ${p.myCash < 5000 ? 'disabled' : ''}>💸 Óvadék (5k)</button>`}
        <button type="button" class="btn btn-gold mono-act-roll">🎲 Dupla (${myUnit.jailTurns || 0}/3)</button>
      </div>`;
    } else {
      html += `<button type="button" class="btn btn-gold btn-lg mono-act-roll" style="width:100%;">🎲 DOBJ A KOCKÁVAL!</button>`;
    }
  } else if (p.isMyTurn && g.phase === 'BUY_OR_AUCTION' && p.landedSpace) {
    html += `<div style="display:flex;flex-direction:column;gap:8px;width:100%;">
      ${renderMonopolyDeedCard(p.landedSpace, g)}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button type="button" class="btn btn-green mono-act-buy" ${p.myCash < p.landedSpace.price ? 'disabled' : ''}>🏡 MEGVESZEM</button>
        <button type="button" class="btn btn-red mono-act-auc">🔨 ÁRVERÉS</button>
      </div>
    </div>`;
  } else if (p.isMyTurn && g.phase === 'DEBT' && myUnit.debt) {
    html += `<div class="glass-panel" style="padding:10px;border-color:#EF4444;background:rgba(127,29,29,0.5);width:100%;">
      <div style="font-weight:900;color:#FCA5A5;">⚠️ TARTOZÁS: ${fmtFt(myUnit.debt.amount)} (${esc(myUnit.debt.label)})</div>
      <div style="font-size:0.74rem;color:#E2E8F0;margin:4px 0;">Adj el házat vagy jelzálogosíts telket alább!</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;">
        <button type="button" class="btn btn-sm btn-green mono-act-paydebt" ${p.myCash < myUnit.debt.amount ? 'disabled' : ''}>💸 Rendezés</button>
        <button type="button" class="btn btn-sm btn-red mono-act-bankrupt">🏳️ Csőd</button>
      </div>
    </div>`;
  } else if (p.isMyTurn && g.phase === 'END_TURN') {
    html += `<button type="button" class="btn ${g.rolledDouble ? 'btn-gold' : 'btn-green'} btn-lg mono-act-end" style="width:100%;">
      ${g.rolledDouble ? '🎲 ÚJRADOBÁS (DUPLA!)' : '✅ KÖR VÉGE'}
    </button>`;
  } else {
    html += `<div class="glass-panel" style="padding:8px 10px;text-align:center;color:#CBD5E1;font-size:0.8rem;width:100%;">
      ${activeUnit ? `${activeUnit.token} <strong>${esc(activeUnit.name)}</strong> köre folyamatban…` : esc(g.message)}
    </div>`;
  }
  return html;
}

function renderMonopolyInspectorAndTrade(sp, g, p) {
  if (!sp) return '';
  const owner = sp.ownerId ? g.units.find(u => u.id === sp.ownerId) : null;
  const canDeal = p.isMyTurn && owner && owner.id !== p.myUnitId && !owner.bankrupt && (sp.type === 'PROPERTY' || sp.type === 'STATION') && (sp.houses || 0) === 0;
  const myCleanProps = (p.myProps || []).filter(s => (s.houses || 0) === 0);
  const maxCash = Math.max(0, p.myCash || 0);
  const defaultOffer = Math.min(maxCash, Math.max(5000, Math.round((sp.price || 15000) * 1.15 / 1000) * 1000));
  if (monoTradeCash > maxCash) monoTradeCash = defaultOffer;

  let extra = '';
  if (canDeal) {
    extra = `<div class="glass-panel" style="padding:8px 10px;border-color:#38BDF8;width:100%;display:flex;flex-direction:column;gap:6px;">
      <div style="font-size:0.76rem;font-weight:900;color:#38BDF8;">🤝 Kivásárlás / Csereajánlat (${esc(owner.name)})</div>
      <div style="display:flex;justify-content:space-between;font-size:0.74rem;">
        <span>Készpénz ajánlat:</span>
        <strong id="mono-tr-cash-val" style="color:#FBBF24;">${fmtFt(monoTradeCash)}</strong>
      </div>
      <input id="mono-tr-cash" type="range" min="0" max="${maxCash}" step="1000" value="${monoTradeCash}" style="width:100%;accent-color:#F59E0B;" />
      ${myCleanProps.length ? `<select id="mono-tr-swap" style="width:100%;padding:5px 7px;border-radius:7px;background:#0F172A;color:#F8FAFC;border:1px solid #334155;font-size:0.74rem;">
        <option value="">Csak készpénzért (nincs csere-telek)</option>
        ${myCleanProps.map(mp => `<option value="${mp.index}" ${String(monoTradeSwapIdx) === String(mp.index) ? 'selected' : ''}>+ ${esc(mp.name)} (${fmtFt(mp.price)})</option>`).join('')}
      </select>` : ''}
      <button type="button" id="mono-tr-send" class="btn btn-sm btn-cyan" data-to="${owner.id}" data-req="${sp.index}" ${monoTradeCash <= 0 && !monoTradeSwapIdx ? 'disabled' : ''}>📨 Ajánlat küldése</button>
    </div>`;
  }
  return `<div style="display:flex;flex-direction:column;gap:6px;width:100%;">${renderMonopolyDeedCard(sp, g)}${extra}</div>`;
}

function renderMonopolyStandingsGrid(g) {
  const rankOrder = g.units
    .map(u => ({
      id: u.id,
      net: u.bankrupt ? -1 : u.cash + g.spaces.filter(s => s.ownerId === u.id).reduce((acc, s) => acc + (s.mortgaged ? Math.round(s.price / 2) : s.price) + (s.houses || 0) * (s.houseCost || 0), 0)
    }))
    .sort((a, b) => b.net - a.net);
  const rankById = {};
  rankOrder.forEach((r, idx) => { rankById[r.id] = idx + 1; });
  const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };

  return `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;">
    ${g.units.map(u => {
      const propCnt = g.spaces.filter(s => s.ownerId === u.id).length;
      const isTurn = u.id === g.turnUnitId;
      const rk = rankById[u.id] || 1;
      const rkLbl = medals[rk] || `#${rk}`;
      const net = rankOrder.find(r => r.id === u.id)?.net ?? u.cash;
      return `<div class="glass-panel" style="padding:6px 8px;border:${isTurn ? '2px solid #FBBF24' : `1.5px solid ${u.color}`};background:${isTurn ? 'rgba(245,158,11,0.18)' : 'rgba(15,23,42,0.82)'};opacity:${u.bankrupt ? 0.5 : 1};min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;font-weight:800;font-size:0.78rem;">
          <span style="display:flex;align-items:center;gap:4px;min-width:0;">
            <span>${rkLbl}</span>
            <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${u.color};border:1px solid #fff;flex:0 0 auto;"></span>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(u.name)}</span>
          </span>
          ${isTurn ? '<span style="background:#FBBF24;color:#451a03;font-size:0.62rem;font-weight:900;padding:1px 5px;border-radius:999px;flex:0 0 auto;">▶</span>' : ''}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:2px;font-size:0.74rem;">
          <span style="color:#fde68a;font-weight:800;">${u.bankrupt ? '💀 Csőd' : fmtFt(u.cash)}</span>
          <span style="color:#94A3B8;font-size:0.68rem;">🏡 ${propCnt} • 🏆 ${u.bankrupt ? '0' : fmtFt(net)}</span>
        </div>
      </div>`;
    }).join('')}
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
    const hdrColor = GROUP_COLORS[sp.group] || (sp.type === 'STATION' ? '#475569' : 'transparent');
    const housesHtml = create3dBuildingSvg(sp.houses);
    const isCorner = i === 0 || i === 7 || i === 14 || i === 21;
    const isSelected = selectedMonoSpaceIdx === i;
    const isActiveTile = activeUnit && activeUnit.pos === i && !activeUnit.bankrupt;

    return `<button type="button" class="mono-cell mono-cell-btn ${isCorner ? 'is-corner' : ''} ${isActiveTile ? 'is-active-tile' : ''}" data-sidx="${i}" style="grid-column:${col};grid-row:${row};cursor:pointer;text-align:left;${owner ? `border-color:${owner.color};box-shadow:inset 0 -4px 0 ${owner.color};` : ''}${isSelected ? 'outline:2.5px solid #0284c7;' : ''}${sp.mortgaged ? 'opacity:0.55;' : ''}">
      ${hdrColor !== 'transparent' ? `<div style="height:8px;background:${hdrColor};border-radius:3px;width:100%;box-shadow:inset 0 1px 0 rgba(255,255,255,0.35);"></div>` : ''}
      <div style="font-weight:900;line-height:1.05;font-size:${compact ? '0.45rem' : '0.58rem'};color:#0f172a;">
        ${isCorner ? monoCornerBadge(sp) : `${monoSpaceIcon(sp)} ${esc(sp.name.split('(')[0].slice(0, 14))}`}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;width:100%;min-height:13px;">
        <span style="display:flex;gap:1px;align-items:center;">${housesHtml}</span>
        <span style="font-size:0.56rem;font-weight:900;color:${owner ? owner.color : '#334155'};">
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

  // Build 3D floating pawn layer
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

  const inspectedSpace = selectedMonoSpaceIdx !== null ? g.spaces[selectedMonoSpaceIdx] : null;
  const cardModalHtml = g.currentCard && g.phase !== 'CARD_CHOICE' ? `<div class="glass-panel mono-card-flip-3d" style="padding:8px 12px;border:2px solid #FBBF24;background:rgba(15,23,42,0.94);max-width:340px;box-shadow:0 10px 24px rgba(0,0,0,0.65);">
    <div style="font-size:0.68rem;font-weight:900;color:#FBBF24;letter-spacing:1px;">🃏 ${esc(g.currentCard.deckName || 'KÁRTYA')}</div>
    <div style="font-weight:800;font-size:0.8rem;color:#F8FAFC;margin-top:2px;">${esc(g.currentCard.text)}</div>
  </div>` : '';

  const sidebarActionHtml = emit ? renderMonopolyActionBlock(g, p, activeUnit, myUnit, { isSidebar: true }) : '';
  const centerInlineAction = '';

  el.innerHTML = `
    <div class="casino-room-bg" style="display:grid;grid-template-columns:${compact ? '1fr' : '1fr 315px'};gap:12px;min-height:0;position:relative;">
      <div class="mono-3d-viewport">
        <div class="mono-board ${mono3dCamera && !compact ? 'is-3d' : ''}">
          ${cells}
          <div class="mono-center">
            <div style="display:flex;justify-content:space-between;width:100%;align-items:flex-start;">
              ${!compact ? `<div class="mono-deck-3d mono-deck-chance">❓ SZERENCSE</div>` : '<span></span>'}
              ${!compact ? `<div class="mono-deck-3d mono-deck-comm">🎁 BULIKASSZA</div>` : '<span></span>'}
            </div>
            <div class="mono-logo-crest">MONOPOLY</div>
            <div style="display:flex;gap:14px;align-items:center;justify-content:center;">
              ${create3dDiceHtml(g.lastDice[0], isRolling)}${create3dDiceHtml(g.lastDice[1], isRolling)}
            </div>
            <div style="background:rgba(15,23,42,0.88);color:#F8FAFC;padding:6px 12px;border-radius:999px;font-size:0.78rem;font-weight:800;border:1.5px solid #F59E0B;max-width:92%;box-shadow:0 4px 12px rgba(0,0,0,0.35);">${esc(g.message)}</div>
            ${cardModalHtml}
            ${centerInlineAction}
            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:center;">
              <span class="hud-pill" style="padding:2px 8px;font-size:0.7rem;background:rgba(15,23,42,0.88);">${g.round}/${g.maxRounds}. kör</span>
              <span class="hud-pill" style="padding:2px 8px;font-size:0.7rem;border-color:#22C55E;background:rgba(15,23,42,0.88);">🅿️ ${fmtFt(g.freeParkingPot)}</span>
              ${!compact ? `<button type="button" id="mono-cam-toggle" class="btn btn-sm" style="padding:2px 8px;font-size:0.68rem;">${mono3dCamera ? '📐 2D' : '🎥 3D'}</button>` : ''}
            </div>
          </div>
          <div class="mono-pawn-layer">${pawnsHtml}</div>
        </div>
      </div>
      ${!compact ? `<div class="mono-sidebar">
        ${sidebarActionHtml}
        ${inspectedSpace ? renderMonopolyInspectorAndTrade(inspectedSpace, g, p) : ''}
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${g.units.map(u => {
            const ownedCount = g.spaces.filter(s => s.ownerId === u.id).length;
            return `<div class="glass-panel" style="padding:7px 10px;border-color:${u.id === g.turnUnitId ? '#FBBF24' : u.color};background:${u.id === g.turnUnitId ? 'rgba(245,158,11,0.16)' : 'rgba(15,23,42,0.78)'};opacity:${u.bankrupt ? 0.4 : 1};">
              <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:0.84rem;">
                <span>${u.token} ${esc(u.name)} ${u.inJail ? '🚔' : ''}${u.bankrupt ? '🏳️' : ''}</span>
                <span style="color:#22C55E;">${fmtFt(u.cash)}</span>
              </div>
              <div style="font-size:0.7rem;color:#94A3B8;display:flex;justify-content:space-between;margin-top:2px;">
                <span>Vagyon: ${fmtFt(u.worth)}</span>
                <span>🏡 ${ownedCount} telek</span>
              </div>
            </div>`;
          }).join('')}
        </div>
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
                ${canMort ? `<button type="button" class="btn btn-sm mono-st-mort" data-idx="${s.index}" style="padding:2px 6px;font-size:0.68rem;">🏦 +${fmtFt(Math.round(s.price * 0.5))}</button>` : ''}
                ${canUnmort ? `<button type="button" class="btn btn-sm btn-green mono-st-unmort" data-idx="${s.index}" style="padding:2px 6px;font-size:0.68rem;" ${p.myCash < Math.round(s.price * 0.55) ? 'disabled' : ''}>🔓 ${fmtFt(Math.round(s.price * 0.55))}</button>` : ''}
              </div>` : ''}
            </div>`;
          }).join('')}
        </div>` : ''}
        ${g.log?.length ? `<div class="glass-panel" style="padding:7px 9px;font-size:0.68rem;color:#CBD5E1;display:flex;flex-direction:column;gap:2px;">
          <div style="font-weight:900;color:#94A3B8;font-size:0.66rem;">📜 ESEMÉNYEK</div>
          ${g.log.slice(0, 4).map(l => `<div>${esc(l)}</div>`).join('')}
        </div>` : ''}
      </div>` : `<div class="mono-mobile-panel" style="display:flex;flex-direction:column;gap:8px;padding:4px 2px;">
        ${emit ? renderMonopolyActionBlock(g, p, activeUnit, myUnit, { isSidebar: false }) : ''}
        ${inspectedSpace && emit ? renderMonopolyInspectorAndTrade(inspectedSpace, g, p) : ''}
        ${renderMonopolyStandingsGrid(g)}
        ${g.log?.length ? `<div style="padding:7px 9px;border-radius:8px;border:1px solid rgba(148,163,184,0.22);background:rgba(15,23,42,0.75);font-size:0.74rem;color:#E2E8F0;display:flex;flex-direction:column;gap:3px;">
          <div style="font-weight:800;color:#94A3B8;font-size:0.68rem;">📜 Legutóbbi események</div>
          ${g.log.slice(0, 3).map(l => `<div>${esc(l)}</div>`).join('')}
        </div>` : ''}
      </div>`}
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
    monoTradeSwapIdx = '';
    renderMonopolyStage(el, state, compact, { emit });
  });

  if (emit) {
    el.querySelectorAll('.mono-act-roll').forEach(b => b.onclick = () => { vibrate(50); emit('game_action', { type: 'roll_dice' }); });
    el.querySelectorAll('.mono-act-bail').forEach(b => b.onclick = () => emit('game_action', { type: 'pay_bail' }));
    el.querySelectorAll('.mono-act-buy').forEach(b => b.onclick = () => emit('game_action', { type: 'buy_property' }));
    el.querySelectorAll('.mono-act-auc').forEach(b => b.onclick = () => emit('game_action', { type: 'start_auction' }));
    el.querySelectorAll('.mono-act-end').forEach(b => b.onclick = () => emit('game_action', { type: 'end_turn' }));
    el.querySelectorAll('.mono-act-paydebt').forEach(b => b.onclick = () => emit('game_action', { type: 'pay_debt' }));
    el.querySelectorAll('.mono-act-bankrupt').forEach(b => b.onclick = () => emit('game_action', { type: 'declare_bankruptcy' }));
    el.querySelectorAll('.mono-ch-btn').forEach(b => b.onclick = () => emit('game_action', { type: 'resolve_card_choice', choice: b.dataset.ch }));
    el.querySelectorAll('.mono-st-go').forEach(b => b.onclick = () => emit('game_action', { type: 'station_travel', targetIdx: Number(b.dataset.idx) }));
    el.querySelectorAll('.mono-st-stay').forEach(b => b.onclick = () => emit('game_action', { type: 'station_travel', stay: true }));
    el.querySelectorAll('.mono-tr-acc').forEach(b => b.onclick = () => emit('game_action', { type: 'respond_trade', accept: true }));
    el.querySelectorAll('.mono-tr-dec').forEach(b => b.onclick = () => emit('game_action', { type: 'respond_trade', accept: false }));
    el.querySelectorAll('.mono-st-bid').forEach(b => b.onclick = () => emit('game_action', { type: 'auction_bid', inc: Number(b.dataset.inc) }));
    el.querySelectorAll('.mono-st-bld').forEach(b => b.onclick = () => emit('game_action', { type: 'build_house', spaceIdx: Number(b.dataset.idx) }));
    el.querySelectorAll('.mono-st-sellh').forEach(b => b.onclick = () => emit('game_action', { type: 'sell_house', spaceIdx: Number(b.dataset.idx) }));
    el.querySelectorAll('.mono-st-mort').forEach(b => b.onclick = () => emit('game_action', { type: 'mortgage_property', spaceIdx: Number(b.dataset.idx) }));
    el.querySelectorAll('.mono-st-unmort').forEach(b => b.onclick = () => emit('game_action', { type: 'unmortgage_property', spaceIdx: Number(b.dataset.idx) }));

    const cashInput = el.querySelector('#mono-tr-cash');
    const cashValEl = el.querySelector('#mono-tr-cash-val');
    const swapSel = el.querySelector('#mono-tr-swap');
    const sendBtn = el.querySelector('#mono-tr-send');
    if (cashInput) {
      cashInput.oninput = () => {
        monoTradeCash = Number(cashInput.value) || 0;
        if (cashValEl) cashValEl.textContent = fmtFt(monoTradeCash);
        if (sendBtn) sendBtn.disabled = monoTradeCash <= 0 && !monoTradeSwapIdx;
      };
    }
    if (swapSel) {
      swapSel.onchange = () => {
        monoTradeSwapIdx = swapSel.value;
        if (sendBtn) sendBtn.disabled = monoTradeCash <= 0 && !monoTradeSwapIdx;
      };
    }
    sendBtn?.addEventListener('click', () => {
      emit('game_action', {
        type: 'propose_trade',
        toId: sendBtn.dataset.to,
        reqSpaceIdx: Number(sendBtn.dataset.req),
        offerSpaceIdx: monoTradeSwapIdx !== '' ? Number(monoTradeSwapIdx) : null,
        offerCash: monoTradeCash
      });
    });
  }
}

function renderMonopolyCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};
  const activeUnit = g.units.find(u => u.id === g.turnUnitId) || g.units[0];
  const myUnit = p.myUnit || {};

  const standingsGrid = renderMonopolyStandingsGrid(g);

  let mainHtml = `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
    <span class="hud-pill hud-pill-gold">💰 ${fmtFt(p.myCash)}</span>
    ${p.landedSpace ? `<span class="hud-pill">📍 ${esc(p.landedSpace.name)}</span>` : ''}
  </div>${standingsGrid}`;

  if (g.currentCard && g.phase !== 'CARD_CHOICE') {
    mainHtml += `<div class="glass-panel" style="padding:8px 10px;border-color:#FBBF24;font-size:0.8rem;">
      <strong style="color:#FBBF24;">🃏 ${esc(g.currentCard.deckName || 'KÁRTYA')}:</strong> ${esc(g.currentCard.text)}
    </div>`;
  }

  mainHtml += renderMonopolyActionBlock(g, p, activeUnit, myUnit, { isSidebar: false });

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

  if (g.log?.length) {
    mainHtml += `<div style="margin-top:8px;padding:7px 9px;border-radius:8px;border:1px solid rgba(148,163,184,0.22);background:rgba(15,23,42,0.75);font-size:0.74rem;color:#E2E8F0;display:flex;flex-direction:column;gap:3px;">
      <div style="font-weight:800;color:#94A3B8;font-size:0.68rem;">📜 Legutóbbi események</div>
      ${g.log.slice(0, 3).map(l => `<div>${esc(l)}</div>`).join('')}
    </div>`;
  }

  el.innerHTML = mainHtml;
  el.querySelectorAll('.mono-act-roll').forEach(b => b.onclick = () => { vibrate(50); emit('game_action', { type: 'roll_dice' }); });
  el.querySelectorAll('.mono-act-bail').forEach(b => b.onclick = () => emit('game_action', { type: 'pay_bail' }));
  el.querySelectorAll('.mono-act-buy').forEach(b => b.onclick = () => emit('game_action', { type: 'buy_property' }));
  el.querySelectorAll('.mono-act-auc').forEach(b => b.onclick = () => emit('game_action', { type: 'start_auction' }));
  el.querySelectorAll('.mono-act-end').forEach(b => b.onclick = () => emit('game_action', { type: 'end_turn' }));
  el.querySelectorAll('.mono-act-paydebt').forEach(b => b.onclick = () => emit('game_action', { type: 'pay_debt' }));
  el.querySelectorAll('.mono-act-bankrupt').forEach(b => b.onclick = () => emit('game_action', { type: 'declare_bankruptcy' }));
  el.querySelectorAll('.mono-ch-btn').forEach(b => b.onclick = () => emit('game_action', { type: 'resolve_card_choice', choice: b.dataset.ch }));
  el.querySelectorAll('.mono-st-go').forEach(b => b.onclick = () => emit('game_action', { type: 'station_travel', targetIdx: Number(b.dataset.idx) }));
  el.querySelectorAll('.mono-st-stay').forEach(b => b.onclick = () => emit('game_action', { type: 'station_travel', stay: true }));
  el.querySelectorAll('.mono-tr-acc').forEach(b => b.onclick = () => emit('game_action', { type: 'respond_trade', accept: true }));
  el.querySelectorAll('.mono-tr-dec').forEach(b => b.onclick = () => emit('game_action', { type: 'respond_trade', accept: false }));
  el.querySelectorAll('.mono-st-bid').forEach(b => b.onclick = () => emit('game_action', { type: 'auction_bid', inc: Number(b.dataset.inc) }));
  el.querySelectorAll('.mono-bld').forEach(b => b.onclick = () => emit('game_action', { type: 'build_house', spaceIdx: Number(b.dataset.idx) }));
  el.querySelectorAll('.mono-sellh').forEach(b => b.onclick = () => emit('game_action', { type: 'sell_house', spaceIdx: Number(b.dataset.idx) }));
  el.querySelectorAll('.mono-mort').forEach(b => b.onclick = () => emit('game_action', { type: 'mortgage_property', spaceIdx: Number(b.dataset.idx) }));
  el.querySelectorAll('.mono-unmort').forEach(b => b.onclick = () => emit('game_action', { type: 'unmortgage_property', spaceIdx: Number(b.dataset.idx) }));
}

// ============================================================================
// 7. RÖMI RENDERER
// ============================================================================
let romiSelectedIds = new Set();
let romiSortMode = 'SMART';
let romiManualOrder = [];

const ROMI_SUIT_ORDER = { '♠': 0, '♥': 1, '♦': 2, '♣': 3, '': 4 };
function romiSuitOrd(s) {
  return ROMI_SUIT_ORDER[s] ?? 4;
}
function romiRankVal(c) {
  if (!c || c.isJoker || c.rank === 'JOKER') return 99;
  if (c.rank === 'A') return 14;
  if (c.rank === 'K') return 13;
  if (c.rank === 'Q') return 12;
  if (c.rank === 'J') return 11;
  return Number(c.rank) || 0;
}

function sortRomiHand(rawHand) {
  const cards = (rawHand || []).slice();
  if (romiSortMode === 'MANUAL') {
    const byId = new Map(cards.map(c => [c.id, c]));
    const ordered = [];
    const seen = new Set();
    for (const id of romiManualOrder) {
      if (byId.has(id)) {
        ordered.push(byId.get(id));
        seen.add(id);
      }
    }
    for (const c of cards) {
      if (!seen.has(c.id)) ordered.push(c);
    }
    romiManualOrder = ordered.map(c => c.id);
    return ordered;
  }

  if (romiSortMode === 'SUIT') {
    return cards.sort((a, b) => romiSuitOrd(a.suit) - romiSuitOrd(b.suit) || romiRankVal(a) - romiRankVal(b));
  }

  if (romiSortMode === 'RANK') {
    return cards.sort((a, b) => romiRankVal(a) - romiRankVal(b) || romiSuitOrd(a.suit) - romiSuitOrd(b.suit));
  }

  // SMART: extract runs (3+ consecutive same suit) and sets (3+ distinct suits same rank) first
  const remaining = new Map(cards.map(c => [c.id, c]));
  const grouped = [];
  const jokers = cards.filter(c => c.isJoker || c.rank === 'JOKER');
  jokers.forEach(j => remaining.delete(j.id));

  // 1. Same-suit runs (3+)
  for (const suit of ['♠', '♥', '♦', '♣']) {
    const suited = Array.from(remaining.values())
      .filter(c => c.suit === suit)
      .sort((a, b) => romiRankVal(a) - romiRankVal(b));
    let run = [];
    for (let i = 0; i < suited.length; i++) {
      const cur = suited[i];
      if (!run.length) { run.push(cur); continue; }
      const lastV = romiRankVal(run[run.length - 1]);
      const curV = romiRankVal(cur);
      if (curV === lastV + 1) run.push(cur);
      else if (curV !== lastV) {
        if (run.length >= 3) { run.forEach(x => { grouped.push(x); remaining.delete(x.id); }); }
        run = [cur];
      }
    }
    if (run.length >= 3) { run.forEach(x => { grouped.push(x); remaining.delete(x.id); }); }
  }

  // 2. Same-rank sets (3+ distinct suits)
  const byRank = new Map();
  for (const c of remaining.values()) {
    const rv = romiRankVal(c);
    if (!byRank.has(rv)) byRank.set(rv, []);
    byRank.get(rv).push(c);
  }
  for (const rv of Array.from(byRank.keys()).sort((a, b) => a - b)) {
    const list = byRank.get(rv);
    const seenSuits = new Set();
    const setCards = [];
    for (const c of list) {
      if (!seenSuits.has(c.suit)) { seenSuits.add(c.suit); setCards.push(c); }
    }
    if (setCards.length >= 3) {
      setCards.sort((a, b) => romiSuitOrd(a.suit) - romiSuitOrd(b.suit));
      setCards.forEach(x => { grouped.push(x); remaining.delete(x.id); });
    }
  }

  const leftovers = Array.from(remaining.values()).sort((a, b) => romiRankVal(a) - romiRankVal(b) || romiSuitOrd(a.suit) - romiSuitOrd(b.suit));
  return [...grouped, ...jokers, ...leftovers];
}

function renderRomiStage(el, state, compact) {
  const g = state.game;
  const topCardHtml = g.topDiscard
    ? VectorGraphics.createPlayingCard(g.topDiscard.suit, g.topDiscard.rank)
    : '';

  el.innerHTML = `
    <div class="casino-felt" style="border-radius:36px;border:10px solid #451a03;box-shadow:inset 0 0 60px rgba(0,0,0,0.65),0 14px 40px rgba(0,0,0,0.6);padding:14px 18px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
      <div class="pb-score-strip">
        ${g.seats.map(s => {
          const active = s.id === g.turnSeatId;
          return `<div class="pb-score-card ${active ? 'active' : ''}" style="border-color:${active ? '#FBBF24' : 'rgba(255,255,255,0.22)'};min-width:clamp(108px,12vw,165px);">
            <div class="pb-score-name">${active ? '▶ ' : ''}${esc(s.name)} ${s.hasOpened ? '✅' : ''}</div>
            <div class="pb-score-sub">🃏 ${s.count} lap</div>
            ${s.lastAction ? `<div style="margin-top:2px;font-size:0.74rem;padding:2px 8px;border-radius:999px;background:rgba(56,189,248,0.22);color:#7DD3FC;font-weight:800;">${esc(s.lastAction)}</div>` : ''}
          </div>`;
        }).join('')}
      </div>

      <div style="text-align:center;">
        <span class="hud-pill hud-pill-gold" style="font-size:0.88rem;">${esc(g.message)}</span>
      </div>

      <div style="display:flex;justify-content:center;align-items:center;gap:26px;">
        <div style="width:${compact ? '62px' : '90px'};filter:drop-shadow(0 8px 16px rgba(0,0,0,0.55));">${VectorGraphics.createPlayingCard('', '', true)}<div style="text-align:center;font-size:0.74rem;font-weight:800;margin-top:4px;color:#CBD5E1;">Pakli (${g.stockCount})</div></div>
        <div style="width:${compact ? '62px' : '90px'};filter:drop-shadow(0 8px 16px rgba(0,0,0,0.55));">${topCardHtml}<div style="text-align:center;font-size:0.74rem;font-weight:800;margin-top:4px;color:#FDE68A;">Dobópakli</div></div>
      </div>

      <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;max-height:115px;overflow-y:auto;">
        ${g.tableMelds.map(m => `<div class="glass-panel" style="padding:5px 8px;display:flex;gap:3px;background:rgba(15,23,42,0.55);">
          ${m.cards.map(c => `<div style="width:${compact ? '30px' : '44px'};">${VectorGraphics.createPlayingCard(c.suit, c.rank)}</div>`).join('')}
        </div>`).join('') || '<div style="color:#86EFAC;font-size:0.82rem;opacity:0.85;">Még nincs lerakott sorozat az asztalon</div>'}
      </div>
    </div>`;
}

function renderRomiCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};
  const rawIds = new Set((p.hand || []).map(c => c.id));
  for (const id of Array.from(romiSelectedIds)) {
    if (!rawIds.has(id)) romiSelectedIds.delete(id);
  }

  const hand = sortRomiHand(p.hand || []);

  const selPts = hand.filter(c => romiSelectedIds.has(c.id)).reduce((sum, c) => {
    if (c.isJoker) return sum + 10;
    if (c.rank === 'A') return sum + 11;
    if (['J', 'Q', 'K'].includes(c.rank)) return sum + 10;
    return sum + Number(c.rank || 0);
  }, 0);

  const canMoveSingle = romiSelectedIds.size === 1;
  const sortBtnCls = (mode) => `btn btn-sm ${romiSortMode === mode ? 'btn-gold' : ''}`;

  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
      <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
        <button id="romi-sort-smart" class="${sortBtnCls('SMART')}">✨ Sorozatok</button>
        <button id="romi-sort-suit" class="${sortBtnCls('SUIT')}">♠ Szín</button>
        <button id="romi-sort-rank" class="${sortBtnCls('RANK')}">🔢 Érték</button>
        <button id="romi-sort-manual" class="${sortBtnCls('MANUAL')}">✋ Saját</button>
        ${canMoveSingle ? `<button id="romi-move-left" class="btn btn-sm btn-cyan" title="Balra mozgatás">⬅️</button>
        <button id="romi-move-right" class="btn btn-sm btn-cyan" title="Jobbra mozgatás">➡️</button>` : ''}
      </div>
      ${p.isMyTurn && g.phase === 'DRAW' ? `<div style="display:flex;gap:6px;">
        <button id="romi-draw-s" class="btn btn-sm btn-gold">🃏 Húzás pakliból</button>
        <button id="romi-draw-d" class="btn btn-sm btn-cyan">♻️ Felvétel dobóból</button>
      </div>` : ''}
    </div>

    <div class="card-fan">
      ${hand.map(c => `<button draggable="true" class="card-btn romi-card ${romiSelectedIds.has(c.id) ? 'selected' : ''}" data-id="${c.id}">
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

  el.querySelector('#romi-sort-smart').onclick = () => { romiSortMode = 'SMART'; renderRomiCtrl(el, state, { emit }); };
  el.querySelector('#romi-sort-suit').onclick = () => { romiSortMode = 'SUIT'; renderRomiCtrl(el, state, { emit }); };
  el.querySelector('#romi-sort-rank').onclick = () => { romiSortMode = 'RANK'; renderRomiCtrl(el, state, { emit }); };
  el.querySelector('#romi-sort-manual').onclick = () => {
    if (romiSortMode !== 'MANUAL') romiManualOrder = hand.map(c => c.id);
    romiSortMode = 'MANUAL';
    renderRomiCtrl(el, state, { emit });
  };

  const shiftSelected = (dir) => {
    const id = Array.from(romiSelectedIds)[0];
    if (!id) return;
    if (romiSortMode !== 'MANUAL') romiManualOrder = hand.map(c => c.id);
    romiSortMode = 'MANUAL';
    const idx = romiManualOrder.indexOf(id);
    const tgt = idx + dir;
    if (idx >= 0 && tgt >= 0 && tgt < romiManualOrder.length) {
      [romiManualOrder[idx], romiManualOrder[tgt]] = [romiManualOrder[tgt], romiManualOrder[idx]];
      renderRomiCtrl(el, state, { emit });
    }
  };
  el.querySelector('#romi-move-left')?.addEventListener('click', () => shiftSelected(-1));
  el.querySelector('#romi-move-right')?.addEventListener('click', () => shiftSelected(1));

  el.querySelector('#romi-draw-s')?.addEventListener('click', () => emit('game_action', { type: 'draw_stock' }));
  el.querySelector('#romi-draw-d')?.addEventListener('click', () => emit('game_action', { type: 'draw_discard' }));

  let dragId = null;
  el.querySelectorAll('.romi-card').forEach(b => {
    b.onclick = () => {
      const id = b.dataset.id;
      if (romiSelectedIds.has(id)) romiSelectedIds.delete(id); else romiSelectedIds.add(id);
      renderRomiCtrl(el, state, { emit });
    };
    b.ondragstart = (ev) => {
      dragId = b.dataset.id;
      ev.dataTransfer?.setData('text/plain', dragId);
    };
    b.ondragover = (ev) => ev.preventDefault();
    b.ondrop = (ev) => {
      ev.preventDefault();
      const targetId = b.dataset.id;
      const srcId = dragId || ev.dataTransfer?.getData('text/plain');
      if (!srcId || !targetId || srcId === targetId) return;
      if (romiSortMode !== 'MANUAL') romiManualOrder = hand.map(c => c.id);
      romiSortMode = 'MANUAL';
      const fromIdx = romiManualOrder.indexOf(srcId);
      const toIdx = romiManualOrder.indexOf(targetId);
      if (fromIdx >= 0 && toIdx >= 0) {
        romiManualOrder.splice(fromIdx, 1);
        romiManualOrder.splice(toIdx, 0, srcId);
        renderRomiCtrl(el, state, { emit });
      }
    };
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
    <div style="height:100%;border-radius:28px;border:8px solid rgba(255,255,255,0.12);padding:14px 18px;background:${UNO_BG[g.activeColor] || UNO_BG.blue};display:flex;flex-direction:column;justify-content:space-between;transition:background 0.4s;box-shadow:inset 0 0 60px rgba(0,0,0,0.45);">
      <div class="pb-score-strip">
        ${g.seats.map(s => {
          const active = s.id === g.turnSeatId;
          return `<div class="pb-score-card ${active ? 'active' : ''}" style="border-color:${active ? '#FBBF24' : 'rgba(255,255,255,0.24)'};min-width:clamp(108px,12vw,165px);">
            <div class="pb-score-name">${active ? '▶ ' : ''}${esc(s.name)}</div>
            <div class="pb-score-sub">🃏 ${s.count} lap</div>
            ${s.lastAction ? `<div style="margin-top:2px;font-size:0.74rem;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,0.18);color:#FEF08A;font-weight:800;">${esc(s.lastAction)}</div>` : ''}
          </div>`;
        }).join('')}
      </div>

      <div style="display:flex;justify-content:center;align-items:center;gap:22px;position:relative;">
        <div class="card-flip-in" style="width:${compact ? '78px' : '130px'};filter:drop-shadow(0 14px 26px rgba(0,0,0,0.65));">
          ${VectorGraphics.createUnoCard(g.topCard.color, g.topCard.value)}
        </div>
        ${g.lastEffect ? `<div class="hud-pill" style="background:rgba(239,68,68,0.9);border-color:#FBBF24;font-size:1.15rem;font-weight:900;">⚡ ${esc(g.lastEffect)}</div>` : ''}
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <span class="hud-pill hud-pill-gold">${esc(g.message)}</span>
        <span class="hud-pill">${g.direction === 1 ? '↻ Óramutató szerint' : '↺ Visszafelé'} ${g.pendingDraw > 0 ? `• ⚡ +${g.pendingDraw}` : ''}</span>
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
// 9. TEXAS HOLD'EM PÓKER RENDERER (CASINO OVAL TABLE)
// ============================================================================
let pokerPeekOpen = true;

function chipStackHtml(amount, compact = false) {
  if (!amount || amount <= 0) return '';
  const chips = Math.min(4, Math.max(1, Math.ceil(amount / 300)));
  const colors = ['#EF4444', '#3B82F6', '#F59E0B', '#22C55E'];
  return `<div style="display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;background:rgba(2,6,23,0.85);border:1px solid rgba(251,191,36,0.65);box-shadow:0 4px 12px rgba(0,0,0,0.45);">
    <span style="display:inline-flex;flex-direction:column-reverse;gap:1px;">
      ${Array.from({ length: chips }).map((_, i) => `<span style="display:block;width:${compact ? 10 : 13}px;height:4px;border-radius:2px;background:${colors[i % colors.length]};border:1px solid rgba(255,255,255,0.65);"></span>`).join('')}
    </span>
    <strong style="font-size:${compact ? '0.72rem' : '0.82rem'};color:#FDE68A;">${amount.toLocaleString('hu-HU')}</strong>
  </div>`;
}

function getOpponentArcCoords(count, compact) {
  // Returns { leftPct, topPct, betX, betY } for opponents around top/sides of the oval
  if (count <= 0) return [];
  const rx = compact ? 37 : 41;
  const ry = compact ? 31 : 34;
  const cx = 50;
  const cy = compact ? 46 : 48;
  // Spread evenly from 195 deg (left) clockwise through 270 deg (top) to 345 deg (right)
  const startDeg = count === 1 ? 270 : count === 2 ? 220 : 192;
  const endDeg = count === 1 ? 270 : count === 2 ? 320 : 348;
  return Array.from({ length: count }).map((_, i) => {
    const deg = count === 1 ? 270 : startDeg + (i / (count - 1)) * (endDeg - startDeg);
    const rad = (deg * Math.PI) / 180;
    return {
      leftPct: cx + Math.cos(rad) * rx,
      topPct: cy + Math.sin(rad) * ry,
      betLeftPct: cx + Math.cos(rad) * (rx * 0.62),
      betTopPct: cy + Math.sin(rad) * (ry * 0.56)
    };
  });
}

function renderPokerStage(el, state, compact, { emit } = {}) {
  const g = state.game;
  const p = state.privateState || {};
  const myId = state.me?.id || null;
  const seats = g.seats || [];
  const myIdx = myId ? seats.findIndex(s => s.id === myId) : -1;
  const rotated = myIdx >= 0 ? [...seats.slice(myIdx), ...seats.slice(0, myIdx)] : seats;
  const mySeat = myIdx >= 0 ? rotated[0] : null;
  const opponents = myIdx >= 0 ? rotated.slice(1) : rotated;
  const oppCoords = getOpponentArcCoords(opponents.length, compact);

  const commHtml = Array.from({ length: 5 }).map((_, i) => {
    const c = g.community[i];
    return `<div style="width:${compact ? '52px' : '88px'};filter:drop-shadow(0 8px 16px rgba(0,0,0,0.55));transition:transform 0.2s;">
      ${c ? VectorGraphics.createPlayingCard(c.suit, c.rank) : `<div style="aspect-ratio:5/7;border-radius:10px;border:2px dashed rgba(255,255,255,0.14);background:rgba(0,0,0,0.18);"></div>`}
    </div>`;
  }).join('');

  const streetLabel = {
    PREFLOP: 'PREFLOP',
    FLOP: 'FLOP',
    TURN: 'TURN',
    RIVER: 'RIVER',
    SHOWDOWN: 'TERÍTÉS',
    GAME_OVER: 'VÉGE'
  }[g.phase] || g.phase;

  const opponentsHtml = opponents.map((s, idx) => {
    const pos = oppCoords[idx];
    const isWinner = g.phase === 'SHOWDOWN' && g.showdownInfo?.winnerId === s.id;
    const isTurn = s.id === g.turnSeatId && g.phase !== 'SHOWDOWN' && g.phase !== 'GAME_OVER';
    const badge = s.isDealer ? 'D' : s.isSB ? 'SB' : s.isBB ? 'BB' : '';
    const actColor = s.lastAction === 'DOBÁS' ? '#EF4444'
      : s.lastAction === 'ALL-IN' ? '#EC4899'
      : s.lastAction.startsWith('EMELÉS') ? '#F59E0B'
      : s.lastAction.startsWith('TARTÁS') ? '#22C55E'
      : '#38BDF8';
    return `
      <div style="position:absolute;left:${pos.leftPct}%;top:${pos.topPct}%;transform:translate(-50%,-50%);z-index:${isWinner ? 12 : 4};display:flex;flex-direction:column;align-items:center;gap:3px;min-width:${compact ? '92px' : '132px'};opacity:${s.folded ? 0.42 : 1};transition:all 0.25s;">
        <div style="display:flex;gap:3px;margin-bottom:-6px;z-index:1;">
          ${s.hand ? s.hand.map(c => `<div class="poker-showdown-card-deal" style="width:${compact ? '30px' : '42px'};filter:drop-shadow(0 4px 8px rgba(0,0,0,0.6));">${VectorGraphics.createPlayingCard(c.suit, c.rank)}</div>`).join('')
            : s.folded ? '' : `<div style="width:${compact ? '22px' : '30px'};transform:rotate(-8deg);">${VectorGraphics.createPlayingCard('', '', true)}</div><div style="width:${compact ? '22px' : '30px'};transform:rotate(8deg);margin-left:-8px;">${VectorGraphics.createPlayingCard('', '', true)}</div>`}
        </div>
        <div class="glass-panel ${isWinner ? 'poker-win-seat' : ''}" style="padding:${compact ? '6px 10px' : '8px 14px'};border-width:2px;border-color:${isWinner ? '#FBBF24' : (isTurn ? '#22C55E' : 'rgba(255,255,255,0.26)')};background:${isTurn ? 'rgba(22,101,52,0.94)' : 'rgba(7,11,25,0.94)'};${isTurn ? 'box-shadow:0 0 22px rgba(34,197,94,0.65);' : ''}text-align:center;width:100%;">
          <div style="display:flex;align-items:center;justify-content:center;gap:5px;font-weight:900;font-size:clamp(0.84rem,1.2vw,1.05rem);color:#FFFFFF;white-space:nowrap;">
            ${isWinner ? `<span style="background:#FBBF24;color:#0F172A;border-radius:999px;padding:0 6px;font-size:0.7rem;font-weight:900;">👑</span>` : (badge ? `<span style="background:#FBBF24;color:#0F172A;border-radius:999px;padding:0 6px;font-size:0.72rem;font-weight:900;">${badge}</span>` : '')}
            <span>${esc(s.name)}</span>
          </div>
          <div style="font-size:clamp(0.82rem,1.15vw,1rem);color:#FDE68A;font-weight:900;">🪙 ${s.chips.toLocaleString('hu-HU')}</div>
        </div>
        ${isWinner ? `<span style="padding:2px 8px;border-radius:999px;background:#FBBF24;color:#0F172A;font-weight:900;font-size:0.68rem;">🏆 NYERTES!</span>` : (s.lastAction ? `<span style="padding:2px 8px;border-radius:999px;background:${actColor};color:#0F172A;font-weight:900;font-size:0.68rem;letter-spacing:0.3px;box-shadow:0 2px 8px rgba(0,0,0,0.5);">${esc(s.lastAction)}</span>` : '')}
        ${isTurn ? `<span style="font-size:0.66rem;color:#86EFAC;font-weight:800;">⏳ Lép...</span>` : ''}
      </div>
      ${s.bet > 0 ? `<div style="position:absolute;left:${pos.betLeftPct}%;top:${pos.betTopPct}%;transform:translate(-50%,-50%);z-index:5;">${chipStackHtml(s.bet, compact)}</div>` : ''}
    `;
  }).join('');

  const myHand = p.hand || [];
  const hasActions = Boolean(emit && mySeat);
  const myTurn = Boolean(p.isMyTurn && emit);
  const maxRaise = Math.max(p.minRaise || 200, (mySeat?.bet || 0) + (p.chips || 0));
  const minRaise = Math.min(maxRaise, p.minRaise || 200);
  const halfPot = Math.min(maxRaise, Math.max(minRaise, (g.currentBet || 0) + Math.round((g.pot || 200) * 0.5 / 100) * 100));
  const fullPot = Math.min(maxRaise, Math.max(minRaise, (g.currentBet || 0) + Math.round((g.pot || 200) / 100) * 100));

  el.innerHTML = `
    <div style="height:100%;display:flex;flex-direction:column;gap:8px;padding:${compact ? '6px' : '10px 14px'};background:radial-gradient(circle at 50% 35%, #0f172a, #020617);border-radius:18px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <div style="display:flex;gap:6px;align-items:center;">
          <span class="hud-pill hud-pill-gold">💰 POT: ${g.pot.toLocaleString('hu-HU')}</span>
          <span class="hud-pill">${streetLabel} • ${g.handNumber || 1}${g.maxHands ? `/${g.maxHands}` : ''}. leosztás</span>
        </div>
        <span class="hud-pill" style="border-color:rgba(56,189,248,0.45);">${esc(g.message)}</span>
      </div>

      <div style="position:relative;flex:1;min-height:${compact ? '270px' : '370px'};border-radius:999px;background:radial-gradient(ellipse at center, #15803d 0%, #166534 55%, #052e16 100%);border:${compact ? '8px' : '14px'} solid #451a03;box-shadow:inset 0 0 0 3px rgba(251,191,36,0.45), inset 0 0 65px rgba(0,0,0,0.65), 0 18px 45px rgba(0,0,0,0.75);overflow:visible;">
        ${opponentsHtml}

        <div style="position:absolute;left:50%;top:${compact ? '53%' : '54%'};transform:translate(-50%,-50%);z-index:3;display:flex;flex-direction:column;align-items:center;gap:8px;width:92%;">
          ${g.pot > 0 ? `<div style="display:flex;align-items:center;gap:6px;">${chipStackHtml(g.pot, compact)}</div>` : ''}
          <div style="display:flex;justify-content:center;gap:${compact ? '5px' : '10px'};align-items:center;">
            ${commHtml}
          </div>
          ${g.showdownInfo ? (() => {
            const sd = g.showdownInfo;
            const winCards = (sd.winnerHand || []).map((c, idx) => `<div class="poker-showdown-card-deal" style="width:${compact ? '40px' : '54px'};animation-delay:${idx * 0.12}s;filter:drop-shadow(0 6px 14px rgba(0,0,0,0.75));">${VectorGraphics.createPlayingCard(c.suit, c.rank)}</div>`).join('');
            const others = (sd.participants || []).filter(pt => !pt.isWinner);
            return `<div class="poker-showdown-card">
              <div style="font-family:Montserrat;font-weight:900;font-size:${compact ? '1rem' : '1.25rem'};color:#FBBF24;letter-spacing:0.5px;">🏆 ${esc(sd.winnerName)} NYERT!</div>
              <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:6px 0;">
                <span class="hud-pill" style="background:rgba(245,158,11,0.25);border-color:#FBBF24;color:#FDE047;font-weight:900;">🔥 ${esc(sd.handName)}</span>
                <span class="hud-pill" style="background:rgba(34,197,94,0.25);border-color:#22C55E;color:#86EFAC;font-weight:900;">🪙 +${sd.pot.toLocaleString('hu-HU')} zseton</span>
              </div>
              ${winCards ? `<div style="display:flex;justify-content:center;gap:8px;margin:6px 0;">${winCards}</div>` : ''}
              ${others.length ? `<div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:6px;padding-top:6px;border-top:1px solid rgba(255,255,255,0.12);font-size:0.72rem;color:#CBD5E1;">
                ${others.map(o => `<span>${esc(o.name)}: <strong style="color:#F8FAFC;">${esc(o.handName)}</strong></span>`).join(' • ')}
              </div>` : ''}
            </div>`;
          })() : ''}
        </div>

        ${mySeat && mySeat.bet > 0 ? `<div style="position:absolute;left:50%;bottom:${compact ? '10%' : '11%'};transform:translateX(-50%);z-index:5;">${chipStackHtml(mySeat.bet, compact)}</div>` : ''}
      </div>

      ${hasActions ? `
        <div class="glass-panel" style="padding:${compact ? '8px 10px' : '10px 16px'};border-color:${myTurn ? '#22C55E' : 'rgba(255,255,255,0.16)'};background:rgba(15,23,42,0.92);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="display:flex;gap:8px;">
              ${myHand.map(c => `<div class="peek-card-wrap ${pokerPeekOpen ? 'peeking' : ''}" style="width:${compact ? '60px' : '82px'};height:${compact ? '84px' : '114px'};">
                ${VectorGraphics.createPlayingCard(c.suit, c.rank)}
                <div class="peek-cover">${VectorGraphics.createPlayingCard('', '', true)}</div>
              </div>`).join('')}
            </div>
            <div style="display:flex;flex-direction:column;gap:4px;">
              <div style="font-weight:900;font-size:0.95rem;">${mySeat.isDealer ? 'Ⓓ ' : ''}${esc(mySeat.name)}</div>
              <div style="font-weight:900;color:#FDE68A;font-size:1rem;">🪙 ${Number(p.chips || 0).toLocaleString('hu-HU')}</div>
              ${mySeat.lastAction ? `<span style="font-size:0.72rem;color:#7DD3FC;font-weight:800;">${esc(mySeat.lastAction)}</span>` : ''}
              <button type="button" id="pk-stage-peek" class="btn btn-sm" style="padding:3px 9px;font-size:0.72rem;">${pokerPeekOpen ? '🙈 Elrejt' : '👁️ Mutat'}</button>
            </div>
          </div>

          ${myTurn ? `
            <div style="flex:1;min-width:${compact ? '100%' : '360px'};display:flex;flex-direction:column;gap:7px;">
              <div style="display:grid;grid-template-columns:1fr 1.2fr;gap:8px;">
                <button id="pk-fold" class="btn btn-red" style="padding:11px;">❌ DOBÁS</button>
                <button id="pk-call" class="btn btn-green" style="padding:11px;">${p.toCall > 0 ? `🪙 TARTÁS (${p.toCall.toLocaleString('hu-HU')})` : '✋ PASSZ (Check)'}</button>
              </div>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm pk-preset" data-amt="${halfPot}">½ POT</button>
                <button type="button" class="btn btn-sm pk-preset" data-amt="${fullPot}">POT</button>
                <button type="button" class="btn btn-sm pk-preset" data-amt="${maxRaise}">ALL-IN</button>
                <input id="pk-slider" type="range" min="${minRaise}" max="${maxRaise}" step="100" value="${minRaise}" style="flex:1;min-width:100px;" />
                <button id="pk-raise" class="btn btn-gold btn-sm" style="padding:8px 14px;">⬆️ EMELÉS (${minRaise.toLocaleString('hu-HU')})</button>
              </div>
            </div>
          ` : `<div style="flex:1;text-align:center;color:#94A3B8;font-weight:800;">${esc(g.message)}</div>`}
        </div>
      ` : `
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
          <span class="hud-pill hud-pill-gold">Vakok: ${g.smallBlind || 100}/${g.bigBlind || 200}</span>
        </div>
      `}
    </div>`;

  el.querySelector('#pk-stage-peek')?.addEventListener('click', () => {
    pokerPeekOpen = !pokerPeekOpen;
    renderPokerStage(el, state, compact, { emit });
  });
  const slider = el.querySelector('#pk-slider');
  const raiseBtn = el.querySelector('#pk-raise');
  if (slider && raiseBtn) {
    slider.oninput = () => { raiseBtn.textContent = `⬆️ EMELÉS (${Number(slider.value).toLocaleString('hu-HU')})`; };
    el.querySelectorAll('.pk-preset').forEach(b => {
      b.onclick = () => {
        slider.value = b.dataset.amt;
        raiseBtn.textContent = `⬆️ EMELÉS (${Number(slider.value).toLocaleString('hu-HU')})`;
      };
    });
    raiseBtn.onclick = () => emit('game_action', { type: 'raise', amount: Number(slider.value) });
  }
  el.querySelector('#pk-fold')?.addEventListener('click', () => emit('game_action', { type: 'fold' }));
  el.querySelector('#pk-call')?.addEventListener('click', () => emit('game_action', { type: 'check_call' }));

  if (g.phase === 'SHOWDOWN' && g.showdownInfo && g.showdownInfo.ts && g.showdownInfo.ts !== lastPokerShowdownTs) {
    lastPokerShowdownTs = g.showdownInfo.ts;
    burstConfetti(45);
    burstSparks(0.5, 0.42, '#FBBF24', 26);
  }
}

function renderPokerCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};
  const hand = p.hand || [];
  const maxRaise = Math.max(p.minRaise || 200, p.chips || 200);
  const minRaise = Math.min(maxRaise, p.minRaise || 200);

  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
      <span class="hud-pill hud-pill-gold">🪙 Zsetonjaid: ${Number(p.chips || 0).toLocaleString('hu-HU')} • Pot: ${Number(g.pot || 0).toLocaleString('hu-HU')}</span>
      <button type="button" id="pk-toggle-peek" class="btn btn-sm">${pokerPeekOpen ? '🙈 Elrejtés' : '👁️ Lapok mutatása'}</button>
    </div>

    <div style="display:flex;justify-content:center;gap:14px;">
      ${hand.map(c => `<div class="peek-card-wrap ${pokerPeekOpen ? 'peeking' : ''}" id="pk-${c.rank}-${c.suit}" style="width:80px;height:112px;">
        ${VectorGraphics.createPlayingCard(c.suit, c.rank)}
        <div class="peek-cover">${VectorGraphics.createPlayingCard('', '', true)}</div>
      </div>`).join('')}
    </div>

    ${g.phase === 'SHOWDOWN' && g.showdownInfo ? `<div class="glass-panel" style="padding:10px;border:2px solid #FBBF24;background:rgba(15,23,42,0.92);text-align:center;">
      <div style="font-weight:900;color:#FBBF24;">🏆 ${esc(g.showdownInfo.winnerName)} NYERT!</div>
      <div style="font-size:0.84rem;color:#F8FAFC;margin-top:2px;">🔥 ${esc(g.showdownInfo.handName)} • 🪙 +${g.showdownInfo.pot.toLocaleString('hu-HU')}</div>
    </div>` : (p.isMyTurn ? `<div style="display:flex;flex-direction:column;gap:8px;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button id="pk-fold" class="btn btn-red">❌ DOBÁS</button>
        <button id="pk-call" class="btn btn-green">${p.toCall > 0 ? `🪙 TARTÁS (${p.toCall})` : '✋ PASSZ (Check)'}</button>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <input id="pk-slider" type="range" min="${minRaise}" max="${maxRaise}" step="100" value="${minRaise}" style="flex:1;" />
        <button id="pk-raise" class="btn btn-gold btn-sm">⬆️ EMELÉS (${minRaise})</button>
      </div>
    </div>` : `<div style="text-align:center;color:#94A3B8;">${esc(g.message)}</div>`)}`;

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
    slider.oninput = () => { raiseBtn.textContent = `⬆️ EMELÉS (${slider.value})`; };
    raiseBtn.onclick = () => emit('game_action', { type: 'raise', amount: Number(slider.value) });
  }
  el.querySelector('#pk-fold')?.addEventListener('click', () => emit('game_action', { type: 'fold' }));
  el.querySelector('#pk-call')?.addEventListener('click', () => emit('game_action', { type: 'check_call' }));

  if (g.phase === 'SHOWDOWN' && g.showdownInfo && g.showdownInfo.ts && g.showdownInfo.ts !== lastPokerShowdownTs) {
    lastPokerShowdownTs = g.showdownInfo.ts;
    burstConfetti(45);
    burstSparks(0.5, 0.42, '#FBBF24', 26);
  }
}

export const boardCardRenderers = {
  monopoly: { renderStage: renderMonopolyStage, renderController: renderMonopolyCtrl },
  romi: { renderStage: renderRomiStage, renderController: renderRomiCtrl },
  uno: { renderStage: renderUnoStage, renderController: renderUnoCtrl },
  poker: { renderStage: renderPokerStage, renderController: renderPokerCtrl }
};
