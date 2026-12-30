import { esc, vibrate } from './fx.js';

let ezHelpOpen = false;
let ezPortfolioOpen = false;
let ezHoveredTileId = null;
const ezAnimPos = {};
const ezHopQueue = {};
let ezLastMoveSeq = -1;
let ezRafId = null;

const MW = 1600;
const MH = 760;

let ezBoardImg = null;
let ezBoardImgReady = false;
function getBoardImage() {
  if (!ezBoardImg) {
    ezBoardImg = new Image();
    ezBoardImg.onload = () => { ezBoardImgReady = true; };
    ezBoardImg.src = '/szilveszter/assets/ezust_to_board.jpg';
  }
  return ezBoardImg;
}

const KIND_CARD_STYLE = {
  hunt: {
    title: 'VADÁSZATI ENGEDÉLY',
    bg: '#f3e69b',
    border: '#5a4a18',
    accent: '#4a3d10',
    badgeBg: '#5a4a18',
    badgeFg: '#fef3c7',
    icon: '🦌'
  },
  fish: {
    title: 'HALÁSZATI ENGEDÉLY',
    bg: '#d7ecf8',
    border: '#1d4ed8',
    accent: '#1e3a8a',
    badgeBg: '#1d4ed8',
    badgeFg: '#eff6ff',
    icon: '🐟'
  },
  mine: {
    title: 'BÁNYÁSZATI ENGEDÉLY',
    bg: '#eed8b4',
    border: '#991b1b',
    accent: '#7f1d1d',
    badgeBg: '#991b1b',
    badgeFg: '#fef2f2',
    icon: '⛏️'
  }
};

function sepiaArtSvg(art) {
  const stroke = '#5c3317';
  const fill = '#e7d2aa';
  const paths = {
    mine: `<path d="M18 58 L36 16 L54 58 M24 42 H48 M36 16 V58 M10 58 H70 M56 48 L66 38 M63 35 L69 41" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round"/><rect x="14" y="46" width="16" height="10" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`,
    horse: `<path d="M18 56 L22 36 L34 32 L46 22 L54 24 L50 32 L58 38 L56 56 M24 42 H48 M30 34 L34 22 L40 24" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="51" cy="26" r="1.5" fill="${stroke}"/>`,
    bandit: `<path d="M18 32 H62 M26 32 L30 18 H50 L54 32" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/><path d="M26 42 C26 52 54 52 54 42 L50 36 H30 Z" fill="${stroke}"/><circle cx="34" cy="36" r="2" fill="${stroke}"/><circle cx="46" cy="36" r="2" fill="${stroke}"/>`,
    gold: `<polygon points="20,52 28,32 42,28 58,36 62,52 46,58 26,56" fill="#eab308" stroke="${stroke}" stroke-width="2.4"/><polygon points="30,44 38,34 48,38 44,48" fill="#fef08a"/>`,
    boat: `<path d="M12 46 H68 L60 56 H20 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/><rect x="22" y="32" width="34" height="14" fill="${fill}" stroke="${stroke}" stroke-width="2"/><path d="M32 32 V16 M42 32 V16 M10 58 Q25 54 40 58 T70 58" fill="none" stroke="${stroke}" stroke-width="2.2"/>`,
    indian: `<path d="M24 56 L40 16 L56 56 Z" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/><path d="M36 16 L44 10 M44 16 L36 10 M35 56 V44 H45 V56" fill="none" stroke="${stroke}" stroke-width="2.2"/>`,
    bank: `<path d="M14 28 L40 14 L66 28 Z M18 28 V54 M30 28 V54 M50 28 V54 M62 28 V54 M12 54 H68" fill="${fill}" stroke="${stroke}" stroke-width="2.3"/><text x="40" y="45" text-anchor="middle" font-size="14" font-weight="bold" fill="${stroke}">$</text>`,
    camp: `<circle cx="40" cy="40" r="16" fill="none" stroke="${stroke}" stroke-width="2" stroke-dasharray="4 3"/><path d="M28 54 L40 30 L52 54 M34 50 Q40 36 46 50" fill="none" stroke="${stroke}" stroke-width="2.4"/>`
  };
  return `<svg viewBox="0 0 80 68" style="width:76px;height:62px;display:block;margin:0 auto;">${paths[art] || paths.camp}</svg>`;
}

