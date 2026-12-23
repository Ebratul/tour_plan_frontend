"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowsDownUp, Bus, Car, Ruler, MapPinLine } from "@phosphor-icons/react";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader, Skeleton } from "@/components/ui/misc";
import { MapView, type MapPoint } from "@/components/map";
import { PlacePicker } from "./place-picker";
import type { DistancePlace, DistanceResult } from "./types";

const FROM_COLOR = "#0e7c86";
const TO_COLOR = "#f2784b";

export function DistanceView() {
  const { t, l, num, money } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  // The URL holds the two places, so a result can be shared or bookmarked.
  const from = params.get("from") ?? "district:dhaka";
  const to = params.get("to");

  const places = useQuery({ queryKey: ["distance-places"], queryFn: async () => (await api.get<DistancePlace[]>("/distance/places")).data, staleTime: 3600_000 });
  const result = useQuery({
    queryKey: ["distance", from, to],
    queryFn: async () => (await api.get<DistanceResult>("/distance", { from, to: to! })).data,
    enabled: !!from && !!to && from !== to,
  });

  const set = (next: { from?: string | null; to?: string | null }) => {
    const q = new URLSearchParams();
    const f = next.from === undefined ? from : next.from;
    const tt = next.to === undefined ? to : next.to;
    if (f) q.set("from", f);
    if (tt) q.set("to", tt);
    router.replace(`${pathname}?${q.toString()}`, { scroll: false });
  };

  const d = result.data;
  const points: MapPoint[] = useMemo(
    () => (d ? [
      { id: "from", lat: d.from.lat, lng: d.from.lng, label: l(d.from.name), color: FROM_COLOR },
      { id: "to", lat: d.to.lat, lng: d.to.lng, label: l(d.to.name), color: TO_COLOR },
    ] : []),
    [d, l],
  );
  const hours = (min: number) => t("distance.hm", { h: num(Math.floor(min / 60)), m: num(min % 60) });

  return (
    <div className="container-page flex flex-col gap-8 pb-16">
      <PageHeader title={t("distance.title")} subtitle={t("distance.subtitle")} tone="plan" icon={<Ruler className="size-7" weight="duotone" />} />

      <div className="grid items-start gap-6 lg:grid-cols-[400px_1fr]">
        <section className="card flex flex-col gap-4 p-5">
          {places.data ? (
            <>
              <PlacePicker label={t("common.from")} places={places.data} value={from} onChange={(k) => set({ from: k })} accent={FROM_COLOR} />
              <button
                type="button"
                onClick={() => set({ from: to, to: from })}
                aria-label={t("bus.swap")}
                title={t("bus.swap")}
                disabled={!to}
                className="mx-auto grid size-11 place-items-center rounded-full border border-line bg-surface text-muted transition-transform duration-500 ease-out-soft hover:rotate-180 hover:text-ink disabled:opacity-40"
              >
                <ArrowsDownUp className="size-5" />
              </button>
              <PlacePicker label={t("common.to")} places={places.data} value={to} onChange={(k) => set({ to: k })} accent={TO_COLOR} />
            </>
          ) : (
            <Skeleton className="h-52" />
          )}
        </section>

        <div className="flex flex-col gap-6">
          {!to && (
            <div className="card flex items-center gap-4 p-6">
              <MapPinLine className="size-9 shrink-0 text-plan" weight="duotone" />
              <p className="title-3 text-ink">{t("distance.pickTo")}</p>
            </div>
          )}
          {to && result.isLoading && <Skeleton className="h-40 rounded-3xl" />}
          {result.isError && <p className="card p-6 body-2 text-danger">{(result.error as Error).message}</p>}

          {d && (
            <motion.div key={`${d.from.key}|${d.to.key}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="flex flex-col gap-6">
              <section className="card flex flex-col gap-5 p-6" aria-live="polite">
                <p className="flex flex-wrap items-center gap-2 title-4 text-muted">
                  <span style={{ color: FROM_COLOR }}>{l(d.from.name)}</span>
                  <span aria-hidden>→</span>
                  <span style={{ color: TO_COLOR }}>{l(d.to.name)}</span>
                </p>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Metric icon={<Ruler className="size-6" weight="duotone" />} tone="bg-plan/12 text-plan" value={t("distance.km", { n: num(d.straightKm) })} label={t("distance.straight")} big />
                  <Metric icon={<Car className="size-6" weight="duotone" />} tone="bg-place/12 text-place" value={`≈ ${t("distance.km", { n: num(d.roadKmApprox) })}`} label={t("distance.road")} />
                  <Metric icon={<Car className="size-6" weight="duotone" />} tone="bg-food/12 text-food" value={`≈ ${hours(d.driveMinApprox)}`} label={t("distance.drive")} />
                </div>
                <p className="caption-4 text-subtle">{t("distance.note")}</p>
              </section>

              {d.bus && (
                <section className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-bus/12 text-bus">
                    <Bus className="size-6" weight="duotone" />
                  </span>
                  <div className="flex flex-1 flex-col gap-0.5">
                    <p className="title-3 text-ink">{t("distance.busFrom", { fare: money(d.bus.minFare) })}</p>
                    <p className="caption-2 text-muted">{t("distance.busMeta", { n: num(d.bus.trips), time: hours(d.bus.durationMin) })}</p>
                  </div>
                  <ButtonLink href={`/bus?from=${d.from.district.slug}&to=${d.to.district.slug}`} icon={<Bus className="size-4" />}>
                    {t("distance.findBus")}
                  </ButtonLink>
                </section>
              )}

              <div className="card h-[420px] overflow-hidden p-0">
                <MapView points={points} line />
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

function Metric({ icon, tone, value, label, big }: { icon: React.ReactNode; tone: string; value: string; label: string; big?: boolean }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface-2 p-4">
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}>{icon}</span>
      <span className="flex min-w-0 flex-col">
        <span className={`${big ? "heading-6" : "title-2"} tabular-nums text-ink`}>{value}</span>
        <span className="caption-4 text-subtle">{label}</span>
      </span>
    </div>
  );
}
