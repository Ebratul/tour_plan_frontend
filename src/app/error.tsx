"use client";

import { useEffect } from "react";
import { WarningCircle } from "@phosphor-icons/react";
import { reportError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useI18n();
  useEffect(() => {
    reportError(error.message, { stack: error.stack, context: { digest: error.digest, boundary: "app" } });
  }, [error]);
  return (
    <div className="container-page flex min-h-[70vh] flex-col items-center justify-center gap-6 pt-24 text-center">
      <span className="inline-flex size-16 items-center justify-center rounded-3xl bg-danger/12 text-danger"><WarningCircle className="size-9" weight="duotone" /></span>
      <div className="flex max-w-md flex-col gap-2">
        <h1 className="heading-5 text-ink">{t("common.errorTitle")}</h1>
        <p className="body-3 text-muted">{t("common.errorBody")}</p>
      </div>
      <Button size="lg" onClick={reset}>{t("common.retry")}</Button>
    </div>
  );
}
