import { useTranslations } from "next-intl";
import { NEXYSS_URL } from "@/lib/config";

/** "Developed by Nexyss". The brand name is never translated; the link appears once NEXYSS_URL is set. */
export function NexyssCredit({ tone }: { tone: "dark" | "light" }) {
  const t = useTranslations("credit");
  const name = tone === "dark" ? "font-semibold text-on-deep underline" : "font-semibold text-action";
  return (
    <p className="text-[13px]">
      {t("developedBy")}{" "}
      {NEXYSS_URL ? (
        <a href={NEXYSS_URL} target="_blank" rel="noopener" className={name} translate="no">
          Nexyss
        </a>
      ) : (
        <span className={name} translate="no">
          Nexyss
        </span>
      )}
    </p>
  );
}
