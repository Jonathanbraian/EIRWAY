/** Circular progress for dark surfaces. The % is also written in text next to it by the caller. */
export function ProgressRing({ percent, label, size = 76 }: { percent: number; label: string; size?: number }) {
  const r = 32;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg viewBox="0 0 76 76" className="size-full -rotate-90" aria-hidden="true" focusable="false">
        <circle cx="38" cy="38" r={r} fill="none" strokeWidth="7" className="stroke-on-deep-muted/30" />
        <circle
          cx="38"
          cy="38"
          r={r}
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - percent / 100)}
          className="stroke-brand transition-[stroke-dashoffset] duration-500"
        />
      </svg>
      <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-base font-bold text-on-deep">
        {percent}%
      </span>
    </div>
  );
}
