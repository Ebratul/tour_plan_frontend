"use client";

import Link from "next/link";
import { ArrowRight, Bed, Bus, CheckCircle, ForkKnife, MapPinArea, SunHorizon } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n/dictionary";
import type { Breakdown, BusOption, HotelOption, ItemType, ItineraryDay } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge, Rating, tones, type Tone } from "@/components/ui/misc";
import { Photo } from "@/components/shared/media";

/** Selectable option card: a radio button styled as a card. */
function OptionShell({ selected, onSelect, tone, label, children }: { selected: boolean; onSelect?: () => void; tone: "bus" | "stay"; label: string; children: React.ReactNode }) {
  const ring = tone === "bus" ? "ring-bus" : "ring-stay";
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={label}
      onClick={onSelect}
      disabled={!onSelect}
      className={cn(
        "card relative flex h-full w-full flex-col gap-4 p-5 sm:p-6 text-left transition-[box-shadow,transform] duration-300 ease-out-soft enabled:hover:-translate-y-0.5 enabled:hover:shadow-lift",
        selected && `ring-2 ${ring}`,
      )}
    >
      {children}
      {selected && <CheckCircle className={cn("absolute top-4 right-4 size-6", tone === "bus" ? "text-bus" : "text-stay")} weight="fill" />}
    </button>
  );
}

export function BusOptionCard({ o, selected, onSelect, travellers }: { o: BusOption; selected: boolean; onSelect?: () => void; travellers: number }) {
  const { t, money, date, time } = useI18n();
  return (
    <OptionShell selected={selected} onSelect={onSelect} tone="bus" label={`${o.operator} ${time(o.departureAt)}`}>
      <div className="flex items-center gap-3 pr-8">
        <span className={cn("inline-flex size-11 items-center justify-center rounded-xl", tones.bus)}>
          <Bus className="size-6" weight="duotone" />
        </span>
        <span className="min-w-0">
          <span className="block truncate title-3 text-ink">{o.operator}</span>
          <span className="caption-5 text-subtle">{o.busType.replace("_", " ")}</span>
        </span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="title-1 text-ink">{time(o.departureAt)}</span>
        <ArrowRight className="size-4 text-subtle" />
        <span className="title-2 text-muted">{time(o.arrivalAt)}</span>
      </div>
      <p className="caption-5 text-subtle">{date(o.departureAt, { weekday: "short", day: "numeric", month: "short" })} · {o.boardingPoint}</p>
      <div className="mt-auto flex items-end justify-between gap-2 border-t border-line pt-3">
        <span className="caption-5 text-subtle">{t("plan.seatsLeft", { n: o.availableSeats })}</span>
        <span className="text-right">
          <span className="block title-2 text-ink">{money(o.total)}</span>
          <span className="caption-5 text-subtle">{t("plan.forAll", { n: travellers })}</span>
        </span>
      </div>
    </OptionShell>
  );
}

export function HotelOptionCard({ h, selected, onSelect, nights, best }: { h: HotelOption; selected: boolean; onSelect?: () => void; nights: number; best?: boolean }) {
  const { t, l, money } = useI18n();
  return (
    <OptionShell selected={selected} onSelect={onSelect} tone="stay" label={l(h.name)}>
      <Photo src={h.image} alt={l(h.name)} tone="stay" className="aspect-[16/10] w-full" rounded="rounded-xl" />
      <div className="flex flex-wrap items-center gap-2">
        {best && <Badge tone="success">{t("plan.bestValue")}</Badge>}
        {!h.withinBudget && <Badge tone="warning">{t("plan.overStay")}</Badge>}
        <Rating value={h.rating} />
      </div>
      <div className="min-w-0">
        <p className="truncate title-3 text-ink">{l(h.name)}</p>
        <p className="truncate caption-5 text-subtle">{l(h.roomTitle)} · {t("plan.rooms", { n: h.units, nights })}</p>
      </div>
      <div className="mt-auto flex items-end justify-between border-t border-line pt-3">
        <span className="caption-5 text-subtle">{money(h.pricePerNight)} {t("common.perNight")}</span>
        <span className="title-2 text-ink">{money(h.stayCost)}</span>
      </div>
    </OptionShell>
  );
}

const itemStyle: Record<ItemType, { icon: typeof Bus; tone: Tone }> = {
  TRANSPORT: { icon: Bus, tone: "bus" },
  STAY: { icon: Bed, tone: "stay" },
  ATTRACTION: { icon: MapPinArea, tone: "place" },
  MEAL: { icon: ForkKnife, tone: "food" },
  FREE: { icon: SunHorizon, tone: "home" },
};

