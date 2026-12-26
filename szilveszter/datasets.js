const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data', 'szilveszter');

function readCleanLines(filename) {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  return raw
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l.length > 0 && !l.startsWith('#'));
}

function readJson(filename) {
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  return JSON.parse(raw);
}

function shuffleQuestionOptions(q) {
  if (!q || !Array.isArray(q.valaszok) || q.valaszok.length < 2) return q;
  const correctVal = q.valaszok[q.helyes];
  const pairs = q.valaszok.map((text, idx) => ({ text, isCorrect: idx === q.helyes }));
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  q.valaszok = pairs.map(p => p.text);
  const newIdx = pairs.findIndex(p => p.isCorrect);
  q.helyes = newIdx >= 0 ? newIdx : q.valaszok.indexOf(correctVal);
  return q;
}

const COUNTY_ID_MAP = {
  GYMS: 'gyor',
  VAS: 'vas',
  ZALA: 'zala',
  VESZ: 'veszprem',
  KOME: 'komarom',
  FEJ: 'fejer',
  SOM: 'somogy',
  TOL: 'tolna',
  BAR: 'baranya',
  PEST: 'pest',
  NOG: 'nograd',
  HEV: 'heves',
  BAZ: 'borsod',
  SZAB: 'szabolcs',
  HAJD: 'hajdu',
  JNSZ: 'jasz',
  BACS: 'bacs',
  CSON: 'csongrad',
  BEK: 'bekes'
};

