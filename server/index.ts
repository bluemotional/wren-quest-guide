import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import next from 'next';
import { WebSocketServer } from 'ws';
import { handleCall } from './relay';

async function main() {
  if (existsSync('.env.local')) process.loadEnvFile('.env.local');
  const dev = process.argv.includes('--dev');
  const port = Number(process.env.PORT || 3000);
  // Forward only non-call upgrades to Next (including dev hot reload).
  const nextUpgrades = createServer();
  const app = next({ dev, port, httpServer: nextUpgrades });
  await app.prepare();
  const handler = app.getRequestHandler();
  const upgrade = app.getUpgradeHandler();
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 8192, perMessageDeflate: false });
  const server = createServer(handler);
  server.on('upgrade', (req, socket, head) => {
    if (req.url?.split('?')[0] !== '/api/guide-call') {
      void upgrade(req, socket, head);
      return;
    }
    let host: string | undefined;
    try { host = new URL(req.headers.origin || '').host; } catch {}
    if (!host || host !== req.headers.host || sockets.clients.size >= 8) {
      socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
      return;
    }
    sockets.handleUpgrade(req, socket, head, handleCall);
  });
  server.listen(port, () => console.log('Wren listening on port', port));
}

void main().catch(() => { console.error('Could not start Wren.'); process.exit(1); });