export function DayTimeline({ days }: { days: ItineraryDay[] }) {
  const { t, l, money, date } = useI18n();
  return (
    <ol className="grid gap-4 sm:gap-6 md:grid-cols-2">
      {days.map((d) => (
        <li key={d.day} className="card flex flex-col gap-4 p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="title-2 text-ink">{t("plan.day", { n: d.day })}</h3>
            <span className="caption-4 text-subtle">{date(`${d.date}T06:00:00Z`, { weekday: "short", day: "numeric", month: "short" })}</span>
          </div>
          <ol className="relative flex flex-col gap-3 before:absolute before:top-2 before:bottom-2 before:left-[17px] before:w-px before:bg-line">
            {d.items.map((it, i) => {
              const s = itemStyle[it.type];
              const body = (
                <>
                  <span className={cn("relative z-10 inline-flex size-9 shrink-0 items-center justify-center rounded-xl", tones[s.tone])}>
                    <s.icon className="size-4.5" weight="duotone" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="flex items-baseline gap-2">
                      <span className="caption-3 tabular-nums text-subtle">{it.time}</span>
                      <span className="truncate title-4 text-ink">{l(it.title)}</span>
                    </span>
                    {it.note && <span className="truncate caption-5 text-subtle">{l(it.note)}</span>}
                  </span>
                  {it.cost > 0 && <span className="caption-3 text-muted">{money(it.cost)}</span>}
                </>
              );
              return (
                <li key={i}>
                  {it.href ? (
                    <Link href={it.href} className="flex items-center gap-3 rounded-xl transition-colors duration-300 hover:bg-surface-2" aria-label={`${t(`plan.type.${it.type}` as TKey)}: ${l(it.title)}`}>
                      {body}
                    </Link>
                  ) : (
                    <div className="flex items-center gap-3">{body}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </li>
      ))}
    </ol>
  );
}

const SEGMENTS: { key: keyof Breakdown; label: TKey; color: string }[] = [
  { key: "transport", label: "plan.transport", color: "bg-bus" },
  { key: "stay", label: "plan.stayCost", color: "bg-stay" },
  { key: "food", label: "plan.food", color: "bg-food" },
  { key: "activities", label: "plan.activities", color: "bg-place" },
  { key: "buffer", label: "plan.buffer", color: "bg-subtle" },
];

/** Stacked bar of where the money goes, with the budget as a marker. */
export function BudgetCard({ b, children }: { b: Breakdown; children?: React.ReactNode }) {
  const { t, money } = useI18n();
  const scale = Math.max(b.budget, b.total) || 1;
  return (
    <section className="card flex flex-col gap-5 p-5" aria-labelledby="budget-title">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="budget-title" className="title-2 text-ink">{t("plan.budgetTitle")}</h2>
        <span className="caption-4 text-subtle">{money(b.budget)}</span>
      </div>
      <div className="relative">
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${t("plan.estimate")} ${money(b.total)}`}>
          {SEGMENTS.map((s) => {
            const v = b[s.key] as number;
            return v > 0 ? <span key={s.key} className={cn("h-full", s.color)} style={{ width: `${(v / scale) * 100}%` }} /> : null;
          })}
        </div>
        {b.total > b.budget && <span className="absolute -top-1 h-5 w-0.5 rounded bg-ink" style={{ left: `${(b.budget / scale) * 100}%` }} aria-hidden />}
      </div>
      <dl className="flex flex-col gap-2">
        {SEGMENTS.map((s) => (
          <div key={s.key} className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 caption-1 text-muted">
              <span className={cn("size-2.5 rounded-full", s.color)} aria-hidden />
              {t(s.label)}
            </dt>
            <dd className="caption-3 tabular-nums text-ink">{money(b[s.key] as number)}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-end justify-between gap-3 border-t border-line pt-4">
        <span>
          <span className="block caption-4 text-subtle">{t("plan.estimate")}</span>
          <span className="heading-5 text-ink">{money(b.total)}</span>
        </span>
        <Badge tone={b.overBudget ? "danger" : "success"}>{b.overBudget ? t("plan.over", { amount: money(-b.remaining) }) : t("plan.left", { amount: money(b.remaining) })}</Badge>
      </div>
      {children}
    </section>
  );
}
