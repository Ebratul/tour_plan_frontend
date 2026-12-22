"use client";

import { WarningCircle } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { Button } from "../ui/button";
import { EmptyState } from "../ui/misc";

export function QueryError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { t } = useI18n();
  return (
    <EmptyState
      tone="danger"
      icon={<WarningCircle className="size-7" weight="duotone" />}
      title={t("common.errorTitle")}
      body={error instanceof Error ? error.message : t("common.errorBody")}
      action={onRetry && <Button variant="secondary" onClick={onRetry}>{t("common.retry")}</Button>}
    />
  );
}