function enqueueHopAnimation(g) {
  if (typeof g.moveSeq !== 'number' || g.moveSeq === ezLastMoveSeq) return;
  ezLastMoveSeq = g.moveSeq;
  if (!g.lastMoveUnitId || !Array.isArray(g.lastPath) || g.lastPath.length < 2) return;

  const uid = g.lastMoveUnitId;
  const idx = g.units.findIndex(u => u.id === uid);
  const spreadAngle = (Math.max(0, idx) / Math.max(1, g.units.length)) * Math.PI * 2;
  const ox = g.units.length > 1 ? Math.cos(spreadAngle) * 14 : 0;
  const oy = g.units.length > 1 ? Math.sin(spreadAngle) * 10 : 0;

  const waypoints = g.lastPath.map(tid => {
    const t = g.tiles[tid] || g.tiles[0];
    return { x: t.x + ox, y: t.y + oy };
  });

  ezHopQueue[uid] = {
    waypoints,
    segIdx: 0,
    segStartMs: performance.now(),
    stepMs: 110
  };
}

function getPawnDrawPos(u, idx, g, nowMs) {
  const tile = g.tiles[u.pos] || g.tiles[0];
  const spreadAngle = (idx / Math.max(1, g.units.length)) * Math.PI * 2;
  const ox = g.units.length > 1 ? Math.cos(spreadAngle) * 14 : 0;
  const oy = g.units.length > 1 ? Math.sin(spreadAngle) * 10 : 0;
  const tx = tile.x + ox;
  const ty = tile.y + oy;

  const q = ezHopQueue[u.id];
  if (q && q.waypoints.length >= 2) {
    const elapsed = nowMs - q.segStartMs;
    const t = Math.min(1, elapsed / q.stepMs);
    const from = q.waypoints[q.segIdx];
    const to = q.waypoints[q.segIdx + 1];
    if (from && to) {
      const px = from.x + (to.x - from.x) * t;
      const py = from.y + (to.y - from.y) * t;
      const hopArc = Math.sin(t * Math.PI) * 11;
      ezAnimPos[u.id] = { x: px, y: py };
      if (t >= 1) {
        q.segIdx += 1;
        q.segStartMs = nowMs;
        if (q.segIdx >= q.waypoints.length - 1) {
          delete ezHopQueue[u.id];
        }
      }
      return { x: px, y: py, hopArc };
    }
    delete ezHopQueue[u.id];
  }

  if (!ezAnimPos[u.id]) ezAnimPos[u.id] = { x: tx, y: ty };
  ezAnimPos[u.id].x += (tx - ezAnimPos[u.id].x) * 0.25;
  ezAnimPos[u.id].y += (ty - ezAnimPos[u.id].y) * 0.25;
  return { x: ezAnimPos[u.id].x, y: ezAnimPos[u.id].y, hopArc: 0 };
}

