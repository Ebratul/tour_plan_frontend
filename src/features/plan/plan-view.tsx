"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bed, Bus, Compass, FloppyDisk, MapTrifold } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { Suggestion, TourPlan } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, Skeleton } from "@/components/ui/misc";
import { QueryError } from "@/components/shared/query-state";
import { BudgetCard, BusOptionCard, DayTimeline, HotelOptionCard } from "./plan-parts";
import { PlanForm, planHref, readPlanQuery, type PlanQuery } from "./plan-form";

const body = (q: PlanQuery) => ({ origin: q.origin, destination: q.destination, startDate: q.start, endDate: q.end, travellers: q.travellers, budget: q.budget, preferences: q.prefs });

export function PlanView() {
  const { t } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const query = readPlanQuery(params);
  const key = params.toString();

  return (
    <div className="container-page flex flex-col gap-8 pb-16">
      <PageHeader title={t("plan.title")} subtitle={t("plan.subtitle")} tone="plan" icon={<Compass className="size-7" weight="duotone" />} />
      <PlanForm key={key} full initial={query} onSubmit={(q) => router.replace(planHref(q), { scroll: false })} />
      {query ? (
        <PlanResults key={key} query={query} />
      ) : (
        <EmptyState tone="plan" icon={<MapTrifold className="size-7" weight="duotone" />} title={t("plan.empty")} />
      )}
    </div>
  );
}

function Section({ title, icon, tone, children }: { title: string; icon: React.ReactNode; tone: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="flex items-center gap-2 heading-6 text-ink">
        <span className={tone}>{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function PlanResults({ query }: { query: PlanQuery }) {
  const { t } = useI18n();
  const { user } = useAuth();
  const router = useRouter();
  const [pick, setPick] = useState<{ outboundTripId?: string; returnTripId?: string; roomId?: string }>({});

  const suggestion = useQuery({
    queryKey: ["suggest", query, pick],
    queryFn: async () => (await api.post<Suggestion>("/tour-plans/suggest", { ...body(query), ...pick })).data,
    placeholderData: keepPreviousData,
    retry: false,
  });

  const save = useMutation({
    mutationFn: async () => (await api.post<TourPlan>("/tour-plans", { ...body(query), ...pick })).data,
    onSuccess: (plan) => {
      toast.success(t("plan.saved"));
      router.push(`/trips/${plan.id}`);
    },
    onError: (err) => err instanceof ApiError && toast.error(err.message),
  });

  if (suggestion.isLoading) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-6">
          <Skeleton className="h-56 w-full rounded-3xl" />
          <Skeleton className="h-72 w-full rounded-3xl" />
        </div>
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }
  if (suggestion.error) return <QueryError error={suggestion.error} onRetry={() => suggestion.refetch()} />;
  const s = suggestion.data;
  if (!s) return null;
  const sel = s.selection;
  const firstInBudget = s.hotels.findIndex((h) => h.withinBudget);

  return (
    <div className={`grid items-start gap-6 transition-opacity duration-300 lg:grid-cols-[1fr_340px] ${suggestion.isFetching ? "opacity-60" : ""}`}>
      <div className="flex min-w-0 flex-col gap-10">
        <Section title={t("plan.goBus")} icon={<Bus className="size-6" weight="duotone" />} tone="text-bus">
          {s.outbound.length ? (
            <div role="radiogroup" aria-label={t("plan.goBus")} className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
              {s.outbound.map((o) => (
                <BusOptionCard key={o.tripId} o={o} travellers={s.travellers} selected={sel.outboundTripId === o.tripId} onSelect={() => setPick({ ...pick, outboundTripId: o.tripId })} />
              ))}
            </div>
          ) : (
            <p className="card p-5 body-6 text-muted">{t("plan.noBus")}</p>
          )}
        </Section>

        <Section title={t("plan.stay")} icon={<Bed className="size-6" weight="duotone" />} tone="text-stay">
          {s.hotels.length ? (
            <div role="radiogroup" aria-label={t("plan.stay")} className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
              {s.hotels.map((h, i) => (
                <HotelOptionCard key={h.roomId} h={h} nights={s.nights} best={i === firstInBudget} selected={sel.roomId === h.roomId} onSelect={() => setPick({ ...pick, roomId: h.roomId })} />
              ))}
            </div>
          ) : (
            <p className="card p-5 body-6 text-muted">{t("plan.noHotel")}</p>
          )}
        </Section>

        <Section title={t("plan.backBus")} icon={<Bus className="size-6 -scale-x-100" weight="duotone" />} tone="text-bus">
          {s.inbound.length ? (
            <div role="radiogroup" aria-label={t("plan.backBus")} className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4">
              {s.inbound.map((o) => (
                <BusOptionCard key={o.tripId} o={o} travellers={s.travellers} selected={sel.returnTripId === o.tripId} onSelect={() => setPick({ ...pick, returnTripId: o.tripId })} />
              ))}
            </div>
          ) : (
            <p className="card p-5 body-6 text-muted">{t("plan.noBus")}</p>
          )}
        </Section>

        <Section title={t("plan.days")} icon={<MapTrifold className="size-6" weight="duotone" />} tone="text-place">
          <DayTimeline days={s.itinerary} />
        </Section>
      </div>

      <aside className="lg:sticky lg:top-28">
        <BudgetCard b={s.breakdown}>
          {user ? (
            <Button size="lg" className="w-full" loading={save.isPending} icon={<FloppyDisk className="size-5" />} onClick={() => save.mutate()}>
              {t("plan.save")}
            </Button>
          ) : (
            <Button size="lg" className="w-full" onClick={() => router.push(`/login?next=${encodeURIComponent(planHref(query))}`)}>
              {t("plan.loginToSave")}
            </Button>
          )}
        </BudgetCard>
      </aside>
    </div>
  );
}
