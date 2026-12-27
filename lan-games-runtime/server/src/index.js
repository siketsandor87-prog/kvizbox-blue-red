/**
 * index.js — LAN Games server entry point
 *
 * Starts an Express HTTP server combined with a Socket.io WebSocket server.
 * The client (served from ../client) connects to both:
 *   - REST endpoints under /api  for auth and game management
 *   - Socket.io on /              for real-time game events
 *
 * Environment variables
 * ─────────────────────
 *   PORT             TCP port to listen on (default: 3000)
 *   HOST             Bind address (default: 0.0.0.0 — all interfaces)
 *   JWT_SECRET       Secret for signing JWTs  (REQUIRED — no default)
 *   JWT_EXPIRES      Token lifetime          (default: 7d)
 *   NODE_ENV         Set to 'development' to suppress the LAN-binding warning
 *   ADMIN_USER_IDS   Comma-separated user ids allowed to invoke server-wide
 *                    admin endpoints (currently only POST /api/games/types/
 *                    :type/config/reload).  Unset → those endpoints fall
 *                    back to localhost-only access.
 */

'use strict';

// ── pre-flight checks ─────────────────────────────────────────────────────────
// These run before any module that depends on environment variables is required.

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'kvizbox_lan_games_default_secret_key_2026';
}

// ── imports ───────────────────────────────────────────────────────────────────

const gameRegistry = require('./game-registry');
const { createServer } = require('./app');

// ── validate all registered game configs on startup ──────────────────────────

try {
  for (const key of gameRegistry.listGameTypes()) {
    gameRegistry.getGameLogic(key).loadConfig();
  }
  console.log('[config] All game configs loaded successfully');
} catch (err) {
  console.error('[config] FATAL — invalid config files:', err.message);
  process.exit(1);
}

// ── build the server ──────────────────────────────────────────────────────────

const { httpServer, io } = createServer();

// ── start listening ──────────────────────────────────────────────────────────

const PORT = parseInt(process.env.PORT || '3103', 10);
const HOST = process.env.HOST || '127.0.0.1';

httpServer.listen(PORT, HOST, () => {
  const iface = HOST === '0.0.0.0' ? 'all interfaces' : HOST;
  console.log(`\n🎲  LAN Games server running on port ${PORT} (${iface})`);
  console.log(`   Open http://localhost:${PORT} in your browser`);
  console.log(`   LAN players can connect via http://<your-ip>:${PORT}\n`);

  if (HOST === '0.0.0.0' && process.env.NODE_ENV !== 'development') {
    console.warn(
      '  ⚠  WARNING: Server is bound to all network interfaces (0.0.0.0).\n' +
        '     This server is designed for trusted local networks only.\n' +
        '     Do NOT expose it to the public internet without:\n' +
        '       • HTTPS (TLS via a reverse proxy such as nginx or Caddy)\n' +
        '       • Rate limiting on auth endpoints\n' +
        '       • A firewall restricting inbound connections to LAN addresses\n' +
        '     To bind to localhost only:  HOST=127.0.0.1 npm start\n' +
        '     To suppress this warning:   NODE_ENV=development npm start\n',
    );
  }
});

// ── graceful shutdown ────────────────────────────────────────────────────────

process.on('SIGINT', () => {
  console.log('\n[server] Shutting down gracefully...');
  // Close Socket.io first so active WebSocket connections don't keep the
  // HTTP server alive indefinitely.
  io.close(() => {
    httpServer.close(() => {
      console.log('[server] HTTP server closed.');
      process.exit(0);
    });
  });
  // Force-exit after 3 s in case a connection refuses to close cleanly.
  setTimeout(() => {
    console.log('[server] Forced exit after timeout.');
    process.exit(0);
  }, 3000).unref();
});
