"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Icon, type IconName } from "../icons";

const ITEMS: { href: string; key: string; icon: IconName }[] = [
  { href: "/app", key: "home", icon: "home" },
  { href: "/app/explore", key: "explore", icon: "compass" },
  { href: "/app/journey", key: "journey", icon: "route" },
  { href: "/app/ai", key: "ai", icon: "sparkles" },
  { href: "/app/account", key: "profile", icon: "user" },
];

function useItems(restricted: boolean) {
  return restricted ? ITEMS.filter((i) => i.key === "profile") : ITEMS;
}

function isActive(pathname: string, href: string) {
  return href === "/app" ? pathname === "/app" : pathname.startsWith(href);
}

/** Bottom navigation on phones. */
export function BottomNav({ restricted = false }: { restricted?: boolean }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const items = useItems(restricted);
  return (
    <nav aria-label={t("appLabel")} className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface md:hidden">
      <ul className="mx-auto flex max-w-xl">
        {items.map((i) => {
          const active = isActive(pathname, i.href);
          return (
            <li key={i.href} className="flex-1">
              <Link
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-xs font-semibold ${active ? "text-action" : "text-muted"}`}
              >
                <Icon name={i.icon} className="size-6" />
                {t(i.key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The same destinations in the header on wider screens. */
export function TopNav({ restricted = false }: { restricted?: boolean }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const items = useItems(restricted);
  return (
    <nav aria-label={t("appLabel")} className="hidden md:block">
      <ul className="flex items-center gap-1">
        {items.map((i) => {
          const active = isActive(pathname, i.href);
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-md px-3 py-2 font-semibold ${active ? "bg-soft text-action" : "hover:bg-soft"}`}
              >
                {t(i.key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
