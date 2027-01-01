import { useState, useEffect, useRef } from 'react';
import { Flag } from 'lucide-react';

export default function ConfirmGiveUpButton({ onConfirm, className = '' }) {
  const [confirming, setConfirming] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleClick = () => {
    if (!confirming) {
      setConfirming(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setConfirming(false), 3500);
      return;
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    setConfirming(false);
    onConfirm();
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={confirming ? 'Confirm give up' : 'Give up'}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition active:scale-95 cursor-pointer ${
        confirming
          ? 'border-red-500 bg-red-600 text-white hover:bg-red-500 shadow-xs animate-pop'
          : 'border-[#D5CCB8] dark:border-white/12 bg-[#FBF8F1] dark:bg-[#101726] text-slate-600 dark:text-slate-300 hover:border-red-400 hover:text-red-700 dark:hover:text-red-400'
      } ${className}`}
    >
      <Flag className="h-3.5 w-3.5" />
      <span>{confirming ? 'Confirm?' : 'Give Up'}</span>
    </button>
  );
}
