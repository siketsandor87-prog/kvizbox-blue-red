/* ============================================================================
 * PARTYBOX Shared Auth & Auto-Name Helper
 * - Supports Google Sign-In (/api/auth/config, /api/auth/google, /api/auth/me)
 * - Supports Guest play (without login)
 * - Auto-fills & collapses repetitive "A neved" inputs across all 11 games!
 * ============================================================================ */
(function () {
  const TOKEN_KEY = 'kvizbox_auth_token';
  const NAME_KEY = 'kvizbox_player_name';
  const PIC_KEY = 'kvizbox_auth_picture';
  const GOOGLE_KEY = 'kvizbox_auth_is_google';

  const INPUT_SELECTORS = [
    '#in-name',
    '#act-input-name',
    '#pk-input-name',
    '#rm-input-name',
    '#input-player-name'
  ];

  function getStored() {
    return {
      token: localStorage.getItem(TOKEN_KEY) || '',
      name: (localStorage.getItem(NAME_KEY) || '').trim(),
      picture: localStorage.getItem(PIC_KEY) || '',
      isGoogle: localStorage.getItem(GOOGLE_KEY) === '1'
    };
  }

  function saveGoogleUser(token, user) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    const shortName = String(user?.name || 'Játékos').trim().slice(0, 18);
    localStorage.setItem(NAME_KEY, shortName);
    if (user?.picture) localStorage.setItem(PIC_KEY, user.picture);
    else localStorage.removeItem(PIC_KEY);
    localStorage.setItem(GOOGLE_KEY, '1');
  }

  function saveGuestName(name) {
    const clean = String(name || '').trim().slice(0, 18);
    if (clean) localStorage.setItem(NAME_KEY, clean);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(PIC_KEY);
    localStorage.removeItem(GOOGLE_KEY);
    localStorage.removeItem(NAME_KEY);
  }

  async function verifySession() {
    const st = getStored();
    if (!st.token) return st;
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: 'Bearer ' + st.token }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.user) {
          saveGoogleUser(st.token, data.user);
          return getStored();
        }
      } else if (res.status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(GOOGLE_KEY);
        localStorage.removeItem(PIC_KEY);
      }
    } catch {
      // offline or transient error: keep cached name
    }
    return getStored();
  }

  async function exchangeGoogleCredential(credential) {
    const localBest = Number(localStorage.getItem('kvizbox_solo_best') || 0);
    const res = await fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential, localBestScore: localBest })
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Sikertelen Google bejelentkezés.');
    saveGoogleUser(data.token, data.user);
    return data;
  }

  function loadGsiScript() {
    return new Promise(resolve => {
      if (window.google?.accounts?.id) return resolve(true);
      const existing = document.querySelector('script[src*="accounts.google.com/gsi/client"]');
      if (existing) {
        const check = setInterval(() => {
          if (window.google?.accounts?.id) { clearInterval(check); resolve(true); }
        }, 250);
        setTimeout(() => { clearInterval(check); resolve(Boolean(window.google?.accounts?.id)); }, 6000);
        return;
      }
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.defer = true;
      s.onload = () => {
        const check = setInterval(() => {
          if (window.google?.accounts?.id) { clearInterval(check); resolve(true); }
        }, 200);
        setTimeout(() => { clearInterval(check); resolve(Boolean(window.google?.accounts?.id)); }, 5000);
      };
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  async function renderGoogleButton(containerEl, onSuccess, onError) {
    if (!containerEl) return false;
    try {
      const cfgRes = await fetch('/api/auth/config');
      const cfg = await cfgRes.json();
      if (!cfg.googleClientId) return false;
      const loaded = await loadGsiScript();
      if (!loaded || !window.google?.accounts?.id) return false;

      window.google.accounts.id.initialize({
        client_id: cfg.googleClientId,
        callback: async resp => {
          if (!resp?.credential) return;
          try {
            const data = await exchangeGoogleCredential(resp.credential);
            if (onSuccess) onSuccess(data);
          } catch (err) {
            if (onError) onError(err.message);
          }
        }
      });
      containerEl.innerHTML = '';
      window.google.accounts.id.renderButton(containerEl, {
        theme: 'filled_black',
        size: 'medium',
        shape: 'pill',
        text: 'signin_with',
        locale: 'hu'
      });
      return true;
    } catch {
      return false;
    }
  }

  function injectStyles() {
    if (document.getElementById('party-auth-styles')) return;
    const st = document.createElement('style');
    st.id = 'party-auth-styles';
    st.textContent = `
      .pa-badge {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 9px 13px; border-radius: 14px; margin-bottom: 10px;
        background: rgba(120, 214, 36, 0.12);
        border: 1px solid rgba(120, 214, 36, 0.42);
        color: #f5f7ff; font-size: 0.88rem; font-weight: 700;
      }
      .pa-badge-left { display: flex; align-items: center; gap: 9px; min-width: 0; }
      .pa-avatar {
        width: 28px; height: 28px; border-radius: 50%; object-fit: cover;
        border: 1.5px solid #78d624; flex-shrink: 0;
      }
      .pa-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .pa-tag {
        font-size: 0.68rem; font-weight: 800; padding: 2px 7px; border-radius: 999px;
        background: rgba(255,255,255,0.12); color: #bef264; text-transform: uppercase;
      }
      .pa-edit-btn {
        background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);
        color: #fff; border-radius: 999px; padding: 4px 10px; cursor: pointer;
        font-size: 0.74rem; font-weight: 700; flex-shrink: 0;
      }
      .pa-edit-btn:hover { background: rgba(255,255,255,0.2); }
      .pa-gsi-inline {
        display: flex; flex-direction: column; align-items: center; gap: 6px;
        margin-bottom: 10px; padding-bottom: 10px;
        border-bottom: 1px solid rgba(255,255,255,0.1);
      }
      .pa-gsi-note { font-size: 0.74rem; opacity: 0.78; text-align: center; }
    `;
    document.head.appendChild(st);
  }

  function findNameInput() {
    for (const sel of INPUT_SELECTORS) {
      const el = document.querySelector(sel);
      if (el) return el;
    }
    return null;
  }

  function findAssociatedLabel(input) {
    const prev = input.previousElementSibling;
    if (prev && (prev.tagName === 'LABEL' || prev.classList.contains('pg-lbl'))) {
      return prev;
    }
    return null;
  }

  async function enhanceGamePage() {
    const input = findNameInput();
    if (!input) return; // Hub page handles its own bar via window.partyAuth

    injectStyles();
    const st = await verifySession();
    const label = findAssociatedLabel(input);
    const parent = input.parentElement;
    if (!parent) return;

    // Remove previous helper nodes if re-rendered
    parent.querySelectorAll('.pa-badge, .pa-gsi-inline').forEach(n => n.remove());

    if (st.name) {
      input.value = st.name;
      input.style.display = 'none';
      if (label) label.style.display = 'none';

      const badge = document.createElement('div');
      badge.className = 'pa-badge';
      const avatarHtml = st.picture
        ? `<img class="pa-avatar" src="${st.picture}" alt="" referrerpolicy="no-referrer" />`
        : `<span style="font-size:1.15rem;">👤</span>`;
      const tagText = st.isGoogle ? 'Google' : 'Vendég';
      badge.innerHTML = `
        <div class="pa-badge-left">
          ${avatarHtml}
          <span class="pa-name">${st.name.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]))}</span>
          <span class="pa-tag">${tagText}</span>
        </div>
        <button type="button" class="pa-edit-btn" title="Név módosítása">✏️ Módosít</button>
      `;
      badge.querySelector('.pa-edit-btn').onclick = () => {
        badge.remove();
        input.style.display = '';
        if (label) label.style.display = '';
        input.focus();
        input.select();
      };
      parent.insertBefore(badge, label || input);
    } else {
      // No name saved yet: keep guest input visible AND offer 1-click Google Sign-In above it
      input.style.display = '';
      if (label) label.style.display = '';
      // Skip inline GSI on kvizbox.html because kvizbox already has its own Google bar
      if (input.id !== 'input-player-name') {
        const gsiBox = document.createElement('div');
        gsiBox.className = 'pa-gsi-inline';
        gsiBox.innerHTML = `<div class="pa-gsi-slot"></div><div class="pa-gsi-note">vagy játssz vendégként név megadásával:</div>`;
        parent.insertBefore(gsiBox, label || input);
        const ok = await renderGoogleButton(gsiBox.querySelector('.pa-gsi-slot'), () => {
          enhanceGamePage();
        });
        if (!ok) gsiBox.remove();
      }
    }
  }

  window.partyAuth = {
    getStored,
    saveGoogleUser,
    saveGuestName,
    logout,
    verifySession,
    renderGoogleButton,
    enhanceGamePage
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (!document.body.dataset.partyHub) enhanceGamePage();
    });
  } else {
    if (!document.body.dataset.partyHub) enhanceGamePage();
  }
})();
