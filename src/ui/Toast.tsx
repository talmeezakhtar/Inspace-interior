import { useEffect, useState } from 'react';
import { CheckIcon } from './icons';

/** Fire-and-forget toast: `toast('Added …')` from anywhere; one at a time, bottom centre. */
export const toast = (text: string) => window.dispatchEvent(new CustomEvent('toast', { detail: text }));

export function Toaster() {
  const [msg, setMsg] = useState<{ text: string; id: number } | null>(null);
  useEffect(() => {
    let t = 0;
    const on = (e: Event) => {
      setMsg({ text: (e as CustomEvent<string>).detail, id: Date.now() });
      clearTimeout(t);
      t = window.setTimeout(() => setMsg(null), 2600);
    };
    window.addEventListener('toast', on);
    return () => (window.removeEventListener('toast', on), clearTimeout(t));
  }, []);
  return (
    <div className="toast-wrap" role="status" aria-live="polite">
      {msg && (
        <p className="toast" key={msg.id}>
          <CheckIcon /> {msg.text}
        </p>
      )}
    </div>
  );
}
