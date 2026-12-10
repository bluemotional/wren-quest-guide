import Link from 'next/link';
import guide from '@/data/northshire.json';
export default function Sources(){
  return <main className="fielddesk"><Link href="/">← Back to voice guide</Link><article className="fieldcard">
    <h1 style={{fontSize:'3rem'}}>Guide coverage</h1>
    <p>WoW Forever · Alliance Human · Northshire, levels 1–6. The English chapter contains {Object.keys(guide.titles).length} quests, including class-specific and outgoing quests.</p>
    <p className="my-4">Quest notes adapted from <a className="underline" href="https://github.com/RestedXP/RXPGuides/blob/1de98e5234f31b4c8baab99d9cb7ef9b00d26128/Guides/forever/Alliance-1-13_Human.lua">RestedXP / RXPGuides</a>. We extracted English quest actions, conditions, NPCs and map positions from the free Northshire chapter. Adapted content is shared under <a className="underline" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a>.</p>
    <ul className="grid gap-1 sm:grid-cols-2">{Object.values(guide.titles).sort().map(name=><li key={name}>{name}</li>)}</ul>
  </article></main>;
}
