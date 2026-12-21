export default function Footer({ onOpenHelp }) {
  return (
    <footer className="mt-auto w-full border-t border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21]">
      <div className="max-w-5xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="text-center sm:text-left">
          <span className="font-display text-sm font-bold uppercase tracking-tight text-slate-800 dark:text-slate-200 mr-2">
            IPL Grid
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
