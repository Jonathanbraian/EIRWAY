import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Icon } from "../icons";

/** Bell (no function yet) and the user's initials, which lead to My Account. */
export function AppHeaderActions({ initials }: { initials: string }) {
  const t = useTranslations("nav");
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label={t("notifications")}
        className="flex size-11 items-center justify-center rounded-full text-ink hover:bg-soft"
      >
        <Icon name="bell" className="size-6" />
      </button>
      <Link
        href="/app/account"
        aria-label={t("account")}
        className="flex size-11 items-center justify-center rounded-full bg-deep text-sm font-bold text-on-deep"
      >
        <span aria-hidden="true">{initials}</span>
      </Link>
    </div>
  );
}
