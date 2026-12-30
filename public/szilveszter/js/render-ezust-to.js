import { esc, vibrate } from './fx.js';

let ezHelpOpen = false;
const ezAnimPos = {};
let ezRafId = null;

const NODE_STYLE = {
  TOWN: { fill: '#f59e0b', stroke: '#451a03', icon: '🏘️', r: 16 },
  FORT: { fill: '#fbbf24', stroke: '#78350f', icon: '🏰', r: 16 },
  STATION: { fill: '#38bdf8', stroke: '#0c4a6e', icon: '🚂', r: 13 },
  MINE: { fill: '#eab308', stroke: '#713f12', icon: '⛏️', r: 13 },
  SPRING: { fill: '#2dd4bf', stroke: '#134e4a', icon: '💧', r: 13 },
  CAMP: { fill: '#22c55e', stroke: '#14532d', icon: '⛺', r: 13 },
  AMBUSH: { fill: '#ef4444', stroke: '#7f1d1d', icon: '🏴‍☠️', r: 13 },
  EVENT: { fill: '#a855f7', stroke: '#4c1d95', icon: '🃏', r: 12 },
  TRAIL: { fill: '#e2c99b', stroke: '#5c3a1e', icon: '', r: 10 }
};

function drawCactus(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#15803d';
  ctx.strokeStyle = '#052e16';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-3.5, -22, 7, 22, 3.5);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-10, -16, 7, 4, 2);
  ctx.roundRect(-10, -21, 4, 9, 2);
  ctx.roundRect(3, -13, 7, 4, 2);
  ctx.roundRect(6, -19, 4, 10, 2);
  ctx.fill();
  ctx.restore();
}

