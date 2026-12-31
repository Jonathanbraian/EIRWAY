import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Logo } from "../Logo";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { ButtonLink } from "../ui/Button";
import { MobileNav } from "./MobileNav";

export function SiteHeader() {
  const t = useTranslations("nav");
  const links = [
    { href: "/features", label: t("features") },
    { href: "/membership", label: t("membership") },
    { href: "/about", label: t("about") },
    { href: "/contact", label: t("contact") },
  ];
  return (
    <header className="relative z-40 border-b border-line bg-page/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" aria-label={t("homeLabel")} className="shrink-0">
          <span className="sm:hidden">
            <Logo symbol />
          </span>
          <span className="hidden sm:block">
            <Logo />
          </span>
        </Link>
        <nav aria-label={t("mainLabel")} className="hidden md:block">
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="rounded-md px-3 py-2 font-medium hover:bg-soft">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ButtonLink href="/app" className="max-sm:hidden">
            {t("openApp")}
          </ButtonLink>
          <MobileNav
            links={[...links, { href: "/app", label: t("openApp") }]}
            menuLabel={t("menu")}
            closeLabel={t("closeMenu")}
            navLabel={t("mainLabel")}
          />
        </div>
      </div>
    </header>
  );
}
