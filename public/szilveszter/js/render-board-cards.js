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
// 6. MONOPOLY RENDERER
// ============================================================================
function renderMonopolyStage(el, state, compact, { emit } = {}) {
  const g = state.game;
  const p = state.privateState || {};
  const isRolling = g.diceRollTs && Date.now() - g.diceRollTs < 1200;
  const cells = g.spaces.map((sp, i) => {
    const { col, row } = spaceGridPos(i);
    const owner = sp.ownerId ? g.units.find(u => u.id === sp.ownerId) : null;
    const tokensHere = g.units.filter(u => !u.bankrupt && u.pos === i);
    const hdrColor = GROUP_COLORS[sp.group] || (sp.type === 'STATION' ? '#64748B' : 'transparent');
    const housesHtml = sp.houses > 0 ? (sp.houses === 5 ? '🏨' : '🏠'.repeat(sp.houses)) : '';

    return `<div class="mono-cell" style="grid-column:${col};grid-row:${row};${owner ? `border:2px solid ${owner.color};box-shadow:inset 0 0 8px ${owner.color}44;` : ''}">
      ${hdrColor !== 'transparent' ? `<div style="height:6px;background:${hdrColor};border-radius:3px;"></div>` : ''}
      <div style="font-weight:700;line-height:1.05;font-size:${compact ? '0.45rem' : '0.6rem'};">${esc(sp.name.split('(')[0].slice(0, 14))}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;font-size:${compact ? '0.62rem' : '0.86rem'};">
        <span>${tokensHere.map(t => t.token).join('')}</span>
        <span style="font-size:0.58rem;">${housesHtml}</span>
      </div>
    </div>`;
  }).join('');

  let centerActionHtml = '';
  if (emit) {
    if (g.phase === 'AUCTION' && g.auction) {
      centerActionHtml = `<div class="glass-panel" style="padding:8px 12px;border-color:#F59E0B;width:100%;">
        <div style="font-weight:900;color:#FBBF24;">🔨 ÁRVERÉS: ${esc(g.auction.spaceName)} — ${fmtFt(g.auction.highBid)}</div>
        <div style="font-size:0.75rem;color:#CBD5E1;margin-bottom:6px;">Vezet: ${esc(g.auction.highBidderName)}</div>
        <div style="display:flex;gap:8px;justify-content:center;">
          <button type="button" class="btn btn-sm btn-gold mono-st-bid" data-inc="2000">+2.000 Ft</button>
          <button type="button" class="btn btn-sm btn-gold mono-st-bid" data-inc="5000">+5.000 Ft</button>
        </div>
      </div>`;
    } else if (p.isMyTurn && g.phase === 'ROLL') {
      centerActionHtml = `<button type="button" id="mono-st-roll" class="btn btn-gold btn-lg">🎲 DOBJ A KOCKÁVAL!</button>`;
    } else if (p.isMyTurn && g.phase === 'BUY_OR_AUCTION' && p.landedSpace) {
      centerActionHtml = `<div class="glass-panel" style="padding:8px 12px;border-color:#22C55E;width:100%;">
        <div style="font-weight:900;">${esc(p.landedSpace.name)} — ${fmtFt(p.landedSpace.price)}</div>
        <div style="display:flex;gap:8px;justify-content:center;margin-top:6px;">
          <button type="button" id="mono-st-buy" class="btn btn-sm btn-green" ${p.myCash < p.landedSpace.price ? 'disabled' : ''}>🏡 MEGVESZEM</button>
          <button type="button" id="mono-st-auc" class="btn btn-sm btn-red">🔨 ÁRVERÉS</button>
        </div>
      </div>`;
    }
  }

  el.innerHTML = `
    <div class="casino-room-bg" style="display:grid;grid-template-columns:${compact ? '1fr' : '1fr 240px'};gap:10px;min-height:0;position:relative;">
      <div class="mono-board">
        ${cells}
        <div class="mono-center">
          <div style="font-family:Montserrat;font-weight:900;color:#FBBF24;font-size:${compact ? '0.88rem' : '1.25rem'};">🥂 SZILVESZTERI MONOPOLY</div>
          <div class="${isRolling ? 'dice-shake' : ''}" style="display:flex;gap:12px;align-items:center;">
            ${VectorGraphics.createDiceSvg(g.lastDice[0])}${VectorGraphics.createDiceSvg(g.lastDice[1])}
          </div>
          <div class="hud-pill hud-pill-gold">${esc(g.message)}</div>
          ${centerActionHtml}
          ${g.currentCard ? `<div class="glass-panel card-flip-in" style="padding:6px 10px;border-color:#38BDF8;font-size:0.78rem;color:#7DD3FC;">🃏 ${esc(g.currentCard.text)}</div>` : ''}
          ${!compact ? `<div style="font-size:0.72rem;color:#CBD5E1;max-height:72px;overflow:hidden;">
            ${g.log.slice(0, 3).map(l => `<div>${esc(l)}</div>`).join('')}
          </div>` : ''}
        </div>
      </div>
      ${!compact ? `<div style="display:flex;flex-direction:column;gap:6px;overflow-y:auto;">
        ${g.units.map(u => `<div class="glass-panel" style="padding:8px;border-color:${u.id === g.turnUnitId ? '#FBBF24' : u.color};background:${u.id === g.turnUnitId ? 'rgba(245,158,11,0.16)' : 'rgba(255,255,255,0.05)'};">
          <div style="font-weight:800;">${u.token} ${esc(u.name)}</div>
          <div style="font-size:0.8rem;color:#22C55E;">Készpénz: ${fmtFt(u.cash)}</div>
          <div style="font-size:0.72rem;color:#94A3B8;">Összvagyon: ${fmtFt(u.worth)}</div>
        </div>`).join('')}
        ${emit && p.isMyTurn && p.buildable?.length ? `<div class="glass-panel" style="padding:8px;">
          <div style="font-size:0.75rem;font-weight:800;color:#38BDF8;margin-bottom:4px;">🏠 Építés:</div>
          <div style="display:flex;flex-direction:column;gap:4px;">
            ${p.buildable.map(s => `<button type="button" class="btn btn-sm btn-cyan mono-st-bld" data-idx="${s.index}">+🏠 ${esc(s.name)} (${fmtFt(s.houseCost)})</button>`).join('')}
          </div>
        </div>` : ''}
      </div>` : ''}
    </div>`;

  if (emit) {
    el.querySelector('#mono-st-roll')?.addEventListener('click', () => { vibrate(50); emit('game_action', { type: 'roll_dice' }); });
    el.querySelector('#mono-st-buy')?.addEventListener('click', () => emit('game_action', { type: 'buy_property' }));
    el.querySelector('#mono-st-auc')?.addEventListener('click', () => emit('game_action', { type: 'start_auction' }));
    el.querySelectorAll('.mono-st-bid').forEach(b => b.onclick = () => emit('game_action', { type: 'auction_bid', inc: Number(b.dataset.inc) }));
    el.querySelectorAll('.mono-st-bld').forEach(b => b.onclick = () => emit('game_action', { type: 'build_house', spaceIdx: Number(b.dataset.idx) }));
  }
}

function renderMonopolyCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};

  if (g.phase === 'AUCTION' && g.auction) {
    el.innerHTML = `<div class="glass-panel" style="padding:12px;border-color:#F59E0B;">
      <div style="font-weight:900;">🔨 ÁRVERÉS: ${esc(g.auction.spaceName)}</div>
      <div>Jelenlegi: <strong>${fmtFt(g.auction.highBid)}</strong> (${esc(g.auction.highBidderName)})</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
        <button class="btn btn-gold mono-bid" data-inc="2000">+2.000 Ft</button>
        <button class="btn btn-gold mono-bid" data-inc="5000">+5.000 Ft</button>
      </div>
    </div>`;
    el.querySelectorAll('.mono-bid').forEach(b => b.onclick = () => emit('game_action', { type: 'auction_bid', inc: Number(b.dataset.inc) }));
    return;
  }

  let mainHtml = `<div class="hud-pill hud-pill-gold">Készpénz: ${fmtFt(p.myCash)}</div>`;
  if (p.isMyTurn && g.phase === 'ROLL') {
    mainHtml += `<button id="mono-roll" class="btn btn-gold btn-lg">🎲 DOBJ A KOCKÁVAL!</button>`;
  } else if (p.isMyTurn && g.phase === 'BUY_OR_AUCTION' && p.landedSpace) {
    mainHtml += `<div class="glass-panel" style="padding:10px;">
      <div style="font-weight:900;">${esc(p.landedSpace.name)} — ${fmtFt(p.landedSpace.price)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;">
        <button id="mono-buy" class="btn btn-green" ${p.myCash < p.landedSpace.price ? 'disabled' : ''}>🏡 MEGVESZEM</button>
        <button id="mono-auc" class="btn btn-red">🔨 ÁRVERÉS</button>
      </div>
    </div>`;
  } else {
    mainHtml += `<div style="color:#94A3B8;text-align:center;">${esc(g.message)}</div>`;
  }

  if (p.isMyTurn && p.buildable?.length) {
    mainHtml += `<div style="font-size:0.78rem;font-weight:800;margin-top:6px;">🏠 Építés (teljes színcsoport):</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        ${p.buildable.map(s => `<button class="btn btn-sm btn-cyan mono-bld" data-idx="${s.index}">+🏠 ${esc(s.name)} (${fmtFt(s.houseCost)})</button>`).join('')}
      </div>`;
  }

  el.innerHTML = mainHtml;
  el.querySelector('#mono-roll')?.addEventListener('click', () => { vibrate(50); emit('game_action', { type: 'roll_dice' }); });
  el.querySelector('#mono-buy')?.addEventListener('click', () => emit('game_action', { type: 'buy_property' }));
  el.querySelector('#mono-auc')?.addEventListener('click', () => emit('game_action', { type: 'start_auction' }));
  el.querySelectorAll('.mono-bld').forEach(b => b.onclick = () => emit('game_action', { type: 'build_house', spaceIdx: Number(b.dataset.idx) }));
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
      <button id="romi-meld" class="btn btn-sm btn-green" ${romiSelectedIds.size < 3 ? 'disabled' : ''}>✨ LERAKÁS (${romiSelectedIds.size} lap • ${selPts}${!p.hasOpened ? '/51' : ''} pt)</button>
      <button id="romi-disc" class="btn btn-sm btn-red" ${romiSelectedIds.size !== 1 ? 'disabled' : ''}>🗑️ KIDOBÁS</button>
    </div>` : `<div style="font-size:0.8rem;color:#94A3B8;text-align:center;">${p.hasOpened ? '✅ Már nyitottál' : 'Első lerakás: min. 51 pont'}</div>`}`;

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
    ${needColorPick ? `<div style="display:flex;gap:6px;align-items:center;font-size:0.75rem;">
      <span>Szín ha Jokert raksz:</span>
      ${['red', 'blue', 'green', 'yellow'].map(c => `<button class="color-dot uno-col" data-c="${c}" style="background:${c};width:22px;height:22px;"></button>`).join('')}
    </div>` : ''}
    <div class="card-fan">
      ${(p.hand || []).map(c => `<button class="card-btn uno-card-btn" data-id="${c.id}" data-wild="${c.color === 'wild' ? '1' : '0'}" ${!c.playable ? 'style="opacity:0.45;"' : ''}>
        ${VectorGraphics.createUnoCard(c.color, c.value)}
      </button>`).join('')}
    </div>`;

  let chosenColor = 'red';
  el.querySelectorAll('.uno-col').forEach(b => b.onclick = () => { chosenColor = b.dataset.c; });
  el.querySelector('#uno-draw')?.addEventListener('click', () => emit('game_action', { type: 'draw_card' }));
  el.querySelector('#uno-say')?.addEventListener('click', () => emit('game_action', { type: 'say_uno' }));
  el.querySelector('#uno-catch')?.addEventListener('click', () => emit('game_action', { type: 'catch_uno' }));
  el.querySelectorAll('.uno-card-btn').forEach(b => b.onclick = () => {
    vibrate(35);
    emit('game_action', { type: 'play_card', cardId: b.dataset.id, chosenColor });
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

function renderPokerCtrl(el, state, { emit }) {
  const p = state.privateState || {};
  const hand = p.hand || [];

  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="hud-pill hud-pill-gold">🪙 Zsetonjaid: ${Number(p.chips || 0).toLocaleString('hu-HU')}</span>
      <span style="font-size:0.75rem;color:#94A3B8;">Tartsd nyomva a lapot a leséshez!</span>
    </div>

    <div style="display:flex;justify-content:center;gap:14px;">
      ${hand.map(c => `<div class="peek-card-wrap" id="pk-${c.rank}-${c.suit}">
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
    </div>` : `<div style="text-align:center;color:#94A3B8;">Várakozás a többi játékosra...</div>`}`;

  el.querySelectorAll('.peek-card-wrap').forEach(w => {
    const show = () => w.classList.add('peeking');
    const hide = () => w.classList.remove('peeking');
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
