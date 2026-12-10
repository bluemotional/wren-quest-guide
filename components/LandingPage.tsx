'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { GuideCall, type GuideTurn } from '@/lib/guide-call';
import type { InputMode } from '@/types/conversation';
import { QuickstartPreCallCard } from './QuickstartPreCallCard';
import { QuickstartConversationLayout } from './QuickstartConversationLayout';
import { QuickstartTranscriptPanel } from './QuickstartTranscriptPanel';

export default function LandingPage() {
  const call = useRef<GuideCall | null>(null);
  const [mode, setMode] = useState<InputMode | null>(null);
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [status, setStatus] = useState('Connecting…');
  const [turns, setTurns] = useState<GuideTurn[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const close = () => call.current?.close();
    window.addEventListener('pagehide', close);
    return () => { window.removeEventListener('pagehide', close); close(); };
  }, []);

  function end(message: string | null = null) {
    call.current?.close();
    call.current = null;
    setMode(null);
    setReady(false);
    setError(message);
  }

  async function start(input: InputMode) {
    if (call.current) return;
    setMode(input);
    setError(null);
    setReady(false);
    setStatus('Connecting…');
    setTurns([]);
    setMuted(false);
    try {
      const session = new GuideCall({
        ready: () => { setReady(true); setStatus('Ready'); },
        turns: setTurns,
        state: state => setStatus(state.charAt(0).toUpperCase() + state.slice(1)),
        ended: end,
      });
      call.current = session;
      await session.start(input);
      if (input === 'voice') {
        const devices = await navigator.mediaDevices.enumerateDevices();
        setDevices(devices.filter(d => d.kind === 'audioinput'));
      }
    } catch (err) {
      end(err instanceof DOMException && err.name === 'NotAllowedError'
        ? 'Allow microphone access for voice, or choose Type instead.'
        : 'Could not connect to Wren. Please try again.');
    }
  }

  if (!mode) return <QuickstartPreCallCard isLoading={false} error={error} onStartConversation={start} />;
  return <QuickstartConversationLayout
    onEndConversation={() => end()}
    statusPanel={<span role="status">{ready ? 'Connected' : 'Connecting…'}</span>}
    pipelineMetrics={null}
    visualizer={<div className="fg-signal" data-state={status === 'Speaking' ? 'talking' : 'listening'}>
      <Image className="fg-guide-portrait" src="/mara-field-scout.webp" alt="Wren with her compass and map" fill sizes="(max-width: 760px) 100vw, 55vw" priority />
      <span className="fg-guide-name">Wren <small>Field scout</small></span>
      <span role="status">{status}</span>
    </div>}
    controls={mode === 'voice' && <div className="mx-auto flex w-fit items-center gap-3 rounded-full px-4 py-2" role="group" aria-label="Audio controls">
      <button aria-label={muted ? 'Unmute microphone' : 'Mute microphone'} onClick={() => {
        call.current?.mute(!muted); setMuted(!muted);
      }}>{muted ? <MicOff size={20}/> : <Mic size={20}/>}</button>
      {devices.length > 0 && <select aria-label="Microphone" onChange={event => {
        void call.current?.selectMic(event.target.value).catch(() => setStatus('Microphone unavailable'));
      }}>{devices.map((d, i) => <option key={d.deviceId} value={d.deviceId}>{d.label || 'Microphone ' + (i + 1)}</option>)}</select>}
    </div>}
    transcriptPanel={<QuickstartTranscriptPanel agentUID="1" messageList={turns} currentInProgressMessage={null}
      canSend={ready} onSend={text => call.current?.ask(text) ?? Promise.reject()} />}
  />;
}
