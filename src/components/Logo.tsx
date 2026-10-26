/** Placeholder logo. Replace with the final vector files when they arrive. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="9" fill="var(--eir-primary)" />
      <path d="M9 22V10h13M9 16h9M9 22h13" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="24" cy="9" r="2.5" fill="var(--eir-accent)" />
    </svg>
  );
}

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark className="size-8" />
      <span
        className={`font-display text-lg font-extrabold tracking-wide ${onDark ? "text-on-deep" : "text-deep"}`}
        translate="no"
      >
        EIRWAY
      </span>
    </span>
  );
}
