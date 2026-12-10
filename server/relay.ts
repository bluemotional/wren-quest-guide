import { randomInt, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright-core';
import { RtcRole, RtcTokenBuilder } from 'agora-token';
import { WebSocket } from 'ws';
import { guideClient, startGuide } from './guide-agent';
import type { WorkerConfig } from './media-worker';

let browserPromise: Promise<Browser> | undefined;
let workerBundle: Promise<string> | undefined;

function privateBrowser() {
  if (!browserPromise) {
    const macChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    const executablePath = process.env.CHROMIUM_PATH || (existsSync(macChrome) ? macChrome : undefined);
    browserPromise = (async () => {
      const cloud = process.env.VERCEL ? (await import('@sparticuz/chromium')).default : undefined;
      return chromium.launch({
        executablePath: cloud ? await cloud.executablePath() : executablePath,
        headless: true,
        args: [...(cloud?.args || []).filter(arg => arg !== '--single-process'), '--autoplay-policy=no-user-gesture-required',
          '--disable-background-timer-throttling', '--disable-renderer-backgrounding'],
      });
    })().then(browser => {
      browser.on('disconnected', () => { browserPromise = undefined; });
      return browser;
    }).catch(error => { browserPromise = undefined; throw error; });
  }
  return browserPromise;
}

function privateBundle() {
  workerBundle ??= readFile(join(process.cwd(), '.wren', 'media.js'), 'utf8')
    .catch(error => { workerBundle = undefined; throw error; });
  return workerBundle;
}

export function handleCall(socket: WebSocket) {
  const appId = process.env.AGORA_APP_ID;
  const certificate = process.env.NEXT_AGORA_APP_CERTIFICATE;
  if (!appId || !certificate) { socket.close(1011, 'Guide unavailable'); return; }
  const client = guideClient(appId, certificate);
  let context: BrowserContext | undefined;
  let page: Page | undefined;
  let agentId: string | undefined;
  let started = false;
  let ready = false;
  let voice = false;
  let phase = 'connect';
  let closed = false;
  let pendingAudio = 0;
  const send = (event: object) => {
    if (socket.readyState !== WebSocket.OPEN) return;
    const data = JSON.stringify(event);
    if (data.includes(appId) || data.includes(certificate)) return;
    socket.send(data);
  };
  async function stopAgent() {
    if (!agentId) return;
    const id = agentId;
    agentId = undefined;
    await client.stopAgent(id).catch(() => {});
  }
  const deadline = setTimeout(() => socket.close(1000, 'Session expired'), process.env.VERCEL ? 280_000 : 55 * 60_000);
  const startup = setTimeout(() => socket.close(1011, 'Connection timed out'), 45_000);
  const heartbeat = setInterval(() => {
    if (!alive) { socket.terminate(); return; }
    alive = false;
    socket.ping();
  }, 25_000);
  let alive = true;
  socket.on('pong', () => { alive = true; });
  socket.on('error', () => socket.terminate());
  socket.once('close', () => {
    closed = true;
    clearInterval(heartbeat);
    clearTimeout(deadline);
    clearTimeout(startup);
    void context?.close().catch(() => {});
    void stopAgent();
  });

  async function start(rate: number) {
    phase = 'launch worker';
    const [browser, bundle] = await Promise.all([privateBrowser(), privateBundle()]);
    if (closed) return;
    phase = 'open context';
    context = await browser.newContext({ serviceWorkers: 'block' });
    if (closed) { await context.close(); return; }
    page = await context.newPage();
    page.once('crash', () => socket.close(1011, 'Guide disconnected'));
    await page.exposeFunction('guideEvent', (event: {type: string}) => {
      if (event.type === 'ready') { ready = true; clearTimeout(startup); }
      send(event);
    });
    await page.exposeFunction('guideAudio', (base64: string, sampleRate: number) => {
      if (socket.readyState !== WebSocket.OPEN || socket.bufferedAmount > 96_000) return;
      const pcm = Buffer.from(base64, 'base64');
      const frame = Buffer.allocUnsafe(4 + pcm.length);
      frame.writeUInt32LE(sampleRate);
      pcm.copy(frame, 4);
      socket.send(frame);
    });
    // This origin exists only inside the isolated worker. No HTTP listener serves it.
    await page.route('https://worker.invalid/', route => route.fulfill({
      contentType: 'text/html', body: '<!doctype html><title>Wren media worker</title>',
    }));
    await page.goto('https://worker.invalid/');
    phase = 'load worker';
    await page.addScriptTag({ content: bundle });
    const channel = 'wren-' + randomUUID();
    const uid = randomInt(200000, 9000000);
    const token = RtcTokenBuilder.buildTokenWithRtm(appId!, certificate!, channel, String(uid), RtcRole.PUBLISHER, 3600, 3600);
    phase = 'join channel';
    await page.evaluate((cfg: WorkerConfig) => window.guideJoin(cfg), { appId: appId!, channel, token, uid, voice, rate });
    if (closed) return;
    phase = 'invite guide';
    agentId = await startGuide(client, channel, String(uid));
    if (closed) await stopAgent();
  }

  socket.on('message', async (raw, isBinary) => {
    try {
      if (isBinary) {
        if (!ready || !voice || !page || pendingAudio > 8) return;
        const frame = Buffer.from(raw as Buffer);
        if (!frame.length || frame.length % 2 || frame.length > 8192) return;
        pendingAudio++;
        try { await page.evaluate(data => window.guideInput(data), frame.toString('base64')); }
        finally { pendingAudio--; }
        return;
      }
      const message = JSON.parse(raw.toString());
      if (!started && message.type === 'start' && ['voice','text'].includes(message.mode)) {
        const rate = Number(message.rate);
        if (!Number.isInteger(rate) || rate < 8000 || rate > 96000) throw Error();
        started = true;
        voice = message.mode === 'voice';
        await start(rate);
      } else if (ready && page && message.type === 'ask' && typeof message.text === 'string' && message.text.trim() && message.text.length <= 1000) {
        try {
          await page.evaluate(text => window.guideAsk(text), message.text.trim());
          send({ type: 'sent' });
        } catch { send({ type: 'send-failed' }); }
      } else { socket.close(1008, 'Invalid request'); }
    } catch (error) {
      if (!closed) {
        // Never forward SDK errors or tokens to a visitor.
        console.error('Private relay failed:', phase, error instanceof Error ? error.name : 'unknown');
        socket.close(1011, 'Guide unavailable');
      }
    }
  });
}
