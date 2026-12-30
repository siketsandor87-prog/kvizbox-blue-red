// ============================================================================
// AZ EZÜST-TÓ KINCSE — WESTERN KALAND-TÁRSASJÁTÉK
// ============================================================================

function soundEv(events, sound, delayMs = 0) {
  events.push({ name: 'sound_event', data: delayMs ? { sound, delayMs } : { sound } });
}

const EZUST_HEROES = [
  { id: 'winnetou', name: 'Winnetou', icon: '🪶', title: 'Apacs főnök', perk: '+1 lépés minden dobáshoz', bonusStep: 1 },
  { id: 'shatterhand', name: 'Old Shatterhand', icon: '🤠', title: 'Medveölő', perk: '+2 erő minden párbajban', bonusDuel: 2 },
  { id: 'hawkens', name: 'Sam Hawkens', icon: '🧭', title: 'Öreg csapdaállító', perk: '+15 arany minden eseménynél', bonusGold: 15 },
  { id: 'nsoci', name: 'Nšo-či', icon: '🌸', title: 'Gyógyító', perk: '+1 ÉP forrásnál & táborban', bonusHeal: 1 },
  { id: 'firehand', name: 'Old Firehand', icon: '🔫', title: 'Mesterlövész', perk: '+1 párbajerő & 20 kezdőarany', bonusDuel: 1, startGold: 20 },
  { id: 'hobble', name: 'Hobble Frank', icon: '🐎', title: 'Kalandor', perk: 'Ingyen Mustang (+1 lépés) induláskor', freeMustang: true }
];

// 34 connected nodes in 1000 x 640 western map coordinates
const EZUST_NODES = [
  // Town & West Desert (0..7)
  { id: 0, name: 'Sheridan Város', type: 'TOWN', region: 'desert', x: 110, y: 500, neighbors: [1, 8, 16] },
  { id: 1, name: 'Kaktusz-hágó', type: 'TRAIL', region: 'desert', x: 195, y: 555, neighbors: [0, 2, 16] },
  { id: 2, name: 'Vörös Kanyon', type: 'EVENT', region: 'desert', x: 300, y: 575, neighbors: [1, 3, 17] },
  { id: 3, name: 'Kísértet-bánya', type: 'MINE', region: 'desert', x: 425, y: 560, neighbors: [2, 4, 18] },
  { id: 4, name: 'Bandita-szurdok', type: 'AMBUSH', region: 'desert', x: 545, y: 575, neighbors: [3, 5, 19] },
  { id: 5, name: 'Poros Préri', type: 'TRAIL', region: 'desert', x: 675, y: 560, neighbors: [4, 6, 20] },
  { id: 6, name: 'Kiszáradt Meder', type: 'EVENT', region: 'desert', x: 805, y: 545, neighbors: [5, 7, 22] },
  { id: 7, name: 'Déli Határőrség', type: 'CAMP', region: 'desert', x: 905, y: 475, neighbors: [6, 23, 28] },

  // North Pine Forest & Apache Territory (8..15)
  { id: 8, name: 'Öreg Fenyves', type: 'TRAIL', region: 'forest', x: 95, y: 375, neighbors: [0, 9, 16] },
  { id: 9, name: 'Bölény-mező', type: 'EVENT', region: 'forest', x: 90, y: 245, neighbors: [8, 10, 17] },
  { id: 10, name: 'Medve-barlang', type: 'AMBUSH', region: 'forest', x: 135, y: 125, neighbors: [9, 11] },
  { id: 11, name: 'Apacs Tábor', type: 'CAMP', region: 'forest', x: 255, y: 95, neighbors: [10, 12, 18] },
  { id: 12, name: 'Gyógyforrás', type: 'SPRING', region: 'forest', x: 380, y: 115, neighbors: [11, 13, 19] },
  { id: 13, name: 'Sas-fészek Ösvény', type: 'EVENT', region: 'forest', x: 500, y: 90, neighbors: [12, 14, 24] },
  { id: 14, name: 'Fenyő-gerinc', type: 'TRAIL', region: 'forest', x: 635, y: 105, neighbors: [13, 15, 25] },
  { id: 15, name: 'Északi Kilátó', type: 'MINE', region: 'forest', x: 765, y: 120, neighbors: [14, 26, 27] },

  // Central Railway & River Valley (16..23)
  { id: 16, name: 'Nyugati Vasútállomás', type: 'STATION', region: 'rail', x: 210, y: 425, neighbors: [0, 1, 8, 17] },
  { id: 17, name: 'Postakocsi Megálló', type: 'EVENT', region: 'rail', x: 270, y: 315, neighbors: [2, 9, 16, 18] },
  { id: 18, name: 'Folyóhíd', type: 'TRAIL', region: 'rail', x: 375, y: 390, neighbors: [3, 11, 17, 19, 20] },
  { id: 19, name: 'Központi Vasútállomás', type: 'STATION', region: 'rail', x: 475, y: 275, neighbors: [4, 12, 18, 21, 24] },
  { id: 20, name: 'Aranymosó Patak', type: 'MINE', region: 'rail', x: 560, y: 445, neighbors: [5, 18, 21, 22] },
  { id: 21, name: 'Táborhely', type: 'CAMP', region: 'rail', x: 645, y: 350, neighbors: [19, 20, 22, 29, 33] },
  { id: 22, name: 'Keleti Vasútállomás', type: 'STATION', region: 'rail', x: 735, y: 440, neighbors: [6, 20, 21, 23, 30] },
  { id: 23, name: 'Sziklás Átjáró', type: 'TRAIL', region: 'rail', x: 845, y: 400, neighbors: [7, 22, 31] },

  // Eagle Rock & Silver Lake Shore (24..33)
  { id: 24, name: 'Sas-szikla Lába', type: 'TRAIL', region: 'lake', x: 560, y: 185, neighbors: [13, 19, 25, 29] },
  { id: 25, name: 'Brinkley Rejtekhelye', type: 'AMBUSH', region: 'lake', x: 675, y: 195, neighbors: [14, 24, 26, 33] },
  { id: 26, name: 'Ezüst-vízesés', type: 'SPRING', region: 'lake', x: 790, y: 195, neighbors: [15, 25, 27, 32] },
  { id: 27, name: 'Keleti Szirt', type: 'EVENT', region: 'lake', x: 895, y: 185, neighbors: [15, 26, 28] },
  { id: 28, name: 'Tóparti Kikötő', type: 'TRAIL', region: 'lake', x: 915, y: 315, neighbors: [7, 27, 31, 32] },
  { id: 29, name: 'Nyugati Part', type: 'EVENT', region: 'lake', x: 670, y: 275, neighbors: [21, 24, 33] },
  { id: 30, name: 'Déli Öböl', type: 'MINE', region: 'lake', x: 745, y: 345, neighbors: [22, 31, 33] },
  { id: 31, name: 'Ködös Félsziget', type: 'EVENT', region: 'lake', x: 830, y: 310, neighbors: [23, 28, 30, 32] },
  { id: 32, name: 'Északi Zátony', type: 'AMBUSH', region: 'lake', x: 845, y: 245, neighbors: [26, 28, 31, 33] },
  { id: 33, name: 'Ezüst-tó Szigete (Erőd)', type: 'FORT', region: 'lake', x: 755, y: 265, neighbors: [21, 25, 29, 30, 32] }
];

