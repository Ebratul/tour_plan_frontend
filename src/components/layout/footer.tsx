"use client";

import Link from "next/link";
import { Compass } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mt-24 border-t border-line">
      <div className="container-page flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-8 items-center justify-center rounded-xl bg-brand text-white">
            <Compass className="size-5" weight="bold" />
          </span>
          <div>
            <p className="title-4 text-ink">{t("brand.name")}</p>
            <p className="caption-5 text-subtle">{t("footer.made")}</p>
            <p className="caption-5 text-subtle">
              {t("footer.photos")}{" "}
              <a href="https://commons.wikimedia.org" target="_blank" rel="noreferrer" className="underline-offset-2 hover:text-ink hover:underline">Wikimedia Commons</a>
            </p>
          </div>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 caption-1 text-muted" aria-label="Footer">
          <Link href="/destinations" className="hover:text-ink">{t("nav.destinations")}</Link>
          <Link href="/bus" className="hover:text-ink">{t("nav.bus")}</Link>
          <Link href="/hotels" className="hover:text-ink">{t("nav.hotels")}</Link>
          <Link href="/food" className="hover:text-ink">{t("nav.food")}</Link>
          <Link href="/shops" className="hover:text-ink">{t("nav.shops")}</Link>
        </nav>
      </div>
    </footer>
  );
}
