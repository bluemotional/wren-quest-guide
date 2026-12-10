import { AudioLines } from 'lucide-react';
export function LoadingSkeleton() {
  return (
    <div className="fg-page fg-pending" role="status">
      <AudioLines size={32} />
      <p>Opening your voice session…</p>
    </div>
  );
}
