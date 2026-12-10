'use client';
import type { ReactNode } from 'react';
import { AudioLines, PhoneOff } from 'lucide-react';
import { FieldMasthead } from './FieldMasthead';

type Props = {
  statusPanel: ReactNode;
  pipelineMetrics: ReactNode;
  transcriptPanel: ReactNode;
  visualizer: ReactNode;
  controls: ReactNode;
  onEndConversation: () => void;
};
export function QuickstartConversationLayout({
  statusPanel,
  transcriptPanel,
  visualizer,
  controls,
  onEndConversation,
}: Props) {
  return (
    <div className="fg-page">
      <FieldMasthead inCall />
      <main className="fg-wrap fg-live">
        <div className="fg-live-title">
          <div>
            <p className="fg-kicker">
              <AudioLines size={15} />
              Guide session
            </p>
            <h1>
              Ask <em>Wren.</em>
            </h1>
          </div>
          <button
            className="fg-end"
            aria-label="End conversation with AI agent"
            onClick={onEndConversation}
          >
            <PhoneOff size={16} />
            End call
          </button>
        </div>
        <div className="fg-live-grid">
          <section className="fg-studio" aria-label="Voice guide">
            <div className="fg-studio-top">
              <span>Northshire · Levels 1–6</span>
              {statusPanel}
            </div>
            <div className="fg-studio-orb">{visualizer}</div>
            <div className="fg-studio-controls">
              {controls}
              <p>{controls ? 'Speak or type a question. Interrupt whenever you need.' : 'Microphone off. Type a question to hear Wren’s answer.'}</p>
            </div>
          </section>
          {transcriptPanel}
        </div>
      </main>
    </div>
  );
}
