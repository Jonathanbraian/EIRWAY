import type { ReactNode } from "react";

export function Container({ children, className = "", narrow = false }: { children: ReactNode; className?: string; narrow?: boolean }) {
  return <div className={`mx-auto w-full px-4 sm:px-6 ${narrow ? "max-w-3xl" : "max-w-6xl"} ${className}`}>{children}</div>;
}

export function Section({ children, className = "", id, tone = "default" }: { children: ReactNode; className?: string; id?: string; tone?: "default" | "white" | "deep" }) {
  const bg = { default: "", white: "bg-surface", deep: "bg-deep text-on-deep" }[tone];
  return (
    <section id={id} className={`py-14 sm:py-20 ${bg} ${className}`}>
      {children}
    </section>
  );
}
