(function () {
  function injectBar() {
    if (document.querySelector('.pb-embed-bar')) return;
    const bar = document.createElement('div');
    bar.className = 'pb-embed-bar';
    bar.innerHTML = `
      <a href="/" class="pb-embed-btn">← Főmenü</a>
      <span class="pb-embed-brand">🥂 PARTYBOX</span>
      <button type="button" class="pb-embed-fs" title="Teljes képernyő">⛶</button>
    `;
    const fsBtn = bar.querySelector('.pb-embed-fs');
    if (fsBtn) {
      fsBtn.onclick = () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      };
    }
    document.body.appendChild(bar);
  }

  function prefillName() {
    let saved = '';
    try {
      saved = localStorage.getItem('kvizbox_player_name') || localStorage.getItem('partybox_guest_name') || '';
    } catch {}
    if (!saved) return;
    const selectors = [
      '#inp-name',
      '#login-username',
      'input[name="name"]',
      'input[name="username"]',
      'input[placeholder*="Neved"]',
      'input[placeholder*="Név"]',
      'input[placeholder*="name" i]'
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && !el.value) {
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
        if (setter) setter.call(el, saved);
        else el.value = saved;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      injectBar();
      setTimeout(prefillName, 120);
    });
  } else {
    injectBar();
    setTimeout(prefillName, 120);
  }
})();
