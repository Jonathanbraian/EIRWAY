import { useTranslations } from "next-intl";
import { FACEBOOK_URL, INSTAGRAM_URL } from "@/lib/config";

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M14.5 21v-8h2.7l.5-3.3h-3.2V7.6c0-.9.4-1.6 1.7-1.6h1.6V3.2C17.1 3.1 16.1 3 15.2 3c-2.7 0-4.4 1.6-4.4 4.5v2.2H8v3.3h2.8V21" />
    </svg>
  );
}

/** Round 44px buttons. `dark` is for the deep green footer, `light` for pages on the light background. */
export function SocialLinks({ tone, className = "" }: { tone: "dark" | "light"; className?: string }) {
  const t = useTranslations("social");
  const style =
    tone === "dark"
      ? "border-on-deep-muted/40 text-on-deep hover:bg-white/10"
      : "border-line text-muted hover:bg-soft hover:text-ink";
  const links = [
    { href: INSTAGRAM_URL, label: t("instagram"), icon: <InstagramIcon /> },
    { href: FACEBOOK_URL, label: t("facebook"), icon: <FacebookIcon /> },
  ].filter((l) => l.href);
  if (links.length === 0) return null;
  return (
    <ul className={`flex items-center gap-3 ${className}`}>
      {links.map((l) => (
        <li key={l.href}>
          <a
            href={l.href}
            target="_blank"
            rel="noopener"
            aria-label={l.label}
            className={`flex size-11 items-center justify-center rounded-full border transition-colors ${style}`}
          >
            {l.icon}
          </a>
        </li>
      ))}
    </ul>
  );
}
