import { BookOpen, ExternalLink } from 'lucide-react';
import guide from '@/data/northshire.json';
import { FieldMasthead } from '@/components/FieldMasthead';
import { QuestIndex } from '@/components/QuestIndex';

export default function Sources() {
  return (
    <div className="fg-page">
      <FieldMasthead active="sources" />
      <main className="fg-wrap fg-library">
        <div className="fg-library-head">
          <p className="fg-kicker">
            <BookOpen size={16} /> Guide coverage
          </p>
          <h1>
            Quest <em>index.</em>
          </h1>
          <p>
            English quest notes for Alliance Humans in Northshire, levels 1–6.
          </p>
        </div>
        <div className="fg-library-body">
          <QuestIndex names={Object.values(guide.titles).sort()} />
          <aside className="fg-source-note">
            <div className="fg-mini-art" />
            <div>
              <p className="fg-kicker">Source notes</p>
              <h2>Northshire</h2>
              <p>
                Adapted from RestedXP’s free English chapter for WoW Forever.
                Notes cover quest objectives, NPCs, class conditions, and map
                positions.
              </p>
              <a href="https://github.com/RestedXP/RXPGuides/blob/1de98e5234f31b4c8baab99d9cb7ef9b00d26128/Guides/forever/Alliance-1-13_Human.lua">
                Original chapter <ExternalLink size={14} />
              </a>
              <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">
                CC BY-NC-SA 4.0 <ExternalLink size={14} />
              </a>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