const EZUST_EVENTS = [
  {
    id: 'wagon_wreck',
    title: '🚂 Törött postakocsi',
    text: 'Egy elhagyott postakocsira bukkansz a szurdokban. Átkutatod vagy továbbvágtatsz?',
    optA: { label: '💰 Átkutatom a ládát', desc: '70%: +45 arany | 30%: bandita les (-1 ÉP)', effect: 'WAGON_SEARCH' },
    optB: { label: '🐎 Gyorsan továbbhaladok', desc: 'Biztos +15 arany & +1 ÉP pihenés', effect: 'SAFE_REST', gold: 15, hp: 1 }
  },
  {
    id: 'apache_fire',
    title: '🔥 Apacs tábortűz',
    text: 'Winnetou harcosai ülnek a tűz körül. Békepipát szívsz velük, vagy térképet kérsz?',
    optA: { label: '🪶 Békepipa & gyógyítás', desc: 'Teljes ÉP feltöltés (+2 ÉP) + 15 arany', effect: 'SAFE_REST', gold: 15, hp: 2 },
    optB: { label: '🗺️ Titkos ösvény', desc: 'Ingyen átugrasz egy közeli állomásra (+20 arany)', effect: 'JUMP_STATION' }
  },
  {
    id: 'gold_vein',
    title: '⛏️ Aranyér a sziklafalban',
    text: 'Csillogó rögök a hasadékban! Csákányt ragadsz, vagy csak a felszínt szeded össze?',
    optA: { label: '⛏️ Mélyre ások!', desc: '65%: +1 Aranyrög kincs! | 35%: omlás (-1 ÉP)', effect: 'DIG_NUGGET' },
    optB: { label: '🪙 Biztos aranypor', desc: '+35 arany azonnal', effect: 'SAFE_REST', gold: 35, hp: 0 }
  },
  {
    id: 'cornel_scout',
    title: '🏴‍☠️ Cornel felderítője',
    text: 'Cornel Brinkley egyik embere figyel a bokorból! Kihívod vagy félrevezeted?',
    optA: { label: '🔫 Lefegyverzem!', desc: '+40 arany, ha van Winchestered (különben +20)', effect: 'DISARM' },
    optB: { label: '🏜️ Csapdát állítok', desc: 'Minden ellenféltől elszívsz 10 aranyat', effect: 'DRAIN_GOLD', amount: 10 }
  },
  {
    id: 'silver_spring',
    title: '💧 Ezüst-patak tiszta vize',
    text: 'A hegyi forrásnál megpihensz. Mit viszel magaddal?',
    optA: { label: '❤️ Feltöltöm a kulacsot', desc: '+2 ÉP és +15 arany', effect: 'SAFE_REST', gold: 15, hp: 2 },
    optB: { label: '🧭 Térképvázlat', desc: '+40 arany & bónusz iránytű-jutalom', effect: 'SAFE_REST', gold: 40, hp: 0 }
  },
  {
    id: 'saloon_poker',
    title: '🃏 Tábori pókerparti',
    text: 'Aranyásók kártyáznak a sziklák árnyékában. Beülsz egy leosztásra?',
    optA: { label: '🎲 All-in! (50/50)', desc: '50%: +75 arany | 50%: -25 arany', effect: 'GAMBLE', win: 75, lose: 25 },
    optB: { label: '☕ Inkább figyelek', desc: '+20 arany biztos tipp-jutalom', effect: 'SAFE_REST', gold: 20, hp: 0 }
  }
];

