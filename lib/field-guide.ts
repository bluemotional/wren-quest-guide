import bundledChapter from '@/data/northshire.json';

export async function loadFieldNotes(): Promise<string> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  let chapter = bundledChapter;
  if (url && key) {
    const result = await fetch(new URL('/functions/v1/guide-context', url), {
      headers: {apikey: key}, cache: 'no-store', signal: AbortSignal.timeout(8000),
    });
    if (!result.ok) throw new Error('The Northshire guide is temporarily unavailable.');
    chapter = await result.json();
  } else if (process.env.NODE_ENV === 'production' || url || key) {
    throw new Error('The guide database is not connected.');
  }
  if (!Array.isArray(chapter.steps) || Object.keys(chapter.titles ?? {}).length !== 30)
    throw new Error('The Northshire guide is incomplete.');
  return chapter.steps.filter(step => step.quest_ids.length || step.notes.some(n => n.startsWith('.target') || n.startsWith('.mob')))
    .map(s => [s.condition, ...s.notes].filter(Boolean).join(' | ')).join('\n');
}
