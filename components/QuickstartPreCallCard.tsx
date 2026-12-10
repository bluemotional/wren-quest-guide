'use client';

import { Compass, Mic, BookOpen, ArrowUpRight } from 'lucide-react';

type Props = {isLoading: boolean; error: string | null; onStartConversation: () => void};

export function QuickstartPreCallCard({isLoading, error, onStartConversation}: Props) {
  return <main className="fielddesk">
    <div className="fieldbrand"><Compass size={22} /> Northshire Field Guide</div>
    <section className="fieldcard">
      <div className="fieldmeta">WoW Forever · Alliance Human · Level 1–6</div>
      <h1>Ask about<br/><i>Northshire.</i></h1>
      <p>Find a quest giver, a turn-in, or your next objective. Speak naturally while your game stays in focus.</p>
      <button onClick={onStartConversation} disabled={isLoading}><Mic size={19}/>{isLoading ? 'Connecting…' : 'Start voice'}</button>
      {error && <p role="alert">{error}</p>}
      <aside><BookOpen size={17}/><span>Try asking <strong>“Where is Deputy Willem?”</strong></span></aside>
    </section>
    <a className="fieldsource" href="/sources">Guide coverage &amp; sources <ArrowUpRight size={14}/></a>
  </main>;
}
