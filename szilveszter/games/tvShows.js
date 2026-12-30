const { datasets, shuffleArray } = require('../datasets');

function soundEv(events, sound) {
  events.push({ name: 'sound_event', data: { sound } });
}

function normText(s) {
  return String(s || '')
    .toUpperCase()
    .replace(/[.,!?;:'"()\-–—]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripAccents(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

// ============================================================================
// 1. LEGYEN ÖN IS MILLIOMOS!
// ============================================================================
const MILLIOMOS_PRIZES = [
  5000, 10000, 20000, 50000, 100000,
  200000, 300000, 500000, 800000, 1500000,
  3000000, 5000000, 10000000, 20000000, 50000000
];

function drawMilliomosQuestion(room, level) {
  let q = room.pools.draw('milliomos', datasets.milliomos, x => x.szint === level);
  if (!q) {
    q = room.pools.draw('milliomos', datasets.milliomos, x => Math.abs(x.szint - level) <= 2);
  }
  if (!q) q = room.pools.draw('milliomos', datasets.milliomos);
  return q;
}

const milliomos = {
  init(room, options = {}) {
    const teams = room.teams;
    const activeTeam = (options.startTeamId && teams.find(t => t.id === options.startTeamId)) || teams[0] || null;
    const startLevel = Math.max(1, Math.min(14, Number(options.startLevel) || 1));
    const maxLevel = Number(options.maxLevel) === 10 ? 10 : 15;
    const lMode = options.lifelinesMode || 'ALL';
    const lifelines = {
      fifty: lMode === 'ALL' || lMode === 'CLASSIC' || lMode === 'FIFTY_ONLY' ? options.fifty !== false : false,
      audience: lMode === 'ALL' || lMode === 'CLASSIC' ? options.audience !== false : false,
      phone: lMode === 'ALL' || lMode === 'CLASSIC' ? options.phone !== false : false,
      swap: lMode === 'ALL' ? options.swap !== false : false
    };
    const q = drawMilliomosQuestion(room, startLevel);
    return {
      gameId: 'milliomos',
      phase: 'QUESTION', // QUESTION | LOCKED | REVEAL | GAME_OVER
      level: startLevel,
      maxLevel,
      safetyNet: options.safetyNet || 'STANDARD',
      prizes: MILLIOMOS_PRIZES,
      activeTeamIdx: 0,
      activeTeamId: activeTeam ? activeTeam.id : null,
      question: q,
      hiddenOptions: [], // from 50:50
      selectedIdx: null,
      lockDeadline: null,
      revealCorrect: null,
      shadowEnabled: options.shadowEnabled !== false,
      lifelines,
      audiencePoll: null, // { active, deadline, votes: {pId: idx}, result: [p0,p1,p2,p3] }
      phoneCall: null, // { active, targetId, targetName, deadline, message, suggestedIdx }
      shadowVotes: {}, // playerId -> idx
      shadowScores: {}, // playerId -> pts
      wonAmount: 0,
      message: `${startLevel}. kérdés — ${MILLIOMOS_PRIZES[startLevel - 1].toLocaleString('hu-HU')} Ft`,
      lastActionAt: Date.now()
    };
  },

  getAdminSecrets(room) {
    const q = room.gameState?.question;
    if (!q) return null;
    return { label: 'Helyes válasz', value: `${['A', 'B', 'C', 'D'][q.helyes]}: ${q.valaszok[q.helyes]}` };
  },

  onSkipQuestion(room) {
    const st = room.gameState;
    st.question = drawMilliomosQuestion(room, st.level);
    st.hiddenOptions = [];
    st.selectedIdx = null;
    st.phase = 'QUESTION';
    st.message = `Kérdés lecserélve a Játékmester által (${st.level}. szint)!`;
  },

  onAction(room, player, action, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER') return false;

    const isActiveTeam = player.teamId === st.activeTeamId;

    // Audience poll voting (non-active guests)
    if (action.type === 'audience_vote' && st.audiencePoll?.active && !isActiveTeam) {
      const idx = Number(action.idx);
      if (idx >= 0 && idx <= 3 && !st.hiddenOptions.includes(idx)) {
        st.audiencePoll.votes[player.id] = idx;
        return true;
      }
      return false;
    }

    // Phone friend response
    if (action.type === 'phone_reply' && st.phoneCall?.active && player.id === st.phoneCall.targetId) {
      st.phoneCall.message = String(action.message || '').trim().slice(0, 120);
      if (action.suggestedIdx !== undefined && action.suggestedIdx !== null) {
        st.phoneCall.suggestedIdx = Number(action.suggestedIdx);
      }
      st.phoneCall.active = false;
      soundEv(events, 'correct');
      return true;
    }

    // Shadow-tipping by non-active players
    if (action.type === 'shadow_guess' && !isActiveTeam && st.phase === 'QUESTION') {
      const idx = Number(action.idx);
      if (idx >= 0 && idx <= 3 && !st.hiddenOptions.includes(idx)) {
        st.shadowVotes[player.id] = idx;
        return true;
      }
      return false;
    }

    if (!isActiveTeam) return false;

    if (st.phase === 'QUESTION') {
      if (action.type === 'select_answer') {
        const idx = Number(action.idx);
        if (idx < 0 || idx > 3 || st.hiddenOptions.includes(idx)) return false;
        st.selectedIdx = idx;
        st.phase = 'LOCKED';
        st.lockDeadline = Date.now() + 2200;
        st.message = `${['A', 'B', 'C', 'D'][idx]} megjelölve! Véglegesítsük...`;
        soundEv(events, 'tension');
        return true;
      }

      if (action.type === 'walk_away' && st.level > 1) {
        st.wonAmount = MILLIOMOS_PRIZES[st.level - 2] || 0;
        st.phase = 'GAME_OVER';
        st.message = `Megálltak! Nyeremény: ${st.wonAmount.toLocaleString('hu-HU')} Ft!`;
        soundEv(events, 'applause');
        this.finishGame(room);
        return true;
      }

      if (action.type === 'use_lifeline') {
        const lf = action.lifeline;
        if (lf === 'fifty' && st.lifelines.fifty) {
          st.lifelines.fifty = false;
          const wrongs = [0, 1, 2, 3].filter(i => i !== st.question.helyes);
          const keepWrong = wrongs[Math.floor(Math.random() * wrongs.length)];
          st.hiddenOptions = wrongs.filter(i => i !== keepWrong);
          st.message = 'Felező használva! Két helytelen válasz eltűnt.';
          return true;
        }
        if (lf === 'audience' && st.lifelines.audience) {
          st.lifelines.audience = false;
          st.audiencePoll = {
            active: true,
            deadline: Date.now() + 14000,
            votes: {},
            result: null
          };
          st.message = 'Közönség segítsége! Szavazzatok a telefonotokon (14 mp)!';
          soundEv(events, 'tension');
          return true;
        }
        if (lf === 'phone' && st.lifelines.phone) {
          const candidates = Array.from(room.players.values()).filter(p => p.teamId !== st.activeTeamId);
          const target = candidates.find(p => p.id === action.targetId) || candidates[0];
          if (!target) return false;
          st.lifelines.phone = false;
          st.phoneCall = {
            active: true,
            targetId: target.id,
            targetName: target.name,
            deadline: Date.now() + 25000,
            message: null,
            suggestedIdx: null
          };
          st.message = `Telefonos segítség: ${target.name} hívása...`;
          soundEv(events, 'phone_ring');
          return true;
        }
        if (lf === 'swap' && st.lifelines.swap && st.level > 10) {
          st.lifelines.swap = false;
          st.question = drawMilliomosQuestion(room, st.level);
          st.hiddenOptions = [];
          st.selectedIdx = null;
          st.message = 'Kérdéscsere megtörtént!';
          return true;
        }
      }
    }
    return false;
  },

  onTick(room, _dt, events) {
    const st = room.gameState;
    const now = Date.now();
    let changed = false;

    if (st.audiencePoll?.active && now >= st.audiencePoll.deadline) {
      this.finalizeAudiencePoll(room, st);
      soundEv(events, 'correct');
      changed = true;
    }

    if (st.phoneCall?.active && now >= st.phoneCall.deadline) {
      st.phoneCall.active = false;
      if (!st.phoneCall.message) {
        st.phoneCall.message = 'Lejárt a 25 másodperc!';
      }
      changed = true;
    }

    if (st.phase === 'LOCKED' && now >= st.lockDeadline) {
      soundEv(events, 'stop_tension');
      const correct = st.selectedIdx === st.question.helyes;
      st.revealCorrect = st.question.helyes;
      st.phase = 'REVEAL';
      st.lockDeadline = now + 2600;

      // Award shadow tippers
      for (const [pId, guess] of Object.entries(st.shadowVotes)) {
        if (guess === st.question.helyes) {
          st.shadowScores[pId] = (st.shadowScores[pId] || 0) + 150;
        }
      }

      if (correct) {
        st.wonAmount = MILLIOMOS_PRIZES[st.level - 1];
        st.message = `HELYES VÁLASZ! (${st.wonAmount.toLocaleString('hu-HU')} Ft)`;
        soundEv(events, st.level === 15 ? 'applause' : 'correct');
      } else {
        let safe = 0;
        if (st.safetyNet !== 'NONE') {
          if (st.safetyNet === 'STANDARD' && st.level > 10) safe = MILLIOMOS_PRIZES[9];
          else if (st.level > 5) safe = MILLIOMOS_PRIZES[4];
        }
        st.wonAmount = safe;
        st.message = `Sajnos rossz válasz! Garantált nyeremény: ${safe.toLocaleString('hu-HU')} Ft`;
        soundEv(events, 'wrong');
      }
      changed = true;
    } else if (st.phase === 'REVEAL' && now >= st.lockDeadline) {
      if (st.selectedIdx === st.question.helyes && st.level < (st.maxLevel || 15)) {
        st.level += 1;
        st.phase = 'QUESTION';
        st.question = drawMilliomosQuestion(room, st.level);
        st.hiddenOptions = [];
        st.selectedIdx = null;
        st.revealCorrect = null;
        st.shadowVotes = {};
        st.audiencePoll = null;
        st.phoneCall = null;
        st.message = `${st.level}. kérdés — ${MILLIOMOS_PRIZES[st.level - 1].toLocaleString('hu-HU')} Ft-ért!`;
      } else {
        st.phase = 'GAME_OVER';
        this.finishGame(room);
      }
      changed = true;
    }

    return changed;
  },

  finalizeAudiencePoll(room, st) {
    st.audiencePoll.active = false;
    const counts = [0, 0, 0, 0];
    const votes = Object.values(st.audiencePoll.votes);
    if (votes.length > 0) {
      for (const v of votes) if (v >= 0 && v <= 3) counts[v]++;
      const total = counts.reduce((a, b) => a + b, 0) || 1;
      st.audiencePoll.result = counts.map(c => Math.round((c / total) * 100));
    } else {
      // Simulated studio audience fallback when solo
      const ans = st.question.helyes;
      const pcts = [10, 10, 10, 10];
      pcts[ans] = 65;
      st.hiddenOptions.forEach(h => { pcts[ans] += pcts[h]; pcts[h] = 0; });
      const sum = pcts.reduce((a, b) => a + b, 0);
      st.audiencePoll.result = pcts.map(p => Math.round((p / sum) * 100));
    }
  },

  onBotTick(room, now, events) {
    const st = room.gameState;
    const activeTeam = room.getTeam(st.activeTeamId);
    const activeHasHuman = activeTeam?.members?.some(m => !m.isBot);
    if (st.phase === 'QUESTION' && activeTeam && !activeHasHuman && st.lastActionAt && now - st.lastActionAt > 2500) {
      const bot = activeTeam.members[0];
      if (bot) {
        const idx = Math.random() < 0.7 ? st.question.helyes : Math.floor(Math.random() * 4);
        this.onAction(room, bot, { type: 'select_answer', idx }, events);
        return true;
      }
    }
    if (st.audiencePoll?.active) {
      for (const p of room.players.values()) {
        if (p.isBot && p.teamId !== st.activeTeamId && !(p.id in st.audiencePoll.votes)) {
          const valid = [0, 1, 2, 3].filter(i => !st.hiddenOptions.includes(i));
          st.audiencePoll.votes[p.id] = Math.random() < 0.72
            ? st.question.helyes
            : valid[Math.floor(Math.random() * valid.length)];
        }
      }
    }
    if (st.phoneCall?.active) {
      const target = room.players.get(st.phoneCall.targetId);
      if (target?.isBot && now >= st.phoneCall.deadline - 22000) {
        const idx = Math.random() < 0.8 ? st.question.helyes : (st.question.helyes + 1) % 4;
        st.phoneCall.suggestedIdx = idx;
        st.phoneCall.message = `Szerintem biztosan a ${['A', 'B', 'C', 'D'][idx]} lesz a jó!`;
        st.phoneCall.active = false;
        return true;
      }
    }
    return false;
  },

  onForceNext(room, events) {
    const st = room.gameState;
    if (st.audiencePoll?.active) {
      this.finalizeAudiencePoll(room, st);
      return;
    }
    if (st.phase === 'LOCKED' || st.phase === 'REVEAL') {
      st.lockDeadline = Date.now();
      this.onTick(room, 0, events);
    }
  },

  finishGame(room) {
    const st = room.gameState;
    const placements = [];
    const activeTeam = room.getTeam(st.activeTeamId);
    const pts = Math.max(200, Math.round(st.wonAmount / 5000) + 200);
    if (activeTeam) {
      placements.push({ id: activeTeam.id, isTeam: true, points: pts, label: activeTeam.name });
    }
    for (const [pId, sc] of Object.entries(st.shadowScores)) {
      if (sc > 0) placements.push({ id: pId, isTeam: false, points: sc, label: room.players.get(pId)?.name || 'Tippelő' });
    }
    room.awardChampionship('milliomos', 'Legyen Ön is Milliomos!', placements);
  },

  getPublicState(room) {
    const st = room.gameState;
    return {
      gameId: 'milliomos',
      phase: st.phase,
      level: st.level,
      maxLevel: st.maxLevel || 15,
      prizes: st.prizes,
      activeTeamId: st.activeTeamId,
      question: st.question ? {
        szint: st.question.szint,
        kerdes: st.question.kerdes,
        valaszok: st.question.valaszok
      } : null,
      hiddenOptions: st.hiddenOptions,
      selectedIdx: st.selectedIdx,
      revealCorrect: st.revealCorrect,
      lifelines: st.lifelines,
      audiencePoll: st.audiencePoll ? {
        active: st.audiencePoll.active,
        deadline: st.audiencePoll.deadline,
        result: st.audiencePoll.result,
        voteCount: Object.keys(st.audiencePoll.votes).length
      } : null,
      phoneCall: st.phoneCall,
      wonAmount: st.wonAmount,
      lastOpenedCase: st.lastOpenedCase,
      message: st.message,
      shadowCount: Object.keys(st.shadowVotes).length
    };
  },

  getPrivateState(room, player) {
    const st = room.gameState;
    const isActive = player.teamId === st.activeTeamId;
    const guests = Array.from(room.players.values())
      .filter(p => p.teamId !== st.activeTeamId)
      .map(p => ({ id: p.id, name: p.name }));
    return {
      isActive,
      myShadowVote: st.shadowVotes[player.id] ?? null,
      myShadowScore: st.shadowScores[player.id] || 0,
      myAudienceVote: st.audiencePoll?.votes?.[player.id] ?? null,
      isPhoneTarget: st.phoneCall?.active && st.phoneCall.targetId === player.id,
      guests
    };
  }
};

// ============================================================================
// 2. HONFOGLALÓ – SZILVESZTERI TERÜLETCSATA
// ============================================================================
const honfoglalo = {
  init(room, options = {}) {
    const castleHp = Math.max(2, Math.min(4, Number(options.castleHp) || 3));
    const startingCounties = Math.max(1, Math.min(3, Number(options.startingCounties) || 1));
    const contenders = room.teams.slice(0, 4).map((t, i) => ({
      id: t.id,
      name: t.name,
      color: t.color,
      avatar: t.members?.[0]?.avatar || '',
      colorKey: ['red', 'blue', 'green', 'yellow'][i % 4],
      castleCountyId: null,
      castleHp,
      score: 0,
      shields: 0,
      doublers: 0,
      eliminated: false
    }));

    const counties = {};
    datasets.mapCounties.forEach(c => {
      counties[c.id] = {
        id: c.id,
        name: c.name,
        seat: c.seat,
        x: c.x,
        y: c.y,
        neighbors: c.neighbors,
        ownerId: null,
        isCastle: false,
        castleHp: 0,
        bonus: null // 'SHIELD' | 'DOUBLE'
      };
    });

    const bonusCount = Math.max(0, Math.min(8, Number(options.bonusCount ?? 3)));
    const bonusIds = shuffleArray(Object.keys(counties)).slice(0, bonusCount);
    bonusIds.forEach((id, idx) => {
      counties[id].bonus = idx === 0 ? 'DOUBLE' : 'SHIELD';
    });

    return {
      gameId: 'honfoglalo',
      phase: 'BASE_PICK', // BASE_PICK | EXPAND_GUESS | EXPAND_PICK | WAR_SELECT | WAR_DUEL | WAR_TIE | GAME_OVER
      contenders,
      counties,
      turnIdx: 0,
      round: 1,
      maxWarRounds: Number(options.maxWarRounds) || 6,
      timerMs: (Number(options.timerSec) || 15) * 1000,
      startingCounties,
      defaultCastleHp: castleHp,
      question: null,
      submissions: {}, // playerId -> { value, ts }
      deadline: null,
      guessRanking: null, // [{ contenderId, name, guess, diff }]
      lastReveal: null,
      pickQueue: [], // [{ contenderId, picksLeft }]
      duel: null, // { attackerId, defenderId, targetCountyId, fromCountyId }
      cannonAnim: null, // { fromCountyId, toCountyId, ts }
      message: 'Válasszatok bázisvárat a térképen!'
    };
  },

  getAdminSecrets(room) {
    const q = room.gameState?.question;
    if (!q) return null;
    if (q.type === 'MCQ') return { label: 'Helyes válasz', value: `${['A', 'B', 'C', 'D'][q.helyes]}: ${q.valaszok[q.helyes]}` };
    return { label: 'Pontos szám', value: String(q.helyes) };
  },

  onSkipQuestion(room) {
    const st = room.gameState;
    if (st.phase === 'EXPAND_GUESS' || st.phase === 'WAR_TIE') {
      st.question = room.pools.draw('hf_guess', datasets.honfoglaloGuess);
      st.submissions = {};
      st.deadline = Date.now() + (st.timerMs || 15000);
    } else if (st.phase === 'WAR_DUEL') {
      st.question = room.pools.draw('hf_mcq', datasets.honfoglaloMcq);
      st.submissions = {};
      st.deadline = Date.now() + (st.timerMs || 14000);
    }
  },

  getCurrentContender(st) {
    return st.contenders[st.turnIdx % st.contenders.length] || null;
  },

  getExpandableCounties(st, contenderId) {
    const owned = Object.values(st.counties).filter(c => c.ownerId === contenderId);
    const adjFree = new Set();
    owned.forEach(c => c.neighbors.forEach(n => {
      if (st.counties[n] && !st.counties[n].ownerId) adjFree.add(n);
    }));
    if (adjFree.size > 0) return Array.from(adjFree);
    return Object.values(st.counties).filter(c => !c.ownerId).map(c => c.id);
  },

  getAttackableCounties(st, contenderId) {
    const owned = Object.values(st.counties).filter(c => c.ownerId === contenderId);
    const targets = new Set();
    owned.forEach(c => c.neighbors.forEach(n => {
      const nc = st.counties[n];
      if (nc && nc.ownerId && nc.ownerId !== contenderId) targets.add(n);
    }));
    return Array.from(targets);
  },

  claimCounty(st, countyId, contenderId, isCastle = false) {
    const c = st.counties[countyId];
    const unit = st.contenders.find(u => u.id === contenderId);
    if (!c || !unit) return;
    c.ownerId = contenderId;
    c.isCastle = isCastle;
    c.castleHp = isCastle ? (st.defaultCastleHp || unit.castleHp || 3) : 0;
    unit.score += isCastle ? 1000 : 200;
    if (isCastle) {
      unit.castleCountyId = countyId;
      const extra = Math.max(0, (st.startingCounties || 1) - 1);
      if (extra > 0) {
        const freeNeighbors = shuffleArray(c.neighbors.filter(n => st.counties[n] && !st.counties[n].ownerId));
        for (let i = 0; i < Math.min(extra, freeNeighbors.length); i++) {
          this.claimCounty(st, freeNeighbors[i], contenderId, false);
        }
      }
    }
    if (c.bonus === 'SHIELD') { unit.shields += 1; c.bonus = null; }
    if (c.bonus === 'DOUBLE') { unit.doublers += 1; c.bonus = null; }
  },

  startNextExpandOrWar(room, st) {
    const freeCount = Object.values(st.counties).filter(c => !c.ownerId).length;
    if (freeCount === 0) {
      st.phase = 'WAR_SELECT';
      st.round = 1;
      st.turnIdx = 0;
      const u = this.getCurrentContender(st);
      st.message = `Minden megye elkelt! Indul a Várostrom! ${u.name} támad!`;
      return;
    }
    st.phase = 'EXPAND_GUESS';
    st.question = room.pools.draw('hf_guess', datasets.honfoglaloGuess);
    st.submissions = {};
    st.guessRanking = null;
    st.lastReveal = null;
    st.deadline = Date.now() + 15000;
    st.message = 'Területfoglaló tippelős kérdés!';
  },

  onAction(room, player, action, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER') return false;
    const contenderId = player.teamId;
    const unit = st.contenders.find(u => u.id === contenderId);
    if (!unit || unit.eliminated) return false;

    if (st.phase === 'BASE_PICK' && action.type === 'pick_county') {
      const current = this.getCurrentContender(st);
      if (current.id !== contenderId) return false;
      const c = st.counties[action.countyId];
      if (!c || c.ownerId) return false;

      this.claimCounty(st, c.id, contenderId, true);
      soundEv(events, 'correct');

      if (st.turnIdx < st.contenders.length - 1) {
        st.turnIdx += 1;
        st.message = `${this.getCurrentContender(st).name} választ bázisvárat!`;
      } else {
        this.startNextExpandOrWar(room, st);
      }
      return true;
    }

    if (st.phase === 'EXPAND_GUESS' && action.type === 'submit_guess') {
      const val = Number(action.value);
      if (!Number.isFinite(val)) return false;
      st.submissions[player.id] = { value: val, ts: Date.now() };
      const allSubmitted = st.contenders.every(u => u.eliminated || room.aggregateTeamVotes(u.id, st.submissions, 'NUMBER').totalVoted > 0);
      if (allSubmitted) st.deadline = Math.min(st.deadline || Date.now(), Date.now() + 700);
      return true;
    }

    if (st.phase === 'EXPAND_PICK' && action.type === 'pick_county') {
      const top = st.pickQueue[0];
      if (!top || top.contenderId !== contenderId) return false;
      const valid = this.getExpandableCounties(st, contenderId);
      if (!valid.includes(action.countyId)) return false;

      this.claimCounty(st, action.countyId, contenderId, false);
      soundEv(events, 'correct');
      top.picksLeft -= 1;
      if (top.picksLeft <= 0) st.pickQueue.shift();

      const freeLeft = Object.values(st.counties).filter(c => !c.ownerId).length;
      if (freeLeft === 0 || st.pickQueue.length === 0) {
        this.startNextExpandOrWar(room, st);
      }
      return true;
    }

    if (st.phase === 'WAR_SELECT' && action.type === 'attack_county') {
      const current = this.getCurrentContender(st);
      if (current.id !== contenderId) return false;
      const valid = this.getAttackableCounties(st, contenderId);
      if (!valid.includes(action.countyId)) return false;

      const target = st.counties[action.countyId];
      const from = Object.values(st.counties).find(c => c.ownerId === contenderId && c.neighbors.includes(target.id));
      st.cannonAnim = { fromCountyId: from ? from.id : current.castleCountyId, toCountyId: target.id, ts: Date.now() };
      soundEv(events, 'explosion');

      st.phase = 'WAR_DUEL';
      st.question = room.pools.draw('hf_mcq', datasets.honfoglaloMcq);
      st.submissions = {};
      st.deadline = Date.now() + 14000;
      st.duel = {
        attackerId: contenderId,
        defenderId: target.ownerId,
        targetCountyId: target.id,
        fromCountyId: st.cannonAnim.fromCountyId
      };
      st.message = `⚔️ OSTROM: ${current.name} megtámadta ${target.name} megyét!`;
      return true;
    }

    if (st.phase === 'WAR_DUEL' && action.type === 'submit_mcq') {
      if (contenderId !== st.duel.attackerId && contenderId !== st.duel.defenderId) return false;
      const idx = Number(action.idx);
      if (idx < 0 || idx > 3) return false;
      st.submissions[player.id] = { value: idx, ts: Date.now() };
      const aDone = room.aggregateTeamVotes(st.duel.attackerId, st.submissions, 'CHOICE').totalVoted > 0;
      const dDone = room.aggregateTeamVotes(st.duel.defenderId, st.submissions, 'CHOICE').totalVoted > 0;
      if (aDone && dDone) st.deadline = Math.min(st.deadline || Date.now(), Date.now() + 700);
      return true;
    }

    if (st.phase === 'WAR_TIE' && action.type === 'submit_guess') {
      if (contenderId !== st.duel.attackerId && contenderId !== st.duel.defenderId) return false;
      const val = Number(action.value);
      if (!Number.isFinite(val)) return false;
      st.submissions[player.id] = { value: val, ts: Date.now() };
      const aDone = room.aggregateTeamVotes(st.duel.attackerId, st.submissions, 'NUMBER').totalVoted > 0;
      const dDone = room.aggregateTeamVotes(st.duel.defenderId, st.submissions, 'NUMBER').totalVoted > 0;
      if (aDone && dDone) st.deadline = Math.min(st.deadline || Date.now(), Date.now() + 700);
      return true;
    }

    return false;
  },

  resolveExpandGuess(room, st, events) {
    const target = st.question.helyes;
    const results = st.contenders.map(u => {
      const agg = room.aggregateTeamVotes(u.id, st.submissions, 'NUMBER');
      const guess = agg.decidedValue ?? (target + Math.floor(Math.random() * 400) + 50);
      return { contenderId: u.id, name: u.name, color: u.color, guess, diff: Math.abs(guess - target) };
    }).sort((a, b) => a.diff - b.diff);

    results.forEach((r, i) => { r.picks = i === 0 ? 2 : (i === 1 ? 1 : 0); });
    st.guessRanking = results;
    st.lastReveal = {
      type: 'GUESS',
      question: st.question.kerdes,
      correctAnswer: target,
      entries: results
    };
    st.phase = 'EXPAND_GUESS_REVEAL';
    st.deadline = Date.now() + 4000;
    st.message = `Helyes válasz: ${target}! ${results[0].name} foglal 2 megyét!`;
    soundEv(events, 'correct');
  },

  resolveWarDuel(room, st, events) {
    const { attackerId, defenderId, targetCountyId } = st.duel;
    const attSub = room.aggregateTeamVotes(attackerId, st.submissions, 'CHOICE');
    const defSub = room.aggregateTeamVotes(defenderId, st.submissions, 'CHOICE');
    const attChoice = attSub.decidedValue !== null ? Number(attSub.decidedValue) : null;
    const defChoice = defSub.decidedValue !== null ? Number(defSub.decidedValue) : null;
    const attCorrect = attChoice === st.question.helyes;
    const defCorrect = defChoice === st.question.helyes;
    const isTie = attCorrect === defCorrect;
    const attacker = st.contenders.find(u => u.id === attackerId);
    const defender = st.contenders.find(u => u.id === defenderId);

    st.lastReveal = {
      type: 'MCQ',
      question: st.question.kerdes,
      valaszok: st.question.valaszok,
      correctIdx: st.question.helyes,
      isTie,
      winnerId: isTie ? null : (attCorrect ? attackerId : defenderId),
      attacker: { id: attackerId, name: attacker?.name, color: attacker?.color, choiceIdx: attChoice, correct: attCorrect },
      defender: { id: defenderId, name: defender?.name, color: defender?.color, choiceIdx: defChoice, correct: defCorrect },
      targetCountyId
    };
    st.phase = 'WAR_DUEL_REVEAL';
    st.deadline = Date.now() + 3800;
    st.message = isTie ? 'Döntetlen! Villám-tippelés következik!' : `${attCorrect ? attacker?.name : defender?.name} nyerte a párbajt!`;
    soundEv(events, isTie ? 'tension' : (attCorrect ? 'correct' : 'wrong'));
  },

  resolveWarTie(room, st, events) {
    const { attackerId, defenderId, targetCountyId } = st.duel;
    const target = st.question.helyes;
    const aGuess = room.aggregateTeamVotes(attackerId, st.submissions, 'NUMBER').decidedValue ?? (target + 999);
    const dGuess = room.aggregateTeamVotes(defenderId, st.submissions, 'NUMBER').decidedValue ?? (target + 999);
    const winnerId = Math.abs(aGuess - target) <= Math.abs(dGuess - target) ? attackerId : defenderId;
    const attacker = st.contenders.find(u => u.id === attackerId);
    const defender = st.contenders.find(u => u.id === defenderId);

    st.lastReveal = {
      type: 'TIE_GUESS',
      question: st.question.kerdes,
      correctAnswer: target,
      winnerId,
      targetCountyId,
      entries: [
        { contenderId: attackerId, name: attacker?.name, color: attacker?.color, guess: aGuess, diff: Math.abs(aGuess - target), picks: winnerId === attackerId ? 1 : 0 },
        { contenderId: defenderId, name: defender?.name, color: defender?.color, guess: dGuess, diff: Math.abs(dGuess - target), picks: winnerId === defenderId ? 1 : 0 }
      ].sort((a, b) => a.diff - b.diff)
    };
    st.phase = 'WAR_TIE_REVEAL';
    st.deadline = Date.now() + 3800;
    st.message = `Helyes válasz: ${target}! ${winnerId === attackerId ? attacker?.name : defender?.name} győzött!`;
    soundEv(events, 'correct');
  },

  applyWarOutcome(room, st, winnerId, targetCountyId, events) {
    const { attackerId, defenderId } = st.duel;
    const county = st.counties[targetCountyId];
    const attacker = st.contenders.find(u => u.id === attackerId);
    const defender = st.contenders.find(u => u.id === defenderId);

    if (winnerId === attackerId) {
      if (defender.shields > 0) {
        defender.shields -= 1;
        st.message = `🍾 ${defender.name} Pajzsa kivédte a támadást!`;
        soundEv(events, 'wrong');
      } else if (county.isCastle) {
        county.castleHp -= 1;
        if (county.castleHp <= 0) {
          // Annex all defender's counties!
          Object.values(st.counties).forEach(c => {
            if (c.ownerId === defenderId) {
              c.ownerId = attackerId;
              c.isCastle = false;
              c.castleHp = 0;
            }
          });
          defender.eliminated = true;
          attacker.score += 1200;
          st.message = `💥 ${attacker.name} lerombolta ${defender.name} bázisvárát és elfoglalta minden megyéjét!`;
          soundEv(events, 'explosion');
        } else {
          attacker.score += 300;
          st.message = `🔥 Találat ${defender.name} várára! (${county.castleHp} torony maradt)`;
          soundEv(events, 'correct');
        }
      } else {
        const mult = attacker.doublers > 0 ? 2 : 1;
        if (attacker.doublers > 0) attacker.doublers -= 1;
        county.ownerId = attackerId;
        attacker.score += 300 * mult;
        defender.score = Math.max(0, defender.score - 100);
        if (county.bonus === 'SHIELD') { attacker.shields += 1; county.bonus = null; }
        if (county.bonus === 'DOUBLE') { attacker.doublers += 1; county.bonus = null; }
        st.message = `🏴 ${attacker.name} elfoglalta ${county.name} megyét!`;
        soundEv(events, 'correct');
      }
    } else {
      defender.score += 200;
      st.message = `🛡️ ${defender.name} sikeresen megvédte ${county.name} megyét!`;
      soundEv(events, 'wrong');
    }

    // Advance turn
    const alive = st.contenders.filter(u => !u.eliminated);
    if (alive.length <= 1) {
      st.phase = 'GAME_OVER';
      this.finishGame(room, st);
      soundEv(events, 'applause');
      return;
    }

    let nextIdx = st.turnIdx + 1;
    let wrapped = false;
    while (st.contenders[nextIdx % st.contenders.length].eliminated) {
      nextIdx++;
    }
    if (nextIdx >= st.contenders.length) {
      nextIdx = nextIdx % st.contenders.length;
      wrapped = true;
    }
    st.turnIdx = nextIdx;
    if (wrapped) st.round += 1;

    if (st.round > st.maxWarRounds) {
      st.phase = 'GAME_OVER';
      this.finishGame(room, st);
      soundEv(events, 'applause');
      return;
    }

    st.phase = 'WAR_SELECT';
    st.duel = null;
  },

  onTick(room, _dt, events) {
    const st = room.gameState;
    const now = Date.now();
    if (!st.deadline || now < st.deadline) return false;

    if (st.phase === 'EXPAND_GUESS') {
      st.deadline = null;
      this.resolveExpandGuess(room, st, events);
      return true;
    }
    if (st.phase === 'EXPAND_GUESS_REVEAL') {
      st.deadline = null;
      const results = st.guessRanking || [];
      st.phase = 'EXPAND_PICK';
      st.pickQueue = [];
      if (results[0]) st.pickQueue.push({ contenderId: results[0].contenderId, picksLeft: 2 });
      if (results[1]) st.pickQueue.push({ contenderId: results[1].contenderId, picksLeft: 1 });
      st.message = `${results[0]?.name || 'Nyertes'} foglal 2 megyét!`;
      return true;
    }
    if (st.phase === 'WAR_DUEL') {
      st.deadline = null;
      this.resolveWarDuel(room, st, events);
      return true;
    }
    if (st.phase === 'WAR_DUEL_REVEAL') {
      st.deadline = null;
      if (st.lastReveal?.isTie) {
        st.phase = 'WAR_TIE';
        st.question = room.pools.draw('hf_guess', datasets.honfoglaloGuess);
        st.submissions = {};
        st.deadline = Date.now() + 12000;
        st.message = 'Döntetlen! Villám-tippelős kérdés dönti el az ostromot!';
      } else {
        this.applyWarOutcome(room, st, st.lastReveal.winnerId, st.lastReveal.targetCountyId, events);
      }
      return true;
    }
    if (st.phase === 'WAR_TIE') {
      st.deadline = null;
      this.resolveWarTie(room, st, events);
      return true;
    }
    if (st.phase === 'WAR_TIE_REVEAL') {
      st.deadline = null;
      this.applyWarOutcome(room, st, st.lastReveal.winnerId, st.lastReveal.targetCountyId, events);
      return true;
    }
    return false;
  },

  onBotTick(room, now, events) {
    const st = room.gameState;
    if (now < (st.nextBotAt || 0)) return false;
    const current = this.getCurrentContender(st);
    const botOfTeam = (teamId) => Array.from(room.players.values()).find(p => p.isBot && p.teamId === teamId);

    if (st.phase === 'BASE_PICK' && current && botOfTeam(current.id)) {
      const free = Object.values(st.counties).filter(c => !c.ownerId);
      if (free.length) {
        const pick = free[Math.floor(Math.random() * free.length)];
        st.nextBotAt = now + 1450;
        this.onAction(room, botOfTeam(current.id), { type: 'pick_county', countyId: pick.id }, events);
        return true;
      }
    }
    if (st.phase === 'EXPAND_PICK' && st.pickQueue.length) {
      const bot = botOfTeam(st.pickQueue[0].contenderId);
      if (bot) {
        const valid = this.getExpandableCounties(st, st.pickQueue[0].contenderId);
        if (valid.length) {
          st.nextBotAt = now + 1450;
          this.onAction(room, bot, { type: 'pick_county', countyId: valid[Math.floor(Math.random() * valid.length)] }, events);
          return true;
        }
      }
    }
    if (st.phase === 'EXPAND_GUESS' && st.question) {
      if (st.deadline && now < st.deadline - 13200) return false;
      for (const p of room.players.values()) {
        if (p.isBot && !(p.id in st.submissions)) {
          const err = Math.round((Math.random() - 0.5) * st.question.helyes * 0.45);
          st.submissions[p.id] = { value: Math.max(0, st.question.helyes + err), ts: Date.now() };
          st.nextBotAt = now + 700;
          return true;
        }
      }
    }
    if (st.phase === 'WAR_SELECT' && current && botOfTeam(current.id)) {
      const targets = this.getAttackableCounties(st, current.id);
      if (targets.length) {
        st.nextBotAt = now + 1450;
        this.onAction(room, botOfTeam(current.id), { type: 'attack_county', countyId: targets[Math.floor(Math.random() * targets.length)] }, events);
        return true;
      }
    }
    if ((st.phase === 'WAR_DUEL' || st.phase === 'WAR_TIE') && st.duel && st.question) {
      if (st.deadline && now < st.deadline - 13200) return false;
      for (const p of room.players.values()) {
        if (p.isBot && (p.teamId === st.duel.attackerId || p.teamId === st.duel.defenderId) && !(p.id in st.submissions)) {
          if (st.phase === 'WAR_DUEL') {
            const val = Math.random() < 0.65 ? st.question.helyes : Math.floor(Math.random() * 4);
            st.submissions[p.id] = { value: val, ts: Date.now() };
          } else {
            const err = Math.round((Math.random() - 0.5) * st.question.helyes * 0.35);
            st.submissions[p.id] = { value: Math.max(0, st.question.helyes + err), ts: Date.now() };
          }
          st.nextBotAt = now + 700;
          return true;
        }
      }
    }
    return false;
  },

  onForceNext(room, events) {
    const st = room.gameState;
    if (st.deadline) {
      st.deadline = Date.now();
      this.onTick(room, 0, events);
    }
  },

  finishGame(room, st) {
    const sorted = st.contenders.slice().sort((a, b) => b.score - a.score);
    const placements = sorted.map((u, idx) => ({
      id: u.id,
      isTeam: true,
      points: Math.max(100, 600 - idx * 150),
      label: u.name
    }));
    room.awardChampionship('honfoglalo', 'Honfoglaló', placements);
  },

  getPublicState(room) {
    const st = room.gameState;
    return {
      gameId: 'honfoglalo',
      phase: st.phase,
      contenders: st.contenders,
      counties: st.counties,
      currentContenderId: this.getCurrentContender(st)?.id || null,
      pickerId: st.pickQueue[0]?.contenderId || null,
      picksLeft: st.pickQueue[0]?.picksLeft || 0,
      round: st.round,
      maxWarRounds: st.maxWarRounds,
      question: st.question ? { type: st.question.type, kerdes: st.question.kerdes, valaszok: st.question.valaszok } : null,
      deadline: st.deadline,
      guessRanking: st.guessRanking,
      lastReveal: st.lastReveal,
      duel: st.duel,
      cannonAnim: st.cannonAnim,
      message: st.message
    };
  },

  getPrivateState(room, player) {
    const st = room.gameState;
    const cid = player.teamId;
    return {
      contenderId: cid,
      isCurrentTurn: this.getCurrentContender(st)?.id === cid,
      isPicker: st.pickQueue[0]?.contenderId === cid,
      isDuelist: st.duel ? (st.duel.attackerId === cid || st.duel.defenderId === cid) : false,
      hasSubmitted: player.id in st.submissions,
      validExpandCounties: st.phase === 'EXPAND_PICK' && st.pickQueue[0]?.contenderId === cid ? this.getExpandableCounties(st, cid) : [],
      validAttackCounties: st.phase === 'WAR_SELECT' && this.getCurrentContender(st)?.id === cid ? this.getAttackableCounties(st, cid) : []
    };
  }
};

// ============================================================================
// 3. SZERENCSEKERÉK
// ============================================================================
const WHEEL_WEDGES = [
  15000, 40000, 'CSŐD', 25000, 75000, 10000,
  'DUPLÁZÓ', 50000, 30000, 'KIMARADSZ', 100000, 20000,
  60000, 'RABLÁS', 35000, 150000, 15000, 'CSŐD',
  45000, 80000, 25000, 250000, 30000, 50000
];
const VOWELS = new Set(['A', 'Á', 'E', 'É', 'I', 'Í', 'O', 'Ó', 'Ö', 'Ő', 'U', 'Ú', 'Ü', 'Ű']);

const szerencsekerek = {
  init(room, options = {}) {
    const puzzle = room.pools.draw('szk', datasets.szerencsekerek);
    const startBonus = Number(options.startBonus) || 0;
    const vowelCost = options.vowelCost !== undefined ? Number(options.vowelCost) : 25000;
    const wheelMultiplier = Math.max(1, Math.min(3, Number(options.wheelMultiplier) || 1));
    const teams = room.teams.map(t => ({
      id: t.id,
      name: t.name,
      color: t.color,
      roundBank: startBonus,
      totalBank: 0
    }));
    return {
      gameId: 'szerencsekerek',
      phase: 'SPIN', // SPIN | SPINNING | GUESS_CONSONANT | ROB_TARGET | ROUND_WON | GAME_OVER
      teams,
      turnIdx: 0,
      round: 1,
      maxRounds: Number(options.rounds) || 3,
      puzzle,
      revealed: [],
      wedges: WHEEL_WEDGES,
      wheelAngle: 0,
      spinAnim: null, // { fromAngle, toAngle, duration, wedge }
      spinDeadline: null,
      activeWedgeValue: 0,
      vowelCost,
      startBonus,
      bankruptPenalty: options.bankruptPenalty === 'HALF' ? 'HALF' : 'FULL',
      wheelMultiplier,
      message: `${teams[0]?.name || 'Játékos'} pörget!`
    };
  },

  getAdminSecrets(room) {
    const p = room.gameState?.puzzle;
    return p ? { label: 'Megfejtés', value: p.szoveg } : null;
  },

  onSkipQuestion(room) {
    const st = room.gameState;
    st.puzzle = room.pools.draw('szk', datasets.szerencsekerek);
    st.revealed = [];
    st.phase = 'SPIN';
    st.message = 'Új feladvány betöltve!';
  },

  advanceTurn(st) {
    st.turnIdx = (st.turnIdx + 1) % st.teams.length;
    st.phase = 'SPIN';
    st.message = `${st.teams[st.turnIdx].name} következik! Pörgess a telefonon!`;
  },

  onAction(room, player, action, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER' || st.phase === 'ROUND_WON') return false;
    const team = st.teams[st.turnIdx];
    if (!team || player.teamId !== team.id) return false;

    if (st.phase === 'SPIN' && action.type === 'spin_wheel') {
      const power = Math.max(0.35, Math.min(1, Number(action.power) || 0.7));
      const extraSpins = 3 + Math.floor(power * 3);
      const targetIdx = Math.floor(Math.random() * WHEEL_WEDGES.length);
      const sliceDeg = 360 / WHEEL_WEDGES.length;
      const targetCenter = targetIdx * sliceDeg + sliceDeg / 2;
      const toAngle = st.wheelAngle + extraSpins * 360 + ((360 - targetCenter - (st.wheelAngle % 360) + 720) % 360);

      st.spinAnim = { fromAngle: st.wheelAngle, toAngle, duration: 3800, wedgeIdx: targetIdx, wedge: WHEEL_WEDGES[targetIdx] };
      st.wheelAngle = toAngle;
      st.phase = 'SPINNING';
      st.spinDeadline = Date.now() + 3900;
      st.message = `${team.name} megpörgette a kereket!`;
      return true;
    }

    if (st.phase === 'GUESS_CONSONANT' && action.type === 'guess_letter') {
      const ch = String(action.letter || '').toUpperCase().slice(0, 1);
      if (!ch || VOWELS.has(ch) || st.revealed.includes(ch)) return false;

      st.revealed.push(ch);
      const count = Array.from(st.puzzle.szoveg).filter(c => c === ch).length;
      if (count > 0) {
        const earned = count * st.activeWedgeValue;
        team.roundBank += earned;
        st.phase = 'SPIN';
        st.message = `${count}× „${ch}”! +${earned.toLocaleString('hu-HU')} Ft!`;
        soundEv(events, 'correct');
      } else {
        st.message = `Nincs „${ch}” a feladványban!`;
        soundEv(events, 'wrong');
        this.advanceTurn(st);
      }
      return true;
    }

    if ((st.phase === 'SPIN' || st.phase === 'GUESS_CONSONANT') && action.type === 'buy_vowel') {
      const ch = String(action.letter || '').toUpperCase().slice(0, 1);
      const cost = st.vowelCost ?? 25000;
      if (!VOWELS.has(ch) || st.revealed.includes(ch) || team.roundBank < cost) return false;
      team.roundBank -= cost;
      st.revealed.push(ch);
      const count = Array.from(st.puzzle.szoveg).filter(c => c === ch).length;
      soundEv(events, count > 0 ? 'correct' : 'wrong');
      st.message = count > 0 ? `${count}× „${ch}” felfedve!` : `Nincs „${ch}” betű!`;
      if (count === 0) this.advanceTurn(st);
      return true;
    }

    if (st.phase === 'ROB_TARGET' && action.type === 'rob_team') {
      const target = st.teams.find(t => t.id === action.targetTeamId && t.id !== team.id);
      if (!target) return false;
      team.roundBank += target.roundBank;
      target.roundBank = 0;
      st.activeWedgeValue = 25000;
      st.phase = 'GUESS_CONSONANT';
      st.message = `💸 ${team.name} kirabolta ${target.name} kasszáját! Válassz mássalhangzót!`;
      soundEv(events, 'explosion');
      return true;
    }

    if ((st.phase === 'SPIN' || st.phase === 'GUESS_CONSONANT') && action.type === 'solve_puzzle') {
      const attempt = normText(action.solution);
      const target = normText(st.puzzle.szoveg);
      if (attempt === target || stripAccents(attempt) === stripAccents(target)) {
        // Reveal all letters
        for (const c of st.puzzle.szoveg) {
          if (/[A-ZÁÉÍÓÖŐÚÜŰ]/.test(c) && !st.revealed.includes(c)) st.revealed.push(c);
        }
        team.totalBank += team.roundBank + 100000;
        st.teams.forEach(t => { t.roundBank = 0; });
        st.phase = 'ROUND_WON';
        st.spinDeadline = Date.now() + 3500;
        st.message = `🎉 MEGFEJTVE! ${team.name} nyerte a kört (+100.000 Ft bónusz)!`;
        soundEv(events, 'applause');
        return true;
      } else {
        st.message = `Nem jó megfejtés!`;
        soundEv(events, 'wrong');
        this.advanceTurn(st);
        return true;
      }
    }

    return false;
  },

  onTick(room, _dt, events) {
    const st = room.gameState;
    const now = Date.now();
    if (!st.spinDeadline || now < st.spinDeadline) return false;

    if (st.phase === 'SPINNING') {
      st.spinDeadline = null;
      const team = st.teams[st.turnIdx];
      const wedge = st.spinAnim.wedge;

      if (wedge === 'CSŐD') {
        if (st.bankruptPenalty === 'HALF') {
          team.roundBank = Math.floor(team.roundBank / 2);
          st.message = `💥 CSŐD! ${team.name} pénze megfeleződött!`;
        } else {
          team.roundBank = 0;
          st.message = `💥 CSŐD! ${team.name} elveszítette a körben gyűjtött pénzét!`;
        }
        soundEv(events, 'wrong');
        this.advanceTurn(st);
      } else if (wedge === 'KIMARADSZ') {
        st.message = `⏭️ KIMARADSZ! ${team.name} kimarad ebből a körből.`;
        soundEv(events, 'wrong');
        this.advanceTurn(st);
      } else if (wedge === 'DUPLÁZÓ') {
        team.roundBank = Math.max(50000, team.roundBank * 2);
        st.activeWedgeValue = 40000 * (st.wheelMultiplier || 1);
        st.phase = 'GUESS_CONSONANT';
        st.message = `✨ DUPLÁZÓ! Válassz mássalhangzót ${st.activeWedgeValue.toLocaleString('hu-HU')} Ft-ért!`;
        soundEv(events, 'correct');
      } else if (wedge === 'RABLÁS') {
        const others = st.teams.filter(t => t.id !== team.id && t.roundBank > 0);
        if (others.length > 0) {
          st.phase = 'ROB_TARGET';
          st.message = `🏴‍☠️ RABLÁS! Válassz egy csapatot, akit kirabolsz!`;
        } else {
          st.activeWedgeValue = 35000 * (st.wheelMultiplier || 1);
          st.phase = 'GUESS_CONSONANT';
          st.message = `RABLÁS (nincs kit rabolni) — válassz mássalhangzót ${st.activeWedgeValue.toLocaleString('hu-HU')} Ft-ért!`;
        }
      } else {
        st.activeWedgeValue = Number(wedge) * (st.wheelMultiplier || 1);
        st.phase = 'GUESS_CONSONANT';
        st.message = `${st.activeWedgeValue.toLocaleString('hu-HU')} Ft! Válassz mássalhangzót!`;
      }
      return true;
    }

    if (st.phase === 'ROUND_WON') {
      st.spinDeadline = null;
      if (st.round >= st.maxRounds) {
        st.phase = 'GAME_OVER';
        const sorted = st.teams.slice().sort((a, b) => b.totalBank - a.totalBank);
        room.awardChampionship('szerencsekerek', 'Szerencsekerék', sorted.map((t, i) => ({
          id: t.id, isTeam: true, points: Math.max(100, 600 - i * 150), label: t.name
        })));
      } else {
        st.round += 1;
        st.puzzle = room.pools.draw('szk', datasets.szerencsekerek);
        st.revealed = [];
        st.teams.forEach(t => { t.roundBank = st.startBonus || 0; });
        st.phase = 'SPIN';
        st.turnIdx = (st.round - 1) % st.teams.length;
        st.message = `${st.round}. kör! ${st.teams[st.turnIdx].name} pörget!`;
      }
      return true;
    }

    return false;
  },

  onBotTick(room, now, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER' || st.phase === 'ROUND_WON') return false;
    if (now < (st.nextBotAt || 0)) return false;
    const team = st.teams[st.turnIdx];
    if (!team) return false;
    const bot = Array.from(room.players.values()).find(p => p.isBot && p.teamId === team.id);
    if (!bot) return false;
    st.nextBotAt = now + 1550;

    if (st.phase === 'SPIN') {
      this.onAction(room, bot, { type: 'spin_wheel', power: 0.75 }, events);
      return true;
    }
    if (st.phase === 'GUESS_CONSONANT') {
      const common = ['T', 'S', 'L', 'K', 'R', 'N', 'M', 'G', 'B', 'D', 'Z', 'P', 'V', 'J', 'H', 'F', 'C'];
      const avail = common.filter(c => !st.revealed.includes(c));
      if (avail.length) {
        this.onAction(room, bot, { type: 'guess_letter', letter: avail[Math.floor(Math.random() * Math.min(4, avail.length))] }, events);
        return true;
      }
    }
    if (st.phase === 'ROB_TARGET') {
      const target = st.teams.filter(t => t.id !== team.id).sort((a, b) => b.roundBank - a.roundBank)[0];
      if (target) {
        this.onAction(room, bot, { type: 'rob_team', targetTeamId: target.id }, events);
        return true;
      }
    }
    return false;
  },

  onForceNext(room, events) {
    const st = room.gameState;
    if (st.spinDeadline) {
      st.spinDeadline = Date.now();
      this.onTick(room, 0, events);
    }
  },

  getPublicState(room) {
    const st = room.gameState;
    return {
      gameId: 'szerencsekerek',
      phase: st.phase,
      teams: st.teams,
      turnTeamId: st.teams[st.turnIdx]?.id || null,
      round: st.round,
      maxRounds: st.maxRounds,
      kategoria: st.puzzle?.kategoria || '',
      maskedChars: Array.from(st.puzzle?.szoveg || '').map(c => {
        if (c === ' ') return ' ';
        if (!/[A-ZÁÉÍÓÖŐÚÜŰ]/.test(c)) return c;
        return st.revealed.includes(c) ? c : '_';
      }),
      revealed: st.revealed,
      wedges: st.wedges,
      wheelAngle: st.wheelAngle,
      spinAnim: st.spinAnim,
      activeWedgeValue: st.activeWedgeValue,
      vowelCost: st.vowelCost ?? 25000,
      message: st.message
    };
  },

  getPrivateState(room, player) {
    const st = room.gameState;
    const team = st.teams[st.turnIdx];
    return {
      isMyTurn: team?.id === player.teamId,
      myRoundBank: st.teams.find(t => t.id === player.teamId)?.roundBank || 0,
      revealed: st.revealed
    };
  }
};

// ============================================================================
// 4. ÁLL AZ ALKU – CSAPAT-PÁRBAJ
// ============================================================================
const ALKU_AMOUNTS = [
  1, 5, 10, 50, 100, 250, 500, 1000, 2500, 5000, 10000,
  25000, 50000, 100000, 250000, 500000, 1000000, 2500000, 5000000, 10000000, 25000000, 50000000
];
const ALKU_ROUND_COUNTS = [5, 4, 3, 2, 1, 1, 1, 1, 1, 1];

const all_az_alku = {
  init(room, options = {}) {
    const caseCount = [12, 16, 22].includes(Number(options.caseCount)) ? Number(options.caseCount) : 22;
    let amountsPool = ALKU_AMOUNTS;
    if (caseCount === 12) {
      amountsPool = [1, 100, 1000, 10000, 50000, 100000, 500000, 1000000, 3000000, 10000000, 20000000, 50000000];
    } else if (caseCount === 16) {
      amountsPool = [1, 50, 250, 1000, 5000, 25000, 75000, 150000, 300000, 750000, 1500000, 3000000, 5000000, 10000000, 20000000, 50000000];
    }
    const shuffled = shuffleArray(amountsPool);
    const activeTeam = (options.startTeamId && room.getTeam(options.startTeamId)) || room.teams[0] || null;
    const guardians = Array.from(room.players.values()).filter(p => p.teamId !== activeTeam?.id);

    const cases = shuffled.map((amount, idx) => ({
      num: idx + 1,
      amount,
      opened: false,
      isOwn: false,
      guardianId: null,
      guardianName: null,
      bluff: null
    }));

    return {
      gameId: 'all_az_alku',
      phase: 'PICK_OWN', // PICK_OWN | OPEN_CASES | BANKER_CALL | FINAL_SWAP | GAME_OVER
      activeTeamId: activeTeam?.id || null,
      activeTeamName: activeTeam?.name || 'Főjátékos',
      cases,
      amountsList: amountsPool,
      ownCaseNum: null,
      roundIdx: 0,
      toOpenLeft: Math.min(ALKU_ROUND_COUNTS[0], Math.max(1, caseCount - 2)),
      bankerOffer: 0,
      eliminatedAmounts: [],
      guardiansReady: false,
      guardiansCount: guardians.length,
      generosity: Number(options.generosity) || 1.0,
      allowBluff: options.allowBluff !== false,
      finalSwap: options.finalSwap !== false,
      lastOpenedCase: null,
      wonAmount: 0,
      message: `${activeTeam?.name || 'Főjátékos'} választ 1 saját szerencsetáskát!`
    };
  },

  getAdminSecrets(room) {
    const st = room.gameState;
    const own = st.cases.find(c => c.isOwn);
    return own ? { label: `Saját táska (#${own.num})`, value: `${own.amount.toLocaleString('hu-HU')} Ft` } : null;
  },

  assignGuardians(room, st) {
    const guardians = Array.from(room.players.values()).filter(p => p.teamId !== st.activeTeamId);
    if (!guardians.length) return;
    let gIdx = 0;
    for (const c of st.cases) {
      if (c.isOwn) continue;
      const g = guardians[gIdx % guardians.length];
      c.guardianId = g.id;
      c.guardianName = g.name;
      gIdx++;
    }
    st.guardiansReady = true;
  },

  computeBankerOffer(st) {
    const closed = st.cases.filter(c => !c.opened);
    const avg = closed.reduce((s, c) => s + c.amount, 0) / (closed.length || 1);
    const factor = Math.min(0.95, 0.32 + st.roundIdx * 0.08);
    const raw = Math.round(avg * factor);
    if (raw >= 1000000) return Math.round(raw / 100000) * 100000;
    if (raw >= 10000) return Math.round(raw / 5000) * 5000;
    return Math.max(100, Math.round(raw / 100) * 100);
  },

  onAction(room, player, action, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER') return false;

    // Guardian bluff bubble
    if (action.type === 'guardian_bluff') {
      if (st.allowBluff === false) return false;
      const c = st.cases.find(x => x.num === Number(action.caseNum) && x.guardianId === player.id && !x.opened);
      if (!c) return false;
      c.bluff = String(action.text || '').slice(0, 32);
      return true;
    }

    if (player.teamId !== st.activeTeamId) return false;

    if (st.phase === 'PICK_OWN' && action.type === 'pick_case') {
      const c = st.cases.find(x => x.num === Number(action.caseNum));
      if (!c) return false;
      c.isOwn = true;
      st.ownCaseNum = c.num;
      this.assignGuardians(room, st);
      st.phase = 'OPEN_CASES';
      st.toOpenLeft = ALKU_ROUND_COUNTS[0];
      st.message = `Saját táska: #${c.num}! Nyiss ki ${st.toOpenLeft} táskát!`;
      soundEv(events, 'correct');
      return true;
    }

    if (st.phase === 'OPEN_CASES' && action.type === 'open_case') {
      const c = st.cases.find(x => x.num === Number(action.caseNum) && !x.opened && !x.isOwn);
      if (!c) return false;
      c.opened = true;
      st.lastOpenedCase = { num: c.num, amount: c.amount, ts: Date.now() };
      st.eliminatedAmounts.push(c.amount);
      st.toOpenLeft -= 1;
      soundEv(events, c.amount >= 1000000 ? 'wrong' : 'correct');

      const closedNonOwn = st.cases.filter(x => !x.opened && !x.isOwn);
      if (closedNonOwn.length === 0) {
        const own = st.cases.find(x => x.isOwn);
        own.opened = true;
        st.wonAmount = own.amount;
        st.phase = 'GAME_OVER';
        st.message = `A saját táskádban ${own.amount.toLocaleString('hu-HU')} Ft volt!`;
        soundEv(events, 'applause');
        this.finishGame(room, st);
        return true;
      }

      if (st.toOpenLeft <= 0) {
        st.bankerOffer = this.computeBankerOffer(st);
        st.phase = 'BANKER_CALL';
        st.message = `📞 HÍV A BANKÁR! Ajánlat: ${st.bankerOffer.toLocaleString('hu-HU')} Ft`;
        soundEv(events, 'phone_ring');
      } else {
        st.message = `Kinyitva: #${c.num} (${c.amount.toLocaleString('hu-HU')} Ft) — Még ${st.toOpenLeft} táska!`;
      }
      return true;
    }

    if (st.phase === 'BANKER_CALL' && action.type === 'banker_decision') {
      if (action.accept) {
        st.wonAmount = st.bankerOffer;
        st.cases.forEach(c => { c.opened = true; });
        st.phase = 'GAME_OVER';
        st.message = `🤝 ÁLL AZ ALKU! Nyeremény: ${st.wonAmount.toLocaleString('hu-HU')} Ft!`;
        soundEv(events, 'applause');
        this.finishGame(room, st);
      } else {
        st.roundIdx = Math.min(ALKU_ROUND_COUNTS.length - 1, st.roundIdx + 1);
        const closedNonOwn = st.cases.filter(x => !x.opened && !x.isOwn).length;
        st.toOpenLeft = Math.min(ALKU_ROUND_COUNTS[st.roundIdx], closedNonOwn);
        st.phase = 'OPEN_CASES';
        st.message = `NEM ÁLL AZ ALKU! Nyiss ki ${st.toOpenLeft} táskát!`;
        soundEv(events, 'tension');
      }
      return true;
    }

    return false;
  },

  finishGame(room, st) {
    const team = room.getTeam(st.activeTeamId);
    if (team) {
      const pts = Math.max(200, Math.round(st.wonAmount / 50000) + 250);
      room.awardChampionship('all_az_alku', 'Áll az alku', [{ id: team.id, isTeam: true, points: pts, label: team.name }]);
    }
  },

  getPublicState(room) {
    const st = room.gameState;
    return {
      gameId: 'all_az_alku',
      phase: st.phase,
      activeTeamId: st.activeTeamId,
      activeTeamName: st.activeTeamName,
      amounts: st.amountsList || ALKU_AMOUNTS,
      eliminatedAmounts: st.eliminatedAmounts,
      ownCaseNum: st.ownCaseNum,
      toOpenLeft: st.toOpenLeft,
      bankerOffer: st.bankerOffer,
      wonAmount: st.wonAmount,
      lastOpenedCase: st.lastOpenedCase,
      message: st.message,
      cases: st.cases.map(c => ({
        num: c.num,
        opened: c.opened,
        isOwn: c.isOwn,
        amount: c.opened ? c.amount : null,
        guardianName: c.guardianName,
        bluff: c.bluff
      }))
    };
  },

  getPrivateState(room, player) {
    const st = room.gameState;
    return {
      isActive: player.teamId === st.activeTeamId,
      myGuardedCases: st.cases
        .filter(c => c.guardianId === player.id && !c.opened)
        .map(c => ({ num: c.num, amount: c.amount, bluff: c.bluff }))
    };
  }
};

// ============================================================================
// 5. MARADJ TALPON!
// ============================================================================
const maradj_talpon = {
  init(room, options = {}) {
    const allPlayers = Array.from(room.players.values());
    const ring = allPlayers.map(p => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      isBot: p.isBot,
      alive: true,
      dropping: false
    }));

    if (options.padBots !== false) {
      const studioNames = ['Stúdió Gábor', 'Kvíz Kata', 'Buli Béla', 'Pezsgő Panna', 'Éjfél Erik', 'Konfetti Klára'];
      let idx = 0;
      while (ring.length < 7) {
        const sName = studioNames[idx % studioNames.length];
        ring.push({
          id: `studio_${idx + 1}`,
          name: sName,
          avatar: allPlayers[0]?.avatar || '',
          isBot: true,
          alive: true,
          dropping: false
        });
        idx++;
      }
    }

    const leader = (options.leaderId && ring.find(r => r.id === options.leaderId)) || ring[0];
    return {
      gameId: 'maradj_talpon',
      phase: 'PICK_CHALLENGER', // PICK_CHALLENGER | DUEL | DROP_ANIM | GAME_OVER
      leaderId: leader.id,
      challengerId: null,
      ring,
      passesLeft: Number(options.passes) || 2,
      turnMs: (Number(options.turnSec) || 25) * 1000,
      extraHints: Number(options.extraHints) || 0,
      activeTurnId: leader.id,
      puzzle: null,
      deadline: null,
      droppedId: null,
      message: `${leader.name} (Főjátékos) válasszon kihívót a körből!`
    };
  },

  getAdminSecrets(room) {
    const p = room.gameState?.puzzle;
    return p ? { label: 'Megfejtés', value: p.szo } : null;
  },

  applyExtraHints(puzzle, extraHints) {
    if (!puzzle || !extraHints) return puzzle;
    const pat = Array.from(puzzle.minta);
    const word = Array.from(puzzle.szo);
    let revealed = 0;
    for (let i = 0; i < pat.length && i < word.length && revealed < extraHints; i++) {
      if (pat[i] === '_') {
        pat[i] = word[i];
        revealed++;
      }
    }
    return { ...puzzle, minta: pat.join('') };
  },

  preparePuzzle(rawPuzzle, extraHints) {
    const pz = this.applyExtraHints(rawPuzzle, extraHints);
    if (!pz) return null;
    const patChars = Array.from(String(pz.minta || '').replace(/\s+/g, ''));
    const wordChars = Array.from(String(pz.szo || '').replace(/\s+/g, '').toUpperCase());
    const missing = [];
    for (let i = 0; i < patChars.length && i < wordChars.length; i++) {
      if (patChars[i] === '_') missing.push(wordChars[i]);
    }
    const abc = 'AÁEÉIÍOÓÖŐUÚÜŰBCDFGHJKLMNPRSTVZ';
    const targetLen = Math.max(10, missing.length + 6);
    const bank = [...missing];
    while (bank.length < targetLen) {
      bank.push(abc[Math.floor(Math.random() * abc.length)]);
    }
    return {
      ...pz,
      letterBank: shuffleArray(bank),
      missingCount: missing.length,
      puzzleKey: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
    };
  },

  onSkipQuestion(room) {
    const st = room.gameState;
    if (st.phase === 'DUEL') {
      st.puzzle = this.preparePuzzle(room.pools.draw('mt', datasets.maradjTalpon), st.extraHints);
      st.deadline = Date.now() + (st.turnMs || 25000);
    }
  },

  startDuelWord(room, st, playerId) {
    st.activeTurnId = playerId;
    st.puzzle = this.preparePuzzle(room.pools.draw('mt', datasets.maradjTalpon), st.extraHints);
    st.deadline = Date.now() + (st.turnMs || 25000);
    const p = st.ring.find(x => x.id === playerId);
    st.message = `${p?.name || 'Játékos'} válaszol (${Math.round((st.turnMs || 25000) / 1000)} mp)!`;
  },

  checkAnswer(puzzle, input) {
    const cleanIn = stripAccents(input).replace(/[^A-Z0-9]/g, '');
    const fullWord = stripAccents(puzzle.szo).replace(/[^A-Z0-9]/g, '');
    if (cleanIn === fullWord) return true;

    // Also allow entering just the missing letters from minta!
    const patternChars = Array.from(puzzle.minta.replace(/\s+/g, ''));
    const wordChars = Array.from(puzzle.szo.replace(/\s+/g, ''));
    if (patternChars.length === wordChars.length) {
      let missing = '';
      for (let i = 0; i < patternChars.length; i++) {
        if (patternChars[i] === '_') missing += wordChars[i];
      }
      if (cleanIn === stripAccents(missing).replace(/[^A-Z0-9]/g, '')) return true;
    }
    return false;
  },

  onAction(room, player, action, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER') return false;

    if (st.phase === 'PICK_CHALLENGER' && action.type === 'pick_challenger' && player.id === st.leaderId) {
      const target = st.ring.find(x => x.id === action.targetId && x.alive && x.id !== st.leaderId);
      if (!target) return false;
      st.challengerId = target.id;
      st.phase = 'DUEL';
      this.startDuelWord(room, st, st.challengerId);
      soundEv(events, 'tension');
      return true;
    }

    if (st.phase === 'DUEL' && player.id === st.activeTurnId) {
      if (action.type === 'pass_word' && player.id === st.leaderId && st.passesLeft > 0) {
        st.passesLeft -= 1;
        this.startDuelWord(room, st, st.challengerId);
        soundEv(events, 'correct');
        return true;
      }

      if (action.type === 'submit_word') {
        if (this.checkAnswer(st.puzzle, action.word)) {
          soundEv(events, 'correct');
          st.lastSolvedWord = { word: st.puzzle.szo, solverName: player.name, ts: Date.now() };
          const nextId = st.activeTurnId === st.leaderId ? st.challengerId : st.leaderId;
          this.startDuelWord(room, st, nextId);
          return true;
        } else {
          soundEv(events, 'wrong');
          st.message = `Nem jó! Próbáld újra, ketyeg az óra!`;
          return true;
        }
      }
    }

    return false;
  },

  onTick(room, _dt, events) {
    const st = room.gameState;
    const now = Date.now();

    if (st.phase === 'DUEL' && st.deadline && now >= st.deadline) {
      st.deadline = null;
      const loser = st.ring.find(x => x.id === st.activeTurnId);
      if (loser) {
        loser.alive = false;
        loser.dropping = true;
        st.droppedId = loser.id;
      }
      st.phase = 'DROP_ANIM';
      st.deadline = now + 2600;
      st.message = `💥 ${loser?.name || 'Játékos'} alatti csapóajtó kinyílt! (Megfejtés: ${st.puzzle?.szo})`;
      soundEv(events, 'stop_tension');
      soundEv(events, 'trapdoor');
      return true;
    }

    if (st.phase === 'DROP_ANIM' && st.deadline && now >= st.deadline) {
      st.deadline = null;
      st.ring.forEach(x => { x.dropping = false; });

      // If leader dropped, challenger becomes new leader!
      if (st.droppedId === st.leaderId && st.challengerId) {
        st.leaderId = st.challengerId;
        st.passesLeft = 2;
      }
      st.challengerId = null;
      st.droppedId = null;

      const alive = st.ring.filter(x => x.alive);
      if (alive.length <= 1) {
        st.phase = 'GAME_OVER';
        const winner = alive[0];
        st.message = `🏆 ${winner?.name || 'Győztes'} maradt talpon!`;
        soundEv(events, 'applause');
        if (winner && !winner.id.startsWith('studio_')) {
          room.awardChampionship('maradj_talpon', 'Maradj talpon!', [{ id: winner.id, isTeam: false, points: 600, label: winner.name }]);
        }
      } else {
        st.phase = 'PICK_CHALLENGER';
        const leader = st.ring.find(x => x.id === st.leaderId);
        st.message = `${leader?.name} válasszon új kihívót!`;
      }
      return true;
    }

    return false;
  },

  onBotTick(room, now, events) {
    const st = room.gameState;
    if (now < (st.nextBotAt || 0)) return false;
    if (st.phase === 'PICK_CHALLENGER') {
      const leader = st.ring.find(x => x.id === st.leaderId);
      if (leader?.isBot) {
        if (!st.pickBotScheduled) {
          st.pickBotScheduled = true;
          st.nextBotAt = now + 1600;
          return false;
        }
        st.pickBotScheduled = false;
        const avail = st.ring.filter(x => x.alive && x.id !== st.leaderId);
        if (avail.length) {
          st.challengerId = avail[Math.floor(Math.random() * avail.length)].id;
          st.phase = 'DUEL';
          st.nextBotAt = now + 1800;
          this.startDuelWord(room, st, st.challengerId);
          return true;
        }
      }
    }
    if (st.phase === 'DUEL' && st.deadline) {
      const active = st.ring.find(x => x.id === st.activeTurnId);
      const botThinkMs = 13500 + ((st.puzzle?.szo?.length || 4) * 350);
      if (active?.isBot && now >= st.deadline - Math.min(15500, botThinkMs)) {
        if (Math.random() < 0.68) {
          soundEv(events, 'correct');
          st.message = `✅ ${active.name} kitalálta: ${st.puzzle?.szo || ''}!`;
          st.nextBotAt = now + 1500;
          const nextId = st.activeTurnId === st.leaderId ? st.challengerId : st.leaderId;
          this.startDuelWord(room, st, nextId);
          return true;
        } else {
          // Bot fails -> let timer run down naturally
          st.deadline = Math.min(st.deadline, now + 1200);
        }
      }
    }
    return false;
  },

  onForceNext(room, events) {
    const st = room.gameState;
    if (st.deadline) {
      st.deadline = Date.now();
      this.onTick(room, 0, events);
    }
  },

  getPublicState(room) {
    const st = room.gameState;
    return {
      gameId: 'maradj_talpon',
      phase: st.phase,
      leaderId: st.leaderId,
      challengerId: st.challengerId,
      activeTurnId: st.activeTurnId,
      ring: st.ring,
      passesLeft: st.passesLeft,
      puzzle: st.puzzle ? {
        meghatarozas: st.puzzle.meghatarozas,
        minta: st.puzzle.minta,
        letterBank: st.puzzle.letterBank || [],
        missingCount: st.puzzle.missingCount || 0,
        puzzleKey: st.puzzle.puzzleKey || ''
      } : null,
      revealedWord: st.phase === 'DROP_ANIM' ? (st.puzzle?.szo || null) : null,
      lastSolvedWord: st.lastSolvedWord || null,
      deadline: st.deadline,
      turnMs: st.turnMs || 20000,
      droppedId: st.droppedId,
      message: st.message
    };
  },

  getPrivateState(room, player) {
    const st = room.gameState;
    return {
      isLeader: player.id === st.leaderId,
      isActiveTurn: player.id === st.activeTurnId,
      passesLeft: st.passesLeft,
      challengers: st.ring.filter(x => x.alive && x.id !== st.leaderId)
    };
  }
};

module.exports = {
  milliomos,
  honfoglalo,
  szerencsekerek,
  all_az_alku,
  maradj_talpon
};
