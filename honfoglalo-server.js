// ============================================================================
// 🏰 HONFOGLALÓ – Interactive Hungary Map Conquest Quiz (/honfoglalo)
// Supports 2-4 solo players OR 5-30+ players split into 2-4 conquering teams!
// ============================================================================
const fs = require('fs');
const path = require('path');

function genCode(map) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  do {
    c = '';
    for (let i = 0; i < 4; i++) c += chars[Math.floor(Math.random() * chars.length)];
  } while (map.has(c));
  return c;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 19 Hungarian counties with real adjacency graph
const COUNTIES = [
  { id: 'gyor',     name: 'Győr-Moson-Sopron', short: 'Győr',      neighbors: ['vas', 'veszprem', 'komarom'] },
  { id: 'vas',      name: 'Vas',               short: 'Vas',       neighbors: ['gyor', 'veszprem', 'zala'] },
  { id: 'zala',     name: 'Zala',              short: 'Zala',      neighbors: ['vas', 'veszprem', 'somogy'] },
  { id: 'veszprem', name: 'Veszprém',          short: 'Veszprém',  neighbors: ['gyor', 'vas', 'zala', 'somogy', 'fejer', 'komarom'] },
  { id: 'komarom',  name: 'Komárom-Esztergom', short: 'Komárom',   neighbors: ['gyor', 'veszprem', 'fejer', 'pest'] },
  { id: 'fejer',    name: 'Fejér',             short: 'Fejér',     neighbors: ['komarom', 'veszprem', 'somogy', 'tolna', 'bacs', 'pest'] },
  { id: 'somogy',   name: 'Somogy',            short: 'Somogy',    neighbors: ['zala', 'veszprem', 'fejer', 'tolna', 'baranya'] },
  { id: 'tolna',    name: 'Tolna',             short: 'Tolna',     neighbors: ['fejer', 'somogy', 'baranya', 'bacs'] },
  { id: 'baranya',  name: 'Baranya',           short: 'Baranya',   neighbors: ['somogy', 'tolna', 'bacs'] },
  { id: 'pest',     name: 'Pest & Budapest',   short: 'Pest',      neighbors: ['komarom', 'fejer', 'bacs', 'jasz', 'heves', 'nograd'] },
  { id: 'nograd',   name: 'Nógrád',            short: 'Nógrád',    neighbors: ['pest', 'heves', 'borsod'] },
  { id: 'heves',    name: 'Heves',             short: 'Heves',     neighbors: ['nograd', 'pest', 'jasz', 'borsod'] },
  { id: 'bacs',     name: 'Bács-Kiskun',       short: 'Bács',      neighbors: ['pest', 'fejer', 'tolna', 'baranya', 'csongrad', 'jasz'] },
  { id: 'jasz',     name: 'Jász-Nagykun-Szolnok', short: 'Jász',   neighbors: ['pest', 'heves', 'borsod', 'hajdu', 'bekes', 'csongrad', 'bacs'] },
  { id: 'csongrad', name: 'Csongrád-Csanád',   short: 'Csongrád',  neighbors: ['bacs', 'jasz', 'bekes'] },
  { id: 'bekes',    name: 'Békés',             short: 'Békés',     neighbors: ['csongrad', 'jasz', 'hajdu'] },
  { id: 'borsod',   name: 'Borsod-Abaúj-Zemplén', short: 'Borsod', neighbors: ['nograd', 'heves', 'jasz', 'hajdu', 'szabolcs'] },
  { id: 'hajdu',    name: 'Hajdú-Bihar',       short: 'Hajdú',     neighbors: ['borsod', 'jasz', 'bekes', 'szabolcs'] },
  { id: 'szabolcs', name: 'Szabolcs-Szatmár-Bereg', short: 'Szabolcs', neighbors: ['borsod', 'hajdu'] }
];

const COUNTY_MAP = Object.fromEntries(COUNTIES.map(c => [c.id, c]));

const TEAM_DEFS = [
  { id: 'red',    name: 'Piros', color: '#ef4444', startCounty: 'gyor' },
  { id: 'blue',   name: 'Kék',   color: '#3b82f6', startCounty: 'szabolcs' },
  { id: 'green',  name: 'Zöld',  color: '#22c55e', startCounty: 'baranya' },
  { id: 'yellow', name: 'Sárga', color: '#eab308', startCounty: 'bekes' }
];

