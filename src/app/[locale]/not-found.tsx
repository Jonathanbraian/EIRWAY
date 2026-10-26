import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Feedback";

export default function NotFound() {
  const t = useTranslations("errors");
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-24">
      <EmptyState icon="compass" title={t("notFoundTitle")} text={t("notFoundText")}>
        <ButtonLink href="/">{t("backHome")}</ButtonLink>
      </EmptyState>
    </main>
  );
}
