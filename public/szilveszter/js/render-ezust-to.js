import { esc, vibrate } from './fx.js';

let ezHelpOpen = false;
let ezPortfolioOpen = false;
let ezHoveredTileId = null;
let ezTerrainCache = null;
const ezAnimPos = {};
let ezRafId = null;

const MW = 1280;
const MH = 680;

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

function drawPine(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#4a2e14';
  ctx.fillRect(-2, 0, 4, 6);
  ctx.fillStyle = '#2d5a27';
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    ctx.moveTo(0, -17 + k * 4);
    ctx.lineTo(-8 - k * 2, -4 + k * 3);
    ctx.lineTo(8 + k * 2, -4 + k * 3);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawCactus(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#3f6212';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, -18);
  ctx.moveTo(0, -8); ctx.lineTo(-6, -8); ctx.lineTo(-6, -14);
  ctx.moveTo(0, -11); ctx.lineTo(6, -11); ctx.lineTo(6, -16);
  ctx.stroke();
  ctx.restore();
}

function drawHouse(ctx, x, y, w, h, roofColor = '#b91c1c', wallColor = '#f5e6c8') {
  ctx.save();
  ctx.fillStyle = wallColor;
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.4;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = roofColor;
  ctx.beginPath();
  ctx.moveTo(x - 3, y);
  ctx.lineTo(x + w / 2, y - h * 0.65);
  ctx.lineTo(x + w + 3, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSteamboat(ctx, x, y, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  // Hull
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-28, 0); ctx.lineTo(30, 0); ctx.lineTo(22, 11); ctx.lineTo(-24, 11); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Cabin decks
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(-16, -9, 32, 9);
  ctx.strokeRect(-16, -9, 32, 9);
  ctx.fillRect(-10, -16, 20, 7);
  ctx.strokeRect(-10, -16, 20, 7);
  // Paddle wheel
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.arc(-20, 4, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Smokestacks
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(4, -27, 4, 11);
  ctx.fillRect(11, -27, 4, 11);
  ctx.restore();
}

function drawMountain(ctx, x, y, w, h) {
  ctx.fillStyle = '#8b7355';
  ctx.beginPath();
  ctx.moveTo(x, y - h); ctx.lineTo(x - w * 0.5, y); ctx.lineTo(x, y); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5c4936';
  ctx.beginPath();
  ctx.moveTo(x, y - h); ctx.lineTo(x + w * 0.5, y); ctx.lineTo(x, y); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.lineTo(x - w * 0.18, y - h * 0.64);
  ctx.lineTo(x - w * 0.04, y - h * 0.72);
  ctx.lineTo(x + w * 0.06, y - h * 0.62);
  ctx.lineTo(x + w * 0.18, y - h * 0.66);
  ctx.closePath();
  ctx.fill();
}

function drawMesa(ctx, x, y, w, h) {
  ctx.fillStyle = '#9a3412';
  ctx.beginPath();
  ctx.moveTo(x - w * 0.5, y); ctx.lineTo(x - w * 0.34, y - h); ctx.lineTo(x + w * 0.34, y - h); ctx.lineTo(x + w * 0.5, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(x - w * 0.34, y - h, w * 0.68, 7);
}

function buildTerrainCache(tiles) {
  const c = document.createElement('canvas');
  c.width = MW;
  c.height = MH;
  const ctx = c.getContext('2d');

  // 1. Warm western parchment ground
  const bg = ctx.createRadialGradient(MW * 0.5, MH * 0.45, 80, MW * 0.5, MH * 0.5, MW * 0.7);
  bg.addColorStop(0, '#ead49d');
  bg.addColorStop(0.6, '#d9b574');
  bg.addColorStop(1, '#b88948');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, MW, MH);

  // Rolling green plains
  ctx.fillStyle = 'rgba(101, 134, 62, 0.38)';
  ctx.beginPath();
  ctx.ellipse(420, 220, 290, 120, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(860, 240, 210, 130, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // 2. Winding Mississippi & Missouri Rivers (right & center-top)
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#3b82b6';
  ctx.lineWidth = 44;
  ctx.beginPath();
  ctx.moveTo(1230, 620);
  ctx.bezierCurveTo(1080, 500, 1140, 320, 1080, 175);
  ctx.bezierCurveTo(1020, 95, 840, 80, 690, 120);
  ctx.stroke();

  ctx.strokeStyle = '#7cc4ea';
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.moveTo(1230, 620);
  ctx.bezierCurveTo(1080, 500, 1140, 320, 1080, 175);
  ctx.bezierCurveTo(1020, 95, 840, 80, 690, 120);
  ctx.stroke();

  // 3. Ezüst-tó (Silver Lake) on the left
  ctx.save();
  const lg = ctx.createRadialGradient(210, 415, 25, 215, 420, 185);
  lg.addColorStop(0, '#e0f2fe');
  lg.addColorStop(0.45, '#60a5fa');
  lg.addColorStop(0.85, '#2563eb');
  lg.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.ellipse(215, 415, 165, 125, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#a3b18a';
  ctx.stroke();

  // Forested islands inside Ezüst-tó
  ctx.fillStyle = '#588157';
  ctx.beginPath(); ctx.ellipse(150, 410, 32, 22, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(275, 435, 36, 20, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // 4. Snowy Rockies (top-left) & Red-Rock Mesas around Santa Fe (bottom-center)
  drawMountain(ctx, 215, 92, 95, 58);
  drawMountain(ctx, 290, 88, 110, 68);
  drawMountain(ctx, 365, 96, 88, 52);

  drawMesa(ctx, 560, 435, 130, 52);
  drawMesa(ctx, 675, 450, 115, 48);
  drawMesa(ctx, 765, 470, 90, 38);

  // Santa Fe Adobe Mission
  drawHouse(ctx, 595, 425, 40, 26, '#9a3412', '#fef3c7');
  // New Orleans Bank + Houses
  drawHouse(ctx, 1140, 485, 36, 26, '#b91c1c', '#fde68a');
  drawHouse(ctx, 1185, 495, 32, 22, '#991b1b', '#fef3c7');
  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText('BANK', 1145, 502);

  // Memphis & St. Louis & Kansas City mini buildings
  drawHouse(ctx, 975, 340, 26, 20, '#b91c1c');
  drawHouse(ctx, 1075, 92, 28, 22, '#b91c1c');
  drawHouse(ctx, 705, 42, 28, 22, '#b91c1c');
  drawHouse(ctx, 255, 92, 26, 20, '#7c2d12');
  drawHouse(ctx, 78, 222, 26, 20, '#7c2d12');

  // Wooden railway trestle in center
  ctx.strokeStyle = '#5c3a1e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(495, 255); ctx.lineTo(725, 255); ctx.stroke();
  for (let tx = 505; tx <= 715; tx += 18) {
    ctx.beginPath(); ctx.moveTo(tx, 251); ctx.lineTo(tx, 268); ctx.stroke();
  }
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(585, 241, 34, 12);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(608, 234, 6, 8);

  // Trees & Cacti
  [[135, 395], [160, 412], [268, 430], [290, 442], [440, 195], [465, 205], [820, 220], [848, 232], [1110, 435]].forEach(([x, y]) => drawPine(ctx, x, y, 0.85));
  [[520, 490], [650, 495], [750, 505], [835, 520], [920, 510]].forEach(([x, y]) => drawCactus(ctx, x, y, 0.85));

  // Steamboats on Mississippi
  drawSteamboat(ctx, 1110, 445, 1);
  drawSteamboat(ctx, 1135, 265, -1);
  drawSteamboat(ctx, 970, 125, 1);

  // Iconic Eagle silhouette in bottom-left corner
  ctx.save();
  ctx.fillStyle = '#5c3317';
  ctx.beginPath();
  ctx.moveTo(15, 675); ctx.quadraticCurveTo(35, 590, 82, 578);
  ctx.quadraticCurveTo(106, 576, 116, 594); ctx.quadraticCurveTo(96, 610, 112, 675);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#eab308';
  ctx.beginPath();
  ctx.moveTo(106, 584); ctx.lineTo(124, 590); ctx.lineTo(108, 596); ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 5. 3D-Beveled Golden-Yellow Winding Road connecting tiles
  const drawRoadEdges = (color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const t of tiles) {
      for (const nxtId of t.next) {
        const nt = tiles[nxtId];
        if (!nt) continue;
        ctx.beginPath();
        ctx.moveTo(t.x, t.y);
        ctx.lineTo(nt.x, nt.y);
        ctx.stroke();
      }
    }
  };
  drawRoadEdges('#5c3a14', 36);
  drawRoadEdges('#b48215', 32);
  drawRoadEdges('#f3c637', 27);

  // Tile circular pads / dividers
  for (const t of tiles) {
    ctx.save();
    if (t.type === 'START') {
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(t.x, t.y, 44, 28, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#991b1b';
      ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('START', t.x, t.y);
    } else {
      ctx.fillStyle = t.type === 'TREASURE' ? '#fef08a' : '#f7d556';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (t.type === 'LUCK') {
        ctx.fillStyle = '#b91c1c';
        ctx.beginPath();
        ctx.arc(t.x, t.y, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fef2f2';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (t.type === 'TREASURE') {
        ctx.font = '16px system-ui';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💎', t.x, t.y + 1);
      } else if (t.type === 'CITY') {
        ctx.fillStyle = '#991b1b';
        ctx.font = 'bold 12px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(t.cityBonus), t.x, t.y + 1);
      }
    }
    ctx.restore();
  }

  // City White Ribbon Banners
  for (const t of tiles) {
    if (t.type === 'CITY' || t.type === 'START') {
      ctx.save();
      const bx = t.x;
      const by = t.type === 'START' ? t.y - 38 : t.y - 28;
      const label = t.name;
      ctx.font = 'bold 12px Georgia, serif';
      const tw = ctx.measureText(label).width + 18;
      ctx.fillStyle = '#fefce8';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(bx - tw / 2, by - 10, tw, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#991b1b';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx, by + 0.5);
      ctx.restore();
    }
  }

  // Compact Speech Bubbles on Event / Treasure tiles
  for (const t of tiles) {
    if (t.bubble) {
      ctx.save();
      const shortTxt = t.bubble.length > 26 ? t.bubble.slice(0, 24) + '…' : t.bubble;
      ctx.font = 'bold 9.5px system-ui, sans-serif';
      const bw = ctx.measureText(shortTxt).width + 12;
      const bx = Math.max(8, Math.min(MW - bw - 8, t.x - bw / 2));
      const by = t.y < 340 ? t.y + 20 : t.y - 36;
      ctx.fillStyle = 'rgba(255,251,235,0.92)';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 17, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#451a03';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shortTxt, bx + bw / 2, by + 8.5);
      ctx.restore();
    }
  }

  // Central Vintage Title Plaque
  ctx.save();
  ctx.fillStyle = 'rgba(69, 26, 3, 0.88)';
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(MW * 0.5 - 175, 292, 350, 54, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('AZ EZÜST-TÓ KINCSE', MW * 0.5, 311);
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 10.5px system-ui, sans-serif';
  ctx.fillText('KLASSZIKUS NEW ORLEANS KIADÁS', MW * 0.5, 333);
  ctx.restore();

  return c;
}

function drawEzustToMap(canvas, g, tSec) {
  const ctx = canvas.getContext('2d');
  if (!ezTerrainCache) {
    ezTerrainCache = buildTerrainCache(g.tiles);
  }

  ctx.clearRect(0, 0, MW, MH);
  ctx.drawImage(ezTerrainCache, 0, 0);

  // Shimmering ripples on Ezüst-tó
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.48)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    const dx = Math.sin(tSec * 2 + i * 1.3) * 8;
    ctx.beginPath();
    ctx.moveTo(145 + i * 24 + dx, 360 + i * 26);
    ctx.lineTo(182 + i * 24 + dx, 360 + i * 26);
    ctx.stroke();
  }
  ctx.restore();

  // Wooden signposts for all 24 licenses (showing owner flag if owned!)
  for (const t of g.tiles) {
    if (t.type !== 'LICENSE' || !t.licenseId) continue;
    const lic = g.licenses[t.licenseId];
    if (!lic) continue;
    const owner = lic.ownerId ? g.units.find(u => u.id === lic.ownerId) : null;
    const st = KIND_CARD_STYLE[lic.kind];

    ctx.save();
    const sx = t.x;
    const sy = t.y - 24;
    // Wooden post
    ctx.fillStyle = '#5c3a1e';
    ctx.fillRect(sx - 1.5, t.y - 14, 3, 12);
    // Plank
    ctx.fillStyle = owner ? owner.color : '#c28b4c';
    ctx.strokeStyle = '#3b1c0c';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(sx - 16, sy - 10, 32, 16, 3);
    ctx.fill();
    ctx.stroke();
    if (lic.mortgaged) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 14, sy - 8); ctx.lineTo(sx + 14, sy + 4);
      ctx.stroke();
    }
    ctx.fillStyle = owner ? '#ffffff' : '#29170a';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${st.icon}${lic.num}`, sx, sy - 2);
    ctx.restore();
  }

  // Highlight branch choices if in CHOOSE_BRANCH
  if (g.phase === 'CHOOSE_BRANCH' && g.branchOptions?.length) {
    const pulse = 18 + Math.sin(tSec * 6) * 4;
    for (const opt of g.branchOptions) {
      const tile = g.tiles[opt.nodeId];
      if (!tile) continue;
      ctx.save();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(tile.x, tile.y, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Hovered tile ring
  if (ezHoveredTileId !== null && g.tiles[ezHoveredTileId]) {
    const ht = g.tiles[ezHoveredTileId];
    ctx.save();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(ht.x, ht.y, 19, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Draw retro plastic cowboy-hat pawns
  g.units.forEach((u, idx) => {
    const tile = g.tiles[u.pos] || g.tiles[0];
    const spreadAngle = (idx / Math.max(1, g.units.length)) * Math.PI * 2;
    const ox = g.units.length > 1 ? Math.cos(spreadAngle) * 11 : 0;
    const oy = g.units.length > 1 ? Math.sin(spreadAngle) * 8 : 0;
    const tx = tile.x + ox;
    const ty = tile.y + oy;

    if (!ezAnimPos[u.id]) ezAnimPos[u.id] = { x: tx, y: ty };
    ezAnimPos[u.id].x += (tx - ezAnimPos[u.id].x) * 0.22;
    ezAnimPos[u.id].y += (ty - ezAnimPos[u.id].y) * 0.22;

    const px = ezAnimPos[u.id].x;
    const py = ezAnimPos[u.id].y;
    const isTurn = u.id === g.turnUnitId;
    const bob = isTurn ? Math.sin(tSec * 5) * 3 : 0;

    ctx.save();
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(px, py + 10, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Active turn halo
    if (isTurn) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(px, py + bob, 15, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Body (retro plastic block)
    ctx.fillStyle = u.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(px - 7, py - 5 + bob, 14, 14, 3);
    ctx.fill();
    ctx.stroke();

    // Cowboy hat brim & crown
    ctx.fillStyle = u.hatColor || u.color;
    ctx.beginPath();
    ctx.ellipse(px, py - 6 + bob, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, py - 8 + bob, 5, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Gold nugget badge if carrying gold
    if (u.nuggets > 0) {
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(px + 10, py - 10 + bob, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#451a03';
      ctx.font = 'bold 9px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(u.nuggets), px + 10, py - 10 + bob);
    }
    ctx.restore();
  });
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

function renderLuckCardHtml(card) {
  return `
    <div style="background:#f5ecd5;color:#29170a;border:2.5px solid #5c3317;border-radius:10px;padding:10px;box-shadow:0 6px 18px rgba(0,0,0,0.45);max-width:260px;margin:0 auto;">
      <div style="border:1.5px solid #78350f;border-radius:6px;padding:8px;background:#fbf4e2;">
        ${sepiaArtSvg(card.art)}
        <div style="border-top:1.5px solid #78350f;margin-top:6px;padding-top:6px;text-align:center;font-family:Georgia,serif;font-size:0.84rem;font-weight:700;line-height:1.35;">
          ${esc(card.text)}
        </div>
        ${card.drawnBy ? `<div style="text-align:center;font-size:0.68rem;color:#78350f;margin-top:4px;">Húzta: ${esc(card.drawnBy)}</div>` : ''}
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
            <b style="color:#FBBF24;">${u.score} $</b>
          </div>`).join('')}
        </div>
      </div>
    `;
  }

  const diceStr = g.lastDice && g.lastDice[0] ? `🎲 ${g.lastDice[0]} + ${g.lastDice[1]} = ${g.lastDice[0] + g.lastDice[1]}` : '';
  const cardBlock = g.activeCard ? `<div style="margin-bottom:8px;">${renderLuckCardHtml(g.activeCard)}</div>` : '';

  if (!p.isMyTurn) {
    return `
      ${cardBlock}
      <div class="glass-panel" style="padding:10px;text-align:center;font-size:0.84rem;color:#CBD5E1;">
        ⏳ Most <b>${esc(activeUnit?.name)}</b> lép… ${diceStr}
      </div>
    `;
  }

  if (g.phase === 'ROLL') {
    return `
      ${cardBlock}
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
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${lic ? renderLicenseCardHtml(lic, false) : ''}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <button type="button" id="ez-exploit-lic" class="btn btn-gold" style="font-size:0.84rem;">⛏️ Kiaknázás (2 kocka × 10 $)</button>
          <button type="button" id="ez-pass-lic" class="btn" style="font-size:0.84rem;">⏭️ Tovább</button>
        </div>
      </div>
    `;
  }

  return '';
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
    <div class="glass-panel" style="padding:10px;border:2px solid #F59E0B;background:rgba(15,23,42,0.96);max-height:290px;overflow-y:auto;">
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
    <div style="display:grid;grid-template-columns:${compact ? '1fr' : '1fr 315px'};gap:12px;height:100%;min-height:0;position:relative;">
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
        ${renderPortfolioModal(g, myUnit)}
        <div style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;background:#1a1107;border-radius:14px;border:3px solid #92400e;overflow:hidden;position:relative;">
          <canvas id="ez-map-canvas" width="${MW}" height="${MH}" style="width:100%;height:100%;object-fit:contain;cursor:${p.isMyTurn && g.phase === 'CHOOSE_BRANCH' ? 'pointer' : 'default'};"></canvas>
        </div>
        ${compact && emit ? `<div>${renderEzustActionPanel(g, p, activeUnit, myUnit)}</div>` : ''}
      </div>

      ${!compact ? `<div class="mono-sidebar">
        ${emit ? renderEzustActionPanel(g, p, activeUnit, myUnit) : (g.activeCard ? renderLuckCardHtml(g.activeCard) : '')}
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${g.units.map(u => {
            const licCount = Object.values(g.licenses).filter(l => l.ownerId === u.id).length;
            return `<div class="glass-panel" style="padding:7px 10px;border-color:${u.id === g.turnUnitId ? '#FBBF24' : u.color};background:${u.id === g.turnUnitId ? 'rgba(245,158,11,0.16)' : 'rgba(15,23,42,0.78)'};">
              <div style="display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:0.84rem;">
                <span><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${u.color};border:1px solid #fff;margin-right:5px;"></span>${esc(u.name)}</span>
                <span style="color:#FBBF24;">💵 ${u.cash} $</span>
              </div>
              <div style="font-size:0.72rem;color:#CBD5E1;display:flex;justify-content:space-between;margin-top:2px;">
                <span>🏁 ${u.laps}/${g.targetLaps} kör • 📜 ${licCount} engedély</span>
                <span>${u.nuggets ? `🪙 ${u.nuggets}` : ''}</span>
              </div>
            </div>`;
          }).join('')}
        </div>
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
      drawEzustToMap(canvas, g, performance.now() / 1000);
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
      let bestD = 26;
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
        if (!p.isMyTurn || g.phase !== 'CHOOSE_BRANCH') return;
        const id = hitTest(e);
        if (id !== null && g.branchOptions?.some(o => o.nodeId === id)) {
          vibrate(35);
          emit('game_action', { type: 'choose_branch', nodeId: id });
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

  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
      ${myUnit ? `<span class="hud-pill hud-pill-gold">💵 ${myUnit.cash} $ • 🏁 ${myUnit.laps}/${g.targetLaps} kör</span>` : ''}
      ${myUnit ? `<span class="hud-pill">📜 ${myLicCount} engedély ${myUnit.nuggets ? `• 🪙 ${myUnit.nuggets}` : ''}</span>` : ''}
    </div>
    ${renderPortfolioModal(g, myUnit)}
    ${renderEzustActionPanel(g, p, activeUnit, myUnit)}
  `;
  bindEzustActions(el, emit, () => renderEzustToCtrl(el, state, { emit }));
}

export const ezustToRenderer = {
  renderStage: renderEzustToStage,
  renderController: renderEzustToCtrl
};
