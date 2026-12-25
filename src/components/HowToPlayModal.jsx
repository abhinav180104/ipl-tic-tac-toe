import { X } from 'lucide-react';

export default function HowToPlayModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-white dark:bg-[#171B21] p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
            How to Play
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-[#242933] hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-h-[70vh] overflow-y-auto pr-1">
          <section className="space-y-1.5">
            <h3 className="font-display text-base font-extrabold uppercase tracking-tight text-[#166534] dark:text-emerald-400">
              IPL Grid (Tic-Tac-Toe · 3×3)
            </h3>
            <p>
              Claim a square on the 3×3 grid by naming an IPL cricketer who matches{' '}
              <strong className="text-slate-900 dark:text-white">both the row and column criteria</strong>{' '}
              (active &amp; classic franchises, nationalities, career/season stat milestones, or Orange Cap / Purple Cap / MVP awards).
            </p>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                <strong className="text-slate-900 dark:text-white">No Repeats:</strong> Each cricketer can only be used once per game.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Wrong Guess:</strong> Naming a player who doesn&apos;t match both criteria forfeits your turn (or costs 1 guess in Solo Grid).
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Modes:</strong> Play <span className="font-semibold">vs. CPU</span> (Easy, Medium, Hard), <span className="font-semibold">2P Pass &amp; Play</span>, <span className="font-semibold">Online 2P</span> (share a room code or invite link), or <span className="font-semibold">Solo Grid</span> (9 or 12 guesses).
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Post-Game Reveal:</strong> Click <em>Reveal Possible Answers</em> to inspect all valid cricketers and their stats for each square.
              </li>
            </ul>
          </section>

          <hr className="border-[#D8D5CC] dark:border-[#2A303A]" />

          <section className="space-y-1.5">
            <h3 className="font-display text-base font-extrabold uppercase tracking-tight text-[#7C3AED] dark:text-violet-400">
              IPL Bingo (4×4 Card Matching)
            </h3>
            <p>
              You get a 4×4 board of IPL criteria and a shuffled <strong className="text-slate-900 dark:text-white">40-player deck</strong>. Match the currently drawn cricketer to any open square that fits their profile.
            </p>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                <strong className="text-slate-900 dark:text-white">Hidden Team Info:</strong> Player cards hide franchise and stat clues — rely on your IPL memory!
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Skip vs Wrong Guess:</strong> Skipping discards 1 card safely. A wrong guess discards the player <strong className="text-slate-900 dark:text-white">plus burns 1 extra card</strong> (-2 cards total).
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Difficulty &amp; Shot Clock:</strong> Choose <span className="font-semibold">Easy</span> (48-card star pool), <span className="font-semibold">Medium</span> (42-card regulars), or <span className="font-semibold">Hard</span> (38-card full archive) to complete a <span className="font-semibold">Full House</span>.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Reveal Matching Players:</strong> After the game ends, inspect which players in the deck could have matched any square.
              </li>
            </ul>
          </section>

          <hr className="border-[#D8D5CC] dark:border-[#2A303A]" />

          <section className="space-y-1.5">
            <h3 className="font-display text-base font-extrabold uppercase tracking-tight text-[#B45309] dark:text-amber-400">
              IPL Tenable (Top-10 Trivia · 3 Wickets)
            </h3>
            <p>
              Pick from <strong className="text-slate-900 dark:text-white">45 ranked Top-10 lists</strong> across all-time IPL records, countries, and franchise alumni.
            </p>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                <strong className="text-slate-900 dark:text-white">3 Wickets:</strong> Guess players in the Top 10 before losing all 3 wickets. Duplicate guesses never cost a wicket.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Progress Saved:</strong> Your best score and 10/10 completions are saved locally in your browser.
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
