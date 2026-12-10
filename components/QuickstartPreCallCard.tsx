'use client';
import { useState } from 'react';
import Image from 'next/image';
import type { InputMode } from '@/types/conversation';
import {
  AudioLines,
  ChevronRight,
  LocateFixed,
  Keyboard,
  MapPin,
  Mic,
  ScrollText,
  Swords,
  UserRound,
} from 'lucide-react';
import { FieldMasthead } from './FieldMasthead';

const examples = [
  {
    label: 'Find an NPC',
    icon: MapPin,
    question: 'Where is Deputy Willem?',
    answer:
      'Outside Northshire Abbey. On your Elwynn Forest map, look near 48.2, 42.9.',
  },
  {
    label: 'Quest objectives',
    icon: Swords,
    question: 'What do I need for Wolves Across the Border?',
    answer:
      'Collect eight pieces of Tough Wolf Meat from Young Wolves or Timber Wolves.',
  },
  {
    label: 'Turn-ins',
    icon: ScrollText,
    question: 'Who takes A Threat Within?',
    answer: 'Speak to Marshal McBride inside Northshire Abbey to turn it in.',
  },
];
type Props = {
  isLoading: boolean;
  error: string | null;
  onStartConversation: (mode: InputMode) => void;
};
export function QuickstartPreCallCard({
  isLoading,
  error,
  onStartConversation,
}: Props) {
  const [selected, setSelected] = useState(0);
  const example = examples[selected];
  return (
    <div className="fg-page">
      <FieldMasthead />
      <main className="fg-wrap fg-home">
        <section className="fg-hero">
          <div className="fg-intro">
            <p className="fg-kicker">
              <AudioLines size={16} /> WoW Forever voice quest guide
            </p>
            <h1>
              Stay in WoW.
              <br />
              <em>Ask Wren out loud.</em>
            </h1>
            <p className="fg-lede">
              “Where is Deputy Willem?” Ask while you play. Wren reads the
              directions aloud so you can find him without switching windows.
            </p>
            <div className="fg-start-actions">
              <button
                className="fg-primary"
                onClick={() => onStartConversation('voice')}
                disabled={isLoading}
              >
                <Mic size={19} />
                {isLoading ? 'Connecting…' : 'Start voice'}
                <ChevronRight size={17} />
              </button>
              <button
                className="fg-type-start"
                disabled={isLoading}
                onClick={() => onStartConversation('text')}
              >
                <Keyboard size={18} /> Type instead
              </button>
            </div>
            {error ? (
              <p className="fg-error" role="alert">
                {error}
              </p>
            ) : (
              <small className="fg-hint">
                Start voice, allow microphone access, then leave this tab open in the background.
              </small>
            )}
          </div>
          <Image
            className="quest-panorama"
            src="/duskwatch-valley.webp"
            alt=""
            fill
            sizes="100vw"
            priority
          />
          <div className="region-plaque">
            <LocateFixed size={19} aria-hidden="true" />
            <div>
              <small>Featured region</small>
              <strong>Northshire</strong>
              <span>WoW Forever · Alliance Human · Lv. 1–6</span>
            </div>
          </div>
        </section>
        <section className="fg-examples" aria-labelledby="example-heading">
          <div className="fg-section-title">
            <h2 id="example-heading">Try a question</h2>
          </div>
          <div className="fg-example-body">
            <div
              className="fg-choices"
              aria-label="Example question categories"
            >
              {examples.map(({ label, icon: Icon }, i) => (
                <button
                  key={label}
                  onClick={() => setSelected(i)}
                  aria-pressed={selected === i}
                >
                  <Icon size={16} />
                  {label}
                  <ChevronRight size={15} />
                </button>
              ))}
            </div>
            <div className="fg-dialog" aria-live="polite">
              <p>
                <UserRound size={15} />
                <span>{example.question}</span>
              </p>
              <p>
                <AudioLines size={15} />
                <span>{example.answer}</span>
              </p>
            </div>
          </div>
        </section>
      </main>
      <footer className="fg-wrap pb-5 text-xs text-stone-400">
        Quest notes adapted from{' '}
        <a className="underline" href="https://github.com/RestedXP/RXPGuides/blob/1de98e5234f31b4c8baab99d9cb7ef9b00d26128/Guides/forever/Alliance-1-13_Human.lua">RestedXP</a>
        {' · '}
        <a className="underline" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>
      </footer>
    </div>
  );
}