// 48 Hungarian Estimation (Tippelős) Questions
const ESTIMATION_QUESTIONS = [
  { q: 'Melyik évben alapították a magyar államot (Szent István koronázása)?', a: 1000, unit: '' },
  { q: 'Hány méter magas Magyarország legmagasabb pontja, a Kékes?', a: 1014, unit: 'm' },
  { q: 'Hány kilométer hosszú a Balaton (légvonalban a hossza)?', a: 77, unit: 'km' },
  { q: 'Melyik évben zajlott a mohácsi csata?', a: 1526, unit: '' },
  { q: 'Hány kerülete van Budapestnek?', a: 23, unit: 'kerület' },
  { q: 'Hány kilométer hosszú a Duna magyarországi szakasza?', a: 417, unit: 'km' },
  { q: 'Melyik évben adták át a budapesti Lánchidat?', a: 1849, unit: '' },
  { q: 'Hány betűből áll a kis magyar ábécé?', a: 40, unit: 'betű' },
  { q: 'Melyik évben történt a honfoglalás?', a: 895, unit: '' },
  { q: 'Hány éves a Föld körülbelül (milliárd évben)?', a: 4.5, unit: 'milliárd év' },
  { q: 'Hány foga van egy felnőtt embernek (bölcsességfogakkal együtt)?', a: 32, unit: 'fog' },
  { q: 'Hány csontja van egy felnőtt emberi testnek?', a: 206, unit: 'csont' },
  { q: 'Melyik évben lépett ember először a Holdra?', a: 1969, unit: '' },
  { q: 'Hány méter magas az Eiffel-torony (antenna nélkül, kb.)?', a: 300, unit: 'm' },
  { q: 'Melyik évben csatlakozott Magyarország az Európai Unióhoz?', a: 2004, unit: '' },
  { q: 'Hány perc egy focimeccs rendes játékideje?', a: 90, unit: 'perc' },
  { q: 'Melyik évben nyerte Magyarország az Aranycsapattal a 6:3-as meccset?', a: 1953, unit: '' },
  { q: 'Hány lap van egy magyar kártyapakliban?', a: 32, unit: 'lap' },
  { q: 'Hány lap van egy standard francia kártyapakliban (jokerek nélkül)?', a: 52, unit: 'lap' },
  { q: 'Melyik évben volt az 1848-as forradalom után a kiegyezés?', a: 1867, unit: '' },
  { q: 'Hány négyzetkilométer Magyarország területe (kb., ezer km²)?', a: 93, unit: 'ezer km²' },
  { q: 'Hány fokon forr a víz tengerszinten (°C)?', a: 100, unit: '°C' },
  { q: 'Hány másodperc van egy órában?', a: 3600, unit: 'mp' },
  { q: 'Melyik évben omlott le a berlini fal?', a: 1989, unit: '' },
  { q: 'Hány állam alkotja az Amerikai Egyesült Államokat?', a: 50, unit: 'állam' },
  { q: 'Hány méter magas a budapesti Parlament kupolája?', a: 96, unit: 'm' },
  { q: 'Melyik évben nyitották meg a budapesti kisföldalattit (M1)?', a: 1896, unit: '' },
  { q: 'Hány nap van egy szökőévben?', a: 366, unit: 'nap' },
  { q: 'Melyik évben született Petőfi Sándor?', a: 1823, unit: '' },
  { q: 'Hány kilométerre van a Hold a Földtől átlagosan (ezer km)?', a: 384, unit: 'ezer km' },
  { q: 'Melyik évben süllyedt el a Titanic?', a: 1912, unit: '' },
  { q: 'Hány billentyű van egy standard zongorán?', a: 88, unit: 'billentyű' },
  { q: 'Hány szomszédos országa van Magyarországnak?', a: 7, unit: 'ország' },
  { q: 'Melyik évben alapították a Google-t?', a: 1998, unit: '' },
  { q: 'Hány évig tartott a 100 éves háború valójában?', a: 116, unit: 'év' },
  { q: 'Hány méter a maratoni futás távja (km-ben, kerekítve)?', a: 42, unit: 'km' },
  { q: 'Melyik évben mutatták be az első iPhone-t?', a: 2007, unit: '' },
  { q: 'Hány km/h körül van a gepárd csúcssebessége?', a: 110, unit: 'km/h' },
  { q: 'Melyik évben találta fel Rubik Ernő a Rubik-kockát?', a: 1974, unit: '' },
  { q: 'Hány szíve van egy polipnak?', a: 3, unit: 'szív' },
  { q: 'Melyik évben zajlott az egri vár ostroma?', a: 1552, unit: '' },
  { q: 'Hány darab kis négyzet (matrica) van egy 3×3-as Rubik-kockán összesen?', a: 54, unit: 'db' },
  { q: 'Melyik évben ért véget a II. világháború?', a: 1945, unit: '' },
  { q: 'Hány méter mély átlagosan a Balaton (deciméterben, pl. 33 = 3,3 m)?', a: 33, unit: 'dm' },
  { q: 'Hány olimpiai aranyérmet szerzett eddig Magyarország (nyári, kb.)?', a: 187, unit: 'arany' },
  { q: 'Melyik évben alapították a Facebookot?', a: 2004, unit: '' }
];