function drawPine(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#5c3a1e';
  ctx.fillRect(-2.5, -4, 5, 7);
  const layers = [[-13, -4, 0, -19, 13, -4], [-11, -12, 0, -26, 11, -12], [-8, -20, 0, -33, 8, -20]];
  layers.forEach((l, idx) => {
    ctx.fillStyle = idx === 0 ? '#14532d' : idx === 1 ? '#166534' : '#15803d';
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(l[0], l[1]);
    ctx.lineTo(l[2], l[3]);
    ctx.lineTo(l[4], l[5]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();
}

function drawMesa(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#b45309';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x - w * 0.34, y - h);
  ctx.lineTo(x + w * 0.32, y - h);
  ctx.lineTo(x + w / 2, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d97706';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.34, y - h);
  ctx.lineTo(x + w * 0.32, y - h);
  ctx.lineTo(x + w * 0.25, y - h * 0.65);
  ctx.lineTo(x - w * 0.27, y - h * 0.65);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTipi(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-3, -24); ctx.lineTo(4, -29);
  ctx.moveTo(3, -24); ctx.lineTo(-4, -29);
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-12, 0); ctx.lineTo(0, -25); ctx.lineTo(12, 0); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-7, -7, 14, 2.5);
  ctx.fillStyle = '#451a03';
  ctx.beginPath(); ctx.arc(0, -1, 3.5, Math.PI, 0); ctx.fill();
  ctx.restore();
}

function drawMountain(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#475569';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x, y - h);
  ctx.lineTo(x + w / 2, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Snow cap
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.lineTo(x - w * 0.17, y - h * 0.62);
  ctx.lineTo(x - w * 0.04, y - h * 0.68);
  ctx.lineTo(x + w * 0.07, y - h * 0.58);
  ctx.lineTo(x + w * 0.17, y - h * 0.63);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCompassRose(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const dirs = ['É', 'K', 'D', 'NY'];
  ctx.fillStyle = '#fde68a';
  ctx.font = '800 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(dirs[0], 0, -17);
  ctx.fillText(dirs[1], 17, 0);
  ctx.fillText(dirs[2], 0, 17);
  ctx.fillText(dirs[3], -16, 0);
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2);
    ctx.fillStyle = i === 0 ? '#ef4444' : '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(0, -12); ctx.lineTo(3.5, 0); ctx.lineTo(-3.5, 0); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawEzustToMap(canvas, g, timeSec) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = 1000;
  const H = 640;

  // 1. Rich Western Parchment & Biome Base
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#c7b07b');
  bg.addColorStop(0.5, '#d8be86');
  bg.addColorStop(1, '#b89456');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // North Pine Forest biome
  const forestGrad = ctx.createRadialGradient(340, 120, 40, 360, 140, 380);
  forestGrad.addColorStop(0, 'rgba(34, 139, 75, 0.42)');
  forestGrad.addColorStop(1, 'rgba(34, 139, 75, 0)');
  ctx.fillStyle = forestGrad;
  ctx.fillRect(0, 0, W, H);

  // South-West Red Canyon / Desert biome
  const desertGrad = ctx.createRadialGradient(380, 560, 40, 420, 540, 420);
  desertGrad.addColorStop(0, 'rgba(217, 119, 6, 0.36)');
  desertGrad.addColorStop(1, 'rgba(217, 119, 6, 0)');
  ctx.fillStyle = desertGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle parchment map grid
  ctx.strokeStyle = 'rgba(120, 53, 15, 0.08)';
  ctx.lineWidth = 1;
  for (let gx = 80; gx < W; gx += 80) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
  }
  for (let gy = 80; gy < H; gy += 80) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  }

  // 2. Winding River from Waterfall into Silver Lake
  ctx.save();
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(310, 150);
  ctx.bezierCurveTo(370, 260, 410, 390, 620, 300);
  ctx.stroke();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.restore();

  // 3. Sparkling Silver Lake (Ezüst-tó) with animated ripples & island
  ctx.save();
  const lakeGrad = ctx.createRadialGradient(755, 270, 25, 760, 275, 165);
  lakeGrad.addColorStop(0, '#67e8f9');
  lakeGrad.addColorStop(0.55, '#0ea5e9');
  lakeGrad.addColorStop(1, '#0369a1');
  ctx.fillStyle = lakeGrad;
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(760, 272, 152, 92, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Animated water shimmer ripples
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) {
    const rx = 685 + r * 46 + Math.sin(timeSec * 2 + r) * 6;
    const ry = 235 + (r % 2) * 58;
    ctx.beginPath();
    ctx.moveTo(rx - 14, ry);
    ctx.quadraticCurveTo(rx, ry - 4, rx + 14, ry);
    ctx.stroke();
  }

  // Central Treasure Island inside Silver Lake
  ctx.fillStyle = '#fde68a';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(755, 265, 36, 24, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 4. Scenic Western Landmarks
  drawMountain(ctx, 560, 170, 92, 74);
  drawMountain(ctx, 615, 175, 72, 58);
  drawMesa(ctx, 270, 612, 84, 34);
  drawMesa(ctx, 515, 614, 96, 36);
  drawPine(ctx, 58, 180, 1.1);
  drawPine(ctx, 185, 75, 1.0);
  drawPine(ctx, 325, 72, 1.15);
  drawPine(ctx, 445, 75, 0.95);
  drawPine(ctx, 700, 74, 1.05);
  drawTipi(ctx, 225, 78, 0.95);
  drawTipi(ctx, 282, 82, 0.85);
  drawCactus(ctx, 155, 575, 1.05);
  drawCactus(ctx, 365, 595, 0.9);
  drawCactus(ctx, 740, 585, 1.0);
  drawCactus(ctx, 880, 540, 0.95);

  // Railway track connecting stations 16 -> 19 -> 22
  ctx.save();
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 7;
  ctx.setLineDash([4, 7]);
  ctx.beginPath();
  ctx.moveTo(210, 425);
  ctx.lineTo(475, 275);
  ctx.lineTo(735, 440);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Region banner labels
  ctx.save();
  ctx.font = '900 12px Montserrat, sans-serif';
  ctx.fillStyle = 'rgba(69, 26, 3, 0.62)';
  ctx.textAlign = 'center';
  ctx.fillText('ÖREG FENYVES & APACS FÖLD', 360, 34);
  ctx.fillText('VÖRÖS KANYON & PRÉRI', 460, 622);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fillText('EZÜST-TÓ', 760, 322);
  ctx.restore();

  drawCompassRose(ctx, 56, 56);

  // 5. Trail Connections between all 34 nodes
  const nodes = g.nodes || [];
  const drawnEdges = new Set();
  for (const n of nodes) {
    for (const nbId of n.neighbors) {
      const key = n.id < nbId ? `${n.id}-${nbId}` : `${nbId}-${n.id}`;
      if (drawnEdges.has(key)) continue;
      drawnEdges.add(key);
      const nb = nodes[nbId];
      if (!nb) continue;
      ctx.strokeStyle = 'rgba(92, 58, 30, 0.45)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(n.x, n.y);
      ctx.lineTo(nb.x, nb.y);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(254, 243, 199, 0.5)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(n.x, n.y);
      ctx.lineTo(nb.x, nb.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // 6. Highlight Reachable Nodes during CHOOSE_MOVE
  const reachable = new Set(g.reachableIds || []);
  const treasureSet = new Set(g.treasureNodeIds || []);
  const pulse = 0.5 + 0.5 * Math.sin(timeSec * 6);

  for (const n of nodes) {
    const st = NODE_STYLE[n.type] || NODE_STYLE.TRAIL;
    const isReach = reachable.has(n.id);
    const hasTreasure = treasureSet.has(n.id);

    if (isReach) {
      ctx.save();
      ctx.strokeStyle = `rgba(250, 204, 21, ${(0.55 + 0.45 * pulse).toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(n.x, n.y, st.r + 6 + pulse * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Node disc
    ctx.save();
    ctx.fillStyle = st.fill;
    ctx.strokeStyle = isReach ? '#fde047' : st.stroke;
    ctx.lineWidth = isReach ? 3 : 2.2;
    ctx.beginPath();
    ctx.arc(n.x, n.y, st.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (st.icon) {
      ctx.font = `${st.r > 13 ? 15 : 12}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.icon, n.x, n.y + 1);
    }

    // Sparkling Treasure Chest indicator
    if (hasTreasure) {
      const bob = Math.sin(timeSec * 4 + n.id) * 3;
      ctx.font = '18px sans-serif';
      ctx.fillText('💎', n.x + 12, n.y - 14 + bob);
    }

    // Landmark label under major nodes or reachable nodes
    if (n.type !== 'TRAIL' || isReach) {
      ctx.font = '800 10px "Nunito Sans", sans-serif';
      const label = n.name.length > 18 ? `${n.name.slice(0, 17)}…` : n.name;
      const tw = ctx.measureText(label).width + 8;
      ctx.fillStyle = isReach ? 'rgba(15, 23, 42, 0.92)' : 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.roundRect(n.x - tw / 2, n.y + st.r + 3, tw, 14, 4);
      ctx.fill();
      ctx.fillStyle = isReach ? '#fde047' : '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, n.x, n.y + st.r + 10);
    }
    ctx.restore();
  }

  // 7. Hero Tokens with Smooth Interpolation
  const units = g.units || [];
  const groups = {};
  units.forEach(u => {
    groups[u.pos] = groups[u.pos] || [];
    groups[u.pos].push(u.id);
  });

  for (const u of units) {
    const targetNode = nodes[u.pos];
    if (!targetNode) continue;
    const grp = groups[u.pos] || [u.id];
    const slot = Math.max(0, grp.indexOf(u.id));
    const offsetAngle = (slot / Math.max(1, grp.length)) * Math.PI * 2;
    const ox = grp.length > 1 ? Math.cos(offsetAngle) * 14 : 0;
    const oy = grp.length > 1 ? Math.sin(offsetAngle) * 10 : -4;
    const tx = targetNode.x + ox;
    const ty = targetNode.y + oy;

    if (!ezAnimPos[u.id]) ezAnimPos[u.id] = { x: tx, y: ty };
    ezAnimPos[u.id].x += (tx - ezAnimPos[u.id].x) * 0.22;
    ezAnimPos[u.id].y += (ty - ezAnimPos[u.id].y) * 0.22;
    const px = ezAnimPos[u.id].x;
    const py = ezAnimPos[u.id].y;
    const isTurn = u.id === g.turnUnitId && g.phase !== 'GAME_OVER';

    ctx.save();
    if (isTurn) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(px, py, 20 + pulse * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Token shadow & circle
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(px, py + 14, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = u.color;
    ctx.strokeStyle = isTurn ? '#fde047' : '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = '17px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(u.heroIcon || '🤠', px, py + 1);

    // Mini name + nugget badge above token
    const tag = `${u.name.slice(0, 10)}${u.treasures > 0 ? ` 💎${u.treasures}` : ''}`;
    ctx.font = '800 10px "Nunito Sans", sans-serif';
    const bw = ctx.measureText(tag).width + 10;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = u.color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(px - bw / 2, py - 33, bw, 15, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(tag, px, py - 25.5);
    ctx.restore();
  }
}

function renderEzustActionPanel(g, p, activeUnit, myUnit) {
  if (g.phase === 'GAME_OVER') {
    const ranked = g.units.slice().sort((a, b) => (b.score || 0) - (a.score || 0));
    return `<div class="stage-modal-card" style="padding:12px;width:100%;">
      <div style="font-family:Montserrat;font-weight:900;color:#FBBF24;font-size:1.05rem;">🏆 VÉGEREDMÉNY</div>
      ${ranked.map((u, idx) => `<div style="display:flex;justify-content:space-between;font-size:0.84rem;padding:4px 6px;border-radius:8px;background:rgba(255,255,255,0.06);">
        <span>${idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'} ${u.heroIcon} ${esc(u.name)}</span>
        <strong style="color:#22C55E;">${u.score} pt</strong>
      </div>`).join('')}
    </div>`;
  }

  if (g.phase === 'DUEL' && g.duel) {
    const d = g.duel;
    if (p.isDuelParticipant) {
      return `<div class="glass-panel" style="padding:10px;border:2px solid #EF4444;background:rgba(127,29,29,0.5);width:100%;">
        <div style="font-weight:900;color:#FCA5A5;">⚔️ PÁRBAJ: ${esc(d.attackerName)} vs ${esc(d.defenderName)}</div>
        <div style="font-size:0.74rem;color:#E2E8F0;margin:4px 0 7px;">Válassz taktikát! (Lövés > Kitérés > Fedezék > Lövés)</div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">
          <button type="button" class="btn btn-sm btn-red ez-duel-btn" data-t="shoot">🔫 Lövés</button>
          <button type="button" class="btn btn-sm btn-cyan ez-duel-btn" data-t="dodge">💨 Kitérés</button>
          <button type="button" class="btn btn-sm btn-gold ez-duel-btn" data-t="cover">🛡️ Fedezék</button>
        </div>
      </div>`;
    }
    return `<div class="glass-panel" style="padding:10px;border-color:#EF4444;text-align:center;">
      ⚔️ Párbaj folyamatban: <strong>${esc(d.attackerName)}</strong> vs <strong>${esc(d.defenderName)}</strong>
    </div>`;
  }

  if (p.isMyTurn && g.phase === 'EVENT_CHOICE' && g.pendingEvent) {
    const ev = g.pendingEvent;
    return `<div class="glass-panel" style="padding:10px;border:2px solid #A855F7;width:100%;">
      <div style="font-weight:900;color:#D8B4FE;font-size:0.86rem;">${esc(ev.title)}</div>
      <div style="font-size:0.78rem;color:#F8FAFC;margin:4px 0 8px;">${esc(ev.text)}</div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        <button type="button" class="mono-choice-btn ez-ev-btn" data-ch="A">
          <strong style="color:#38BDF8;font-size:0.82rem;">${esc(ev.optA.label)}</strong>
          <span style="font-size:0.72rem;color:#CBD5E1;">${esc(ev.optA.desc)}</span>
        </button>
        <button type="button" class="mono-choice-btn ez-ev-btn" data-ch="B">
          <strong style="color:#FBBF24;font-size:0.82rem;">${esc(ev.optB.label)}</strong>
          <span style="font-size:0.72rem;color:#CBD5E1;">${esc(ev.optB.desc)}</span>
        </button>
      </div>
    </div>`;
  }

  if (p.isMyTurn && g.phase === 'CHOOSE_MOVE') {
    const reachNodes = (g.reachableIds || []).map(id => g.nodes[id]).filter(Boolean);
    const treasureSet = new Set(g.treasureNodeIds || []);
    return `<div class="glass-panel" style="padding:10px;border:2px solid #FBBF24;width:100%;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-weight:900;color:#FBBF24;">🎲 Dobás: ${g.lastDice} (${g.lastSteps} lépésig)</span>
        ${myUnit?.compass ? `<button type="button" class="btn btn-sm btn-cyan ez-compass-btn">🧭 Újradobás</button>` : ''}
      </div>
      <div style="font-size:0.74rem;color:#CBD5E1;margin:4px 0 6px;">Koppints egy fénylő mezőre a térképen vagy válassz alább:</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;max-height:140px;overflow-y:auto;">
        ${reachNodes.map(n => `<button type="button" class="btn btn-sm ${treasureSet.has(n.id) ? 'btn-gold' : 'btn-cyan'} ez-move-btn" data-nid="${n.id}" style="font-size:0.72rem;padding:4px 8px;">${treasureSet.has(n.id) ? '💎 ' : ''}${esc(n.name)}</button>`).join('')}
      </div>
    </div>`;
  }

  if (p.isMyTurn && g.phase === 'ROLL') {
    const shop = Object.values(g.gearShop || {});
    return `<div style="display:flex;flex-direction:column;gap:8px;width:100%;">
      <button type="button" class="btn btn-gold btn-lg ez-roll-btn" style="width:100%;">🎲 DOBJ A KOCKÁVAL!</button>
      ${g.round === 1 && myUnit ? `<div class="glass-panel" style="padding:8px;display:flex;flex-direction:column;gap:5px;">
        <div style="font-size:0.72rem;font-weight:900;color:#38BDF8;">🤠 Hős választása (1. kör):</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
          ${(g.heroes || []).map(h => `<button type="button" class="btn btn-sm ez-hero-btn" data-hid="${h.id}" style="font-size:0.7rem;padding:4px 6px;border-color:${myUnit.heroId === h.id ? '#FBBF24' : 'rgba(255,255,255,0.16)'};background:${myUnit.heroId === h.id ? 'rgba(245,158,11,0.25)' : 'rgba(15,23,42,0.7)'};">${h.icon} ${esc(h.name)}</button>`).join('')}
        </div>
      </div>` : ''}
      ${myUnit ? `<div class="glass-panel" style="padding:8px;display:flex;flex-direction:column;gap:5px;">
        <div style="font-size:0.72rem;font-weight:900;color:#FBBF24;">🏪 Felszerelés (${myUnit.gold} arany):</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">
          ${shop.map(it => {
            const owned = (it.id === 'mustang' && myUnit.mustang) || (it.id === 'winchester' && myUnit.winchester) || (it.id === 'compass' && myUnit.compass) || (it.id === 'elixir' && myUnit.hp >= myUnit.maxHp);
            return `<button type="button" class="btn btn-sm ez-buy-btn" data-gid="${it.id}" ${owned || myUnit.gold < it.cost ? 'disabled' : ''} style="font-size:0.68rem;padding:4px 6px;text-align:left;">
              <strong>${it.name}</strong><br/><span style="color:#FBBF24;">${owned ? 'Megvan' : `${it.cost} arany`}</span>
            </button>`;
          }).join('')}
        </div>
      </div>` : ''}
    </div>`;
  }

  return `<div class="glass-panel" style="padding:10px;text-align:center;color:#CBD5E1;font-size:0.82rem;">
    ${activeUnit ? `${activeUnit.heroIcon} <strong>${esc(activeUnit.name)}</strong> lép…` : esc(g.message)}
  </div>`;
}

function bindEzustActions(el, emit, rerender) {
  el.querySelectorAll('.ez-roll-btn').forEach(b => b.onclick = () => { vibrate(45); emit('game_action', { type: 'roll_dice' }); });
  el.querySelectorAll('.ez-compass-btn').forEach(b => b.onclick = () => emit('game_action', { type: 'use_compass' }));
  el.querySelectorAll('.ez-move-btn').forEach(b => b.onclick = () => { vibrate(30); emit('game_action', { type: 'move_to', nodeId: Number(b.dataset.nid) }); });
  el.querySelectorAll('.ez-ev-btn').forEach(b => b.onclick = () => emit('game_action', { type: 'resolve_event', choice: b.dataset.ch }));
  el.querySelectorAll('.ez-duel-btn').forEach(b => b.onclick = () => emit('game_action', { type: 'duel_tactic', tactic: b.dataset.t }));
  el.querySelectorAll('.ez-buy-btn').forEach(b => b.onclick = () => emit('game_action', { type: 'buy_gear', gearId: b.dataset.gid }));
  el.querySelectorAll('.ez-hero-btn').forEach(b => b.onclick = () => emit('game_action', { type: 'select_hero', heroId: b.dataset.hid }));
  el.querySelector('.ez-help-toggle')?.addEventListener('click', () => { ezHelpOpen = !ezHelpOpen; rerender(); });
}

function renderEzustToStage(el, state, compact, { emit } = {}) {
  const g = state.game;
  const p = state.privateState || {};
  const activeUnit = g.units.find(u => u.id === g.turnUnitId) || g.units[0];
  const myUnit = p.myUnit || null;

  el.innerHTML = `
    <div style="display:grid;grid-template-columns:${compact ? '1fr' : '1fr 315px'};gap:12px;height:100%;min-height:0;position:relative;">
      <div style="position:relative;display:flex;flex-direction:column;gap:6px;min-height:0;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
          <span class="hud-pill hud-pill-gold">${esc(g.message)}</span>
          <div style="display:flex;gap:6px;align-items:center;">
            <span class="hud-pill" style="font-size:0.74rem;">🏆 Cél: ${g.targetTreasures} 💎 • ${g.round}/${g.maxRounds}. kör</span>
            <button type="button" class="btn btn-sm ez-help-toggle" style="font-size:0.72rem;padding:4px 10px;">❓ Súgó</button>
          </div>
        </div>
        ${ezHelpOpen ? `<div class="glass-panel" style="padding:10px 14px;border:2px solid #F59E0B;background:rgba(15,23,42,0.95);font-size:0.8rem;line-height:1.45;">
          <strong style="color:#FBBF24;">🏔️ Hogyan játssz?</strong><br/>
          1. <b>Dobj a kockával</b>, majd koppints a térképen egy fénylő célmezőre!<br/>
          2. Gyűjts össze <b>${g.targetTreasures} db 💎 Aranyrögöt</b> (a csillogó ládákból vagy bányákból/eseményekből).<br/>
          3. Ha megvan mind a ${g.targetTreasures}, térj vissza <b>Sheridan Városba</b> vagy az <b>Ezüst-tó Szigetére (🏰)</b> a győzelemért!
        </div>` : ''}
        <div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;background:rgba(7,11,25,0.75);border-radius:16px;border:3px solid #92400e;overflow:hidden;position:relative;">
          <canvas id="ez-map-canvas" width="1000" height="640" style="width:100%;height:100%;object-fit:contain;cursor:${p.isMyTurn && g.phase === 'CHOOSE_MOVE' ? 'pointer' : 'default'};"></canvas>
        </div>
        ${compact && emit ? `<div>${renderEzustActionPanel(g, p, activeUnit, myUnit)}</div>` : ''}
      </div>

      ${!compact ? `<div class="mono-sidebar">
        ${emit ? renderEzustActionPanel(g, p, activeUnit, myUnit) : ''}
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${g.units.map(u => `<div class="glass-panel" style="padding:7px 10px;border-color:${u.id === g.turnUnitId ? '#FBBF24' : u.color};background:${u.id === g.turnUnitId ? 'rgba(245,158,11,0.16)' : 'rgba(15,23,42,0.78)'};">
            <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:0.84rem;">
              <span>${u.heroIcon} ${esc(u.name)}</span>
              <span style="color:#FBBF24;">💎 ${u.treasures}/${g.targetTreasures}</span>
            </div>
            <div style="font-size:0.72rem;color:#CBD5E1;display:flex;justify-content:space-between;margin-top:2px;">
              <span>${'❤️'.repeat(u.hp)} • 🪙 ${u.gold}</span>
              <span>${u.mustang ? '🐎' : ''}${u.winchester ? '🔫' : ''}${u.compass ? '🧭' : ''}</span>
            </div>
          </div>`).join('')}
        </div>
        ${g.log?.length ? `<div class="glass-panel" style="padding:7px 9px;font-size:0.68rem;color:#CBD5E1;display:flex;flex-direction:column;gap:2px;">
          <div style="font-weight:900;color:#94A3B8;font-size:0.66rem;">📜 KALANDNAPLÓ</div>
          ${g.log.slice(0, 5).map(l => `<div>${esc(l)}</div>`).join('')}
        </div>` : ''}
      </div>` : ''}
    </div>`;

  const canvas = el.querySelector('#ez-map-canvas');
  if (canvas) {
    if (ezRafId) cancelAnimationFrame(ezRafId);
    const loop = () => {
      if (!document.body.contains(canvas)) return;
      drawEzustToMap(canvas, g, performance.now() / 1000);
      ezRafId = requestAnimationFrame(loop);
    };
    loop();

    if (emit) {
      canvas.onclick = (e) => {
        if (!p.isMyTurn || g.phase !== 'CHOOSE_MOVE') return;
        const rect = canvas.getBoundingClientRect();
        // Account for object-fit: contain aspect ratio (1000 / 640)
        const scale = Math.min(rect.width / 1000, rect.height / 640);
        const drawW = 1000 * scale;
        const drawH = 640 * scale;
        const offX = (rect.width - drawW) / 2;
        const offY = (rect.height - drawH) / 2;
        const mx = (e.clientX - rect.left - offX) / scale;
        const my = (e.clientY - rect.top - offY) / scale;
        const reach = new Set(g.reachableIds || []);
        let bestId = null;
        let bestDist = 34;
        for (const n of g.nodes || []) {
          if (!reach.has(n.id)) continue;
          const d = Math.hypot(mx - n.x, my - n.y);
          if (d < bestDist) {
            bestDist = d;
            bestId = n.id;
          }
        }
        if (bestId !== null) {
          vibrate(35);
          emit('game_action', { type: 'move_to', nodeId: bestId });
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

  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
      ${myUnit ? `<span class="hud-pill hud-pill-gold">${myUnit.heroIcon} ${esc(myUnit.heroName)} • 💎 ${myUnit.treasures}/${g.targetTreasures}</span>` : ''}
      ${myUnit ? `<span class="hud-pill">${'❤️'.repeat(myUnit.hp)} • 🪙 ${myUnit.gold}</span>` : ''}
    </div>
    ${myUnit ? `<div style="font-size:0.74rem;color:#94A3B8;text-align:center;">Képesség: ${esc(myUnit.heroPerk)}</div>` : ''}
    ${renderEzustActionPanel(g, p, activeUnit, myUnit)}
  `;
  bindEzustActions(el, emit, () => renderEzustToCtrl(el, state, { emit }));
}

export const ezustToRenderer = {
  renderStage: renderEzustToStage,
  renderController: renderEzustToCtrl
};
