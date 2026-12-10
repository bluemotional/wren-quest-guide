'use client';
import { useState } from 'react';
import { Search, X } from 'lucide-react';
export function QuestIndex({ names }: { names: string[] }) {
  const [query, setQuery] = useState('');
  const matches = names.filter((name) =>
    name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section className="fg-index">
      <div className="fg-index-tools">
        <label>
          <Search size={17} />
          <input
            aria-label="Search quests"
            placeholder="Search quest names"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button aria-label="Clear search" onClick={() => setQuery('')}>
              <X size={16} />
            </button>
          )}
        </label>
        <small aria-live="polite">
          {matches.length} of {names.length} quests
        </small>
      </div>
      {matches.length ? (
        <ul>
          {matches.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      ) : (
        <p className="fg-empty">No matching quest in the Northshire chapter.</p>
      )}
    </section>
  );
}
