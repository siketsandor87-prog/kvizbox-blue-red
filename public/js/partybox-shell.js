(function () {
  function detectGameId() {
    const p = location.pathname.toLowerCase();
    const htmlMatch = p.match(/\/([a-z0-9_-]+)\.html$/);
    if (htmlMatch) return htmlMatch[1];
    const seg = p.split('/').filter(Boolean)[0] || '';
    return seg || 'partybox';
  }

  function esc(s) {
    return String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function getSavedName() {
    try {
      return (localStorage.getItem('kvizbox_player_name') || localStorage.getItem('partybox_guest_name') || '').trim();
    } catch {
      return '';
    }
  }

  function ensureLbModal() {
    let bg = document.getElementById('pb-lb-backdrop');
    if (bg) return bg;
    bg = document.createElement('div');
    bg.id = 'pb-lb-backdrop';
    bg.className = 'pb-lb-backdrop';
    bg.hidden = true;
    bg.innerHTML = `
      <div class="pb-lb-modal">
        <div class="pb-lb-head">
          <div class="pb-lb-title">🏆 RANGLISTA</div>
          <button type="button" class="pb-lb-close" title="Bezárás">✕</button>
        </div>
        <div id="pb-lb-list" class="pb-lb-list"></div>
        <div class="pb-lb-form">
          <input id="pb-lb-name" class="pb-lb-input" placeholder="Neved..." maxlength="22" />
          <input id="pb-lb-score" class="pb-lb-input" type="number" min="0" placeholder="Pontszám" style="max-width:95px;" />
          <button id="pb-lb-save" type="button" class="pb-embed-btn">💾 Mentés</button>
        </div>
      </div>
    `;
    bg.querySelector('.pb-lb-close').onclick = () => { bg.hidden = true; };
    bg.addEventListener('click', e => { if (e.target === bg) bg.hidden = true; });
    document.body.appendChild(bg);
    return bg;
  }

  async function openLbModal() {
    const gid = detectGameId();
    const bg = ensureLbModal();
    const listEl = bg.querySelector('#pb-lb-list');
    const nameInp = bg.querySelector('#pb-lb-name');
    const scoreInp = bg.querySelector('#pb-lb-score');
    if (!nameInp.value) nameInp.value = getSavedName();
    listEl.innerHTML = '<div style="text-align:center;opacity:0.7;padding:12px;">Betöltés...</div>';
    bg.hidden = false;

    const load = async () => {
      try {
        const r = await fetch(`/api/game-leaderboard/${encodeURIComponent(gid)}`);
        const d = await r.json();
        const entries = d?.entries || [];
        if (!entries.length) {
          listEl.innerHTML = '<div style="text-align:center;opacity:0.7;padding:14px;font-size:12px;">Még nincs elmentett eredmény ebben a játékban.</div>';
          return;
        }
        const medals = ['🥇', '🥈', '🥉'];
        listEl.innerHTML = entries.map((e, i) => `
          <div class="pb-lb-row">
            <span>${medals[i] || `${i + 1}.`} ${esc(e.name)}</span>
            <span style="color:#fde68a;">${e.bestScore > 0 ? `${e.bestScore.toLocaleString('hu-HU')} pt • ` : ''}🏆 ${e.wins}</span>
          </div>
        `).join('');
      } catch {
        listEl.innerHTML = '<div style="text-align:center;color:#fca5a5;padding:12px;">Hiba a ranglista betöltésekor.</div>';
      }
    };

    await load();
    bg.querySelector('#pb-lb-save').onclick = async () => {
      const name = nameInp.value.trim();
      if (!name) return;
      try { localStorage.setItem('kvizbox_player_name', name); } catch {}
      const score = Number(scoreInp.value) || 0;
      await fetch(`/api/game-leaderboard/${encodeURIComponent(gid)}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, score, won: true })
      }).catch(() => {});
      scoreInp.value = '';
      await load();
    };
  }

  function injectBar() {
    if (document.querySelector('.pb-embed-bar')) return;
    const bar = document.createElement('div');
    bar.className = 'pb-embed-bar';
    bar.innerHTML = `
      <a href="/" class="pb-embed-btn">← Főmenü</a>
      <span class="pb-embed-brand">🥂 PARTYBOX</span>
      <button type="button" class="pb-embed-pill pb-embed-lb" title="Játék ranglistája">🏆 Ranglista</button>
      <button type="button" class="pb-embed-pill pb-embed-fs" title="Teljes képernyő">⛶</button>
    `;
    const lbBtn = bar.querySelector('.pb-embed-lb');
    if (lbBtn) lbBtn.onclick = openLbModal;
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
    const saved = getSavedName();
    if (!saved) return;
    const selectors = [
      '#inp-name',
      '#inpName',
      '#name-inp',
      '#name_field',
      '#login-username',
      '.player-name',
      'input[name="name"]',
      'input[name="playerName"]',
      'input[name="username"]',
      'input[placeholder*="Neved"]',
      'input[placeholder*="Név"]',
      'input[placeholder*="name" i]'
    ];
    for (const sel of selectors) {
      document.querySelectorAll(sel).forEach(el => {
        if (el && !el.value) {
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
          if (setter) setter.call(el, saved);
          else el.value = saved;
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }
      });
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
