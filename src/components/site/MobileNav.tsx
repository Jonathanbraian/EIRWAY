"use client";

import { useEffect, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { Icon } from "../icons";

export function MobileNav({
  links,
  menuLabel,
  closeLabel,
  navLabel,
}: {
  links: { href: string; label: string }[];
  menuLabel: string;
  closeLabel: string;
  navLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        className="flex size-11 items-center justify-center rounded-md border border-line bg-surface"
      >
        <Icon name={open ? "close" : "menu"} />
        <span className="sr-only">{open ? closeLabel : menuLabel}</span>
      </button>
      {open && (
        <nav
          id="mobile-nav"
          aria-label={navLabel}
          className="absolute inset-x-0 top-full border-b border-line bg-surface px-4 py-3 shadow-md"
        >
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="block rounded-md px-3 py-3 text-base font-medium hover:bg-soft">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
