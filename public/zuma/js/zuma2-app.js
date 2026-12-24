import { t, getLang, toggleLang, onLangChange } from '/zuma/js/i18n.js';
import { AudioManager } from '/zuma/js/AudioManager.js';
import { AssetLoader } from '/zuma/js/assets.js';
import { ZumaEngine } from '/zuma/js/engine/ZumaEngine.js';
import { ZumaRenderer } from '/zuma/js/render/ZumaRenderer.js';

const SAVE_KEY = 'zuma2_save_v1';
const CHAR_IDS = ['stone_frog', 'fire_salamander', 'time_owl', 'lightning_cheetah'];
const CHAR_ICONS = { stone_frog: '🐸', fire_salamander: '🦎', time_owl: '🦉', lightning_cheetah: '🐆' };
const THEME_IDS = ['jungle', 'volcano', 'frozen', 'neon'];

let save = {
  bestScore: 0,
  unlocked: 1,
  character: 'stone_frog',
  theme: 'jungle',
  difficulty: 'normal',
  aimGuide: true,
  colorblind: false,
  fxIntensity: 1
};
try {
  const parsed = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
  save = { ...save, ...parsed };
} catch {}
const persistSave = () => {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
};

const canvas = document.getElementById('zuma2-canvas');
const audio = new AudioManager('modern');
const assets = new AssetLoader();
let levels = [];
let currentIdx = 0;

const engine = new ZumaEngine({
  mode: 'modern',
  audio,
  onEvent(ev, data) {
    if (data.score > save.bestScore) save.bestScore = data.score;
    if (ev === 'level_win') {
      if (currentIdx + 2 > save.unlocked) save.unlocked = Math.min(levels.length, currentIdx + 2);
      persistSave();
      showState('level_win', data);
      if (window.PARTYBOX_LB) window.PARTYBOX_LB.submit('zuma2', data.score, true, false);
    } else if (ev === 'game_over') {
      persistSave();
      showState('game_over', data);
      if (window.PARTYBOX_LB) window.PARTYBOX_LB.submit('zuma2', data.score, false, false);
    }
  }
});

const renderer = new ZumaRenderer(canvas, assets);

function applySaveToEngine() {
  engine.setCharacter(save.character);
  engine.setTheme(save.theme);
  engine.setDifficulty(save.difficulty);
  engine.aimGuide = save.aimGuide;
  engine.colorblind = save.colorblind;
  engine.fxIntensity = save.fxIntensity;
}

function renderPickers() {
  const cg = document.getElementById('char-grid');
  cg.innerHTML = CHAR_IDS.map(id => `
    <button type="button" class="pick-card ${save.character === id ? 'active' : ''}" data-char="${id}">
      <strong>${CHAR_ICONS[id]} ${t(`characters.${id}.name`)}</strong>
      <span style="color:#cbd5e1;">${t(`characters.${id}.desc`)}</span>
    </button>
  `).join('');
  cg.querySelectorAll('[data-char]').forEach(btn => {
    btn.onclick = () => {
      save.character = btn.dataset.char;
      applySaveToEngine();
      persistSave();
      audio.playSfx('ability_activate');
      renderPickers();
    };
  });

  const tg = document.getElementById('theme-grid');
  tg.innerHTML = THEME_IDS.map(id => `
    <button type="button" class="pick-card ${save.theme === id ? 'active' : ''}" data-theme="${id}">
      ${t(`themes.${id}`)}
    </button>
  `).join('');
  tg.querySelectorAll('[data-theme]').forEach(btn => {
    btn.onclick = () => {
      save.theme = btn.dataset.theme;
      applySaveToEngine();
      persistSave();
      audio.playSfx('button');
      renderPickers();
    };
  });

  const ls = document.getElementById('lvl-strip');
  ls.innerHTML = levels.map((lv, i) => `
    <button type="button" class="lvl-btn ${currentIdx === i ? 'active' : ''}" data-lvl="${i}">
      ${i + 1}. ${getLang() === 'en' ? lv.nameEn : lv.name}
    </button>
  `).join('');
  ls.querySelectorAll('[data-lvl]').forEach(btn => {
    btn.onclick = () => {
      currentIdx = Number(btn.dataset.lvl);
      save.theme = levels[currentIdx]?.theme || save.theme;
      applySaveToEngine();
      audio.playSfx('button');
      renderPickers();
    };
  });
}

