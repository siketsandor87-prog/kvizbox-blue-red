const { datasets } = require('../datasets');

function soundEv(events, sound) {
  events.push({ name: 'sound_event', data: { sound } });
}

// ============================================================================
// 10. ACTIVITY – ÉLŐ RAJZPAD ÉS KETYEGŐ BOMBA
// ============================================================================
const activity = {
  drawCard(room, allowedTypes = 'ALL') {
    if (allowedTypes === 'DRAW_ONLY') {
      return room.pools.draw('activity', datasets.activity, c => c.tipus === 'RAJZOLÁS')
        || room.pools.draw('activity', datasets.activity);
    }
    if (allowedTypes === 'NO_DRAW') {
      return room.pools.draw('activity', datasets.activity, c => c.tipus !== 'RAJZOLÁS')
        || room.pools.draw('activity', datasets.activity);
    }
    return room.pools.draw('activity', datasets.activity);
  },

  init(room, options = {}) {
    const teams = room.teams.slice(0, 4).map(t => ({
      id: t.id,
      name: t.name,
      color: t.color,
      pos: 0,
      actorIdx: 0,
      memberIds: t.members.map(m => m.id)
    }));
    const firstTeam = teams[0];
    const actorId = firstTeam?.memberIds[0] || null;
    const allowedTypes = options.allowedTypes || 'ALL';
    const card = this.drawCard(room, allowedTypes);

    return {
      gameId: 'activity',
      phase: 'READY', // READY | ACTIVE | RESULT | GAME_OVER
      teams,
      turnTeamIdx: 0,
      actorId,
      card,
      deadline: null,
      stealOpen: false,
      strokes: [],
      roundMs: (Number(options.roundSec) || 60) * 1000,
      finishLine: Number(options.finishLine) || 20,
      stealMs: (options.stealSec !== undefined ? Number(options.stealSec) : 10) * 1000,
      allowedTypes,
      stepBonus: Number(options.stepBonus) || 3,
      lastRoundBanner: null,
      message: `${firstTeam?.name} következik! Nyomd meg a START gombot a telefonon!`
    };
  },

  getAdminSecrets(room) {
    const c = room.gameState?.card;
    return c ? { label: `Feladvány (${c.tipus})`, value: c.feladvany } : null;
  },

  onSkipQuestion(room) {
    const st = room.gameState;
    st.card = this.drawCard(room, st.allowedTypes);
    st.strokes = [];
    st.message = 'Új Activity kártya kiosztva!';
  },

  nextTurn(room, st, events) {
    const winner = st.teams.find(t => t.pos >= st.finishLine);
    if (winner) {
      st.phase = 'GAME_OVER';
      st.message = `🏆 ${winner.name} célba ért és megnyerte az Activity-t!`;
      soundEv(events, 'applause');
      const sorted = st.teams.slice().sort((a, b) => b.pos - a.pos);
      room.awardChampionship('activity', 'Activity', sorted.map((t, i) => ({
        id: t.id, isTeam: true, points: Math.max(100, 600 - i * 150), label: t.name
      })));
      return;
    }

    st.turnTeamIdx = (st.turnTeamIdx + 1) % st.teams.length;
    const team = st.teams[st.turnTeamIdx];
    team.actorIdx = (team.actorIdx + 1) % Math.max(1, team.memberIds.length);
    st.actorId = team.memberIds[team.actorIdx];
    st.card = room.pools.draw('activity', datasets.activity);
    st.phase = 'READY';
    st.deadline = null;
    st.stealOpen = false;
    st.strokes = [];
    st.message = `${team.name} új köre! (${room.players.get(st.actorId)?.name || 'Játékos'})`;
  },

  onDrawStroke(room, player, action) {
    const st = room.gameState;
    if (st.phase !== 'ACTIVE' || player.id !== st.actorId) return false;
    if (action.op === 'clear') {
      st.strokes = [];
    } else if (action.op === 'undo') {
      // Remove strokes back to last 'start'
      while (st.strokes.length) {
        const last = st.strokes.pop();
        if (last.op === 'start') break;
      }
    } else {
      st.strokes.push(action);
      if (st.strokes.length > 2500) st.strokes.shift();
    }
    return true;
  },

  onAction(room, player, action, events) {
    const st = room.gameState;
    if (st.phase === 'GAME_OVER') return false;
    if (player.id !== st.actorId) return false;

    if (st.phase === 'READY' && action.type === 'start_round') {
      st.phase = 'ACTIVE';
      st.deadline = Date.now() + (st.roundMs || 60000);
      st.stealOpen = false;
      st.message = `${st.card.tipus}: Indul a ${Math.round((st.roundMs || 60000) / 1000)} másodperc!`;
      return true;
    }

    if (st.phase === 'ACTIVE') {
      if (action.type === 'guessed_own') {
        const team = st.teams[st.turnTeamIdx];
        const step = st.stepBonus || 3;
        team.pos = Math.min(st.finishLine, team.pos + step);
        st.lastRoundBanner = { text: `✅ ${team.name} kitalálta (+${step} mező)!`, word: st.card?.feladvany, ts: Date.now() };
        soundEv(events, 'stop_tension');
        soundEv(events, 'correct');
        this.nextTurn(room, st, events);
        return true;
      }
      if (action.type === 'stolen_by') {
        const thief = st.teams.find(t => t.id === action.teamId);
        if (thief) thief.pos = Math.min(st.finishLine, thief.pos + 2);
        st.lastRoundBanner = { text: `🏴‍☠️ ${thief?.name || 'Csapat'} elrabolta (+2 mező)!`, word: st.card?.feladvany, ts: Date.now() };
        soundEv(events, 'stop_tension');
        soundEv(events, 'correct');
        this.nextTurn(room, st, events);
        return true;
      }
      if (action.type === 'pass_round') {
        st.lastRoundBanner = { text: '⏭️ Passzolva!', word: st.card?.feladvany, ts: Date.now() };
        soundEv(events, 'stop_tension');
        soundEv(events, 'wrong');
        this.nextTurn(room, st, events);
        return true;
      }
    }

    return false;
  },

  onTick(room, _dt, events) {
    const st = room.gameState;
    if (st.phase !== 'ACTIVE' || !st.deadline) return false;
    const rem = st.deadline - Date.now();
    if ((st.stealMs ?? 10000) > 0 && rem <= st.stealMs && !st.stealOpen) {
      st.stealOpen = true;
      st.message = `💣 UTOLSÓ ${Math.round(st.stealMs / 1000)} MP! NYITOTT RABLÁS — bárki bekiabálhatja!`;
      soundEv(events, 'tension');
      return true;
    }
    if (rem <= 0) {
      st.deadline = null;
      soundEv(events, 'stop_tension');
      soundEv(events, 'explosion');
      st.message = `💥 BUMM! Lejárt az idő! (Feladvány: ${st.card?.feladvany})`;
      this.nextTurn(room, st, events);
      return true;
    }
    return false;
  },

  onBotTick(room, now, events) {
    const st = room.gameState;
    const actor = room.players.get(st.actorId);
    if (!actor?.isBot) return false;
    if (now < (st.nextBotAt || 0)) return false;
    if (st.phase === 'READY') {
      if (!st.readyBotScheduled) {
        st.readyBotScheduled = true;
        st.nextBotAt = now + 1800;
        return false;
      }
      st.readyBotScheduled = false;
      st.botGuessAt = now + 7000 + Math.floor(Math.random() * 4000);
      this.onAction(room, actor, { type: 'start_round' }, events);
      return true;
    }
    if (st.phase === 'ACTIVE' && st.deadline && now >= (st.botGuessAt || (st.deadline - 50000))) {
      st.nextBotAt = now + 1600;
      this.onAction(room, actor, { type: 'guessed_own' }, events);
      return true;
    }
    return false;
  },

  onForceNext(room, events) {
    this.nextTurn(room, room.gameState, events);
  },

  getPublicState(room) {
    const st = room.gameState;
    const actor = room.players.get(st.actorId);
    return {
      gameId: 'activity',
      phase: st.phase,
      teams: st.teams,
      turnTeamId: st.teams[st.turnTeamIdx]?.id || null,
      actorId: st.actorId,
      actorName: actor?.name || 'Játékos',
      tipus: st.card?.tipus || 'RAJZOLÁS',
      deadline: st.deadline,
      stealOpen: st.stealOpen,
      roundMs: st.roundMs || 60000,
      stepBonus: st.stepBonus || 3,
      finishLine: st.finishLine,
      strokes: st.strokes,
      lastRoundBanner: st.lastRoundBanner,
      message: st.message
    };
  },

  getPrivateState(room, player) {
    const st = room.gameState;
    const isActor = player.id === st.actorId;
    return {
      isActor,
      phase: st.phase,
      card: isActor ? st.card : null,
      otherTeams: st.teams.filter(t => t.id !== st.teams[st.turnTeamIdx]?.id)
    };
  }
};