const GEAR_SHOP = {
  mustang: { id: 'mustang', name: '🐎 Gyors Mustang', cost: 40, desc: '+2 lépés minden körben' },
  winchester: { id: 'winchester', name: '🔫 Ezüstpuska', cost: 50, desc: '+2 erő párbajban' },
  elixir: { id: 'elixir', name: '🧪 Gyógyelixír', cost: 25, desc: '+2 ÉP azonnal' },
  compass: { id: 'compass', name: '🧭 Arany iránytű', cost: 35, desc: 'Bónusz újradobás (+1 dobás)' }
};

const TACTIC_BEATS = { shoot: 'dodge', dodge: 'cover', cover: 'shoot' };
const TACTIC_LABELS = { shoot: '🔫 Gyors lövés', cover: '🛡️ Fedezék', dodge: '💨 Kitérés' };

function bfsReachable(startId, maxSteps) {
  const dist = new Map([[startId, 0]]);
  const q = [startId];
  while (q.length > 0) {
    const cur = q.shift();
    const d = dist.get(cur);
    if (d >= maxSteps) continue;
    const node = EZUST_NODES[cur];
    if (!node) continue;
    for (const nb of node.neighbors) {
      if (!dist.has(nb)) {
        dist.set(nb, d + 1);
        q.push(nb);
      }
    }
  }
  dist.delete(startId);
  return Array.from(dist.keys());
}

function bfsNextStepToward(startId, targetIds, maxSteps) {
  const targetSet = new Set(targetIds);
  const parent = new Map([[startId, null]]);
  const dist = new Map([[startId, 0]]);
  const q = [startId];
  let bestTarget = null;
  while (q.length > 0) {
    const cur = q.shift();
    if (cur !== startId && targetSet.has(cur)) {
      bestTarget = cur;
      break;
    }
    const node = EZUST_NODES[cur];
    if (!node) continue;
    for (const nb of node.neighbors) {
      if (!dist.has(nb)) {
        dist.set(nb, dist.get(cur) + 1);
        parent.set(nb, cur);
        q.push(nb);
      }
    }
  }
  const reachable = bfsReachable(startId, maxSteps);
  if (bestTarget === null) return reachable[0] ?? startId;
  // Walk back from bestTarget to find the furthest node along the shortest path within maxSteps
  let trace = bestTarget;
  while (trace !== null && dist.get(trace) > maxSteps) {
    trace = parent.get(trace);
  }
  if (trace !== null && trace !== startId) return trace;
  return reachable[0] ?? startId;
}

