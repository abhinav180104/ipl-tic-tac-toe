import { APP_VERSION } from '../data/version.js';

export default function Footer({ onOpenHelp, onOpenChangelog }) {
  return (
    <footer className="mt-auto w-full border-t border-[#D5CCB8] dark:border-white/10 bg-[#F4EFE4]/88 dark:bg-[#090E18]/80 backdrop-blur-xl">
      <div className="w-full sm:h-12 py-3 sm:py-0 px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <div className="text-center sm:text-left">
          <span className="font-display text-sm font-semibold tracking-tight text-slate-900 dark:text-white mr-2">
            IPL{' '}
            <span className="italic font-medium text-[#166534] dark:text-emerald-400">
              Games
            </span>
          </span>
          <button
            type="button"
            onClick={onOpenChangelog}
            title="View changelog"
            className="mr-2 rounded border border-[#D5CCB8] dark:border-white/12 bg-[#EAE2D1]/70 dark:bg-white/[0.05] hover:bg-[#166534] hover:text-white hover:border-[#166534] dark:hover:bg-emerald-500 dark:hover:text-slate-950 dark:hover:border-emerald-500 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:text-slate-300 transition cursor-pointer"
          >
            v{APP_VERSION}
          </button>
          <span>
            Data updated through IPL 2026 · Match data by{' '}
            <a
              href="https://cricsheet.org/"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-slate-300 dark:decoration-slate-600 hover:text-slate-900 dark:hover:text-white transition"
            >
              Cricsheet
            </a>{' '}
            &amp;{' '}
            <a
              href="https://www.wikidata.org/"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-slate-300 dark:decoration-slate-600 hover:text-slate-900 dark:hover:text-white transition"
            >
              Wikidata
            </a>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onOpenChangelog}
            className="hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
          >
            Changelog
          </button>
          <button
            type="button"
            onClick={onOpenHelp}
            className="hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
          >
            How to Play
          </button>
          <a
            href="https://github.com/abhinav180104/ipl-tic-tac-toe"
            target="_blank"
            rel="noreferrer"
            className="hover:text-slate-900 dark:hover:text-white transition"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/kss-abhinav/"
            target="_blank"
            rel="noreferrer"
            className="hover:text-slate-900 dark:hover:text-white transition"
          >
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}
