'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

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
  canSend: boolean;
  onSend: (text: string) => Promise<void>;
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
  canSend,
  onSend,
}: QuickstartTranscriptPanelProps) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const sendLock = useRef(false);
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

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || !canSend || sendLock.current) return;
    sendLock.current = true;
    setSending(true);
    setError('');
    try {
      await onSend(question);
      setDraft((current) => current.trim() === question ? '' : current);
    } catch {
      setError('Your question could not be sent. Try again.');
    } finally {
      setSending(false);
      sendLock.current = false;
    }
  }

  return (
    <section className="fg-transcript" aria-label="Transcription panel">
      <header>
        <h2>Live transcript</h2>
        <small>EN</small>
      </header>
      <div className="fg-transcript-scroll" ref={scrollRef}>
        {messages.length === 0 && (
          <p className="fg-empty">
            Your questions and Wren’s answers will appear here.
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
                <b>{guide ? 'Wren' : 'You'}</b>
                <time>{formatMessageTime(message.createdAt)}</time>
              </div>
              <p>{message.text?.trim() || '…'}</p>
            </article>
          );
        })}
      </div>
      <form className="fg-composer" onSubmit={submit}>
        <input aria-label="Your question" placeholder="Type your question…"
          value={draft} maxLength={1000} autoComplete="off"
          onKeyDown={(event) => {
            if (event.key === 'Enter' && event.nativeEvent.isComposing) event.preventDefault();
          }}
          onChange={(event) => setDraft(event.target.value)} />
        <button type="submit" disabled={!canSend || sending || !draft.trim()}>
          {sending ? 'Sending…' : 'Send'}
        </button>
        {error && <small role="alert">{error}</small>}
      </form>
    </section>
  );
}