function refreshTexts() {
  document.getElementById('btn-back').textContent = t('backToHub');
  document.getElementById('lbl-lb').textContent = t('leaderboard');
  document.getElementById('btn-lang').textContent = t('langToggle');
  document.getElementById('lbl-title').textContent = t('gameTitleModern');
  document.getElementById('lbl-sub').textContent = t('modernSub');
  document.getElementById('lbl-pick-char').textContent = t('selectCharacter');
  document.getElementById('lbl-pick-theme').textContent = t('selectTheme');
  document.getElementById('lbl-pick-level').textContent = `${t('selectLevel')} (1–10)`;
  document.getElementById('btn-start').textContent = t('startGame');
  document.getElementById('lbl-set-title').textContent = t('settings');
  document.getElementById('lbl-diff').textContent = t('difficulty');
  document.getElementById('lbl-aim').textContent = t('aimLine');
  document.getElementById('lbl-cb').textContent = t('colorblindMode');
  document.getElementById('lbl-fx').textContent = t('fxIntensity');
  document.getElementById('lbl-music').textContent = t('musicVol');
  document.getElementById('lbl-sfx').textContent = t('sfxVol');
  document.getElementById('btn-export').textContent = t('exportSave');
  document.getElementById('btn-import').textContent = t('importSave');
  document.getElementById('btn-set-close').textContent = t('close');
  document.getElementById('btn-touch-swap').textContent = t('swapBtn');
  document.getElementById('btn-mute').textContent = audio.muted ? '🔇' : '🔊';
  const sel = document.getElementById('set-diff');
  sel.options[0].text = t('diffRelaxed');
  sel.options[1].text = t('diffNormal');
  sel.options[2].text = t('diffChallenge');
  renderPickers();
}

function startLevel(idx, resetScore = true) {
  currentIdx = Math.max(0, Math.min(levels.length - 1, idx));
  applySaveToEngine();
  document.getElementById('menu-overlay').classList.add('hidden');
  document.getElementById('state-overlay').classList.add('hidden');
  document.getElementById('modern-hud').style.display = 'flex';
  document.getElementById('btn-pause').style.display = 'inline-flex';
  document.getElementById('btn-touch-swap').style.display = 'inline-flex';
  engine.loadLevel(levels[currentIdx], currentIdx, resetScore);
  audio.startMusic(currentIdx);
}

function showState(kind, data = {}) {
  const ov = document.getElementById('state-overlay');
  const title = document.getElementById('state-title');
  const info = document.getElementById('state-info');
  const prim = document.getElementById('btn-state-primary');
  ov.classList.remove('hidden');
  if (kind === 'paused') {
    title.textContent = t('pause');
    info.textContent = `${t('score')}: ${engine.score}`;
    prim.textContent = t('resume');
    prim.onclick = () => { ov.classList.add('hidden'); engine.state = 'playing'; };
  } else if (kind === 'level_win') {
    title.textContent = `🎉 ${t('victory')}`;
    info.textContent = `${t('score')}: ${data.score} (+${data.timeBonus || 0})`;
    prim.textContent = currentIdx < levels.length - 1 ? t('nextLevel') : t('restart');
    prim.onclick = () => {
      ov.classList.add('hidden');
      currentIdx = currentIdx < levels.length - 1 ? currentIdx + 1 : 0;
      save.theme = levels[currentIdx]?.theme || save.theme;
      startLevel(currentIdx, false);
    };
  } else {
    title.textContent = t('gameOver');
    info.textContent = `${t('score')}: ${data.score}`;
    prim.textContent = t('restart');
    prim.onclick = () => startLevel(currentIdx, true);
  }
}

document.getElementById('btn-lang').onclick = () => { toggleLang(); audio.playSfx('button'); };
onLangChange(refreshTexts);
document.getElementById('btn-start').onclick = () => startLevel(currentIdx, true);
document.getElementById('btn-lb').onclick = () => {
  if (window.PARTYBOX_LB) window.PARTYBOX_LB.open('zuma2', '⚡ Zuma 2: Modern Kiadás');
};
document.getElementById('btn-mute').onclick = () => { audio.toggleMute(); refreshTexts(); };
document.getElementById('btn-pause').onclick = () => {
  if (engine.state === 'playing') { engine.state = 'paused'; showState('paused'); }
};
document.getElementById('btn-state-restart').onclick = () => startLevel(currentIdx, true);
document.getElementById('btn-state-menu').onclick = () => {
  engine.state = 'menu';
  document.getElementById('state-overlay').classList.add('hidden');
  document.getElementById('menu-overlay').classList.remove('hidden');
  document.getElementById('modern-hud').style.display = 'none';
  document.getElementById('btn-pause').style.display = 'none';
  document.getElementById('btn-touch-swap').style.display = 'none';
};

document.getElementById('btn-touch-swap').onclick = () => engine.swapBalls();

