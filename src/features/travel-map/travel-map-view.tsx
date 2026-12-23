"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { FeatureCollection, Geometry } from "geojson";
import { Compass, Heart, MapTrifold, Path, SealCheck, X } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n/dictionary";
import type { MapStats, MarkStatus, TravelMark } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { IconButton } from "@/components/ui/button";
import { PageHeader, Skeleton } from "@/components/ui/misc";
import { DistrictMapView, STATUS_COLOR } from "@/components/map";
import { useDestinations, useDistricts } from "../queries";

const STATUSES: { value: MarkStatus; key: TKey; icon: typeof Heart }[] = [
  { value: "VISITED", key: "map.visited", icon: SealCheck },
  { value: "PLANNED", key: "map.planned", icon: Path },
  { value: "WISHLIST", key: "map.wishlist", icon: Heart },
];

type MapData = { marks: TravelMark[]; stats: MapStats };

export function TravelMapView() {
  const { t, l, num } = useI18n();
  const { user, ready } = useAuth();
  const qc = useQueryClient();
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const { data: districts = [] } = useDistricts();
  const destinations = useDestinations({ limit: 50 });
  const geo = useQuery({ queryKey: ["geo-districts"], queryFn: async () => (await fetch("/geo/bd-districts.json")).json() as Promise<FeatureCollection<Geometry, { slug: string }>>, staleTime: Infinity });
  const mine = useQuery({ queryKey: ["travel-map"], queryFn: async () => (await api.get<MapData>("/travel-map/my")).data, enabled: !!user });

  const marks = useMemo(() => Object.fromEntries((mine.data?.marks ?? []).map((m) => [m.district.slug, m.status])) as Record<string, MarkStatus>, [mine.data]);
  const names = useMemo(() => Object.fromEntries(districts.map((d) => [d.slug, l(d.name)])), [districts, l]);
  const district = districts.find((d) => d.slug === selected);
  const destinationHere = destinations.data?.data.find((d) => d.district?.slug === selected);

  const setMark = useMutation({
    mutationFn: ({ slug, status }: { slug: string; status: MarkStatus | null }) => (status ? api.put(`/travel-map/marks/${slug}`, { status }) : api.del(`/travel-map/marks/${slug}`)),
    onSuccess: (_r, { slug, status }) => {
      qc.invalidateQueries({ queryKey: ["travel-map"] });
      if (status) toast.success(t("map.saved", { name: names[slug] ?? slug, status: t(`status.${status}` as TKey) }));
    },
    onError: (err) => err instanceof ApiError && toast.error(err.message),
  });

  const stats = mine.data?.stats;
  const visited = stats?.visited ?? 0;
  const total = stats?.totalDistricts ?? 64;
  const current = selected ? marks[selected] : undefined;

  return (
    <div className="container-page flex flex-col gap-8 pb-16">
      <PageHeader title={t("map.title")} subtitle={t("map.subtitle")} tone="place" icon={<MapTrifold className="size-7" weight="duotone" />} />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card relative h-[560px] overflow-hidden p-0 sm:h-[680px]">
          {geo.data ? (
            <DistrictMapView geo={geo.data} marks={marks} selected={selected} names={names} onSelect={setSelected} />
          ) : (
            <Skeleton className="size-full rounded-none" />
          )}
          <ul className="absolute bottom-3 left-3 z-[400] flex flex-wrap gap-x-4 gap-y-1 rounded-2xl border border-line bg-surface/90 px-3 py-2 backdrop-blur" aria-label={t("map.legend")}>
            {STATUSES.map((s) => (
              <li key={s.value} className="flex items-center gap-1.5 caption-3 text-ink">
                <span className="size-3 rounded-full" style={{ background: STATUS_COLOR[s.value] }} aria-hidden />
                {t(s.key)}
              </li>
            ))}
            <li className="flex items-center gap-1.5 caption-3 text-muted">
              <span className="size-3 rounded-full border border-line bg-surface-2" aria-hidden />
              {t("map.none")}
            </li>
          </ul>
        </div>

        <aside className="flex flex-col gap-6">
          {district && (
            <section className="card flex flex-col gap-4 p-5" aria-live="polite">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="heading-6 text-ink">{l(district.name)}</h2>
                  <p className="caption-4 text-subtle">{district.division}</p>
                </div>
                <IconButton label={t("common.close")} onClick={() => setSelected(null)}>
                  <X className="size-5" />
                </IconButton>
              </div>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t("map.title")}>
                  {STATUSES.map((s) => {
                    const on = current === s.value;
                    return (
                      <button
                        key={s.value}
                        role="radio"
                        aria-checked={on}
                        disabled={setMark.isPending}
                        onClick={() => {
                          // Saving a mark needs an account: guests go to log in and come back here.
                          if (!user) {
                            toast.info(t("map.loginToSave"));
                            router.push("/login?next=/map");
                            return;
                          }
                          setMark.mutate({ slug: district.slug, status: on ? null : s.value });
                        }}
                        className={cn("flex min-h-11 flex-col items-center gap-1 rounded-xl border px-2 py-2.5 caption-3 transition-colors duration-300", on ? "border-transparent text-white" : "border-line text-ink hover:bg-surface-2")}
                        style={on ? { background: STATUS_COLOR[s.value] } : undefined}
                      >
                        <s.icon className="size-5" weight={on ? "fill" : "duotone"} style={on ? undefined : { color: STATUS_COLOR[s.value] }} />
                        {t(s.key)}
                      </button>
                    );
                  })}
                </div>
              {ready && !user && <p className="caption-3 text-subtle">{t("map.loginToSave")}</p>}
              {current && user && (
                <button onClick={() => setMark.mutate({ slug: district.slug, status: null })} className="self-start caption-2 text-muted underline-offset-4 hover:text-ink hover:underline">
                  {t("map.clear")}
                </button>
              )}
              {destinationHere && (
                <ButtonLink href={`/plan?destination=${destinationHere.slug}`} variant="secondary" icon={<Compass className="size-4" />}>
                  {t("map.planHere")}
                </ButtonLink>
              )}
            </section>
          )}

          {ready && !user ? (
            <section className="card flex flex-col items-start gap-4 p-5">
              <p className="title-2 text-ink">{t("map.loginTitle")}</p>
              <ButtonLink href="/login?next=/map">{t("nav.login")}</ButtonLink>
            </section>
          ) : (
            <section className="card flex flex-col gap-5 p-5">
              <div className="flex items-end justify-between gap-3">
                <p className="heading-3 text-ink tabular-nums">
                  {num(visited)}
                  <span className="heading-6 text-subtle">/{num(total)}</span>
                </p>
                <SealCheck className="size-10 text-success" weight="duotone" />
              </div>
              <p className="caption-1 text-muted">{t("map.progress", { n: visited, total })}</p>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full bg-success transition-[width] duration-700 ease-out-soft" style={{ width: `${(visited / total) * 100}%` }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Stat color={STATUS_COLOR.PLANNED} label={t("map.planned")} value={num(stats?.planned ?? 0)} />
                <Stat color={STATUS_COLOR.WISHLIST} label={t("map.wishlist")} value={num(stats?.wishlist ?? 0)} />
              </div>
              {stats && (
                <div className="flex flex-col gap-3 border-t border-line pt-4">
                  <p className="title-4 text-ink">{t("map.byDivision")}</p>
                  <ul className="flex flex-col gap-2.5">
                    {stats.byDivision.map((d) => (
                      <li key={d.division} className="flex flex-col gap-1">
                        <span className="flex justify-between caption-2 text-muted">
                          <span>{d.division}</span>
                          <span className="tabular-nums">{num(d.visited)}/{num(d.total)}</span>
                        </span>
                        <span className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                          <span className="block h-full rounded-full bg-success" style={{ width: `${(d.visited / d.total) * 100}%` }} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

function Stat({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2.5">
      <span className="size-3 rounded-full" style={{ background: color }} aria-hidden />
      <span className="flex flex-col">
        <span className="title-3 tabular-nums text-ink">{value}</span>
        <span className="caption-5 text-subtle">{label}</span>
      </span>
    </div>
  );
}