const ezust_to = {
  init(room, options = {}) {
    const targetTreasures = Math.max(2, Math.min(5, Number(options.targetTreasures) || 3));
    const maxRounds = Math.max(8, Math.min(30, Number(options.maxRounds) || 14));
    const startGold = Math.max(20, Number(options.startGold) || 60);

    const units = room.teams.slice(0, 6).map((t, i) => {
      const hero = EZUST_HEROES[i % EZUST_HEROES.length];
      return {
        id: t.id,
        name: t.name,
        color: t.color,
        heroId: hero.id,
        heroName: hero.name,
        heroIcon: hero.icon,
        heroTitle: hero.title,
        heroPerk: hero.perk,
        pos: 0,
        hp: 5,
        maxHp: 5,
        gold: startGold + (hero.startGold || 0),
        treasures: 0,
        delivered: false,
        mustang: Boolean(hero.freeMustang),
        winchester: false,
        compass: false,
        duelWins: 0
      };
    });

    // Spawn 5 active treasure chests on scenic nodes across the map
    const chestPool = [3, 10, 15, 20, 25, 27, 30, 32, 33];
    const treasureNodeIds = chestPool.slice(0, 5);

    return {
      gameId: 'ezust_to',
      phase: 'ROLL', // ROLL | CHOOSE_MOVE | EVENT_CHOICE | DUEL | GAME_OVER
      targetTreasures,
      maxRounds,
      round: 1,
      turnIdx: 0,
      units,
      nodes: EZUST_NODES,
      treasureNodeIds,
      reachableIds: [],
      lastDice: 0,
      lastSteps: 0,
      pendingEvent: null,
      duel: null,
      nextBotAt: 0,
      log: ['🏔️ Az Ezüst-tó kincse expedíció elindult Sheridanból!'],
      message: `${units[0]?.heroIcon || ''} ${units[0]?.name} dob! Gyűjts ${targetTreasures} aranyrögöt és térj haza!`
    };
  },

  addLog(st, text) {
    st.log.unshift(text);
    if (st.log.length > 10) st.log.length = 10;
  },

  respawnTreasure(st, takenId) {
    st.treasureNodeIds = st.treasureNodeIds.filter(id => id !== takenId);
    const candidates = EZUST_NODES
      .filter(n => n.id !== 0 && n.id !== takenId && !st.treasureNodeIds.includes(n.id) && (n.type === 'MINE' || n.type === 'EVENT' || n.type === 'AMBUSH' || n.type === 'FORT' || n.region === 'lake'))
      .map(n => n.id);
    if (candidates.length > 0) {
      st.treasureNodeIds.push(candidates[Math.floor(Math.random() * candidates.length)]);
    }
  },

  heroOf(u) {
    return EZUST_HEROES.find(h => h.id === u.heroId) || EZUST_HEROES[0];
  },

  calcScore(u) {
    return u.treasures * 250 + u.gold + u.duelWins * 40 + (u.delivered ? 300 : 0);
  },

  endGame(room, st, events, reasonText) {
    st.phase = 'GAME_OVER';
    const ranked = st.units
      .map(u => ({ ...u, score: this.calcScore(u) }))
      .sort((a, b) => b.score - a.score);
    st.message = reasonText || `🏆 Győztes: ${ranked[0]?.heroIcon} ${ranked[0]?.name} (${ranked[0]?.score} pont)!`;
    this.addLog(st, st.message);
    soundEv(events, 'applause');
    room.awardChampionship('ezust_to', 'Az Ezüst-tó kincse', ranked.map((u, i) => ({
      id: u.id, isTeam: true, points: Math.max(100, 600 - i * 150), label: u.name
    })));
  },

  advanceTurn(room, st, events) {
    const next = (st.turnIdx + 1) % st.units.length;
    if (next === 0) st.round += 1;
    if (st.round > st.maxRounds) {
      this.endGame(room, st, events);
      return;
    }
    st.turnIdx = next;
    st.phase = 'ROLL';
    st.reachableIds = [];
    st.pendingEvent = null;
    st.duel = null;
    const u = st.units[st.turnIdx];
    st.message = `${u.heroIcon} ${u.name} (${u.heroName}) köre! (${st.round}/${st.maxRounds}. kör)`;
  },

  resolveLanding(room, st, unit, events) {
    const node = EZUST_NODES[unit.pos];

    // Check victory condition: carrying >= targetTreasures and arrived at Sheridan (0) or Ezüst-tó Erőd (33)
    if (unit.treasures >= st.targetTreasures && (node.id === 0 || node.id === 33)) {
      unit.delivered = true;
      this.endGame(room, st, events, `🏆 ${unit.heroIcon} ${unit.name} hazavitte a ${unit.treasures} aranyrögöt — AZ EZÜST-TÓ HŐSE!`);
      return;
    }

    // Collect treasure chest if present on this node
    if (st.treasureNodeIds.includes(node.id)) {
      unit.treasures += 1;
      unit.gold += 35;
      this.respawnTreasure(st, node.id);
      this.addLog(st, `💎 ${unit.name} talált egy Aranyrögöt itt: ${node.name} (${unit.treasures}/${st.targetTreasures})!`);
      soundEv(events, 'applause');
      if (unit.treasures >= st.targetTreasures && (node.id === 0 || node.id === 33)) {
        unit.delivered = true;
        this.endGame(room, st, events, `🏆 ${unit.heroIcon} ${unit.name} megszerezte a kincset az Erődben!`);
        return;
      }
    }

    // Check PvP duel if landing on another player's node (outside safe Town 0)
    const rival = node.id !== 0 ? st.units.find(o => o.id !== unit.id && o.pos === node.id) : null;
    if (rival) {
      st.phase = 'DUEL';
      st.duel = {
        mode: 'PVP',
        attackerId: unit.id,
        attackerName: unit.name,
        defenderId: rival.id,
        defenderName: rival.name,
        attackerTactic: null,
        defenderTactic: null,
        deadline: Date.now() + 14000
      };
      st.message = `⚔️ PÁRBAJ! ${unit.name} vs ${rival.name} (${node.name})!`;
      this.addLog(st, st.message);
      soundEv(events, 'tension');
      return;
    }

    if (node.type === 'AMBUSH') {
      st.phase = 'DUEL';
      st.duel = {
        mode: 'BANDIT',
        attackerId: unit.id,
        attackerName: unit.name,
        defenderId: 'cornel',
        defenderName: 'Cornel Brinkley bandája',
        attackerTactic: null,
        defenderTactic: ['shoot', 'cover', 'dodge'][Math.floor(Math.random() * 3)],
        deadline: Date.now() + 14000
      };
      st.message = `🏴‍☠️ RAJTAÜTÉS! Cornel emberei megtámadták ${unit.name}-t!`;
      this.addLog(st, st.message);
      soundEv(events, 'tension');
      return;
    }

    if (node.type === 'EVENT') {
      const ev = EZUST_EVENTS[Math.floor(Math.random() * EZUST_EVENTS.length)];
      st.pendingEvent = ev;
      st.phase = 'EVENT_CHOICE';
      st.message = `🃏 ${unit.name}: ${ev.title}`;
      soundEv(events, 'card_deal');
      return;
    }

    if (node.type === 'MINE') {
      const bonus = 30 + Math.floor(Math.random() * 3) * 10;
      unit.gold += bonus;
      this.addLog(st, `⛏️ ${unit.name} ${bonus} aranyat bányászott (${node.name}).`);
      soundEv(events, 'correct');
    } else if (node.type === 'SPRING' || node.type === 'CAMP' || node.type === 'TOWN') {
      const h = this.heroOf(unit);
      const heal = 1 + (h.bonusHeal || 0);
      unit.hp = Math.min(unit.maxHp, unit.hp + heal);
      if (node.type === 'TOWN') unit.gold += 20;
      this.addLog(st, `🏕️ ${unit.name} megpihent (${node.name}, +${heal} ÉP${node.type === 'TOWN' ? ', +20 arany' : ''}).`);
      soundEv(events, 'correct');
    } else if (node.type === 'STATION') {
      unit.gold += 15;
      this.addLog(st, `🚂 ${unit.name} vasútállomásra ért (+15 arany).`);
      soundEv(events, 'card_slide');
    } else {
      unit.gold += 10;
    }

    this.advanceTurn(room, st, events);
  },

  resolveDuelOutcome(room, st, events) {
    const d = st.duel;
    if (!d) return;
    const atk = st.units.find(u => u.id === d.attackerId);
    const def = d.mode === 'PVP' ? st.units.find(u => u.id === d.defenderId) : null;
    if (!atk) { this.advanceTurn(room, st, events); return; }

    const tA = d.attackerTactic || 'shoot';
    const tD = d.defenderTactic || ['shoot', 'cover', 'dodge'][Math.floor(Math.random() * 3)];

    const hA = this.heroOf(atk);
    let scoreA = 1 + Math.floor(Math.random() * 6) + (hA.bonusDuel || 0) + (atk.winchester ? 2 : 0);
    let scoreD = 1 + Math.floor(Math.random() * 6);
    if (def) {
      const hD = this.heroOf(def);
      scoreD += (hD.bonusDuel || 0) + (def.winchester ? 2 : 0);
    } else {
      scoreD += 1; // Cornel bandit bonus
    }
    if (TACTIC_BEATS[tA] === tD) scoreA += 3;
    if (TACTIC_BEATS[tD] === tA) scoreD += 3;

    if (scoreA >= scoreD) {
      atk.duelWins += 1;
      if (def) {
        if (def.treasures > 0) {
          def.treasures -= 1;
          atk.treasures += 1;
          this.addLog(st, `⚔️ ${atk.name} (${TACTIC_LABELS[tA]}) legyőzte ${def.name}-t és elvett 1 Aranyrögöt!`);
        } else {
          const loot = Math.min(def.gold, 30);
          def.gold -= loot;
          atk.gold += loot;
          this.addLog(st, `⚔️ ${atk.name} legyőzte ${def.name}-t (+${loot} arany)!`);
        }
      } else {
        atk.gold += 45;
        this.addLog(st, `🤠 ${atk.name} szétkergette Cornel bandáját (+45 arany)!`);
      }
      soundEv(events, 'applause');
    } else {
      atk.hp = Math.max(1, atk.hp - 1);
      const loss = Math.min(atk.gold, 25);
      atk.gold -= loss;
      if (def) def.gold += loss;
      this.addLog(st, `💥 ${d.defenderName} nyerte a párbajt ${atk.name} ellen (-${loss} arany, -1 ÉP)!`);
      soundEv(events, 'wrong');
    }
    st.duel = null;
    this.advanceTurn(room, st, events);
  },

  onAction(room, player, action, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER') return false;
    const unit = st.units[st.turnIdx];
    const myUnit = st.units.find(u => u.id === player.teamId);
    if (!myUnit) return false;

    // Select hero in round 1 before rolling
    if (action.type === 'select_hero' && st.round === 1 && st.phase === 'ROLL') {
      const hero = EZUST_HEROES.find(h => h.id === action.heroId);
      if (!hero) return false;
      myUnit.heroId = hero.id;
      myUnit.heroName = hero.name;
      myUnit.heroIcon = hero.icon;
      myUnit.heroTitle = hero.title;
      myUnit.heroPerk = hero.perk;
      if (hero.freeMustang) myUnit.mustang = true;
      this.addLog(st, `${myUnit.name} hőst választott: ${hero.icon} ${hero.name}!`);
      return true;
    }

    // PvP Duel defender tactic submission
    if (st.phase === 'DUEL' && st.duel && action.type === 'duel_tactic') {
      const tactic = ['shoot', 'cover', 'dodge'].includes(action.tactic) ? action.tactic : null;
      if (!tactic) return false;
      if (myUnit.id === st.duel.attackerId && !st.duel.attackerTactic) {
        st.duel.attackerTactic = tactic;
      } else if (st.duel.mode === 'PVP' && myUnit.id === st.duel.defenderId && !st.duel.defenderTactic) {
        st.duel.defenderTactic = tactic;
      } else {
        return false;
      }
      if (st.duel.attackerTactic && (st.duel.mode === 'BANDIT' || st.duel.defenderTactic)) {
        this.resolveDuelOutcome(room, st, events);
      }
      return true;
    }

    if (myUnit.id !== unit.id) return false;

    // Gear shop in ROLL phase (anywhere for elixir/compass, or in Town/Camp for mustang/winchester)
    if (st.phase === 'ROLL' && action.type === 'buy_gear') {
      const item = GEAR_SHOP[action.gearId];
      if (!item || unit.gold < item.cost) return false;
      if (item.id === 'mustang' && unit.mustang) return false;
      if (item.id === 'winchester' && unit.winchester) return false;
      if (item.id === 'compass' && unit.compass) return false;
      if (item.id === 'elixir' && unit.hp >= unit.maxHp) return false;
      unit.gold -= item.cost;
      if (item.id === 'mustang') unit.mustang = true;
      if (item.id === 'winchester') unit.winchester = true;
      if (item.id === 'compass') unit.compass = true;
      if (item.id === 'elixir') unit.hp = Math.min(unit.maxHp, unit.hp + 2);
      this.addLog(st, `🏪 ${unit.name} megvette: ${item.name} (-${item.cost} arany)`);
      soundEv(events, 'correct');
      return true;
    }

    if (st.phase === 'ROLL' && action.type === 'roll_dice') {
      const d = 1 + Math.floor(Math.random() * 6);
      const h = this.heroOf(unit);
      const steps = d + (h.bonusStep || 0) + (unit.mustang ? 2 : 0);
      st.lastDice = d;
      st.lastSteps = steps;
      st.reachableIds = bfsReachable(unit.pos, steps);
      st.phase = 'CHOOSE_MOVE';
      st.message = `🎲 ${unit.name} ${d}-est dobott (${steps} lépésig)! Válassz célmezőt a térképen!`;
      soundEv(events, 'dice');
      return true;
    }

    if (st.phase === 'CHOOSE_MOVE' && action.type === 'use_compass' && unit.compass) {
      unit.compass = false;
      const d = 1 + Math.floor(Math.random() * 6);
      const h = this.heroOf(unit);
      const steps = d + (h.bonusStep || 0) + (unit.mustang ? 2 : 0);
      st.lastDice = d;
      st.lastSteps = steps;
      st.reachableIds = bfsReachable(unit.pos, steps);
      st.message = `🧭 Iránytű újradobás: ${d} (${steps} lépés)!`;
      soundEv(events, 'dice');
      return true;
    }

    if (st.phase === 'CHOOSE_MOVE' && action.type === 'move_to') {
      const targetId = Number(action.nodeId);
      if (!st.reachableIds.includes(targetId)) return false;
      unit.pos = targetId;
      st.reachableIds = [];
      this.resolveLanding(room, st, unit, events);
      return true;
    }

    if (st.phase === 'EVENT_CHOICE' && action.type === 'resolve_event' && st.pendingEvent) {
      const ev = st.pendingEvent;
      const opt = action.choice === 'B' ? ev.optB : ev.optA;
      st.pendingEvent = null;
      const h = this.heroOf(unit);
      const perkGold = h.bonusGold || 0;
      if (perkGold) unit.gold += perkGold;

      if (opt.effect === 'SAFE_REST') {
        unit.gold += opt.gold || 0;
        unit.hp = Math.min(unit.maxHp, unit.hp + (opt.hp || 0));
        this.addLog(st, `🏕️ ${unit.name}: ${opt.label} (+${(opt.gold || 0) + perkGold} arany)`);
        soundEv(events, 'correct');
      } else if (opt.effect === 'WAGON_SEARCH') {
        if (Math.random() < 0.7) {
          unit.gold += 45;
          this.addLog(st, `💰 ${unit.name} kincset talált a postakocsiban (+${45 + perkGold} arany)!`);
          soundEv(events, 'correct');
        } else {
          unit.hp = Math.max(1, unit.hp - 1);
          this.addLog(st, `💥 Bandita les a postakocsinál! ${unit.name} -1 ÉP.`);
          soundEv(events, 'wrong');
        }
      } else if (opt.effect === 'JUMP_STATION') {
        const stations = EZUST_NODES.filter(n => n.type === 'STATION' && n.id !== unit.pos);
        const dest = stations[Math.floor(Math.random() * stations.length)];
        if (dest) unit.pos = dest.id;
        unit.gold += 20;
        this.addLog(st, `🚂 ${unit.name} gyorsvonattal ide ugrott: ${dest?.name || 'Állomás'} (+${20 + perkGold} arany)!`);
        soundEv(events, 'correct');
      } else if (opt.effect === 'DIG_NUGGET') {
        if (Math.random() < 0.65) {
          unit.treasures += 1;
          this.addLog(st, `💎 ${unit.name} kiásott egy tiszta Aranyrögöt! (${unit.treasures}/${st.targetTreasures})`);
          soundEv(events, 'applause');
        } else {
          unit.hp = Math.max(1, unit.hp - 1);
          this.addLog(st, `🪨 Sziklaomlás! ${unit.name} -1 ÉP.`);
          soundEv(events, 'wrong');
        }
      } else if (opt.effect === 'DISARM') {
        const gain = unit.winchester ? 40 : 20;
        unit.gold += gain;
        this.addLog(st, `🔫 ${unit.name} lefegyverezte Cornel emberét (+${gain + perkGold} arany)!`);
        soundEv(events, 'correct');
      } else if (opt.effect === 'DRAIN_GOLD') {
        let total = 0;
        st.units.forEach(o => {
          if (o.id !== unit.id) {
            const p = Math.min(o.gold, opt.amount || 10);
            o.gold -= p;
            unit.gold += p;
            total += p;
          }
        });
        this.addLog(st, `🏜️ ${unit.name} csapdájával elvitt ${total} aranyat a többiektől!`);
        soundEv(events, 'correct');
      } else if (opt.effect === 'GAMBLE') {
        if (Math.random() < 0.5) {
          unit.gold += opt.win;
          this.addLog(st, `🎰 ${unit.name} nyerte a pókert (+${opt.win + perkGold} arany)!`);
          soundEv(events, 'applause');
        } else {
          const loss = Math.min(unit.gold, opt.lose);
          unit.gold -= loss;
          this.addLog(st, `🃏 ${unit.name} elbukta a partit (-${loss} arany).`);
          soundEv(events, 'wrong');
        }
      }

      this.advanceTurn(room, st, events);
      return true;
    }

    return false;
  },

  onTick(room, _dt, events) {
    const st = room.gameState;
    if (st.phase === 'DUEL' && st.duel && Date.now() >= st.duel.deadline) {
      this.resolveDuelOutcome(room, st, events);
      return true;
    }
    return false;
  },

  onBotTick(room, now, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER') return false;
    if (now < (st.nextBotAt || 0)) return false;

    const botOf = (uId) => Array.from(room.players.values()).find(p => p.isBot && p.teamId === uId);

    // Handle Duel tactics for bot participants
    if (st.phase === 'DUEL' && st.duel) {
      const tactics = ['shoot', 'cover', 'dodge'];
      const atkBot = botOf(st.duel.attackerId);
      if (atkBot && !st.duel.attackerTactic) {
        st.nextBotAt = now + 900;
        this.onAction(room, atkBot, { type: 'duel_tactic', tactic: tactics[Math.floor(Math.random() * 3)] }, events);
        return true;
      }
      const defBot = st.duel.mode === 'PVP' ? botOf(st.duel.defenderId) : null;
      if (defBot && !st.duel.defenderTactic) {
        st.nextBotAt = now + 900;
        this.onAction(room, defBot, { type: 'duel_tactic', tactic: tactics[Math.floor(Math.random() * 3)] }, events);
        return true;
      }
      return false;
    }

    const unit = st.units[st.turnIdx];
    const bot = unit ? botOf(unit.id) : null;
    if (!bot) return false;

    st.nextBotAt = now + 1300;

    if (st.phase === 'ROLL') {
      if (!unit.mustang && unit.gold >= 55) {
        this.onAction(room, bot, { type: 'buy_gear', gearId: 'mustang' }, events);
        return true;
      }
      if (!unit.winchester && unit.gold >= 65) {
        this.onAction(room, bot, { type: 'buy_gear', gearId: 'winchester' }, events);
        return true;
      }
      this.onAction(room, bot, { type: 'roll_dice' }, events);
      return true;
    }

    if (st.phase === 'CHOOSE_MOVE' && st.reachableIds.length > 0) {
      const targets = unit.treasures >= st.targetTreasures ? [0, 33] : st.treasureNodeIds;
      const bestNode = bfsNextStepToward(unit.pos, targets, st.lastSteps || 1);
      const chosen = st.reachableIds.includes(bestNode) ? bestNode : st.reachableIds[0];
      this.onAction(room, bot, { type: 'move_to', nodeId: chosen }, events);
      return true;
    }

    if (st.phase === 'EVENT_CHOICE') {
      this.onAction(room, bot, { type: 'resolve_event', choice: Math.random() < 0.5 ? 'A' : 'B' }, events);
      return true;
    }

    return false;
  },

  onForceNext(room, events) {
    const st = room.gameState;
    if (st.phase === 'DUEL' && st.duel) {
      this.resolveDuelOutcome(room, st, events);
    } else if (st.phase !== 'GAME_OVER') {
      this.advanceTurn(room, st, events);
    }
  },

  getPublicState(room) {
    const st = room.gameState;
    return {
      gameId: 'ezust_to',
      phase: st.phase,
      targetTreasures: st.targetTreasures,
      round: st.round,
      maxRounds: st.maxRounds,
      turnUnitId: st.units[st.turnIdx]?.id || null,
      units: st.units.map(u => ({ ...u, score: this.calcScore(u) })),
      nodes: st.nodes,
      treasureNodeIds: st.treasureNodeIds,
      reachableIds: st.reachableIds,
      lastDice: st.lastDice,
      lastSteps: st.lastSteps,
      pendingEvent: st.pendingEvent,
      duel: st.duel,
      heroes: EZUST_HEROES,
      gearShop: GEAR_SHOP,
      log: st.log,
      message: st.message
    };
  },

  getPrivateState(room, player) {
    const st = room.gameState;
    const myUnit = st.units.find(u => u.id === player.teamId);
    const isMyTurn = st.units[st.turnIdx]?.id === player.teamId;
    const isDuelParticipant = Boolean(
      st.phase === 'DUEL' && st.duel && myUnit && (
        (myUnit.id === st.duel.attackerId && !st.duel.attackerTactic) ||
        (st.duel.mode === 'PVP' && myUnit.id === st.duel.defenderId && !st.duel.defenderTactic)
      )
    );
    return {
      isMyTurn,
      isDuelParticipant,
      myUnitId: player.teamId,
      myUnit: myUnit || null
    };
  }
};

module.exports = { ezust_to };
