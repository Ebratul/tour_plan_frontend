"use client";

import { Compass } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <div className="container-page flex min-h-[80vh] flex-col items-center justify-center gap-6 pt-24 text-center">
      <span className="inline-flex size-16 animate-[spin_12s_linear_infinite] items-center justify-center rounded-3xl bg-place/12 text-place motion-reduce:animate-none">
        <Compass className="size-9" weight="duotone" />
      </span>
      <p className="hero-gradient heading-1">404</p>
      <div className="flex max-w-md flex-col gap-2">
        <h1 className="heading-5 text-ink">{t("notFound.title")}</h1>
        <p className="body-3 text-muted">{t("notFound.body")}</p>
      </div>
      <ButtonLink href="/" size="lg">{t("notFound.home")}</ButtonLink>
    </div>
  );
}
