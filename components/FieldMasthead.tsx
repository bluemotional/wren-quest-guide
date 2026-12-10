import Link from 'next/link';
import { AudioLines, Compass } from 'lucide-react';

export function FieldMasthead({ inCall = false }: { inCall?: boolean }) {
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
        {inCall && (
          <span className="fg-navitem current">
            <AudioLines size={16} /> Voice session
          </span>
        )}
      </div>
    </header>
  );
}
