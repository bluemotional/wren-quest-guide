import { FieldMasthead } from '@/components/FieldMasthead';

export default function Sources() {
  return (
    <div className="fg-page">
      <FieldMasthead />
      <main className="fg-wrap fg-library">
        <div className="fg-library-head">
          <h1>Guide credits</h1>
          <p>
            Quest notes are adapted from{' '}
            <a className="underline" href="https://github.com/RestedXP/RXPGuides/blob/1de98e5234f31b4c8baab99d9cb7ef9b00d26128/Guides/forever/Alliance-1-13_Human.lua">
              RestedXP’s free English Northshire chapter
            </a>. NPC names, quest actions, class conditions, and map positions have been
            extracted and reformatted for voice answers. Adapted notes are shared under{' '}
            <a className="underline" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>.
          </p>
        </div>
      </main>
    </div>
  );
}
