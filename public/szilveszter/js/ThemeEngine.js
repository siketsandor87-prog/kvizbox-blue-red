export const THEME_PACKS = [
  { id: 'vip', name: 'VIP Arany', icon: '✨' },
  { id: 'neon', name: 'Neon Aréna', icon: '⚡' },
  { id: 'doot', name: 'Pop Stúdió', icon: '🎨' },
  { id: 'emerald', name: 'Kaszinó', icon: '♠️' }
];

const STORAGE_KEY = 'partybox_theme';

export function getTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (THEME_PACKS.some(t => t.id === saved)) return saved;
  } catch {}
  return 'vip';
}

export function applyTheme(id) {
  const pack = THEME_PACKS.find(t => t.id === id) || THEME_PACKS[0];
  document.documentElement.dataset.theme = pack.id;
  try {
    localStorage.setItem(STORAGE_KEY, pack.id);
  } catch {}
  return pack;
}

export function initThemeSwitcher(buttonEl, { compact = false } = {}) {
  let current = applyTheme(getTheme());
  const renderLabel = (pack) => {
    if (!buttonEl) return;
    buttonEl.textContent = compact ? pack.icon : `${pack.icon} ${pack.name}`;
    buttonEl.title = `Téma: ${pack.name}`;
  };
  renderLabel(current);
  if (buttonEl) {
    buttonEl.onclick = () => {
      const idx = THEME_PACKS.findIndex(t => t.id === current.id);
      const next = THEME_PACKS[(idx + 1) % THEME_PACKS.length];
      current = applyTheme(next.id);
      renderLabel(current);
    };
  }
  return current;
}
