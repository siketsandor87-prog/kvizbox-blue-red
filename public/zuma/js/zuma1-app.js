import { t, toggleLang, onLangChange } from '/zuma/js/i18n.js';
import { AudioManager } from '/zuma/js/AudioManager.js';
import { AssetLoader } from '/zuma/js/assets.js';
import { ZumaEngine } from '/zuma/js/engine/ZumaEngine.js';
import { ZumaRenderer } from '/zuma/js/render/ZumaRenderer.js';
import { LevelEditor } from '/zuma/js/ui/LevelEditor.js';

const canvas = document.getElementById('zuma-canvas');
const audio = new AudioManager('classic');
const assets = new AssetLoader();
let levels = [];
let currentIdx = 0;

const engine = new ZumaEngine({
  mode: 'classic',
  audio,
  onEvent(ev, data) {
    if (ev === 'level_win') {
      showState('level_win', data);
      if (window.PARTYBOX_LB) window.PARTYBOX_LB.submit('zuma', data.score, true, false);
    } else if (ev === 'game_over') {
      showState('game_over', data);
      if (window.PARTYBOX_LB) window.PARTYBOX_LB.submit('zuma', data.score, false, false);
    }
  }
});

const renderer = new ZumaRenderer(canvas, assets);
const editor = new LevelEditor(canvas, engine);

function refreshTexts() {
  document.getElementById('btn-back').textContent = t('backToHub');
  document.getElementById('lbl-lb').textContent = t('leaderboard');
  document.getElementById('btn-lang').textContent = t('langToggle');
  document.getElementById('btn-adventure').textContent = t('modeClassicBtn');
  document.getElementById('btn-gauntlet').textContent = t('selectLevel');
  document.getElementById('btn-modern').textContent = t('modeModernBtn');
  document.getElementById('btn-options').textContent = t('settings');
  document.getElementById('lbl-select-level').textContent = t('selectLevel');
  document.getElementById('btn-levels-close').textContent = t('close');
  document.getElementById('lbl-options').textContent = t('soundSettings');
  document.getElementById('lbl-music').textContent = t('musicVol');
  document.getElementById('lbl-sfx').textContent = t('sfxVol');
  document.getElementById('btn-opt-close').textContent = t('close');
  document.getElementById('btn-mute-modal').textContent = audio.muted ? t('unmute') : t('mute');
  document.getElementById('btn-audio-pop').textContent = audio.muted ? '🔇' : '🔊';
  document.getElementById('hud-hint').textContent = `${t('swapHint')} • ${t('editorTitle')}`;
  document.getElementById('btn-touch-swap').textContent = t('swapBtn');
  editor.refreshLang();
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
      engine.loadLevel(levels[currentIdx], currentIdx, false);
    };
  } else {
    title.textContent = t('gameOver');
    info.textContent = `${t('score')}: ${data.score}`;
    prim.textContent = t('restart');
    prim.onclick = () => {
      ov.classList.add('hidden');
      engine.loadLevel(levels[currentIdx], currentIdx, true);
    };
  }
}

function startLevel(idx, resetScore = true) {
  currentIdx = Math.max(0, Math.min(levels.length - 1, idx));
  document.getElementById('menu-overlay').classList.add('hidden');
  document.getElementById('levels-overlay').classList.add('hidden');
  document.getElementById('state-overlay').classList.add('hidden');
  document.getElementById('btn-pause').style.display = 'inline-flex';
  document.getElementById('btn-touch-swap').style.display = 'inline-flex';
  engine.loadLevel(levels[currentIdx], currentIdx, resetScore);
  audio.startMusic(currentIdx);
}

function buildLevelGrid() {
  const grid = document.getElementById('level-grid');
  grid.innerHTML = levels.map((lv, i) => `
    <button type="button" class="lvl-item" data-idx="${i}">
      <strong>${lv.stage}. ${lv.name}</strong>
      <span>${lv.temple}</span>
    </button>
  `).join('');
  grid.querySelectorAll('.lvl-item').forEach(btn => {
    btn.onclick = () => { audio.playSfx('button'); startLevel(Number(btn.dataset.idx), true); };
  });
}

