import Link from 'next/link';
import { AudioLines, BookOpen, Compass } from 'lucide-react';

export function FieldMasthead({
  active = 'voice',
  inCall = false,
}: {
  active?: 'voice' | 'sources';
  inCall?: boolean;
}) {
  const brand = (
    <>
      <span className="fg-mark">
        <Compass size={23} />
      </span>
      <span>Field Guide</span>
    </>
  );
  return (
    <header className="fg-mast">
      <div className="fg-wrap fg-mast-inner">
        {inCall ? (
          <span className="fg-brand">{brand}</span>
        ) : (
          <Link href="/" className="fg-brand">
            {brand}
          </Link>
        )}
        {inCall ? (
          <span className="fg-navitem current">
            <AudioLines size={16} /> Voice session
          </span>
        ) : (
          <nav aria-label="Main navigation">
            <Link
              href="/"
              aria-current={active === 'voice' ? 'page' : undefined}
              className={'fg-navitem ' + (active === 'voice' ? 'current' : '')}
            >
              <AudioLines size={16} />
              Voice guide
            </Link>
            <Link
              href="/sources"
              aria-current={active === 'sources' ? 'page' : undefined}
              className={
                'fg-navitem ' + (active === 'sources' ? 'current' : '')
              }
            >
              <BookOpen size={16} />
              Quest index
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