function drawEzustToMap(canvas, g, nowMs) {
  const ctx = canvas.getContext('2d');
  const img = getBoardImage();
  const tSec = nowMs / 1000;

  enqueueHopAnimation(g);

  ctx.clearRect(0, 0, MW, MH);
  if (ezBoardImgReady && img.naturalWidth > 0) {
    ctx.drawImage(img, 0, 0, MW, MH);
  } else {
    ctx.fillStyle = '#d9b574';
    ctx.fillRect(0, 0, MW, MH);
    ctx.fillStyle = '#451a03';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Tábla betöltése…', MW / 2, MH / 2);
  }

  // Owner badges on purchased concession tiles
  for (const t of g.tiles) {
    if (t.type !== 'LICENSE' || !t.licenseId) continue;
    const lic = g.licenses[t.licenseId];
    if (!lic || !lic.ownerId) continue;
    const owner = g.units.find(u => u.id === lic.ownerId);
    if (!owner) continue;
    const st = KIND_CARD_STYLE[lic.kind];

    ctx.save();
    const sx = t.x;
    const sy = t.y - 24;
    ctx.fillStyle = owner.color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(sx - 18, sy - 11, 36, 18, 5);
    ctx.fill();
    ctx.stroke();
    if (lic.mortgaged) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(sx - 16, sy - 9); ctx.lineTo(sx + 16, sy + 5);
      ctx.stroke();
    }
    ctx.fillStyle = owner.color === '#f8fafc' || owner.color === '#eab308' ? '#1e293b' : '#ffffff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${st.icon}${lic.num}`, sx, sy - 2);
    ctx.restore();
  }

  // Highlight branch choices if in CHOOSE_BRANCH
  if (g.phase === 'CHOOSE_BRANCH' && g.branchOptions?.length) {
    const pulse = 22 + Math.sin(tSec * 6) * 5;
    for (const opt of g.branchOptions) {
      const tile = g.tiles[opt.nodeId];
      if (!tile) continue;
      ctx.save();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(tile.x, tile.y, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Hovered / tapped tile ring
  if (ezHoveredTileId !== null && g.tiles[ezHoveredTileId]) {
    const ht = g.tiles[ezHoveredTileId];
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ht.x, ht.y, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Retro plastic cowboy-hat pawns
  g.units.forEach((u, idx) => {
    if (u.bankrupt) return;
    const pos = getPawnDrawPos(u, idx, g, nowMs);
    const px = pos.x;
    const py = pos.y;
    const isTurn = u.id === g.turnUnitId;
    const idleBob = isTurn && pos.hopArc === 0 ? Math.sin(tSec * 5) * 3 : 0;
    const lift = -(pos.hopArc || 0) + idleBob;

    ctx.save();
    // Shadow stays on ground
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(px, py + 13, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Active turn halo
    if (isTurn) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(px, py + lift, 19, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Body (retro plastic block)
    ctx.fillStyle = u.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px - 9, py - 6 + lift, 18, 17, 4);
    ctx.fill();
    ctx.stroke();

    // Cowboy hat brim & crown
    ctx.fillStyle = u.hatColor || u.color;
    ctx.beginPath();
    ctx.ellipse(px, py - 7 + lift, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, py - 9 + lift, 6.5, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Gold nugget badge
    if (u.nuggets > 0) {
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(px + 13, py - 12 + lift, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#451a03';
      ctx.font = 'bold 10px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(u.nuggets), px + 13, py - 12 + lift);
    }
    ctx.restore();
  });
}

function renderDiceBadgeHtml(lastDice) {
  if (!lastDice || !lastDice[0]) return '';
  const faces = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
  const d1 = lastDice[0];
  const d2 = lastDice[1];
  const isDouble = d1 === d2;
  const dieBox = (v) => `<span style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:6px;background:#fef3c7;color:#29170a;border:1.5px solid #92400e;font-size:1.25rem;line-height:1;box-shadow:0 2px 4px rgba(0,0,0,0.35);">${faces[v] || v}</span>`;
  return `
    <div style="display:flex;align-items:center;justify-content:center;gap:6px;margin-bottom:6px;">
      ${dieBox(d1)}
      ${dieBox(d2)}
      <span style="font-weight:900;font-size:0.86rem;color:#fde68a;">= ${d1 + d2}</span>
      ${isDouble ? `<span style="background:#dc2626;color:#fff;font-weight:900;font-size:0.68rem;padding:2px 7px;border-radius:999px;">DUPLA!</span>` : ''}
    </div>
  `;
}

function renderLicenseCardHtml(lic, canMortgageAction = false) {
  const s = KIND_CARD_STYLE[lic.kind];
  return `
    <div style="background:${s.bg};color:#1c1917;border:2px solid ${s.border};border-radius:10px;padding:10px;box-shadow:0 4px 12px rgba(0,0,0,0.35);font-family:Georgia,serif;">
      <div style="text-align:center;border-bottom:1.5px solid ${s.border};padding-bottom:6px;margin-bottom:6px;">
        <div style="font-size:0.72rem;font-weight:900;color:${s.accent};letter-spacing:0.6px;">${s.icon} ${s.title}</div>
        <span style="display:inline-block;margin-top:3px;background:${s.badgeBg};color:${s.badgeFg};font-weight:900;font-size:0.85rem;padding:1px 12px;border-radius:999px;">${lic.num}</span>
      </div>
      <div style="text-align:center;font-weight:900;font-size:0.96rem;margin-bottom:6px;text-transform:uppercase;">${esc(lic.name)}</div>
      <div style="font-family:system-ui,sans-serif;font-size:0.74rem;display:flex;flex-direction:column;gap:3px;border-top:1px dashed ${s.border};padding-top:6px;">
        <div style="display:flex;justify-content:space-between;"><span>VÉTELI ÁR:</span><b>${lic.price} $</b></div>
        <div style="display:flex;justify-content:space-between;"><span>HASZNÁLATI DÍJ:</span><b style="color:${s.accent};">${lic.rent} $</b></div>
        <div style="display:flex;justify-content:space-between;"><span>ZÁLOGÉRTÉK:</span><b>${lic.mortgage} $</b></div>
      </div>
      ${canMortgageAction ? `
        <button type="button" class="btn btn-sm ez-mortgage-btn" data-lic="${lic.id}" style="width:100%;margin-top:8px;font-size:0.74rem;background:${lic.mortgaged ? '#16a34a' : '#b45309'};color:#fff;">
          ${lic.mortgaged ? `Kiváltás (${Math.round(lic.mortgage * 1.1)} $)` : `Zálogba ad (+${lic.mortgage} $)`}
        </button>` : ''}
    </div>
  `;
}

function renderRevealedCardHtml(card) {
  const title = card.title || 'SZERENCSEKÁRTYA';
  return `
    <div style="background:#f5ecd5;color:#29170a;border:2.5px solid #5c3317;border-radius:10px;padding:10px;box-shadow:0 6px 18px rgba(0,0,0,0.45);max-width:290px;margin:0 auto;">
      <div style="border:1.5px solid #78350f;border-radius:6px;padding:8px;background:#fbf4e2;">
        <div style="text-align:center;font-size:0.7rem;font-weight:900;color:#78350f;letter-spacing:0.6px;margin-bottom:4px;">${esc(title)}</div>
        ${sepiaArtSvg(card.art || 'camp')}
        <div style="border-top:1.5px solid #78350f;margin-top:6px;padding-top:6px;text-align:center;font-family:Georgia,serif;font-size:0.84rem;font-weight:700;line-height:1.35;">
          ${esc(card.text)}
        </div>
        ${card.drawnBy ? `<div style="text-align:center;font-size:0.68rem;color:#78350f;margin-top:4px;">Érintett: ${esc(card.drawnBy)}</div>` : ''}
      </div>
    </div>
  `;
}

function renderEzustActionPanel(g, p, activeUnit, myUnit) {
  if (g.phase === 'GAME_OVER') {
    const ranked = g.units.slice().sort((a, b) => b.score - a.score);
    return `
      <div class="glass-panel" style="padding:12px;border-color:#FBBF24;text-align:center;">
        <div style="font-size:1.1rem;font-weight:900;color:#FBBF24;">🏆 VÉGEREDMÉNY</div>
        <div style="margin-top:8px;display:flex;flex-direction:column;gap:5px;">
          ${ranked.map((u, i) => `<div style="display:flex;justify-content:space-between;font-size:0.84rem;padding:4px 8px;border-radius:8px;background:rgba(255,255,255,0.06);">
            <span>${i + 1}. ${esc(u.name)}</span>
            <b style="color:#FBBF24;">${u.bankrupt ? 'Csőd' : `${u.score} $`}</b>
          </div>`).join('')}
        </div>
      </div>
    `;
  }

  const diceHtml = renderDiceBadgeHtml(g.lastDice);
  const cardBlock = g.phase === 'CARD_REVEAL' && g.pendingCard ? `<div style="margin-bottom:8px;">${renderRevealedCardHtml(g.pendingCard)}</div>` : '';

  if (!p.isMyTurn) {
    return `
      ${diceHtml}
      ${cardBlock}
      <div class="glass-panel" style="padding:10px;text-align:center;font-size:0.84rem;color:#CBD5E1;">
        ⏳ Most <b>${esc(activeUnit?.name)}</b> lép…
      </div>
    `;
  }

  if (g.phase === 'CARD_REVEAL' && g.pendingCard) {
    return `
      ${diceHtml}
      ${cardBlock}
      <button type="button" id="ez-ack-card" class="btn btn-gold btn-lg" style="width:100%;font-size:0.95rem;">
        ✅ Rendben / Tovább
      </button>
    `;
  }

  if (g.phase === 'ROLL') {
    return `
      ${diceHtml}
      <div style="display:flex;flex-direction:column;gap:8px;">
        <button type="button" id="ez-roll-btn" class="btn btn-gold btn-lg" style="width:100%;font-size:1rem;">
          🎲 DOBÁS (2 KOCKA)
        </button>
        ${myUnit ? `<button type="button" class="btn btn-sm ez-portfolio-toggle" style="width:100%;">📜 Engedélyeim &amp; Zálog</button>` : ''}
      </div>
    `;
  }

  if (g.phase === 'CHOOSE_BRANCH') {
    return `
      ${diceHtml}
      <div class="glass-panel" style="padding:10px;border-color:#FBBF24;">
        <div style="font-weight:800;font-size:0.86rem;color:#FBBF24;margin-bottom:6px;">🧭 Válaszút Eagle után (${g.pendingSteps} lépés maradt):</div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${(g.branchOptions || []).map(o => `
            <button type="button" class="btn btn-gold ez-branch-btn" data-node="${o.nodeId}" style="width:100%;font-size:0.82rem;">${esc(o.label)}</button>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (g.phase === 'LICENSE_OFFER' && g.pendingOffer) {
    const lic = g.licenses[g.pendingOffer.licenseId];
    return `
      ${diceHtml}
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${lic ? renderLicenseCardHtml(lic, false) : ''}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button type="button" id="ez-buy-lic" class="btn btn-gold" style="font-size:0.84rem;">🛒 Megveszem (${lic?.price} $)</button>
          <button type="button" id="ez-pass-lic" class="btn" style="font-size:0.84rem;">⏭️ Passz</button>
        </div>
      </div>
    `;
  }

  if (g.phase === 'EXPLOIT_OFFER' && g.pendingOffer) {
    const lic = g.licenses[g.pendingOffer.licenseId];
    return `
      ${diceHtml}
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${lic ? renderLicenseCardHtml(lic, false) : ''}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button type="button" id="ez-exploit-lic" class="btn btn-gold" style="font-size:0.84rem;">⛏️ Kiaknázás (2 kocka × 10 $)</button>
          <button type="button" id="ez-pass-lic" class="btn" style="font-size:0.84rem;">⏭️ Tovább</button>
        </div>
      </div>
    `;
  }

  return diceHtml;
}

function bindEzustActions(el, emit, rerender) {
  el.querySelectorAll('.ez-help-toggle').forEach(btn => {
    btn.onclick = () => { ezHelpOpen = !ezHelpOpen; rerender(); };
  });
  el.querySelectorAll('.ez-portfolio-toggle').forEach(btn => {
    btn.onclick = () => { ezPortfolioOpen = !ezPortfolioOpen; rerender(); };
  });
  const rollBtn = el.querySelector('#ez-roll-btn');
  if (rollBtn) rollBtn.onclick = () => { vibrate(40); emit('game_action', { type: 'roll_dice' }); };

  const ackBtn = el.querySelector('#ez-ack-card');
  if (ackBtn) ackBtn.onclick = () => { vibrate(30); emit('game_action', { type: 'ack_card' }); };

  el.querySelectorAll('.ez-branch-btn').forEach(btn => {
    btn.onclick = () => { vibrate(30); emit('game_action', { type: 'choose_branch', nodeId: Number(btn.dataset.node) }); };
  });

  const buyBtn = el.querySelector('#ez-buy-lic');
  if (buyBtn) buyBtn.onclick = () => { vibrate(35); emit('game_action', { type: 'buy_license' }); };

  const expBtn = el.querySelector('#ez-exploit-lic');
  if (expBtn) expBtn.onclick = () => { vibrate(35); emit('game_action', { type: 'exploit_license' }); };

  const passBtn = el.querySelector('#ez-pass-lic');
  if (passBtn) passBtn.onclick = () => { vibrate(20); emit('game_action', { type: 'pass_license' }); };

  el.querySelectorAll('.ez-mortgage-btn').forEach(btn => {
    btn.onclick = () => { vibrate(25); emit('game_action', { type: 'toggle_mortgage', licenseId: btn.dataset.lic }); };
  });
}

function renderPortfolioModal(g, myUnit) {
  if (!ezPortfolioOpen || !myUnit) return '';
  const owned = Object.values(g.licenses).filter(l => l.ownerId === myUnit.id);
  return `
    <div class="glass-panel" style="padding:10px;border:2px solid #F59E0B;background:rgba(15,23,42,0.96);max-height:290px;overflow-y:auto;margin-bottom:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong style="color:#FBBF24;">📜 Saját Engedélyeid (${owned.length}/24)</strong>
        <button type="button" class="btn btn-sm ez-portfolio-toggle">✕ Bezár</button>
      </div>
      ${owned.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:8px;">
        ${owned.map(l => renderLicenseCardHtml(l, true)).join('')}
      </div>` : `<div style="font-size:0.8rem;color:#94A3B8;">Még nincs megvásárolt bányászati, halászati vagy vadászati engedélyed.</div>`}
    </div>
  `;
}

function renderPlayerStandingsHtml(g, compact = false) {
  const rankOrder = g.units
    .map(u => ({ id: u.id, score: u.bankrupt ? -1 : (u.score ?? u.cash) }))
    .sort((a, b) => b.score - a.score);
  const rankById = {};
  rankOrder.forEach((r, idx) => { rankById[r.id] = idx + 1; });
  const medals = { 1: '🥇', 2: '🥈', 3: '🥉' };

  const containerStyle = compact
    ? 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-bottom:8px;'
    : 'display:flex;flex-direction:column;gap:6px;';

  const cards = g.units.map(u => {
    const owned = Object.values(g.licenses).filter(l => l.ownerId === u.id);
    const huntC = owned.filter(l => l.kind === 'hunt').length;
    const fishC = owned.filter(l => l.kind === 'fish').length;
    const mineC = owned.filter(l => l.kind === 'mine').length;
    const isTurn = u.id === g.turnUnitId;
    const rank = rankById[u.id] || 1;
    const rankLabel = medals[rank] || `#${rank}`;
    const licSummary = owned.length
      ? `${huntC ? `🦌${huntC} ` : ''}${fishC ? `🐟${fishC} ` : ''}${mineC ? `⛏️${mineC}` : ''}`.trim()
      : '📜 0';

    return `<div class="glass-panel" style="padding:7px 9px;border:${isTurn ? '2px solid #FBBF24' : `1.5px solid ${u.color}`};background:${isTurn ? 'rgba(245,158,11,0.18)' : 'rgba(15,23,42,0.82)'};box-shadow:${isTurn ? '0 0 12px rgba(251,191,36,0.28)' : 'none'};opacity:${u.bankrupt ? 0.5 : 1};min-width:0;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;font-weight:800;font-size:0.82rem;">
        <span style="display:flex;align-items:center;gap:4px;min-width:0;">
          <span>${rankLabel}</span>
          <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${u.color};border:1px solid #fff;flex:0 0 auto;"></span>
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(u.name)}</span>
        </span>
        ${isTurn ? '<span style="background:#FBBF24;color:#451a03;font-size:0.65rem;font-weight:900;padding:1px 5px;border-radius:999px;flex:0 0 auto;">▶</span>' : ''}
      </div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:3px;font-size:0.78rem;">
        <span style="color:#fde68a;font-weight:800;">${u.bankrupt ? '💀 Csőd' : `💵 ${u.cash} $`}</span>
        <span style="color:#94A3B8;font-size:0.7rem;" title="Teljes vagyon">🏆 ${u.bankrupt ? 0 : (u.score ?? u.cash)} $</span>
      </div>
      <div style="font-size:0.7rem;color:#CBD5E1;display:flex;justify-content:space-between;gap:4px;margin-top:2px;">
        <span>🏁 ${u.laps}/${g.targetLaps} kör</span>
        <span>${licSummary}${u.nuggets ? ` • 🪙${u.nuggets}` : ''}</span>
      </div>
    </div>`;
  }).join('');

  return `<div style="${containerStyle}">${cards}</div>`;
}

function renderEzustToStage(el, state, compact, { emit } = {}) {
  const g = state.game;
  const p = state.privateState || {};
  const activeUnit = g.units.find(u => u.id === g.turnUnitId) || g.units[0];
  const myUnit = p.myUnit || null;

  const hoverTile = ezHoveredTileId !== null ? g.tiles[ezHoveredTileId] : null;
  let hoverInfo = '';
  if (hoverTile) {
    if (hoverTile.type === 'LICENSE' && hoverTile.licenseId) {
      const l = g.licenses[hoverTile.licenseId];
      const o = l?.ownerId ? g.units.find(u => u.id === l.ownerId)?.name : 'Szabad';
      hoverInfo = `${l.name} (${l.price}$ | Díj: ${l.rent}$ | ${o})`;
    } else {
      hoverInfo = hoverTile.bubble || hoverTile.name;
    }
  }

  el.innerHTML = `
    <div style="display:grid;grid-template-columns:${compact ? '1fr' : '1fr 315px'};gap:10px;height:100%;min-height:0;position:relative;">
      <div style="position:relative;display:flex;flex-direction:column;gap:6px;min-height:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="hud-pill hud-pill-gold">${esc(hoverInfo || g.message)}</span>
          <div style="display:flex;gap:6px;align-items:center;">
            <span class="hud-pill" style="font-size:0.74rem;">🏁 Cél: ${g.targetLaps} kör • ${g.round}. forduló</span>
            <button type="button" class="btn btn-sm ez-help-toggle" style="font-size:0.72rem;padding:4px 10px;">❓ Súgó</button>
          </div>
        </div>
        ${ezHelpOpen ? `<div class="glass-panel" style="padding:10px 14px;border:2px solid #F59E0B;background:rgba(15,23,42,0.96);font-size:0.79rem;line-height:1.45;">
          <strong style="color:#FBBF24;">🤠 Klasszikus Novoplast „Az Ezüst-tó kincse” szabályok:</strong><br/>
          1. <b>New Orleans (START)</b>: 1000 $ kezdőtőke. Áthaladáskor +500 $, pontos érkezéskor +1000 $.<br/>
          2. <b>Engedélyek</b>: Vásárolj bányászati, halászati és vadászati engedélyeket! Ha más lép rá, használati díjat fizet; ha te lépsz a sajátodra, 2 kockával kiaknázhatod (×10 $).<br/>
          3. <b>Aranyrög</b>: Az Ezüst-tónál szerzett aranyrögöt vidd el New Orleansba (+500 $).<br/>
          4. <b>Győzelem</b>: Aki először teljesít ${g.targetLaps} kört, lezárja a játékot — a legnagyobb teljes vagyon nyer!
        </div>` : ''}
        ${!compact ? renderPortfolioModal(g, myUnit) : ''}
        <div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;border-radius:12px;border:3px solid #92400e;overflow:hidden;position:relative;background:#1a1107;">
          <canvas id="ez-map-canvas" width="${MW}" height="${MH}" style="width:100%;height:auto;max-height:100%;aspect-ratio:${MW}/${MH};object-fit:contain;display:block;cursor:${p.isMyTurn && g.phase === 'CHOOSE_BRANCH' ? 'pointer' : 'default'};"></canvas>
        </div>
      </div>

      ${!compact ? `<div class="mono-sidebar">
        ${emit ? renderEzustActionPanel(g, p, activeUnit, myUnit) : (g.phase === 'CARD_REVEAL' && g.pendingCard ? renderRevealedCardHtml(g.pendingCard) : '')}
        ${renderPlayerStandingsHtml(g, false)}
        ${g.log?.length ? `<div class="glass-panel" style="padding:7px 9px;font-size:0.68rem;color:#CBD5E1;display:flex;flex-direction:column;gap:2px;">
          <div style="font-weight:900;color:#94A3B8;font-size:0.66rem;">📜 NAPLÓ</div>
          ${g.log.slice(0, 5).map(l => `<div>${esc(l)}</div>`).join('')}
        </div>` : ''}
      </div>` : ''}
    </div>`;

  const canvas = el.querySelector('#ez-map-canvas');
  if (canvas) {
    if (ezRafId) cancelAnimationFrame(ezRafId);
    const loop = () => {
      if (!document.body.contains(canvas)) return;
      drawEzustToMap(canvas, g, performance.now());
      ezRafId = requestAnimationFrame(loop);
    };
    loop();

    const hitTest = (e) => {
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(rect.width / MW, rect.height / MH);
      const offX = (rect.width - MW * scale) / 2;
      const offY = (rect.height - MH * scale) / 2;
      const mx = (e.clientX - rect.left - offX) / scale;
      const my = (e.clientY - rect.top - offY) / scale;
      let bestId = null;
      let bestD = 34;
      for (const t of g.tiles) {
        const d = Math.hypot(mx - t.x, my - t.y);
        if (d < bestD) { bestD = d; bestId = t.id; }
      }
      return bestId;
    };

    canvas.onmousemove = (e) => {
      const id = hitTest(e);
      if (id !== ezHoveredTileId) {
        ezHoveredTileId = id;
        const pill = el.querySelector('.hud-pill-gold');
        if (pill) {
          const ht = id !== null ? g.tiles[id] : null;
          if (ht?.type === 'LICENSE' && ht.licenseId) {
            const l = g.licenses[ht.licenseId];
            const o = l?.ownerId ? g.units.find(u => u.id === l.ownerId)?.name : 'Szabad';
            pill.textContent = `${l.name} (${l.price}$ | Díj: ${l.rent}$ | ${o})`;
          } else {
            pill.textContent = ht ? (ht.bubble || ht.name) : g.message;
          }
        }
      }
    };

    if (emit) {
      canvas.onclick = (e) => {
        const id = hitTest(e);
        if (p.isMyTurn && g.phase === 'CHOOSE_BRANCH' && id !== null && g.branchOptions?.some(o => o.nodeId === id)) {
          vibrate(35);
          emit('game_action', { type: 'choose_branch', nodeId: id });
          return;
        }
        if (id !== null) {
          ezHoveredTileId = id;
          const pill = el.querySelector('.hud-pill-gold');
          if (pill) {
            const ht = g.tiles[id];
            if (ht?.type === 'LICENSE' && ht.licenseId) {
              const l = g.licenses[ht.licenseId];
              const o = l?.ownerId ? g.units.find(u => u.id === l.ownerId)?.name : 'Szabad';
              pill.textContent = `${l.name} (${l.price}$ | Díj: ${l.rent}$ | ${o})`;
            } else {
              pill.textContent = ht ? (ht.bubble || ht.name) : g.message;
            }
          }
        }
      };
    }
  }

  if (emit) {
    bindEzustActions(el, emit, () => renderEzustToStage(el, state, compact, { emit }));
  }
}

function renderEzustToCtrl(el, state, { emit }) {
  const g = state.game;
  const p = state.privateState || {};
  const activeUnit = g.units.find(u => u.id === g.turnUnitId) || g.units[0];
  const myUnit = p.myUnit || null;
  const myLicCount = myUnit ? Object.values(g.licenses).filter(l => l.ownerId === myUnit.id).length : 0;

  const standingsStrip = renderPlayerStandingsHtml(g, true);

  const miniLog = g.log?.length ? `
    <div style="margin-top:8px;padding:7px 9px;border-radius:8px;border:1px solid rgba(148,163,184,0.22);background:rgba(15,23,42,0.75);font-size:0.74rem;color:#E2E8F0;display:flex;flex-direction:column;gap:3px;">
      <div style="font-weight:800;color:#94A3B8;font-size:0.68rem;">📜 Legutóbbi események</div>
      ${g.log.slice(0, 3).map(l => `<div>${esc(l)}</div>`).join('')}
    </div>
  ` : '';

  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
      ${myUnit ? `<span class="hud-pill hud-pill-gold">💵 ${myUnit.cash} $ • 🏁 ${myUnit.laps}/${g.targetLaps} kör</span>` : ''}
      ${myUnit ? `<span class="hud-pill">📜 ${myLicCount} engedély ${myUnit.nuggets ? `• 🪙 ${myUnit.nuggets}` : ''}</span>` : ''}
    </div>
    ${standingsStrip}
    ${renderPortfolioModal(g, myUnit)}
    ${renderEzustActionPanel(g, p, activeUnit, myUnit)}
    ${miniLog}
  `;
  bindEzustActions(el, emit, () => renderEzustToCtrl(el, state, { emit }));
}

export const ezustToRenderer = {
  renderStage: renderEzustToStage,
  renderController: renderEzustToCtrl
};