function loadDatasets() {
  const milliomos = [];
  for (const line of readCleanLines('milliomos_200.txt')) {
    const parts = line.split('|').map(s => s.trim());
    if (parts.length < 7) continue;
    const szint = Number(parts[0]);
    const helyes = Number(parts[6]);
    if (!Number.isFinite(szint) || !Number.isFinite(helyes)) continue;
    milliomos.push(shuffleQuestionOptions({
      szint: Math.max(1, Math.min(15, szint)),
      kerdes: parts[1],
      valaszok: [parts[2], parts[3], parts[4], parts[5]],
      helyes: Math.max(0, Math.min(3, helyes))
    }));
  }

  const honfoglaloMcq = [];
  const honfoglaloGuess = [];
  const seenHfMcq = new Set();
  const seenHfGuess = new Set();
  for (const line of readCleanLines('honfoglalo_200.txt')) {
    const parts = line.split('|').map(s => s.trim());
    if (parts[0] === 'MCQ' && parts.length >= 7) {
      const helyes = Number(parts[6]);
      if (!Number.isFinite(helyes)) continue;
      const norm = parts[1].toLowerCase().replace(/\s+/g, ' ').trim();
      if (seenHfMcq.has(norm)) continue;
      seenHfMcq.add(norm);
      honfoglaloMcq.push(shuffleQuestionOptions({
        type: 'MCQ',
        kerdes: parts[1],
        valaszok: [parts[2], parts[3], parts[4], parts[5]],
        helyes: Math.max(0, Math.min(3, helyes))
      }));
    } else if (parts[0] === 'GUESS' && parts.length >= 3) {
      const helyes = Number(parts[2]);
      if (!Number.isFinite(helyes)) continue;
      const norm = parts[1].toLowerCase().replace(/\s+/g, ' ').trim();
      if (seenHfGuess.has(norm)) continue;
      seenHfGuess.add(norm);
      honfoglaloGuess.push({
        type: 'GUESS',
        kerdes: parts[1],
        helyes
      });
    }
  }
  for (const mq of milliomos) {
    const norm = mq.kerdes.toLowerCase().replace(/\s+/g, ' ').trim();
    if (seenHfMcq.has(norm)) continue;
    seenHfMcq.add(norm);
    honfoglaloMcq.push(shuffleQuestionOptions({
      type: 'MCQ',
      kerdes: mq.kerdes,
      valaszok: [...mq.valaszok],
      helyes: mq.helyes
    }));
  }

  const szerencsekerek = [];
  for (const line of readCleanLines('szerencsekerek_200.txt')) {
    const parts = line.split('|').map(s => s.trim());
    if (parts.length < 2) continue;
    szerencsekerek.push({
      kategoria: parts[0],
      szoveg: parts[1].toUpperCase()
    });
  }

  const maradjTalpon = [];
  for (const line of readCleanLines('maradj_talpon_200.txt')) {
    const parts = line.split('|').map(s => s.trim());
    if (parts.length < 3) continue;
    maradjTalpon.push({
      meghatarozas: parts[0],
      szo: parts[1].toUpperCase(),
      minta: parts[2].toUpperCase()
    });
  }

  const activity = [];
  for (const line of readCleanLines('activity_200.txt')) {
    const parts = line.split('|').map(s => s.trim());
    if (parts.length < 2) continue;
    activity.push({
      tipus: parts[0].toUpperCase(),
      feladvany: parts[1]
    });
  }

  const kvizbox = [];
  const seenKvizbox = new Set();
  for (const line of readCleanLines('kvizbox_200.txt')) {
    const parts = line.split('|').map(s => s.trim());
    if (parts.length < 7) continue;
    const helyes = Number(parts[6]);
    if (!Number.isFinite(helyes)) continue;
    const norm = parts[1].toLowerCase().replace(/\s+/g, ' ').trim();
    if (seenKvizbox.has(norm)) continue;
    seenKvizbox.add(norm);
    kvizbox.push(shuffleQuestionOptions({
      kategoria: parts[0],
      kerdes: parts[1],
      valaszok: [parts[2], parts[3], parts[4], parts[5]],
      helyes: Math.max(0, Math.min(3, helyes))
    }));
  }
  for (const mq of milliomos) {
    const norm = mq.kerdes.toLowerCase().replace(/\s+/g, ' ').trim();
    if (seenKvizbox.has(norm)) continue;
    seenKvizbox.add(norm);
    kvizbox.push(shuffleQuestionOptions({
      kategoria: 'MŰVELTSÉG',
      kerdes: mq.kerdes,
      valaszok: [...mq.valaszok],
      helyes: mq.helyes
    }));
  }

  const SVG_CENTERS = {
    bacs: [398, 344], baranya: [267, 428], bekes: [580, 316], borsod: [575, 85],
    csongrad: [488, 369], fejer: [298, 254], gyor: [162, 179], hajdu: [624, 196],
    heves: [485, 149], jasz: [503, 232], komarom: [281, 180], nograd: [412, 116],
    pest: [389, 204], somogy: [201, 373], szabolcs: [689, 116], tolna: [301, 358],
    vas: [99, 258], veszprem: [205, 250], zala: [124, 327]
  };

  const rawMap = readJson('honfoglalo_terkep_adat.json') || { counties: [] };
  const mapCounties = (rawMap.counties || []).map(c => {
    const id = COUNTY_ID_MAP[c.id] || c.id.toLowerCase();
    const center = SVG_CENTERS[id] || [c.x, c.y];
    return {
      id,
      code: c.id,
      name: c.name,
      seat: c.seat,
      x: center[0],
      y: center[1],
      neighbors: (c.neighbors || []).map(n => COUNTY_ID_MAP[n] || n.toLowerCase())
    };
  });

  const monopolyData = readJson('monopoly_tabla_adat.json') || { spaces: [], cards: [] };

  return {
    milliomos,
    honfoglaloMcq,
    honfoglaloGuess,
    honfoglalo: [...honfoglaloMcq, ...honfoglaloGuess],
    szerencsekerek,
    maradjTalpon,
    activity,
    kvizbox,
    mapCounties,
    monopolyData
  };
}

const datasets = loadDatasets();

function shuffleArray(arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

class PoolManager {
  constructor() {
    this.pools = new Map();
  }

  draw(key, sourceArray, predicate = null) {
    const filtered = predicate ? sourceArray.filter(predicate) : sourceArray;
    if (!filtered.length) return null;
    const poolKey = predicate ? `${key}:${filtered.length}` : key;
    let pool = this.pools.get(poolKey);
    if (!pool || pool.length === 0) {
      pool = shuffleArray(filtered);
    }
    const item = pool.pop();
    this.pools.set(poolKey, pool);
    return item;
  }
}

module.exports = {
  datasets,
  PoolManager,
  shuffleArray,
  getCounts: () => ({
    milliomos: datasets.milliomos.length,
    honfoglalo: datasets.honfoglalo.length,
    szerencsekerek: datasets.szerencsekerek.length,
    maradjTalpon: datasets.maradjTalpon.length,
    activity: datasets.activity.length,
    kvizbox: datasets.kvizbox.length
  })
};