const setOv = document.getElementById('set-overlay');
const sDiff = document.getElementById('set-diff');
const sAim = document.getElementById('set-aim');
const sCb = document.getElementById('set-cb');
const sFx = document.getElementById('set-fx');
const sMusic = document.getElementById('set-music');
const sSfx = document.getElementById('set-sfx');
sDiff.value = save.difficulty;
sAim.checked = save.aimGuide;
sCb.checked = save.colorblind;
sFx.value = save.fxIntensity;
sMusic.value = audio.musicVolume;
sSfx.value = audio.sfxVolume;

document.getElementById('btn-open-set').onclick = () => setOv.classList.remove('hidden');
document.getElementById('btn-set-close').onclick = () => setOv.classList.add('hidden');
sDiff.onchange = () => { save.difficulty = sDiff.value; applySaveToEngine(); persistSave(); };
sAim.onchange = () => { save.aimGuide = sAim.checked; applySaveToEngine(); persistSave(); };
sCb.onchange = () => { save.colorblind = sCb.checked; applySaveToEngine(); persistSave(); };
sFx.oninput = () => { save.fxIntensity = Number(sFx.value); applySaveToEngine(); persistSave(); };
sMusic.oninput = () => audio.setMusicVolume(sMusic.value);
sSfx.oninput = () => audio.setSfxVolume(sSfx.value);

document.getElementById('btn-export').onclick = () => {
  const blob = new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'zuma2_save.json';
  a.click();
  URL.revokeObjectURL(a.href);
};
const fileInput = document.getElementById('import-file');
document.getElementById('btn-import').onclick = () => fileInput.click();
fileInput.onchange = async () => {
  const f = fileInput.files?.[0];
  if (!f) return;
  try {
    const parsed = JSON.parse(await f.text());
    save = { ...save, ...parsed };
    persistSave();
    applySaveToEngine();
    sDiff.value = save.difficulty; sAim.checked = save.aimGuide; sCb.checked = save.colorblind; sFx.value = save.fxIntensity;
    renderPickers();
    document.getElementById('save-msg').textContent = t('saveLoaded');
  } catch {
    document.getElementById('save-msg').textContent = t('saveError');
  }
};

canvas.addEventListener('pointermove', e => {
  const r = canvas.getBoundingClientRect();
  engine.setAim(((e.clientX - r.left) / r.width) * canvas.width, ((e.clientY - r.top) / r.height) * canvas.height);
});
canvas.addEventListener('pointerdown', e => {
  if (engine.state !== 'playing') return;
  const r = canvas.getBoundingClientRect();
  const cx = ((e.clientX - r.left) / r.width) * canvas.width;
  const cy = ((e.clientY - r.top) / r.height) * canvas.height;
  if (e.button === 2 || Math.hypot(cx - engine.frog.x, cy - engine.frog.y) <= 44) {
    engine.swapBalls();
    return;
  }
  engine.setAim(cx, cy);
  engine.shoot();
});
canvas.addEventListener('contextmenu', e => e.preventDefault());
window.addEventListener('keydown', e => {
  if (e.code === 'Space' && engine.state === 'playing') { e.preventDefault(); engine.swapBalls(); }
  else if (e.key === 'Escape' && engine.state === 'playing') { engine.state = 'paused'; showState('paused'); }
});

function updateHud() {
  document.getElementById('hud-score').textContent = String(engine.score);
  document.getElementById('hud-lives').textContent = '❤️'.repeat(Math.max(0, engine.lives));
  const pct = Math.max(0, Math.min(100, Math.round((engine.levelScore / Math.max(1, engine.targetScore)) * 100)));
  document.getElementById('hud-bar-fill').style.width = `${pct}%`;
  document.getElementById('hud-bar-txt').textContent = pct >= 100 ? 'ZUMA!' : `${pct}%`;
  const fire = engine.characterId === 'fire_salamander' ? ` 🔥${8 - (engine.shotCount % 8)}` : '';
  document.getElementById('hud-char').textContent = `${CHAR_ICONS[engine.characterId] || '🐸'}${fire}`;
}

Promise.all([
  assets.load('/assets/original/assets_manifest.json'),
  audio.init('/assets/audio/original/audio_manifest.json'),
  fetch('/zuma/data/levels_zuma2.json').then(r => r.json())
]).then(([, , lvData]) => {
  levels = lvData;
  applySaveToEngine();
  refreshTexts();
  let last = performance.now();
  const loop = now => {
    const dt = (now - last) / 1000;
    last = now;
    engine.update(dt);
    renderer.render(engine);
    if (engine.state === 'playing') updateHud();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
});
