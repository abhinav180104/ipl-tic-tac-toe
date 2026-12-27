import { Grid3X3, LayoutGrid, ListOrdered, Target, Route, ArrowRight } from 'lucide-react';

export default function GameHub({ onSelectGame }) {
  return (
    <section className="w-full max-w-4xl mx-auto my-auto py-1 sm:py-3 space-y-3.5">
      {/* Slim Horizontal Cricket Ground Hero Banner */}
      <div
        className="relative overflow-hidden rounded-xl border border-[#166534] dark:border-emerald-900/70 bg-[#14532D] dark:bg-[#0F2E1E] px-5 py-3.5 sm:px-6 sm:py-4 text-white shadow-sm"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 28px, transparent 28px, transparent 56px)',
        }}
      >
        {/* Decorative Cricket Pitch & Boundary Arc */}
        <svg
          viewBox="0 0 180 140"
          className="pointer-events-none absolute -right-4 -bottom-6 h-28 w-36 opacity-20 hidden sm:block"
          aria-hidden="true"
        >
          <circle cx="95" cy="70" r="64" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="4 4" />
          <rect x="80" y="24" width="30" height="92" rx="2" fill="#D6B88D" />
          <line x1="76" y1="36" x2="114" y2="36" stroke="#FFFFFF" strokeWidth="1.5" />
          <line x1="76" y1="104" x2="114" y2="104" stroke="#FFFFFF" strokeWidth="1.5" />
        </svg>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-black/25 border border-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-emerald-100">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
              <span>IPL Cricket Trivia</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white leading-none">
                IPL Games
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/90">
                Five distinct cricket trivia games powered by 2008–2026 IPL data.
              </p>
            </div>
          </div>

          <span className="self-start sm:self-center shrink-0 rounded-md bg-white/10 border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-100">
            Data updated through IPL 2026
          </span>
        </div>
      </div>

      {/* 3 + 2 Centered Uniform-Width Game Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {/* IPL Grid */}
        <button
          type="button"
          onClick={() => onSelectGame('grid')}
          className="group lg:col-span-2 flex flex-col justify-between rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] border-t-[3px] border-t-[#166534] dark:border-t-emerald-500 bg-white dark:bg-[#171B21] hover:border-slate-400 dark:hover:border-slate-500 p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:hover:shadow-black/40 active:translate-y-0 cursor-pointer"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300">
                <Grid3X3 className="h-4.5 w-4.5" />
              </div>
              <span className="rounded-md border bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                Tic-Tac-Toe · 3×3
              </span>
            </div>

            <h2 className="mt-3 font-display text-xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
              IPL Grid
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Match row &amp; column criteria across <span className="font-semibold text-slate-800 dark:text-slate-200">vs. CPU</span>, <span className="font-semibold text-slate-800 dark:text-slate-200">Online 2P</span>, <span className="font-semibold text-slate-800 dark:text-slate-200">2P Pass &amp; Play</span>, and <span className="font-semibold text-slate-800 dark:text-slate-200">Solo Grid</span>.
            </p>
          </div>

          <div className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform">
            <span>Play IPL Grid</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>

        {/* IPL Bingo */}
        <button
          type="button"
          onClick={() => onSelectGame('bingo')}
          className="group lg:col-span-2 flex flex-col justify-between rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] border-t-[3px] border-t-[#7C3AED] dark:border-t-violet-500 bg-white dark:bg-[#171B21] hover:border-slate-400 dark:hover:border-slate-500 p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:hover:shadow-black/40 active:translate-y-0 cursor-pointer"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border bg-violet-50 dark:bg-violet-950/50 border-violet-200 dark:border-violet-800/60 text-violet-700 dark:text-violet-300">
                <LayoutGrid className="h-4.5 w-4.5" />
              </div>
              <span className="rounded-md border bg-violet-50 dark:bg-violet-950/40 border-violet-200 dark:border-violet-800/50 text-violet-700 dark:text-violet-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                4×4 Card Matching
              </span>
            </div>

            <h2 className="mt-3 font-display text-xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
              IPL Bingo
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Match randomly drawn cricketers to fill all 16 tiles across <span className="font-semibold text-slate-800 dark:text-slate-200">Easy</span>, <span className="font-semibold text-slate-800 dark:text-slate-200">Medium</span>, and <span className="font-semibold text-slate-800 dark:text-slate-200">Hard</span> difficulties.
            </p>
          </div>

          <div className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-violet-700 dark:text-violet-400 group-hover:translate-x-0.5 transition-transform">
            <span>Play IPL Bingo</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>

        {/* IPL Tenable */}
        <button
          type="button"
          onClick={() => onSelectGame('tenable')}
          className="group lg:col-span-2 flex flex-col justify-between rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] border-t-[3px] border-t-[#B45309] dark:border-t-amber-500 bg-white dark:bg-[#171B21] hover:border-slate-400 dark:hover:border-slate-500 p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:hover:shadow-black/40 active:translate-y-0 cursor-pointer"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300">
                <ListOrdered className="h-4.5 w-4.5" />
              </div>
              <span className="rounded-md border bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                Top-10 · 3 Lives
              </span>
            </div>

            <h2 className="mt-3 font-display text-xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
              IPL Tenable
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Name all 10 ranked players across <span className="font-semibold text-slate-800 dark:text-slate-200">45 puzzles</span> covering all-time records, countries &amp; franchises.
            </p>
          </div>

          <div className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-400 group-hover:translate-x-0.5 transition-transform">
            <span>Play IPL Tenable</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>

        {/* IPL Contexto */}
        <button
          type="button"
          onClick={() => onSelectGame('contexto')}
          className="group lg:col-span-2 lg:col-start-2 flex flex-col justify-between rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] border-t-[3px] border-t-[#0284C7] dark:border-t-sky-500 bg-white dark:bg-[#171B21] hover:border-slate-400 dark:hover:border-slate-500 p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:hover:shadow-black/40 active:translate-y-0 cursor-pointer"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border bg-sky-50 dark:bg-sky-950/50 border-sky-200 dark:border-sky-800/60 text-sky-700 dark:text-sky-300">
                <Target className="h-4.5 w-4.5" />
              </div>
              <span className="rounded-md border bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800/50 text-sky-700 dark:text-sky-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                Similarity · 3 Tiers
              </span>
            </div>

            <h2 className="mt-3 font-display text-xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
              IPL Contexto
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Hunt down the secret cricketer (<span className="font-semibold text-slate-800 dark:text-slate-200">#1</span>) using similarity ranks across <span className="font-semibold text-slate-800 dark:text-slate-200">Superstars</span>, <span className="font-semibold text-slate-800 dark:text-slate-200">Stars</span>, and <span className="font-semibold text-slate-800 dark:text-slate-200">Hard</span>.
            </p>
          </div>

          <div className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-400 group-hover:translate-x-0.5 transition-transform">
            <span>Play IPL Contexto</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>

        {/* IPL Career Path */}
        <button
          type="button"
          onClick={() => onSelectGame('careerpath')}
          className="group sm:col-span-2 lg:col-span-2 flex flex-col justify-between rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] border-t-[3px] border-t-[#E11D48] dark:border-t-rose-500 bg-white dark:bg-[#171B21] hover:border-slate-400 dark:hover:border-slate-500 p-4 text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md dark:hover:shadow-black/40 active:translate-y-0 cursor-pointer"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300">
                <Route className="h-4.5 w-4.5" />
              </div>
              <span className="rounded-md border bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/50 text-rose-700 dark:text-rose-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                Timeline · 3 Wickets
              </span>
            </div>

            <h2 className="mt-3 font-display text-xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
              IPL Career Path
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Guess the cricketer from their chronological franchise timeline — <span className="font-semibold text-slate-800 dark:text-slate-200">years</span> unlock after Wicket 1, <span className="font-semibold text-slate-800 dark:text-slate-200">Country &amp; Role</span> after Wicket 2.
            </p>
          </div>

          <div className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-400 group-hover:translate-x-0.5 transition-transform">
            <span>Play IPL Career Path</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </div>
        </button>
      </div>
    </section>
  );
}
