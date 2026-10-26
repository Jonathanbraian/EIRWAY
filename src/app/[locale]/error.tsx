"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Feedback";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("errors");
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-24">
      <EmptyState icon="alert" title={t("genericTitle")} text={t("genericText")}>
        <Button onClick={reset}>{t("retry")}</Button>
      </EmptyState>
    </main>
  );
}
