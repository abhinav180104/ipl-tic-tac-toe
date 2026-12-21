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

        <div className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <p>
            Claim a square on the 3×3 grid by naming an IPL cricketer who matches{' '}
            <strong className="text-slate-900 dark:text-white">both the row and column criteria</strong>{' '}
            (active &amp; classic franchises, nationalities, career/season stat milestones, or Orange Cap / Purple Cap / MVP awards).
          </p>

          <ul className="list-disc pl-4 space-y-1.5">
            <li>
              <strong className="text-slate-900 dark:text-white">No Repeats:</strong> Each cricketer can only be used once per game.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-white">Wrong Guess:</strong> Naming a player who doesn&apos;t match both criteria forfeits your turn (or costs 1 guess in Solo Grid).
            </li>
            <li>
              <strong className="text-slate-900 dark:text-white">Modes:</strong> Play <span className="font-semibold">vs. CPU</span> (Easy, Medium, Hard), <span className="font-semibold">2P Pass &amp; Play</span>, <span className="font-semibold">Online 2P</span> (share a room code or invite link across two devices), or <span className="font-semibold">Solo Grid</span> (9 or 12 guesses).
            </li>
            <li>
              <strong className="text-slate-900 dark:text-white">Post-Game Reveal:</strong> After any match ends, click <em>Reveal Possible Answers</em> to inspect all valid cricketers and their stats for each square.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
