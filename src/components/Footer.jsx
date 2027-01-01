export default function Footer({ onOpenHelp }) {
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