document.getElementById('btn-lang').onclick = () => { toggleLang(); audio.playSfx('button'); };
onLangChange(refreshTexts);
document.getElementById('btn-adventure').onclick = () => { audio.playSfx('button'); startLevel(0, true); };
document.getElementById('btn-gauntlet').onclick = () => { audio.playSfx('button'); document.getElementById('levels-overlay').classList.remove('hidden'); };
document.getElementById('btn-levels-close').onclick = () => { audio.playSfx('button'); document.getElementById('levels-overlay').classList.add('hidden'); };
document.getElementById('btn-modern').onclick = () => { audio.playSfx('button'); window.location.href = '/zuma2.html'; };
document.getElementById('btn-options').onclick = () => { audio.playSfx('button'); document.getElementById('options-overlay').classList.remove('hidden'); };
document.getElementById('btn-opt-close').onclick = () => { audio.playSfx('button'); document.getElementById('options-overlay').classList.add('hidden'); };
document.getElementById('btn-lb').onclick = () => {
  if (window.PARTYBOX_LB) window.PARTYBOX_LB.open('zuma', '🐸 Zuma Deluxe');
};
document.getElementById('btn-pause').onclick = () => {
  if (engine.state === 'playing') { engine.state = 'paused'; showState('paused'); }
};
document.getElementById('btn-state-restart').onclick = () => startLevel(currentIdx, true);
document.getElementById('btn-state-menu').onclick = () => {
  engine.state = 'menu';
  document.getElementById('state-overlay').classList.add('hidden');
  document.getElementById('menu-overlay').classList.remove('hidden');
  document.getElementById('btn-pause').style.display = 'none';
  document.getElementById('btn-touch-swap').style.display = 'none';
};

document.getElementById('btn-touch-swap').onclick = () => engine.swapBalls();

const volMusic = document.getElementById('vol-music');
const volSfx = document.getElementById('vol-sfx');
volMusic.value = audio.musicVolume;
volSfx.value = audio.sfxVolume;
volMusic.oninput = () => audio.setMusicVolume(volMusic.value);
volSfx.oninput = () => audio.setSfxVolume(volSfx.value);
document.getElementById('btn-mute-modal').onclick = () => { audio.toggleMute(); refreshTexts(); };
document.getElementById('btn-audio-pop').onclick = () => { audio.toggleMute(); refreshTexts(); };

canvas.addEventListener('pointermove', e => {
  if (editor.active) return;
  const r = canvas.getBoundingClientRect();
  engine.setAim(((e.clientX - r.left) / r.width) * canvas.width, ((e.clientY - r.top) / r.height) * canvas.height);
});
canvas.addEventListener('pointerdown', e => {
  if (editor.active || engine.state !== 'playing') return;
  const r = canvas.getBoundingClientRect();
  const cx = ((e.clientX - r.left) / r.width) * canvas.width;
  const cy = ((e.clientY - r.top) / r.height) * canvas.height;
  if (cy < 28 && cx > 530 && cx < 630) {
    engine.state = 'paused';
    showState('paused');
    return;
  }
  if (e.button === 2 || Math.hypot(cx - engine.frog.x, cy - engine.frog.y) <= 44) {
    engine.swapBalls();
    return;
  }
  engine.setAim(cx, cy);
  engine.shoot();
});
canvas.addEventListener('contextmenu', e => e.preventDefault());

window.addEventListener('keydown', e => {
  if (e.key === 'e' || e.key === 'E') {
    if (engine.state === 'playing' || engine.state === 'paused') editor.toggle();
  } else if (e.code === 'Space' && engine.state === 'playing') {
    e.preventDefault();
    engine.swapBalls();
  } else if (e.key === 'Escape' && engine.state === 'playing') {
    engine.state = 'paused';
    showState('paused');
  }
});

Promise.all([
  assets.load('/assets/original/assets_manifest.json'),
  audio.init('/assets/audio/original/audio_manifest.json'),
  fetch('/zuma/data/levels.json').then(r => r.json())
]).then(([, , lvData]) => {
  levels = lvData;
  buildLevelGrid();
  refreshTexts();
  let last = performance.now();
  const loop = now => {
    const dt = (now - last) / 1000;
    last = now;
    engine.update(dt);
    renderer.render(engine, editor);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
});
