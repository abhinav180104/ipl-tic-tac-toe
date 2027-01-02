import { useState, useEffect, useMemo } from 'react';
import { ExternalLink, History, Plus, RefreshCw, Wrench, X } from 'lucide-react';
import { APP_VERSION, BUILD_SHA, REPO_URL } from '../data/version.js';
import { CHANGELOG_ENTRIES } from '../data/changelog.js';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'added', label: 'Added' },
  { id: 'changed', label: 'Changed' },
  { id: 'fixed', label: 'Fixed' },
];

const SECTION_META = {
  added: {
    label: 'Added',
    icon: Plus,
    heading: 'text-[#166534] dark:text-emerald-400',
    dot: 'bg-[#166534] dark:bg-emerald-400',
  },
  changed: {
    label: 'Changed',
    icon: RefreshCw,
    heading: 'text-[#B45309] dark:text-amber-400',
    dot: 'bg-[#B45309] dark:bg-amber-400',
  },
  fixed: {
    label: 'Fixed',
    icon: Wrench,
    heading: 'text-[#0369A1] dark:text-sky-400',
    dot: 'bg-[#0369A1] dark:bg-sky-400',
  },
};

export default function ChangelogModal({ isOpen, onClose }) {
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const visibleEntries = useMemo(() => {
    if (filter === 'all') return CHANGELOG_ENTRIES;
    return CHANGELOG_ENTRIES.filter((entry) => entry.changes?.[filter]?.length > 0);
  }, [filter]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Changelog"
        className="w-full max-w-xl glass-panel rounded-2xl border border-[#D6CEBC] dark:border-white/12 p-5 shadow-2xl animate-modal-in flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#E2DAC9] dark:border-white/10">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <History className="h-4 w-4 text-[#166534] dark:text-emerald-400 shrink-0" />
              <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white leading-none">
                Changelog
              </h2>
              <span className="rounded-md border border-[#166534]/25 dark:border-emerald-400/25 bg-[#166534]/10 dark:bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#14532D] dark:text-emerald-300">
                v{APP_VERSION} · Latest
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Release history following Semantic Versioning (<span className="font-mono">MAJOR.MINOR.PATCH</span>).
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close changelog"
            className="rounded-lg p-1.5 text-slate-500 dark:text-slate-400 hover:bg-[#EAE2D1] dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 py-3">
          {FILTERS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                  active
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-[#EAE2D1]/80 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
          <span className="ml-auto font-mono text-[10px] font-medium text-slate-400 dark:text-slate-500 tabular-nums">
            {visibleEntries.length} {visibleEntries.length === 1 ? 'release' : 'releases'}
          </span>
        </div>

        {/* Release Timeline */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-3">
          {visibleEntries.map((entry) => {
            const isLatest = entry.version === APP_VERSION;
            const sections = (filter === 'all' ? ['added', 'changed', 'fixed'] : [filter]).filter(
              (key) => entry.changes?.[key]?.length > 0
            );

            return (
              <article
                key={entry.version}
                className={`rounded-xl border p-3.5 sm:p-4 space-y-2.5 ${
                  isLatest
                    ? 'border-[#166534]/35 dark:border-emerald-400/25 bg-[#F4F0E6]/90 dark:bg-emerald-950/20'
                    : 'border-[#DED6C4] dark:border-white/10 bg-[#FBF8F1]/65 dark:bg-white/[0.03]'
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                        isLatest
                          ? 'bg-[#166534] dark:bg-emerald-500 text-white dark:text-slate-950'
                          : 'bg-[#EAE2D1] dark:bg-white/10 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      v{entry.version}
                    </span>
                    <h3 className="font-display text-base font-semibold tracking-tight text-slate-900 dark:text-white leading-snug">
                      {entry.title}
                    </h3>
                  </div>
                  <time
                    dateTime={entry.date}
                    className="font-mono text-[10px] font-medium text-slate-500 dark:text-slate-400 shrink-0 tabular-nums"
                  >
                    {entry.date}
                  </time>
                </div>

                <div className="space-y-2">
                  {sections.map((key) => {
                    const meta = SECTION_META[key];
                    const Icon = meta.icon;
                    return (
                      <div key={key} className="space-y-1">
                        <div
                          className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] ${meta.heading}`}
                        >
                          <Icon className="h-3 w-3 stroke-[2.5]" />
                          {meta.label}
                        </div>
                        <ul className="space-y-1 pl-1">
                          {entry.changes[key].map((item, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed"
                            >
                              <span
                                className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 opacity-75 ${meta.dot}`}
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>

        {/* Footer metadata */}
        <div className="mt-3 pt-2.5 border-t border-[#E2DAC9] dark:border-white/10 flex items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400">
          <span className="font-mono tabular-nums">
            v{APP_VERSION} · build {BUILD_SHA}
          </span>
          <a
            href={`${REPO_URL}/releases`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300 hover:text-[#166534] dark:hover:text-emerald-400 transition"
          >
            <span>GitHub Releases</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
