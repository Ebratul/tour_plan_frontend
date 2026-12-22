"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarBlank, Compass, Plus, Users } from "@phosphor-icons/react";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n/dictionary";
import type { TourPlan } from "@/lib/types";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui/misc";
import { CardGridSkeleton } from "@/components/shared/cards";
import { Photo } from "@/components/shared/media";
import { QueryError } from "@/components/shared/query-state";

export const usePlanDates = () => {
  const { date } = useI18n();
  return (p: Pick<TourPlan, "startDate" | "endDate">) =>
    `${date(p.startDate, { day: "numeric", month: "short" })} – ${date(p.endDate, { day: "numeric", month: "short", year: "numeric" })}`;
};

export function TripsView() {
  const { t, l, money } = useI18n();
  const dates = usePlanDates();
  const plans = useQuery({ queryKey: ["tour-plans"], queryFn: () => api.get<TourPlan[]>("/tour-plans/my", { limit: 50 }) });

  return (
    <div className="container-page flex flex-col gap-8 pb-16">
      <PageHeader
        title={t("trips.title")}
        tone="plan"
        icon={<Compass className="size-7" weight="duotone" />}
        action={<ButtonLink href="/plan" icon={<Plus className="size-4" weight="bold" />}>{t("trips.new")}</ButtonLink>}
      />
      {plans.isLoading ? (
        <CardGridSkeleton count={3} />
      ) : plans.error ? (
        <QueryError error={plans.error} onRetry={() => plans.refetch()} />
      ) : !plans.data?.data.length ? (
        <EmptyState tone="plan" icon={<Compass className="size-7" weight="duotone" />} title={t("trips.empty")} action={<ButtonLink href="/plan">{t("plan.make")}</ButtonLink>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {plans.data.data.map((p) => (
            <Link key={p.id} href={`/trips/${p.id}`} className="card lift group flex h-full flex-col p-2">
              <div className="relative">
                <Photo src={p.destination.coverImage} alt={l(p.destination.name)} tone="place" className="aspect-[16/10] w-full" />
                <span className="absolute top-3 left-3">
                  <StatusBadge status={p.status} label={t(`status.${p.status}` as TKey)} />
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-3">
                <h2 className="title-2 text-ink">{p.title}</h2>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 caption-2 text-subtle">
                  <span className="inline-flex items-center gap-1.5"><CalendarBlank className="size-4" />{dates(p)}</span>
                  <span className="inline-flex items-center gap-1.5"><Users className="size-4" />{t("trips.people", { n: p.travellers })}</span>
                </p>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <span className="title-3 text-ink">{money(p.estimatedTotal)}</span>
                  <ArrowRight className="size-4 text-muted transition-transform duration-500 ease-out-soft group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
