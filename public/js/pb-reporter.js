(() => {
  if (window.PBReporter) return;

  const MAX_EVENTS = 25;
  const events = [];
  let lastAutoErrAt = 0;

  function safeStr(v, max = 500) {
    try { return String(v ?? '').slice(0, max); } catch { return ''; }
  }

  function detectGameAndMode() {
    const p = new URLSearchParams(location.search);
    return {
      gameId: p.get('game') || '',
      mode: p.get('mode') || '',
      roomCode: p.get('room') || sessionStorage.getItem('szilveszter_room') || ''
    };
  }

  function logEvent(type, detail = '') {
    events.push({
      ts: new Date().toISOString().slice(11, 19),
      type: safeStr(type, 32),
      detail: safeStr(detail, 180)
    });
    if (events.length > MAX_EVENTS) events.shift();
  }

  async function sendReport(kind, message, stack = '') {
    const ctx = detectGameAndMode();
    const payload = {
      kind,
      page: location.pathname + location.search,
      gameId: ctx.gameId,
      mode: ctx.mode,
      roomCode: ctx.roomCode,
      playerName: localStorage.getItem('kvizbox_player_name') || localStorage.getItem('partybox_guest_name') || '',
      message: safeStr(message, 600),
      stack: safeStr(stack, 1500),
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      userAgent: safeStr(navigator.userAgent, 180),
      events: events.slice(-MAX_EVENTS)
    };
    try {
      await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch {}
  }

  logEvent('load', location.pathname + location.search);

  document.addEventListener('click', (e) => {
    const t = e.target?.closest?.('button, a, [data-gid], .game-card');
    if (!t) return;
    const lbl = (t.textContent || t.getAttribute('aria-label') || t.id || t.tagName || '').trim().replace(/\s+/g, ' ');
    logEvent('click', `${t.id ? '#' + t.id + ' ' : ''}${lbl}`);
  }, true);

  window.addEventListener('error', (ev) => {
    const msg = ev?.message || 'JS Error';
    const stack = ev?.error?.stack || `${ev?.filename || ''}:${ev?.lineno || 0}`;
    logEvent('error', msg);
    const now = Date.now();
    if (now - lastAutoErrAt > 4000) {
      lastAutoErrAt = now;
      sendReport('AUTO-HIBA', msg, stack);
    }
  });

  window.addEventListener('unhandledrejection', (ev) => {
    const msg = ev?.reason?.message || safeStr(ev?.reason || 'Unhandled rejection');
    const stack = ev?.reason?.stack || '';
    logEvent('promise', msg);
    const now = Date.now();
    if (now - lastAutoErrAt > 4000) {
      lastAutoErrAt = now;
      sendReport('AUTO-HIBA', msg, stack);
    }
  });

  const origErr = console.error;
  console.error = function (...args) {
    try {
      const msg = args.map(a => (a instanceof Error ? a.message : safeStr(a, 160))).join(' ');
      logEvent('console.error', msg);
      const now = Date.now();
      if (now - lastAutoErrAt > 5000 && !msg.includes('vibrate')) {
        lastAutoErrAt = now;
        sendReport('AUTO-HIBA', msg, args.find(a => a instanceof Error)?.stack || '');
      }
    } catch {}
    return origErr.apply(console, args);
  };

  window.PBReporter = { log: logEvent, send: sendReport };

  function mountButton() {
    if (!document.body || document.getElementById('pb-rep-btn')) return;
    const btn = document.createElement('button');
    btn.id = 'pb-rep-btn';
    btn.type = 'button';
    btn.title = 'Hiba jelentése (diagnosztikai riport)';
    btn.textContent = '🐞';
    btn.style.cssText = 'position:fixed;bottom:10px;left:10px;z-index:9998;width:36px;height:36px;border-radius:999px;border:1px solid rgba(148,163,184,0.35);background:rgba(15,23,42,0.72);backdrop-filter:blur(6px);color:#f8fafc;font-size:16px;cursor:pointer;opacity:0.65;transition:opacity .15s;display:flex;align-items:center;justify-content:center;';
    btn.onmouseenter = () => { btn.style.opacity = '1'; };
    btn.onmouseleave = () => { btn.style.opacity = '0.65'; };
    btn.onclick = () => {
      const existing = document.getElementById('pb-rep-modal');
      if (existing) { existing.remove(); return; }
      const wrap = document.createElement('div');
      wrap.id = 'pb-rep-modal';
      wrap.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(2,6,23,0.78);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;';
      wrap.innerHTML = `
        <div style="width:min(400px,100%);background:#0f172a;border:1px solid rgba(56,189,248,0.4);border-radius:16px;padding:18px;color:#f8fafc;font-family:system-ui,sans-serif;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <strong style="font-size:1rem;">🐞 Hiba / Játék riport küldése</strong>
            <button id="pb-rep-x" type="button" style="background:none;border:none;color:#94a3b8;font-size:18px;cursor:pointer;">✕</button>
          </div>
          <p style="margin:0 0 10px;font-size:0.8rem;color:#94a3b8;">Automatikusan csatoljuk az aktuális oldalt, szobát és az utolsó 25 műveletet az Admin Riportok fülre.</p>
          <textarea id="pb-rep-txt" rows="3" placeholder="Mi volt a hiba? (pl. nem reagált a gomb, hibás kérdés...)" style="width:100%;box-sizing:border-box;background:#020617;color:#f8fafc;border:1px solid rgba(148,163,184,0.35);border-radius:10px;padding:9px;font-size:0.88rem;resize:vertical;"></textarea>
          <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px;">
            <button id="pb-rep-cancel" type="button" style="padding:8px 14px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:transparent;color:#cbd5e1;cursor:pointer;">Mégse</button>
            <button id="pb-rep-send" type="button" style="padding:8px 16px;border-radius:10px;border:none;background:#f59e0b;color:#0f172a;font-weight:800;cursor:pointer;">📤 Küldés</button>
          </div>
        </div>`;
      document.body.appendChild(wrap);
      const close = () => wrap.remove();
      wrap.querySelector('#pb-rep-x').onclick = close;
      wrap.querySelector('#pb-rep-cancel').onclick = close;
      wrap.onclick = (ev) => { if (ev.target === wrap) close(); };
      wrap.querySelector('#pb-rep-send').onclick = async () => {
        const txt = wrap.querySelector('#pb-rep-txt').value.trim() || 'Játékos által küldött diagnosztikai riport';
        await sendReport('JÁTÉKOS', txt);
        wrap.innerHTML = `<div style="background:#0f172a;border:1px solid #22c55e;border-radius:16px;padding:20px;color:#fff;text-align:center;font-family:system-ui,sans-serif;"><div style="font-size:1.6rem;">✅</div><div style="font-weight:800;margin-top:6px;">Riport elküldve!</div></div>`;
        setTimeout(close, 1100);
      };
    };
    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountButton);
  else mountButton();
})();
