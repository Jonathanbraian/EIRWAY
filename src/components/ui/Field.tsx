import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

const control =
  "min-h-11 w-full rounded-md border border-line bg-surface px-3 py-2 text-base text-ink placeholder:text-muted/70 focus-visible:border-action";

export function Field({
  label,
  hint,
  error,
  id,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({ id, error, hint, ...rest }: InputHTMLAttributes<HTMLInputElement> & { id: string; error?: string; hint?: string }) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return <input id={id} className={control} aria-invalid={!!error} aria-describedby={describedBy} {...rest} />;
}

export function Select({
  id,
  error,
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement> & { id: string; error?: string; children: ReactNode }) {
  return (
    <select id={id} className={control} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...rest}>
      {children}
    </select>
  );
}

export function Checkbox({ id, children, ...rest }: InputHTMLAttributes<HTMLInputElement> & { id: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <input id={id} type="checkbox" className="mt-1 size-5 shrink-0 accent-[var(--eir-primary-strong)]" {...rest} />
      <label htmlFor={id} className="text-sm leading-relaxed">
        {children}
      </label>
    </div>
  );
}
