import type { ReactNode } from "react";
import { Icon, type IconName } from "../icons";

export function Spinner({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`eir-spinner ${className}`} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`eir-skeleton ${className}`} aria-hidden="true" />;
}

const tones = {
  error: "bg-danger-soft text-danger border-danger/30",
  success: "bg-success-soft text-success border-success/30",
  info: "bg-soft text-deep border-brand/30",
} as const;
const toneIcon: Record<keyof typeof tones, IconName> = { error: "alert", success: "check", info: "clock" };

/** Error and success messages are announced to screen readers (role alert / status). */
export function Alert({ tone = "info", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-md border p-3 text-sm ${tones[tone]}`}
    >
      <Icon name={toneIcon[tone]} className="mt-0.5 size-5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function EmptyState({ icon, title, text, children }: { icon: IconName; title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line bg-surface p-8 text-center">
      <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-soft text-action">
        <Icon name={icon} className="size-6" />
      </span>
      <h2 className="text-lg font-bold">{title}</h2>
      {text && <p className="mx-auto mt-2 max-w-md text-muted">{text}</p>}
      {children && <div className="mt-5 flex justify-center">{children}</div>}
    </div>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "accent" | "success"; children: ReactNode }) {
  const cls = {
    neutral: "bg-soft text-deep",
    accent: "bg-accent text-on-accent",
    success: "bg-success-soft text-success",
  }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{children}</span>;
}
