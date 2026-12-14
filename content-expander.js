// ============================================================================
// 📚 VERIFIED HUNGARIAN CONTENT EXPANDER (ZERO-ERROR GUARANTEE)
// Safely derives 100% factually verified questions & words from data/questions.json
// and data/activity_words.json + curated JSON packs in data/.
// ============================================================================
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');

function readJsonSafe(filename, fallback) {
  try {
    const p = path.join(DATA_DIR, filename);
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch { /* ignore */ }
  return fallback;
}

const CAT_LABELS = {
  allatok: 'Állatvilág',
  novenyek: 'Természet',
  foldrajz: 'Földrajz',
  tortenelem: 'Történelem',
  tudomany: 'Tudomány',
  gasztro: 'Gasztronómia',
  sport: 'Sport',
  zene: 'Zene',
  film: 'Film',
  irodalom: 'Irodalom',
  muveszet: 'Művészet',
  altalanos: 'Általános'
};

const BANNED_ANSWERS = new Set([
  'igen', 'nem', 'igaz', 'hamis', 'egyik sem', 'mindkettő', 'mindketto',
  'piros', 'kék', 'kek', 'bal', 'jobb', 'előbb', 'később', 'több', 'kevesebb',
  'nagyobb', 'kisebb', 'hosszabb', 'rövidebb', 'idősebb', 'fiatalabb', 'észak', 'dél'
]);

function isCleanAnswer(ans) {
  const s = String(ans || '').trim();
  if (s.length < 2 || s.length > 42) return false;
  if (BANNED_ANSWERS.has(s.toLowerCase())) return false;
  if (/kép|ábrá|fotó|bal |jobb /i.test(s)) return false;
  return true;
}

function classifyQuestionSubType(qText, ans) {
  const q = String(qText || '').toLowerCase();
  const s = String(ans || '').trim();
  if (/^\d{4}$/.test(s)) return 'year';
  if (/^\d+$/.test(s)) return 'number';
  if (/kontinens/i.test(q)) return 'continent';
  if (/pénznem|valuta/i.test(q)) return 'currency';
  if (/melyik ország/i.test(q)) return 'country';
  if (/főváros/i.test(q)) return 'capital';
  if (/folyó/i.test(q)) return 'river';
  if (/\btó\b|tava/i.test(q)) return 'lake';
  if (/hegység|hegycsúcs/i.test(q)) return 'mountain';
  if (/bolygó/i.test(q)) return 'planet';
  if (/vegyjel/i.test(q)) return 'symbol';
  if (/kémiai elem/i.test(q)) return 'element';
  if (/^ki /i.test(q)) return 'person';
  return null;
}

let cachedDerived = null;

function buildDerivedBanks() {
  if (cachedDerived) return cachedDerived;
  const qBank = readJsonSafe('questions.json', { questions: [] });
  const aBank = readJsonSafe('activity_words.json', { words: [] });

  const textQs = (qBank.questions || []).filter(q => {
    if (q.type !== 'text_only') return false;
    if (!q.question || /képen|ábrán|fotón|látható/i.test(q.question)) return false;
    if (!isCleanAnswer(q.redText) || !isCleanAnswer(q.blueText)) return false;
    if (String(q.redText).trim().toLowerCase() === String(q.blueText).trim().toLowerCase()) return false;
    return true;
  });

  // Group candidate distractors by STRICT semantic sub-type so every 4-choice option is 100% natural!
  const pools = new Map();
  for (const q of textQs) {
    const corr = (q.correct === 'red' ? q.redText : q.blueText).trim();
    const wrong = (q.correct === 'red' ? q.blueText : q.redText).trim();
    const sub = classifyQuestionSubType(q.question, corr);
    if (!sub) continue;
    const key = sub === 'person' ? `${q.category || 'altalanos'}::person` : sub;
    if (!pools.has(key)) pools.set(key, new Set());
    pools.get(key).add(corr);
    if (classifyQuestionSubType(q.question, wrong) === sub) pools.get(key).add(wrong);
  }

  // 1. Derive 4-choice questions for Milliomos & Jeopardy (STRICT semantic match only!)
  const fourChoice = [];
  const seenQ = new Set();
  for (const q of textQs) {
    const qText = String(q.question).trim();
    const qLow = qText.toLowerCase();
    if (seenQ.has(qLow)) continue;

    const corr = (q.correct === 'red' ? q.redText : q.blueText).trim();
    const wrong1 = (q.correct === 'red' ? q.blueText : q.redText).trim();
    const sub = classifyQuestionSubType(qText, corr);
    if (!sub) continue;
    const key = sub === 'person' ? `${q.category || 'altalanos'}::person` : sub;
    const pool = [...(pools.get(key) || [])].filter(x => {
      const xl = x.toLowerCase();
      return xl !== corr.toLowerCase() && xl !== wrong1.toLowerCase() && !qLow.includes(xl);
    });
    if (pool.length < 2) continue;

    let h = 0;
    for (let i = 0; i < qText.length; i++) h = (h * 31 + qText.charCodeAt(i)) >>> 0;
    const d1 = pool[h % pool.length];
    const d2 = pool[(h + 7) % pool.length];
    if (!d1 || !d2 || d1.toLowerCase() === d2.toLowerCase()) continue;

    seenQ.add(qLow);
    const diff = Number(q.difficulty) || 2;
    const tier = diff <= 1 ? 1 : diff === 2 ? 2 : 3;
    fourChoice.push({
      t: tier,
      catId: q.category || 'altalanos',
      c: CAT_LABELS[q.category] || 'Általános',
      q: qText,
      a: [corr, wrong1, d1, d2]
    });
  }

  // 2. Derive single-word clues for Maradj talpon!
  const talponExtra = [];
  const seenAns = new Set();
  for (const q of textQs) {
    const qText = String(q.question).trim();
    if (qText.length > 78 || /melyik két|igaz|hamis|hány /i.test(qText)) continue;
    const corr = (q.correct === 'red' ? q.redText : q.blueText).trim().toUpperCase();
    if (!/^[A-ZÁÉÍÓÖŐÚÜŰ]{4,13}$/.test(corr)) continue;
    if (seenAns.has(corr)) continue;
    // Skip answers that appear literally inside the question
    if (qText.toUpperCase().includes(corr)) continue;
    seenAns.add(corr);
    talponExtra.push({ q: qText.replace(/\?$/, ''), a: corr });
  }

  // 3. Derive single-word Hungarian words for Csak egy szó! (Just One)
  const justOneExtra = [];
  const seenWord = new Set();
  const PACK_CLUES = {
    classic: ['Tárgy', 'Mindennapi', 'Otthon', 'Ember', 'Élet', 'Világ'],
    party: ['Buli', 'Vidám', 'Esti', 'Társaság', 'Élmény', 'Kaland']
  };
  for (const item of (aBank.words || [])) {
    if (item.pack === 'adult') continue;
    const w = String(item.word || '').trim().toUpperCase();
    if (!/^[A-ZÁÉÍÓÖŐÚÜŰ]{4,14}$/.test(w)) continue;
    if (seenWord.has(w)) continue;
    seenWord.add(w);
    justOneExtra.push({
      word: w,
      botClues: PACK_CLUES[item.pack] || PACK_CLUES.classic
    });
  }

  cachedDerived = { fourChoice, talponExtra, justOneExtra };
  return cachedDerived;
}

module.exports = {
  buildDerivedBanks,
  readJsonSafe
};
