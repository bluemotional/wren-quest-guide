import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

type Grant = {channel: string; uid: string; agent?: string; until: number};
function sign(text: string) {
  return createHmac('sha256', process.env.NEXT_AGORA_APP_CERTIFICATE!).update('northshire-session:' + text).digest('base64url');
}
export function bind(response: NextResponse, grant: Grant) {
  const body = Buffer.from(JSON.stringify(grant)).toString('base64url');
  response.cookies.set('northshire_session', body+'.'+sign(body), {
    httpOnly:true, sameSite:'strict', secure:process.env.NODE_ENV==='production',
    path:'/api', maxAge:Math.max(0,Math.ceil((grant.until-Date.now())/1000)),
  });
  return response;
}
export function grantFor(request: NextRequest): Grant | null {
  const [body,mac] = (request.cookies.get('northshire_session')?.value ?? '').split('.');
  if (!body || !mac || !process.env.NEXT_AGORA_APP_CERTIFICATE) return null;
  const expected = Buffer.from(sign(body)), received = Buffer.from(mac);
  if (received.length!==expected.length || !timingSafeEqual(received,expected)) return null;
  try {const grant = JSON.parse(Buffer.from(body,'base64url').toString()) as Grant;
    return grant.until>Date.now() ? grant : null;
  } catch {return null;}
}
