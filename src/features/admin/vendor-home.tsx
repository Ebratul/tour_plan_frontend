"use client";

import Link from "next/link";
import { ArrowRight, Storefront } from "@phosphor-icons/react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";
import { EmptyState, tones } from "@/components/ui/misc";
import { vendorResources } from "../manage/config";
import { ICONS, type IconName } from "../manage/icons";

export function VendorHome() {
  const { user } = useAuth();
  const { t, l } = useI18n();
  if (!user) return null;
  const items = vendorResources(user.role);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="heading-5 text-ink">{t("dash.title")}</h1>
        <p className="caption-2 text-muted">{t(`role.${user.role}` as TKey)} · {t("dash.pendingNote")}</p>
      </div>
      {items.length === 0 ? (
        <EmptyState tone="shop" icon={<Storefront className="size-7" weight="duotone" />} title={t("dash.soon")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
          {items.map((r) => {
            const Icon = ICONS[r.icon as IconName];
            return (
              <Link key={r.slug} href={`/dashboard/${r.slug}`} className="card lift group flex items-center gap-4 p-5">
                <span className={cn("inline-flex size-12 items-center justify-center rounded-2xl", tones[r.tone])}><Icon className="size-6" weight="duotone" /></span>
                <span className="flex-1 title-2 text-ink">{l(r.title)}</span>
                <ArrowRight className="size-4 text-muted transition-transform duration-500 ease-out-soft group-hover:translate-x-1" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
