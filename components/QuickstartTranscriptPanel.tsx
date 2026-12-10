'use client';

import { useEffect, useMemo, useRef } from 'react';

type TranscriptMessage = {
  turn_id?: string | number;
  uid: number;
  text?: string;
  createdAt?: number;
};

type QuickstartTranscriptPanelProps = {
  messageList: TranscriptMessage[];
  currentInProgressMessage: TranscriptMessage | null;
  agentUID: string;
};

function formatMessageTime(createdAt?: number) {
  if (!createdAt) return null;
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(createdAt));
}

export function QuickstartTranscriptPanel({
  messageList,
  currentInProgressMessage,
  agentUID,
}: QuickstartTranscriptPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const messages = useMemo(
    () =>
      currentInProgressMessage
        ? [...messageList, currentInProgressMessage]
        : messageList,
    [currentInProgressMessage, messageList],
  );

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages]);

  return (
    <section className="fg-transcript" aria-label="Transcription panel">
      <header>
        <h2>Live transcript</h2>
        <small>EN</small>
      </header>
      <div className="fg-transcript-scroll" ref={scrollRef}>
        {messages.length === 0 && (
          <p className="fg-empty">
            Your conversation will appear here as you speak.
          </p>
        )}
        {messages.map((message, index) => {
          const guide = String(message.uid) === agentUID;
          return (
            <article
              key={
                message.turn_id != null
                  ? message.uid + '-' + message.turn_id
                  : index
              }
              className={guide ? 'guide-turn' : 'user-turn'}
            >
              <div>
                <b>{guide ? 'Mara' : 'You'}</b>
                <time>{formatMessageTime(message.createdAt)}</time>
              </div>
              <p>{message.text?.trim() || '…'}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
