import { useState } from 'react';
import { Copy, Check, Link2, Loader2, LogOut, Wifi } from 'lucide-react';

export default function OnlineLobby({
  onlineState,
  onCreateRoom,
  onJoinRoom,
  onLeaveRoom,
}) {
  const [joinCode, setJoinCode] = useState('');
  const [copiedType, setCopiedType] = useState(null);

  const copyText = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType((prev) => (prev === type ? null : prev)), 2000);
    } catch {}
  };

  if (onlineState.status === 'connected') {
    return (
      <div className="w-full max-w-2xl mx-auto rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-[#FAF9F5] dark:bg-[#171B21] px-3.5 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
          <span className="font-semibold text-slate-900 dark:text-white">
            Room <span className="font-display tracking-wider">{onlineState.code}</span>
          </span>
          <span className="text-slate-400">·</span>
          <span className="font-semibold text-slate-600 dark:text-slate-300">
            You are Player {onlineState.role}
          </span>
        </div>

        <button
          type="button"
          onClick={onLeaveRoom}
          className="inline-flex items-center gap-1 rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1E232B] px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 transition cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Leave</span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto rounded-xl border border-[#D8D5CC] dark:border-[#2A303A] bg-[#FAF9F5] dark:bg-[#171B21] p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Wifi className="h-4 w-4 text-slate-700 dark:text-slate-300" />
        <h2 className="font-display text-xl font-extrabold uppercase tracking-tight text-slate-900 dark:text-white">
          Online 2-Player
        </h2>
      </div>

      {onlineState.error && (
        <div className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs font-semibold text-red-700 dark:text-red-300">
          {onlineState.error}
        </div>
      )}

      {onlineState.status === 'idle' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={onCreateRoom}
            className="w-full rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 py-2.5 text-sm font-bold text-white dark:text-slate-950 transition cursor-pointer"
          >
            Create Room (Play as X)
          </button>

          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-[#E5E3DC] dark:bg-[#2A303A]" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              or join
            </span>
            <span className="h-px flex-1 bg-[#E5E3DC] dark:bg-[#2A303A]" />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (joinCode.trim().length >= 4) {
                onJoinRoom(joinCode.trim().toUpperCase());
              }
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
              maxLength={6}
              placeholder="Room code (e.g. K7M4P)"
              className="flex-1 rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] px-3 py-2 text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white placeholder:normal-case placeholder:tracking-normal placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-slate-400"
            />
            <button
              type="submit"
              disabled={joinCode.trim().length < 4}
              className="rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1E232B] disabled:opacity-40 px-4 py-2 text-xs font-bold text-slate-900 dark:text-white transition cursor-pointer"
            >
              Join
            </button>
          </form>
        </div>
      )}

      {onlineState.status === 'waiting' && (
        <div className="space-y-4 text-center">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Room Code
            </div>
            <div className="mt-1 font-display text-4xl font-extrabold tracking-widest text-slate-900 dark:text-white">
              {onlineState.code}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => copyText(onlineState.code, 'code')}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1E232B] py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 transition cursor-pointer"
            >
              {copiedType === 'code' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedType === 'code' ? 'Copied!' : 'Copy Code'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                copyText(`${window.location.origin}${window.location.pathname}?room=${onlineState.code}`, 'link')
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D8D5CC] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] hover:bg-slate-200 dark:hover:bg-[#1E232B] py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 transition cursor-pointer"
            >
              {copiedType === 'link' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Link2 className="h-3.5 w-3.5" />}
              <span>{copiedType === 'link' ? 'Copied!' : 'Copy Invite Link'}</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>Waiting for opponent to join…</span>
          </div>

          <button
            type="button"
            onClick={onLeaveRoom}
            className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      {onlineState.status === 'joining' && (
        <div className="py-4 flex flex-col items-center gap-3 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-slate-700 dark:text-slate-300" />
          <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Connecting to room {onlineState.code}…
          </div>
          <button
            type="button"
            onClick={onLeaveRoom}
            className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      {onlineState.status === 'disconnected' && (
        <div className="space-y-3 text-center">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Opponent disconnected from room {onlineState.code}.
          </p>
          <button
            type="button"
            onClick={onLeaveRoom}
            className="w-full rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 py-2 text-xs font-bold text-white dark:text-slate-950 transition cursor-pointer"
          >
            Back to Lobby
          </button>
        </div>
      )}
    </div>
  );
}
