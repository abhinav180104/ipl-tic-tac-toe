import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function CollapsibleHowToPlay({
  title = 'How to Play',
  children,
  className = '',
}) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={`rounded-2xl glass-panel border border-[#D6CEBC] dark:border-white/10 overflow-hidden shadow-sm ${className}`}
    >
      {/* Mobile collapsible header (full-width 44px tap target) */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex lg:hidden w-full min-h-[44px] items-center justify-between gap-2 px-3.5 py-3 text-left cursor-pointer"
      >
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          {title}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-slate-500 dark:text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Desktop always-visible header */}
      <h2 className="hidden lg:block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-4 pt-4 mb-2.5">
        {title}
      </h2>

      {/* Content: collapsible on mobile (< lg), always visible on desktop (lg+) */}
      <div className={`${open ? 'block px-3.5 pb-3.5' : 'hidden'} lg:block lg:px-4 lg:pb-4`}>
        {children}
      </div>
    </div>
  );
}
