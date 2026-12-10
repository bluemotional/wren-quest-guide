import { bind, grantFor } from '@/lib/session-cookie';
import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { RtcTokenBuilder, RtcRole } from 'agora-token';

const EXPIRATION_TIME_IN_SECONDS = 3600;

function generateChannelName(): string {
  return 'northshire-' + randomUUID();
}

export async function GET(request: NextRequest) {
  // console.log('Generating Agora token...');
  const APP_ID = process.env.NEXT_PUBLIC_AGORA_APP_ID;
  const APP_CERTIFICATE = process.env.NEXT_AGORA_APP_CERTIFICATE;

  if (!APP_ID || !APP_CERTIFICATE) {
    return NextResponse.json(
      { error: 'Agora credentials are not set' },
      { status: 500 },
    );
  }

  const { searchParams } = new URL(request.url);
  let grant = grantFor(request);
  if (searchParams.has('uid') || searchParams.has('channel')) {
    if (!grant || searchParams.get('uid') !== grant.uid || searchParams.get('channel') !== grant.channel)
      return NextResponse.json({error:'Session expired'}, {status:403});
  } else {
    grant = {uid: String(Math.floor(Math.random()*9000000)+1000), channel: generateChannelName(), until:Date.now()+3600000};
  }
  const uid = grant.uid, channelName = grant.channel;
  const expirationTime = EXPIRATION_TIME_IN_SECONDS;
  try {
    // console.log('Building RTC+RTM token: uid =', uid, 'channel =', channelName);
    const token = RtcTokenBuilder.buildTokenWithRtm(
      APP_ID,
      APP_CERTIFICATE,
      channelName,
      uid.toString(),
      RtcRole.PUBLISHER,
      expirationTime,
      expirationTime,
    );
    // console.log('Token generated successfully (RTC + RTM)');

    return bind(NextResponse.json({
      token,
      uid: uid.toString(),
      channel: channelName,
    }), grant);
  } catch (error) {
    console.error('Error generating Agora token:', error);
    return NextResponse.json(
      {
        error: 'Failed to generate Agora token',
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
