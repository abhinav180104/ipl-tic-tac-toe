const LIGHT_BG_TEAMS = new Set(['CSK']);

const STAT_DISPLAY = {
  'stat:4000-runs': { value: '4000+', label: 'IPL RUNS' },
  'stat:2000-runs': { value: '2000+', label: 'IPL RUNS' },
  'stat:500-season': { value: '500+', label: 'RUNS / SSN' },
  'stat:century': { value: '100+', label: 'INNINGS' },
  'stat:2-centuries': { value: '2+', label: 'CENTURIES' },
  'stat:15-fifties': { value: '15+', label: 'FIFTIES' },
  'stat:100-sixes': { value: '100+', label: 'SIXES' },
  'stat:100-wickets': { value: '100+', label: 'WICKETS' },
  'stat:50-wickets': { value: '50+', label: 'WICKETS' },
  'stat:20-wickets-season': { value: '20+', label: 'WKTS / SSN' },
  'stat:100-matches': { value: '100+', label: 'MATCHES' },
  'stat:10-seasons': { value: '10+', label: 'SEASONS' },
  'stat:500r-50w': { value: '500R+50W', label: 'ALL-ROUNDER' },
  'stat:4-franchises': { value: '4+', label: 'FRANCHISES' },
  'stat:ipl-2008': { value: '2008', label: 'IPL ORIGINAL' },
};

export default function CriterionBadge({ criterion, compact = false }) {
  if (!criterion) return null;

  if (criterion.type === 'team') {
    const isLightBg = LIGHT_BG_TEAMS.has(criterion.code);
    return (
      <div className="flex flex-col items-center justify-center gap-1 text-center select-none">
        <div
          className={`flex items-center justify-center rounded-lg font-display font-extrabold tracking-tight border border-black/10 dark:border-white/10 ${
            compact ? 'h-9 w-11 text-xs' : 'h-10 w-12 sm:h-11 sm:w-14 text-sm sm:text-base'
          } ${isLightBg ? 'text-slate-950' : 'text-white'}`}
          style={{ backgroundColor: criterion.primaryColor }}
        >
          {criterion.code}
        </div>
        <div className="flex flex-col items-center leading-tight">
          <span className="hidden sm:block text-[11px] font-semibold text-slate-700 dark:text-slate-300 line-clamp-1 max-w-[116px]">
            {criterion.label}
          </span>
          {criterion.isDefunct && (
            <span className="text-[9px] font-medium text-slate-500 dark:text-slate-400">
              {criterion.years}
            </span>
          )}
        </div>
      </div>
    );
  }

  if (criterion.type === 'country') {
    return (
      <div className="flex flex-col items-center justify-center gap-1 text-center select-none">
        <div
          className={`flex items-center justify-center rounded-lg border border-[#DCDAD2] dark:border-[#2A303A] bg-[#F6F5F0] dark:bg-[#0F1216] ${
            compact ? 'h-9 w-11 text-lg' : 'h-10 w-12 sm:h-11 sm:w-14 text-xl sm:text-2xl'
          }`}
        >
          <span role="img" aria-label={criterion.label}>
            {criterion.flag}
          </span>
        </div>
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-800 dark:text-slate-200 leading-tight">
          {criterion.label}
        </span>
      </div>
    );
  }

  if (criterion.type === 'award') {
    return (
      <div className="flex flex-col items-center justify-center gap-1 text-center select-none">
        <div
          className={`flex items-center justify-center rounded-lg font-display font-extrabold tracking-tight text-white border border-black/10 dark:border-white/10 px-2 ${
            compact ? 'h-9 text-[11px]' : 'h-10 sm:h-11 text-xs sm:text-sm'
          }`}
          style={{ backgroundColor: criterion.primaryColor }}
        >
          {criterion.code}
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 leading-none">
          Winner
        </span>
      </div>
    );
  }

  // Stat milestone — pure editorial typography
  const statInfo = STAT_DISPLAY[criterion.id] || {
    value: criterion.code,
    label: criterion.shortLabel,
  };
  const isLongValue = String(statInfo.value).length >= 6;

  return (
    <div className="flex flex-col items-center justify-center text-center select-none px-1">
      <span
        className={`font-display font-extrabold tracking-tight leading-none text-slate-900 dark:text-white ${
          isLongValue
            ? compact
              ? 'text-sm'
              : 'text-base sm:text-lg'
            : compact
            ? 'text-xl'
            : 'text-2xl sm:text-[26px]'
        }`}
      >
        {statInfo.value}
      </span>
      <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 leading-none">
        {statInfo.label}
      </span>
    </div>
  );
}