// Load KVIZBOX quiz bank for conquest duels
let duelQuestions = [];
try {
  const raw = fs.readFileSync(path.join(__dirname, 'data', 'questions.json'), 'utf8');
  const parsed = JSON.parse(raw);
  duelQuestions = (parsed.questions || []).filter(q => q && q.question && q.redText && q.blueText && (q.correct === 'red' || q.correct === 'blue'));
} catch {
  duelQuestions = [];
}
if (!duelQuestions.length) {
  duelQuestions = [
    { question: 'Melyik folyó szeli ketté Budapestet?', redText: 'Duna', blueText: 'Tisza', correct: 'red' },
    { question: 'Melyik bolygó a vörös bolygó?', redText: 'Vénusz', blueText: 'Mars', correct: 'blue' }
  ];
}

module.exports = function attachHonfoglaloServer(io) {
  const nsp = io.of('/honfoglalo');
  const rooms = new Map();

  function clearTimer(room) {
    if (room.timer) {
      clearInterval(room.timer);
      room.timer = null;
    }
  }

  function startTimer(room, seconds, onDone) {
    clearTimer(room);
    room.timeLeft = seconds;
    room.timer = setInterval(() => {
      room.timeLeft--;
      if (room.timeLeft <= 0) {
        clearTimer(room);
        onDone();
      } else {
        emitState(room);
      }
    }, 1000);
  }

  function activeTeamIds(room) {
    const used = new Set(room.players.map(p => p.team));
    return TEAM_DEFS.map(t => t.id).filter(id => used.has(id));
  }

  function calcScores(room) {
    const scores = {};
    room.activeTeams.forEach(t => { scores[t] = 0; });
    Object.values(room.map).forEach(c => {
      if (c.owner && scores[c.owner] !== undefined) {
        scores[c.owner] += c.isCastle ? 1000 : 200 + (c.bonus || 0);
      }
    });
    room.activeTeams.forEach(t => {
      scores[t] += (room.teamBonus[t] || 0);
    });
    return scores;
  }

  function getValidExpandTargets(room, teamId) {
    const owned = Object.values(room.map).filter(c => c.owner === teamId).map(c => c.id);
    const neutral = Object.values(room.map).filter(c => !c.owner).map(c => c.id);
    if (!neutral.length) return [];
    const adj = new Set();
    owned.forEach(id => {
      COUNTY_MAP[id].neighbors.forEach(nb => {
        if (!room.map[nb].owner) adj.add(nb);
      });
    });
    return adj.size ? [...adj] : neutral;
  }

  function getValidAttackTargets(room, teamId) {
    const owned = Object.values(room.map).filter(c => c.owner === teamId).map(c => c.id);
    const adjEnemies = new Set();
    owned.forEach(id => {
      COUNTY_MAP[id].neighbors.forEach(nb => {
        const owner = room.map[nb].owner;
        if (owner && owner !== teamId) adjEnemies.add(nb);
      });
    });
    if (adjEnemies.size) return [...adjEnemies];
    // Fallback: any enemy county if somehow isolated
    return Object.values(room.map).filter(c => c.owner && c.owner !== teamId).map(c => c.id);
  }

  function emitState(room) {
    const scores = calcScores(room);
    const teamsInfo = TEAM_DEFS.filter(t => room.phase === 'lobby' || room.activeTeams.includes(t.id)).map(t => ({
      id: t.id,
      name: t.name,
      color: t.color,
      score: scores[t.id] || 0,
      counties: Object.values(room.map).filter(c => c.owner === t.id).length,
      members: room.players.filter(p => p.team === t.id).map(p => ({ id: p.id, name: p.name, isHost: p.id === room.hostId }))
    }));

    let validTargets = [];
    if (room.phase === 'expand_pick' && room.pickQueue.length) {
      validTargets = getValidExpandTargets(room, room.pickQueue[0]);
    } else if (room.phase === 'battle_select' && room.attackerTeam) {
      validTargets = getValidAttackTargets(room, room.attackerTeam);
    }

    nsp.to(room.code).emit('hf:state', {
      code: room.code,
      phase: room.phase,
      timeLeft: room.timeLeft,
      settings: room.settings,
      map: room.map,
      teams: teamsInfo,
      validTargets,
      pickTeam: room.pickQueue[0] || null,
      picksLeft: room.pickQueue.filter(x => x === room.pickQueue[0]).length,
      attackerTeam: room.attackerTeam,
      defenderTeam: room.defenderTeam,
      targetCounty: room.targetCounty,
      battleRound: room.battleRound,
      maxBattleRounds: room.settings.battleRounds,
      estQ: room.estQ ? { q: room.estQ.q, unit: room.estQ.unit, answer: room.phase === 'expand_pick' || room.phase === 'battle_result' ? room.estQ.a : null } : null,
      estResults: room.estResults,
      duelQ: room.duelQ ? {
        question: room.duelQ.question,
        redText: room.duelQ.redText,
        blueText: room.duelQ.blueText,
        image: room.duelQ.image || null,
        correct: room.phase === 'battle_result' ? room.duelQ.correct : null
      } : null,
      lastMessage: room.lastMessage,
      players: room.players.map(p => ({
        id: p.id,
        name: p.name,
        team: p.team,
        isHost: p.id === room.hostId,
        hasAnswered: p.answer !== null
      }))
    });
  }

  function startExpansionQuestion(room) {
    const neutralLeft = Object.values(room.map).filter(c => !c.owner).length;
    if (neutralLeft === 0) {
      startBattlePhase(room);
      return;
    }
    if (!room.estDeck.length) room.estDeck = shuffle(ESTIMATION_QUESTIONS);
    room.estQ = room.estDeck.pop();
    room.estResults = null;
    room.phase = 'expand_q';
    room.lastMessage = `🗺️ Területfoglalás! Még ${neutralLeft} szabad megye maradt — tippeljetek a legközelebb!`;
    room.players.forEach(p => { p.answer = null; p.answerTime = 0; });
    emitState(room);
    startTimer(room, 16, () => finishExpansionQuestion(room));
  }

  function finishExpansionQuestion(room) {
    if (room.phase !== 'expand_q') return;
    clearTimer(room);
    const target = room.estQ.a;
    // Best (closest) answer per active team
    const teamBest = room.activeTeams.map(tid => {
      const subs = room.players.filter(p => p.team === tid && p.answer !== null);
      if (!subs.length) return { team: tid, guess: null, diff: Infinity, time: Infinity };
      subs.sort((a, b) => Math.abs(a.answer - target) - Math.abs(b.answer - target) || a.answerTime - b.answerTime);
      return { team: tid, guess: subs[0].answer, diff: Math.abs(subs[0].answer - target), time: subs[0].answerTime, by: subs[0].name };
    });
    teamBest.sort((a, b) => a.diff - b.diff || a.time - b.time);
    room.estResults = teamBest;

    const neutralLeft = Object.values(room.map).filter(c => !c.owner).length;
    const queue = [];
    if (teamBest[0] && teamBest[0].diff < Infinity) {
      queue.push(teamBest[0].team);
      if (neutralLeft > 1) queue.push(teamBest[0].team);
    }
    if (teamBest[1] && teamBest[1].diff < Infinity && queue.length < neutralLeft) {
      queue.push(teamBest[1].team);
    }
    if (!queue.length) {
      // Nobody answered -> random active team picks 1
      queue.push(room.activeTeams[Math.floor(Math.random() * room.activeTeams.length)]);
    }

    room.pickQueue = queue.slice(0, neutralLeft);
    room.phase = 'expand_pick';
    const winnerName = TEAM_DEFS.find(t => t.id === room.pickQueue[0])?.name || '';
    room.lastMessage = `🎯 Helyes válasz: ${target}${room.estQ.unit ? ' ' + room.estQ.unit : ''}! A ${winnerName} csapat választhat megyét!`;
    emitState(room);
  }

  function startBattlePhase(room) {
    room.battleRound = 1;
    room.battleOrder = shuffle(room.activeTeams.filter(t => Object.values(room.map).some(c => c.owner === t)));
    room.battleIdx = 0;
    nextBattleTurn(room);
  }

  function nextBattleTurn(room) {
    // Filter out eliminated teams
    const alive = room.activeTeams.filter(t => Object.values(room.map).some(c => c.owner === t));
    if (alive.length <= 1 || room.battleRound > room.settings.battleRounds) {
      finishGame(room);
      return;
    }
    // Find next alive attacker in current round
    while (room.battleIdx < room.battleOrder.length && !alive.includes(room.battleOrder[room.battleIdx])) {
      room.battleIdx++;
    }
    if (room.battleIdx >= room.battleOrder.length) {
      room.battleRound++;
      if (room.battleRound > room.settings.battleRounds) {
        finishGame(room);
        return;
      }
      room.battleOrder = shuffle(alive);
      room.battleIdx = 0;
    }

    room.attackerTeam = room.battleOrder[room.battleIdx];
    room.defenderTeam = null;
    room.targetCounty = null;
    room.duelQ = null;
    room.estQ = null;
    room.estResults = null;
    room.phase = 'battle_select';
    const attName = TEAM_DEFS.find(t => t.id === room.attackerTeam)?.name || '';
    room.lastMessage = `⚔️ ${room.battleRound}/${room.settings.battleRounds}. csata kör — A ${attName} csapat támad! Kattints egy szomszédos ellenséges megyére!`;
    emitState(room);
  }

  function startDuelQuiz(room, countyId) {
    room.targetCounty = countyId;
    room.defenderTeam = room.map[countyId].owner;
    if (!room.duelDeck.length) room.duelDeck = shuffle(duelQuestions);
    room.duelQ = room.duelDeck.pop();
    room.phase = 'battle_quiz';
    room.players.forEach(p => { p.answer = null; p.answerTime = 0; });
    const attName = TEAM_DEFS.find(t => t.id === room.attackerTeam)?.name;
    const defName = TEAM_DEFS.find(t => t.id === room.defenderTeam)?.name;
    room.lastMessage = `⚔️ OSTROM: ${attName} támadja ${defName} megyéjét (${COUNTY_MAP[countyId].name})!`;
    emitState(room);
    startTimer(room, 14, () => resolveDuelQuiz(room));
  }

  function getTeamQuizChoice(room, teamId) {
    const subs = room.players.filter(p => p.team === teamId && (p.answer === 'red' || p.answer === 'blue'));
    if (!subs.length) return null;
    const redCnt = subs.filter(p => p.answer === 'red').length;
    const blueCnt = subs.filter(p => p.answer === 'blue').length;
    if (redCnt > blueCnt) return 'red';
    if (blueCnt > redCnt) return 'blue';
    // Tie inside team -> fastest member wins
    subs.sort((a, b) => a.answerTime - b.answerTime);
    return subs[0].answer;
  }

  function resolveDuelQuiz(room) {
    if (room.phase !== 'battle_quiz') return;
    clearTimer(room);
    const attChoice = getTeamQuizChoice(room, room.attackerTeam);
    const defChoice = getTeamQuizChoice(room, room.defenderTeam);
    const correct = room.duelQ.correct;
    const attRight = attChoice === correct;
    const defRight = defChoice === correct;

    if (attRight && !defRight) {
      applyConquest(room, true, '⚔️ A támadó eltalálta, a védő hibázott — MEGYE ELFOGLALVA!');
    } else if (!attRight && defRight) {
      applyConquest(room, false, '🛡️ A védő kivédte a támadást! (+100 pont védőbónusz)');
    } else {
      // Tie! Start estimation tie-breaker!
      if (!room.estDeck.length) room.estDeck = shuffle(ESTIMATION_QUESTIONS);
      room.estQ = room.estDeck.pop();
      room.phase = 'battle_tiebreak';
      room.players.forEach(p => { p.answer = null; p.answerTime = 0; });
      room.lastMessage = attRight
        ? '🔥 Mindkét fél jól válaszolt! TIPPELŐS SZÉTLÖVÉS dönti el a csatát!'
        : '😅 Mindkét fél hibázott! TIPPELŐS SZÉTLÖVÉS dönti el a csatát!';
      emitState(room);
      startTimer(room, 15, () => resolveTiebreak(room));
    }
  }

  function resolveTiebreak(room) {
    if (room.phase !== 'battle_tiebreak') return;
    clearTimer(room);
    const target = room.estQ.a;
    const evalTeam = tid => {
      const subs = room.players.filter(p => p.team === tid && p.answer !== null);
      if (!subs.length) return { team: tid, guess: null, diff: Infinity, time: Infinity };
      subs.sort((a, b) => Math.abs(a.answer - target) - Math.abs(b.answer - target) || a.answerTime - b.answerTime);
      return { team: tid, guess: subs[0].answer, diff: Math.abs(subs[0].answer - target), time: subs[0].answerTime, by: subs[0].name };
    };
    const att = evalTeam(room.attackerTeam);
    const def = evalTeam(room.defenderTeam);
    room.estResults = [att, def].sort((a, b) => a.diff - b.diff || a.time - b.time);

    const attWins = att.diff < def.diff || (att.diff === def.diff && att.time < def.time && att.diff < Infinity);
    const ansTxt = `Helyes szám: ${target}${room.estQ.unit ? ' ' + room.estQ.unit : ''}`;
    applyConquest(
      room,
      attWins,
      attWins
        ? `🎯 Szétlövés (${ansTxt}): A támadó tippelt közelebb — MEGYE ELFOGLALVA!`
        : `🛡️ Szétlövés (${ansTxt}): A védő tippelt közelebb — MEGYE MEGVÉDVE!`
    );
  }

  function applyConquest(room, attackerWon, message) {
    const c = room.map[room.targetCounty];
    if (attackerWon) {
      if (c.isCastle) {
        c.towers = Math.max(0, (c.towers || 3) - 1);
        if (c.towers > 0) {
          room.teamBonus[room.attackerTeam] = (room.teamBonus[room.attackerTeam] || 0) + 300;
          message = `🏰 BÁZIS TALÁLAT! ${COUNTY_MAP[c.id].name} vára sérült (maradt ${c.towers} torony)!`;
        } else {
          // Entire enemy empire falls!
          const fallen = c.owner;
          Object.values(room.map).forEach(x => {
            if (x.owner === fallen) {
              x.owner = room.attackerTeam;
              x.isCastle = false;
            }
          });
          room.teamBonus[room.attackerTeam] = (room.teamBonus[room.attackerTeam] || 0) + 1000;
          message = `👑 VÁR ELFOGLALVA! A teljes ${TEAM_DEFS.find(t => t.id === fallen)?.name} birodalom elesett!`;
        }
      } else {
        c.owner = room.attackerTeam;
        c.bonus = (c.bonus || 0) + 200;
      }
    } else {
      room.teamBonus[room.defenderTeam] = (room.teamBonus[room.defenderTeam] || 0) + 100;
    }

    room.phase = 'battle_result';
    room.lastMessage = message;
    room.battleIdx++;
    emitState(room);
  }

  function finishGame(room) {
    clearTimer(room);
    room.phase = 'gameover';
    const scores = calcScores(room);
    const ranked = room.activeTeams
      .map(id => ({ id, name: TEAM_DEFS.find(t => t.id === id)?.name, score: scores[id] || 0 }))
      .sort((a, b) => b.score - a.score);
    room.lastMessage = `👑 GYŐZTES: ${ranked[0]?.name} csapat (${ranked[0]?.score} pont)!`;
    emitState(room);
  }

  function initMap(room) {
    room.map = {};
    COUNTIES.forEach(c => {
      room.map[c.id] = { id: c.id, name: c.name, short: c.short, owner: null, isCastle: false, towers: 0, bonus: 0 };
    });
    room.activeTeams = activeTeamIds(room);
    room.teamBonus = {};
    room.activeTeams.forEach(tid => {
      room.teamBonus[tid] = 0;
      const def = TEAM_DEFS.find(t => t.id === tid);
      if (def) {
        room.map[def.startCounty].owner = tid;
        room.map[def.startCounty].isCastle = true;
        room.map[def.startCounty].towers = 3;
      }
    });
  }

  nsp.on('connection', socket => {
    let cur = null;

    socket.on('hf:create', ({ name }, cb) => {
      const code = genCode(rooms);
      const room = {
        code,
        hostId: socket.id,
        phase: 'lobby',
        timeLeft: 0,
        timer: null,
        settings: { battleRounds: 3 },
        map: {},
        activeTeams: [],
        teamBonus: {},
        pickQueue: [],
        attackerTeam: null,
        defenderTeam: null,
        targetCounty: null,
        battleRound: 0,
        battleOrder: [],
        battleIdx: 0,
        estDeck: shuffle(ESTIMATION_QUESTIONS),
        duelDeck: shuffle(duelQuestions),
        estQ: null,
        estResults: null,
        duelQ: null,
        lastMessage: '',
        players: [{ id: socket.id, name: String(name || 'Házigazda').trim().slice(0, 18), team: 'red', answer: null, answerTime: 0 }]
      };
      rooms.set(code, room);
      cur = code;
      socket.join(code);
      if (cb) cb({ ok: true, code, playerId: socket.id });
      emitState(room);
    });

    socket.on('hf:join', ({ code, name }, cb) => {
      const r = rooms.get(String(code || '').toUpperCase().trim());
      if (!r) return cb && cb({ ok: false, error: 'Nem található ilyen szoba!' });
      // Auto-balance across 4 teams
      const counts = TEAM_DEFS.map(t => ({ id: t.id, cnt: r.players.filter(p => p.team === t.id).length }));
      counts.sort((a, b) => a.cnt - b.cnt);
      const team = counts[0].id;
      r.players.push({ id: socket.id, name: String(name || 'Játékos').trim().slice(0, 18), team, answer: null, answerTime: 0 });
      cur = r.code;
      socket.join(r.code);
      if (cb) cb({ ok: true, code: r.code, playerId: socket.id });
      emitState(r);
    });

    socket.on('hf:switch_team', ({ team }) => {
      const r = rooms.get(cur);
      if (!r || r.phase !== 'lobby') return;
      if (!TEAM_DEFS.some(t => t.id === team)) return;
      const p = r.players.find(x => x.id === socket.id);
      if (p) { p.team = team; emitState(r); }
    });

    socket.on('hf:shuffle_teams', ({ teamCount } = {}) => {
      const r = rooms.get(cur);
      if (!r || r.phase !== 'lobby' || r.hostId !== socket.id) return;
      const cnt = Math.max(2, Math.min(4, Number(teamCount) || Math.min(4, Math.max(2, r.players.length))));
      const ids = TEAM_DEFS.slice(0, cnt).map(t => t.id);
      const shuffled = shuffle(r.players);
      shuffled.forEach((p, idx) => { p.team = ids[idx % ids.length]; });
      emitState(r);
    });

    socket.on('hf:settings', ({ battleRounds }) => {
      const r = rooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      if (battleRounds !== undefined) r.settings.battleRounds = Math.max(1, Math.min(5, Number(battleRounds) || 3));
      emitState(r);
    });

    socket.on('hf:start', () => {
      const r = rooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      const teams = activeTeamIds(r);
      if (teams.length < 2) return;
      initMap(r);
      startExpansionQuestion(r);
    });

    socket.on('hf:submit_est', ({ value }) => {
      const r = rooms.get(cur);
      if (!r || !['expand_q', 'battle_tiebreak'].includes(r.phase)) return;
      const p = r.players.find(x => x.id === socket.id);
      if (!p || p.answer !== null) return;
      if (r.phase === 'battle_tiebreak' && p.team !== r.attackerTeam && p.team !== r.defenderTeam) return;
      const num = Number(String(value).replace(',', '.'));
      if (Number.isNaN(num)) return;
      p.answer = num;
      p.answerTime = Date.now();

      if (r.phase === 'expand_q') {
        if (r.players.every(x => x.answer !== null)) finishExpansionQuestion(r);
        else emitState(r);
      } else if (r.phase === 'battle_tiebreak') {
        const involved = r.players.filter(x => x.team === r.attackerTeam || x.team === r.defenderTeam);
        if (involved.every(x => x.answer !== null)) resolveTiebreak(r);
        else emitState(r);
      }
    });

    socket.on('hf:pick_county', ({ countyId }) => {
      const r = rooms.get(cur);
      if (!r || !COUNTY_MAP[countyId]) return;
      const p = r.players.find(x => x.id === socket.id);
      if (!p) return;

      if (r.phase === 'expand_pick') {
        const expectedTeam = r.pickQueue[0];
        if (p.team !== expectedTeam && r.hostId !== socket.id) return;
        const valid = getValidExpandTargets(r, expectedTeam);
        if (!valid.includes(countyId)) return;
        r.map[countyId].owner = expectedTeam;
        r.pickQueue.shift();
        if (r.pickQueue.length) {
          const nextName = TEAM_DEFS.find(t => t.id === r.pickQueue[0])?.name || '';
          r.lastMessage = `🗺️ ${COUNTY_MAP[countyId].name} elfoglalva! Most a ${nextName} csapat választ!`;
          emitState(r);
        } else {
          startExpansionQuestion(r);
        }
      } else if (r.phase === 'battle_select') {
        if (p.team !== r.attackerTeam && r.hostId !== socket.id) return;
        const valid = getValidAttackTargets(r, r.attackerTeam);
        if (!valid.includes(countyId)) return;
        startDuelQuiz(r, countyId);
      }
    });

    socket.on('hf:submit_quiz', ({ choice }) => {
      const r = rooms.get(cur);
      if (!r || r.phase !== 'battle_quiz') return;
      if (!['red', 'blue'].includes(choice)) return;
      const p = r.players.find(x => x.id === socket.id);
      if (!p || p.answer !== null) return;
      if (p.team !== r.attackerTeam && p.team !== r.defenderTeam) return;
      p.answer = choice;
      p.answerTime = Date.now();

      const involved = r.players.filter(x => x.team === r.attackerTeam || x.team === r.defenderTeam);
      if (involved.every(x => x.answer !== null)) resolveDuelQuiz(r);
      else emitState(r);
    });

    socket.on('hf:next_battle', () => {
      const r = rooms.get(cur);
      if (!r || r.hostId !== socket.id || r.phase !== 'battle_result') return;
      nextBattleTurn(r);
    });

    socket.on('hf:force_step', () => {
      const r = rooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      if (r.phase === 'expand_q') finishExpansionQuestion(r);
      else if (r.phase === 'battle_quiz') resolveDuelQuiz(r);
      else if (r.phase === 'battle_tiebreak') resolveTiebreak(r);
      else if (r.phase === 'battle_result') nextBattleTurn(r);
    });

    socket.on('hf:back_lobby', () => {
      const r = rooms.get(cur);
      if (!r || r.hostId !== socket.id) return;
      clearTimer(r);
      r.phase = 'lobby';
      emitState(r);
    });

    function leave() {
      if (!cur) return;
      const r = rooms.get(cur);
      socket.leave(cur);
      cur = null;
      if (!r) return;
      r.players = r.players.filter(p => p.id !== socket.id);
      if (!r.players.length) {
        clearTimer(r);
        rooms.delete(r.code);
        return;
      }
      if (r.hostId === socket.id) r.hostId = r.players[0].id;
      emitState(r);
    }

    socket.on('hf:leave', leave);
    socket.on('disconnect', leave);
  });
};