// ============================================================================
// 11. KVÍZBOX – SZILVESZTERI KÁOSZ KIADÁS
// ============================================================================
const CHAOS_MODIFIERS = [
  { id: 'DOUBLE_OR_NOTHING', name: 'Dupla vagy Semmi!', desc: 'Helyes +2000 pt • Rossz -1000 pt!' },
  { id: 'POINT_STEAL', name: 'Pontrablás!', desc: 'A leggyorsabb helyes válaszoló 500 pontot rabol az elsőtől!' },
  { id: 'MIRROR', name: 'Tükörkép!', desc: 'A telefonodon fejjel lefelé jelennek meg a gombok!' },
  { id: 'BLACKOUT', name: 'Vaksötét!', desc: 'A kérdés csak 3 másodpercig látszik, utána elsötétül!' }
];

const kvizbox = {
  init(room, options = {}) {
    const mode = ['CLASSIC', 'CHAOS', 'RELAY'].includes(options.mode) ? options.mode : 'CHAOS';
    const totalQ = Number(options.questions) || 10;
    const scores = {};
    Array.from(room.players.values()).forEach(p => { scores[p.id] = 0; });

    const st = {
      gameId: 'kvizbox',
      mode,
      phase: 'QUESTION', // CHAOS_INTRO | QUESTION | REVEAL | GAME_OVER
      qIndex: 0,
      totalQ,
      timerMs: (Number(options.timerSec) || 14) * 1000,
      chaosFreq: Number(options.chaosFreq) || 3,
      speedBonus: options.speedBonus !== false,
      question: null,
      chaosMod: null,
      qStartAt: 0,
      deadline: null,
      answers: {}, // playerId -> { idx, ts }
      lastRoundResults: [],
      scores,
      message: ''
    };
    this.nextQuestion(room, st);
    return st;
  },

  getAdminSecrets(room) {
    const q = room.gameState?.question;
    return q ? { label: 'Helyes válasz', value: `${['A', 'B', 'C', 'D'][q.helyes]}: ${q.valaszok[q.helyes]}` } : null;
  },

  onSkipQuestion(room) {
    const st = room.gameState;
    st.question = room.pools.draw('kvizbox', datasets.kvizbox);
    st.answers = {};
    st.qStartAt = Date.now();
    st.deadline = Date.now() + (st.timerMs || 14000);
  },

  nextQuestion(room, st) {
    st.qIndex += 1;
    if (st.qIndex > st.totalQ) {
      st.phase = 'GAME_OVER';
      const ranked = Array.from(room.players.values())
        .map(p => ({ id: p.id, name: p.name, score: st.scores[p.id] || 0 }))
        .sort((a, b) => b.score - a.score);
      st.message = `🏆 Győztes: ${ranked[0]?.name} (${ranked[0]?.score} pont)!`;
      room.awardChampionship('kvizbox', 'Kvízbox', ranked.slice(0, 3).map((r, i) => ({
        id: r.id, isTeam: false, points: Math.max(100, 600 - i * 150), label: r.name
      })));
      return;
    }

    st.question = room.pools.draw('kvizbox', datasets.kvizbox);
    st.answers = {};
    st.chaosMod = null;

    const freq = st.chaosFreq || 3;
    if (st.mode === 'CHAOS' && (freq === 1 || st.qIndex % freq === 0)) {
      st.chaosMod = CHAOS_MODIFIERS[Math.floor(Math.random() * CHAOS_MODIFIERS.length)];
      st.phase = 'CHAOS_INTRO';
      st.deadline = Date.now() + 3200;
      st.message = `⚡ KÁOSZ: ${st.chaosMod.name}`;
    } else {
      st.phase = 'QUESTION';
      st.qStartAt = Date.now();
      st.deadline = Date.now() + (st.timerMs || 14000);
      st.message = `${st.qIndex}. / ${st.totalQ} kérdés`;
    }
  },

  onAction(room, player, action, events) {
    const st = room.gameState;
    if (st.phase !== 'QUESTION' || action.type !== 'answer') return false;
    if (player.id in st.answers) return false;
    const idx = Number(action.idx);
    if (idx < 0 || idx > 3) return false;

    st.answers[player.id] = { idx, ts: Date.now() };
    soundEv(events, 'card_deal');
    const allHumansAnswered = Array.from(room.players.values()).every(p => p.id in st.answers);
    if (allHumansAnswered) st.deadline = Math.min(st.deadline || Date.now(), Date.now() + 700);
    return true;
  },

  resolveQuestion(room, st, events) {
    st.phase = 'REVEAL';
    st.deadline = Date.now() + 3400;
    const correctIdx = st.question.helyes;
    const modId = st.chaosMod?.id || null;
    let fastestCorrect = null;
    st.lastRoundResults = [];

    for (const p of room.players.values()) {
      const sub = st.answers[p.id];
      if (!sub) {
        const delta = modId === 'DOUBLE_OR_NOTHING' ? -1000 : 0;
        if (delta < 0) st.scores[p.id] = Math.max(0, (st.scores[p.id] || 0) + delta);
        st.lastRoundResults.push({ id: p.id, name: p.name, choiceIdx: null, correct: false, delta });
        continue;
      }
      if (sub.idx === correctIdx) {
        const elapsed = Math.max(0, sub.ts - st.qStartAt);
        const tMs = st.timerMs || 14000;
        const speedRatio = Math.max(0, 1 - elapsed / tMs);
        const basePts = st.speedBonus === false ? 1000 : Math.round(500 + 500 * speedRatio);
        const pts = modId === 'DOUBLE_OR_NOTHING' ? 2000 : basePts;
        st.scores[p.id] = (st.scores[p.id] || 0) + pts;
        st.lastRoundResults.push({ id: p.id, name: p.name, choiceIdx: sub.idx, correct: true, delta: pts });
        if (!fastestCorrect || sub.ts < fastestCorrect.ts) {
          fastestCorrect = { id: p.id, name: p.name, ts: sub.ts };
        }
      } else {
        const delta = modId === 'DOUBLE_OR_NOTHING' ? -1000 : 0;
        if (delta < 0) st.scores[p.id] = Math.max(0, (st.scores[p.id] || 0) + delta);
        st.lastRoundResults.push({ id: p.id, name: p.name, choiceIdx: sub.idx, correct: false, delta });
      }
    }

    if (modId === 'POINT_STEAL' && fastestCorrect) {
      const leaderEntry = Object.entries(st.scores).sort((a, b) => b[1] - a[1])[0];
      if (leaderEntry && leaderEntry[0] !== fastestCorrect.id) {
        const stolen = Math.min(500, leaderEntry[1]);
        st.scores[leaderEntry[0]] -= stolen;
        st.scores[fastestCorrect.id] += stolen;
        st.message = `🏴‍☠️ ${fastestCorrect.name} elrabolt ${stolen} pontot az elsőtől!`;
      }
    }

    soundEv(events, fastestCorrect ? 'correct' : 'wrong');
  },

  onTick(room, _dt, events) {
    const st = room.gameState;
    const now = Date.now();
    if (!st.deadline || now < st.deadline) return false;

    if (st.phase === 'CHAOS_INTRO') {
      st.phase = 'QUESTION';
      st.qStartAt = now;
      st.deadline = now + (st.timerMs || 14000);
      st.message = `⚡ ${st.chaosMod.name} — Válaszoljatok!`;
      return true;
    }
    if (st.phase === 'QUESTION') {
      this.resolveQuestion(room, st, events);
      return true;
    }
    if (st.phase === 'REVEAL') {
      this.nextQuestion(room, st);
      if (st.phase === 'GAME_OVER') soundEv(events, 'applause');
      return true;
    }
    return false;
  },

  onBotTick(room, now) {
    const st = room.gameState;
    if (st.phase !== 'QUESTION' || now < st.qStartAt + 1800) return false;
    for (const p of room.players.values()) {
      if (p.isBot && !(p.id in st.answers)) {
        const idx = Math.random() < 0.7 ? st.question.helyes : Math.floor(Math.random() * 4);
        st.answers[p.id] = { idx, ts: now };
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
    const leaderboard = Array.from(room.players.values())
      .map(p => ({ id: p.id, name: p.name, avatar: p.avatar, score: st.scores[p.id] || 0 }))
      .sort((a, b) => b.score - a.score);
    const blackoutHidden = st.chaosMod?.id === 'BLACKOUT' && st.phase === 'QUESTION' && (Date.now() - st.qStartAt > 3000);
    return {
      gameId: 'kvizbox',
      mode: st.mode,
      phase: st.phase,
      qIndex: st.qIndex,
      totalQ: st.totalQ,
      chaosMod: st.chaosMod,
      blackoutHidden,
      question: st.question ? {
        kategoria: st.question.kategoria,
        kerdes: blackoutHidden ? '??? (VAKSÖTÉT MÓDOSÍTÓ — EMLÉKEZZ A KÉRDÉSRE!) ???' : st.question.kerdes,
        valaszok: st.question.valaszok,
        helyes: st.phase === 'REVEAL' ? st.question.helyes : null
      } : null,
      deadline: st.deadline,
      timerMs: st.timerMs || 14000,
      answeredCount: Object.keys(st.answers).length,
      lastRoundResults: st.phase === 'REVEAL' ? st.lastRoundResults : [],
      leaderboard,
      message: st.message
    };
  },

  getPrivateState(room, player) {
    const st = room.gameState;
    return {
      phase: st.phase,
      myAnswer: st.answers[player.id]?.idx ?? null,
      myScore: st.scores[player.id] || 0,
      mirrorMode: st.chaosMod?.id === 'MIRROR' && st.phase === 'QUESTION',
      valaszok: st.question?.valaszok || []
    };
  }
};

module.exports = {
  activity,
  kvizbox
};
