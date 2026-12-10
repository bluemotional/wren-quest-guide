import { upgradeWebSocket } from '@vercel/functions';
import { handleCall } from '@/server/relay';

export const runtime = 'nodejs';
export const maxDuration = 300;
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (request.headers.get('upgrade')?.toLowerCase() !== 'websocket')
    return new Response(null, { status: 426 });
  let originHost: string;
  try { originHost = new URL(request.headers.get('origin') || '').host; }
  catch { return new Response(null, { status: 403 }); }
  if (originHost !== request.headers.get('host')) return new Response(null, { status: 403 });
  return upgradeWebSocket(handleCall, { maxPayload: 8192 });
}
