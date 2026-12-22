"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Bed, BowlFood, Bus, CurrencyCircleDollar, HourglassMedium, Pulse, Storefront, Users } from "@phosphor-icons/react";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n/dictionary";
import { IconTile, Skeleton, type Tone } from "@/components/ui/misc";
import { QueryError } from "@/components/shared/query-state";

interface Stats {
  users: { total: number; byRole: Record<string, number> };
  pending: { hotels: number; restaurants: number; homeKitchens: number; busOperators: number; shops: number };
  bookings: { hotel: number; bus: number; food: number; shop: number; today: number };
  revenue: { hotel: number; bus: number; food: number; shop: number };
  errorsLast24h: number;
  daily: { date: string; hotel: number; bus: number; food: number; shop: number }[];
}

const SERIES = [
  { key: "bus", color: "var(--c-bus)", label: "nav.bus" },
  { key: "hotel", color: "var(--c-stay)", label: "nav.hotels" },
  { key: "food", color: "var(--c-food)", label: "nav.food" },
  { key: "shop", color: "var(--c-shop)", label: "nav.shops" },
] as const;

function Kpi({ tone, icon, label, value, href }: { tone: Tone; icon: React.ReactNode; label: string; value: string; href?: string }) {
  const body = (
    <div className="card flex h-full items-center gap-4 p-5">
      <IconTile tone={tone}>{icon}</IconTile>
      <div className="min-w-0">
        <p className="caption-4 text-subtle">{label}</p>
        <p className="heading-5 tabular-nums text-ink">{value}</p>
      </div>
    </div>
  );
  return href ? <Link href={href} className="lift block h-full rounded-3xl">{body}</Link> : body;
}

function ActivityChart({ daily }: { daily: Stats["daily"] }) {
  const { t, date, num } = useI18n();
  const max = Math.max(1, ...daily.map((d) => d.hotel + d.bus + d.food + d.shop));
  const H = 160;
  return (
    <div className="card flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="title-2 text-ink">{t("admin.activity")}</h2>
        <div className="flex gap-4" aria-hidden>
          {SERIES.map((s) => <span key={s.key} className="inline-flex items-center gap-1.5 caption-4 text-muted"><span className="size-2.5 rounded-sm" style={{ background: s.color }} />{t(s.label)}</span>)}
        </div>
      </div>
      <div className="flex h-[180px] items-end gap-1.5" role="img" aria-label={t("admin.activity")}>
        {daily.map((d) => {
          const total = d.hotel + d.bus + d.food + d.shop;
          return (
            <div key={d.date} className="group relative flex h-full flex-1 flex-col justify-end">
              <div className="flex flex-col-reverse overflow-hidden rounded-md" style={{ height: `${(total / max) * H}px`, minHeight: total ? 4 : 2 }}>
                {total === 0 ? <div className="h-0.5 bg-line" /> : SERIES.map((s) => <div key={s.key} style={{ height: `${(d[s.key] / total) * 100}%`, background: s.color }} />)}
              </div>
              <span className="pointer-events-none absolute -top-8 left-1/2 z-10 hidden -translate-x-1/2 rounded-lg bg-ink px-2 py-1 caption-4 whitespace-nowrap text-bg group-hover:block">
                {date(d.date, { day: "numeric", month: "short" })} · {num(total)}
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex justify-between caption-5 text-subtle">
        <span>{daily[0] && date(daily[0].date, { day: "numeric", month: "short" })}</span>
        <span>{daily.at(-1) && date(daily.at(-1)!.date, { day: "numeric", month: "short" })}</span>
      </div>
    </div>
  );
}

export function AdminOverview() {
  const { t, money, num } = useI18n();
  const q = useQuery({ queryKey: ["admin-dashboard"], queryFn: async () => (await api.get<Stats>("/admin/dashboard")).data, refetchInterval: 60_000 });
  if (q.isLoading) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-24 rounded-3xl" />)}</div>;
  if (q.error || !q.data) return <QueryError error={q.error} onRetry={() => q.refetch()} />;
  const s = q.data;
  const pending = s.pending.hotels + s.pending.restaurants + s.pending.homeKitchens + s.pending.busOperators + s.pending.shops;
  const revenue = s.revenue.hotel + s.revenue.bus + s.revenue.food + s.revenue.shop;
  return (
    <div className="flex flex-col gap-6">
      <h1 className="heading-5 text-ink">{t("admin.overview")}</h1>
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
        <Kpi tone="plan" icon={<Users className="size-6" weight="duotone" />} label={t("admin.users")} value={num(s.users.total)} href="/admin/users" />
        <Kpi tone="brand" icon={<Bus className="size-6" weight="duotone" />} label={t("admin.bookingsToday")} value={num(s.bookings.today)} />
        <Kpi tone="shop" icon={<CurrencyCircleDollar className="size-6" weight="duotone" />} label={t("admin.revenue")} value={money(revenue)} />
        <Kpi tone="warning" icon={<HourglassMedium className="size-6" weight="duotone" />} label={t("admin.pending")} value={num(pending)} href="/admin/hotels" />
        <Kpi tone={s.errorsLast24h ? "danger" : "success"} icon={<Pulse className="size-6" weight="duotone" />} label={t("admin.errors")} value={num(s.errorsLast24h)} href="/admin/logs" />
        <div className="card grid grid-cols-4 divide-x divide-line p-0">
          {[
            { icon: Bus, tone: "text-bus", v: s.bookings.bus, href: "/admin/bus-tickets" },
            { icon: Bed, tone: "text-stay", v: s.bookings.hotel, href: "/admin/hotel-bookings" },
            { icon: BowlFood, tone: "text-food", v: s.bookings.food, href: "/admin/food-orders" },
            { icon: Storefront, tone: "text-shop", v: s.bookings.shop, href: "/admin/shop-orders" },
          ].map((x) => (
            <Link key={x.href} href={x.href} className="flex flex-col items-center justify-center gap-1 p-4 hover:bg-surface-2/60">
              <x.icon className={`size-5 ${x.tone}`} weight="duotone" />
              <span className="title-2 tabular-nums text-ink">{num(x.v)}</span>
            </Link>
          ))}
        </div>
      </div>
      <ActivityChart daily={s.daily} />
      <div className="card grid gap-4 p-5 sm:grid-cols-3 xl:grid-cols-6">
        {Object.entries(s.users.byRole).map(([role, n]) => (
          <div key={role} className="flex flex-col gap-0.5">
            <span className="caption-4 text-subtle">{t(`role.${role}` as TKey)}</span>
            <span className="title-2 tabular-nums text-ink">{num(n)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
