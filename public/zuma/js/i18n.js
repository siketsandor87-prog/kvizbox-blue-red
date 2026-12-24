const STORAGE_KEY = 'zuma_lang';

export const TRANSLATIONS = {
  hu: {
    gameTitleClassic: 'Zuma Deluxe (Klasszikus)',
    gameTitleModern: 'Zuma 2: Modern Kiadás',
    backToHub: '← Vissza a KvízBoxba',
    langToggle: 'HU / EN',
    musicVol: 'Zene',
    sfxVol: 'Effektek',
    mute: 'Némítás',
    unmute: 'Hang be',
    playClassic: 'Zuma Deluxe (Klasszikus)',
    playModern: 'Zuma 2: Modern Kiadás',
    comingSoon: 'Hamarosan érkezik a következő lépésben!',
    score: 'Pontszám',
    level: 'Pálya',
    lives: 'Életek',
    combo: 'Kombó',
    zumaReady: 'ZUMA!',
    pause: 'Szünet',
    resume: 'Folytatás',
    restart: 'Újrakezdés',
    gameOver: 'Játék vége!',
    victory: 'Pálya teljesítve!',
    settings: 'Beállítások',
    difficulty: 'Nehézség',
    diffRelaxed: 'Laza',
    diffNormal: 'Normál',
    diffChallenge: 'Kihívás',
    aimLine: 'Célzóvonal',
    colorblindMode: 'Színvak mód (szimbólumok)',
    fxIntensity: 'Vizuális effektek',
    exportSave: 'Mentés letöltése (.json)',
    importSave: 'Mentés betöltése',
    themes: {
      jungle: 'Azték Dzsungel',
      volcano: 'Vulkán Templom',
      frozen: 'Fagyott Romok',
      neon: 'Neon Éjszaka'
    },
    characters: {
      stone_frog: { name: 'Kőbéka', desc: '+20% pontszám minden láncreakció után.' },
      fire_salamander: { name: 'Tűzszalamandra', desc: 'Minden 8. lövése területre ható robbanó Tűzgolyó.' },
      time_owl: { name: 'Időbagoly', desc: 'A golyólánc 15%-kal lassabb, a bónuszok +30% ideig tartanak.' },
      lightning_cheetah: { name: 'Villámgepárd', desc: 'Dupla lövedéksebesség és állandó célzó lézervonal.' }
    },
    bonuses: {
      slow: 'Lassítás',
      reverse: 'Visszatekerés',
      bomb: 'Robbanás',
      laser: 'Lézer',
      multiplier: 'Pontszorzó'
    },
    swapHint: 'Érintés / Klikk: Lövés • Béka / 🔄: Csere',
    swapBtn: '🔄 Csere',
    selectLevel: 'Pálya választás',
    startGame: 'JÁTÉK INDÍTÁSA',
    nextLevel: 'Következő pálya',
    backToMenu: 'Főmenü',
    leaderboard: 'Ranglista',
    highScore: 'Rekord',
    stage: 'Szakasz',
    shotsLeftFire: 'Tűzgolyó lövésig',
    fireballReady: 'TŰZGOLYÓ KÉSZ!',
    selectCharacter: 'Válassz karaktert',
    selectTheme: 'Válassz témát',
    dualSkull: 'Dupla koponya',
    crossingTrack: 'Kereszteződés',
    stoneBall: 'Kőgolyó',
    jokerBall: 'Joker',
    lightningBall: 'Láncvillám',
    editorTitle: 'Pályaszerkesztő (E)',
    editorHint: 'Bal klikk: pont húzása / hozzáadása • Jobb klikk ponton: törlés • E: bezárás',
    editorCopyJson: 'JSON másolása',
    editorCopied: 'JSON vágólapra másolva!',
    editorReset: 'Alaphelyzet',
    editorApply: 'Előnézet frissítése',
    saveLoaded: 'Mentés sikeresen betöltve!',
    saveError: 'Hibás mentésfájl!',
    progressSaved: 'Előrehaladás automatikusan mentve.',
    unlockedLevels: 'Megnyitott pályák',
    newBestScore: 'Új rekord elmentve a ranglistára!',
    soundSettings: 'Hangbeállítások',
    resetProgress: 'Mentés törlése',
    confirmReset: 'Biztosan törlöd az elért eredményeket?',
    close: 'Bezárás',
    classicSub: 'Eredeti templomi hangulat • 12 szakasz • Pályaszerkesztő (E)',
    modernSub: '2.5D látvány • 4 karakter • 4 téma • 10 vadonatúj pálya • Speciális golyók',
    modeClassicBtn: 'Zuma Deluxe (Klasszikus)',
    modeModernBtn: 'Zuma 2: Modern Kiadás',
    targetZuma: 'ZUMA-csík',
    comboLabel: 'KOMBÓ',
    chainCleared: 'Lánc törölve!',
    bonusPickup: 'Bónusz!',
    coinPickup: 'Érme!'
  },
  en: {
    gameTitleClassic: 'Zuma Deluxe (Classic)',
    gameTitleModern: 'Zuma 2: Modern Edition',
    backToHub: '← Back to KvízBox',
    langToggle: 'EN / HU',
    musicVol: 'Music',
    sfxVol: 'SFX',
    mute: 'Mute',
    unmute: 'Unmute',
    playClassic: 'Zuma Deluxe (Classic)',
    playModern: 'Zuma 2: Modern Edition',
    comingSoon: 'Coming soon in the next step!',
    score: 'Score',
    level: 'Level',
    lives: 'Lives',
    combo: 'Combo',
    zumaReady: 'ZUMA!',
    pause: 'Pause',
    resume: 'Resume',
    restart: 'Restart',
    gameOver: 'Game Over!',
    victory: 'Level Complete!',
    settings: 'Settings',
    difficulty: 'Difficulty',
    diffRelaxed: 'Relaxed',
    diffNormal: 'Normal',
    diffChallenge: 'Challenge',
    aimLine: 'Aim Guide',
    colorblindMode: 'Colorblind Mode (Symbols)',
    fxIntensity: 'Visual FX Intensity',
    exportSave: 'Download Save (.json)',
    importSave: 'Load Save',
    themes: {
      jungle: 'Aztec Jungle',
      volcano: 'Volcano Temple',
      frozen: 'Frozen Ruins',
      neon: 'Neon Night'
    },
    characters: {
      stone_frog: { name: 'Stone Frog', desc: '+20% bonus score after every chain reaction.' },
      fire_salamander: { name: 'Fire Salamander', desc: 'Every 8th shot is an area-exploding Fireball.' },
      time_owl: { name: 'Time Owl', desc: 'Ball chain moves 15% slower and powerups last 30% longer.' },
      lightning_cheetah: { name: 'Lightning Cheetah', desc: 'Double projectile speed and permanent laser aim guide.' }
    },
    bonuses: {
      slow: 'Slow',
      reverse: 'Reverse',
      bomb: 'Explosion',
      laser: 'Laser',
      multiplier: 'Multiplier'
    },
    swapHint: 'Tap / Click: Shoot • Frog / 🔄: Swap',
    swapBtn: '🔄 Swap',
    selectLevel: 'Select Level',
    startGame: 'START GAME',
    nextLevel: 'Next Level',
    backToMenu: 'Main Menu',
    leaderboard: 'Leaderboard',
    highScore: 'Best',
    stage: 'Stage',
    shotsLeftFire: 'Shots to Fireball',
    fireballReady: 'FIREBALL READY!',
    selectCharacter: 'Choose Character',
    selectTheme: 'Choose Theme',
    dualSkull: 'Dual Skull',
    crossingTrack: 'Crossing',
    stoneBall: 'Stone Ball',
    jokerBall: 'Joker',
    lightningBall: 'Chain Lightning',
    editorTitle: 'Level Editor (E)',
    editorHint: 'Left click: drag/add point • Right click on point: delete • E: close',
    editorCopyJson: 'Copy JSON',
    editorCopied: 'JSON copied to clipboard!',
    editorReset: 'Reset',
    editorApply: 'Apply Preview',
    saveLoaded: 'Save loaded successfully!',
    saveError: 'Invalid save file!',
    progressSaved: 'Progress auto-saved.',
    unlockedLevels: 'Unlocked levels',
    newBestScore: 'New high score saved to leaderboard!',
    soundSettings: 'Audio Settings',
    resetProgress: 'Clear Save',
    confirmReset: 'Are you sure you want to clear your saved progress?',
    close: 'Close',
    classicSub: 'Original temple atmosphere • 12 stages • Level Editor (E)',
    modernSub: '2.5D visuals • 4 characters • 4 themes • 10 brand-new levels • Special balls',
    modeClassicBtn: 'Zuma Deluxe (Classic)',
    modeModernBtn: 'Zuma 2: Modern Edition',
    targetZuma: 'ZUMA bar',
    comboLabel: 'COMBO',
    chainCleared: 'Chain cleared!',
    bonusPickup: 'Bonus!',
    coinPickup: 'Coin!'
  }
};

let currentLang = (typeof localStorage !== 'undefined' && localStorage.getItem(STORAGE_KEY)) || 'hu';
const listeners = new Set();

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = lang === 'en' ? 'en' : 'hu';
  try { localStorage.setItem(STORAGE_KEY, currentLang); } catch {}
  listeners.forEach(fn => {
    try { fn(currentLang); } catch {}
  });
}

export function toggleLang() {
  setLang(currentLang === 'hu' ? 'en' : 'hu');
  return currentLang;
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function t(keyPath) {
  const parts = String(keyPath || '').split('.');
  let node = TRANSLATIONS[currentLang] || TRANSLATIONS.hu;
  for (const p of parts) {
    if (node && typeof node === 'object' && p in node) node = node[p];
    else return keyPath;
  }
  return node;
}
