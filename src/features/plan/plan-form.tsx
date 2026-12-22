"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarBlank, Compass, MapPin, NavigationArrow, Users, Wallet } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n/dictionary";
import { addDays, cn, dhakaToday } from "@/lib/utils";
import { useDestinations, useDistricts } from "../queries";

export const PREFS = ["beach", "hill", "food", "family", "budget"] as const;

export interface PlanQuery {
  origin: string;
  destination: string;
  start: string;
  end: string;
  travellers: number;
  budget: number;
  prefs: string[];
}

export const defaultBudget = (travellers: number) => travellers * 12000;

export const planHref = (q: PlanQuery) =>
  `/plan?${new URLSearchParams({ origin: q.origin, destination: q.destination, start: q.start, end: q.end, travellers: String(q.travellers), budget: String(q.budget), ...(q.prefs.length ? { prefs: q.prefs.join(",") } : {}) })}`;

export const readPlanQuery = (p: URLSearchParams): PlanQuery | null => {
  // only the destination is required: the map and destination pages link with just that
  const destination = p.get("destination");
  if (!destination) return null;
  const origin = p.get("origin") || "dhaka";
  const start = p.get("start") || addDays(dhakaToday(), 2);
  const end = p.get("end") && p.get("end")! > start ? p.get("end")! : addDays(start, 3);
  const travellers = Math.min(20, Math.max(1, Number(p.get("travellers")) || 2));
  return { origin, destination, start, end, travellers, budget: Math.max(1000, Number(p.get("budget")) || defaultBudget(travellers)), prefs: (p.get("prefs") ?? "").split(",").filter(Boolean) };
};

const box = "flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-3 transition-colors duration-300 hover:bg-surface-2 focus-within:bg-surface-2";
const control = "w-full min-w-0 appearance-none truncate bg-transparent title-3 text-ink focus:outline-none";

/** Where, when and how many. `full` adds budget and likes for the planner page. */
export function PlanForm({ initial, full, onSubmit, className }: { initial?: PlanQuery | null; full?: boolean; onSubmit?: (q: PlanQuery) => void; className?: string }) {
  const { t, l, num } = useI18n();
  const router = useRouter();
  const { data: districts = [] } = useDistricts();
  const destinations = useDestinations({ limit: 50 });
  const [q, setQ] = useState<PlanQuery>(
    () => initial ?? { origin: "dhaka", destination: "coxs-bazar", start: addDays(dhakaToday(), 2), end: addDays(dhakaToday(), 5), travellers: 2, budget: defaultBudget(2), prefs: [] },
  );
  const [budgetTouched, setBudgetTouched] = useState(!!initial);
  const origins = [...districts].sort((a, b) => l(a.name).localeCompare(l(b.name)));
  const places = [...(destinations.data?.data ?? [])].sort((a, b) => l(a.name).localeCompare(l(b.name)));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit) onSubmit(q);
    else router.push(planHref(q));
  };

  return (
    <form onSubmit={submit} className={cn("card flex flex-col gap-2 p-2 text-left", className)} aria-label={t("plan.title")}>
      <div className="flex flex-col gap-1 lg:flex-row lg:items-center">
        <label className={box}>
          <NavigationArrow className="size-5 shrink-0 text-bus" weight="duotone" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="caption-4 text-subtle">{t("plan.origin")}</span>
            <select value={q.origin} onChange={(e) => setQ({ ...q, origin: e.target.value })} className={control}>
              {!origins.length && <option value={q.origin}>{q.origin}</option>}
              {origins.map((d) => <option key={d.slug} value={d.slug}>{l(d.name)}</option>)}
            </select>
          </span>
        </label>
        <label className={box}>
          <MapPin className="size-5 shrink-0 text-food" weight="duotone" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="caption-4 text-subtle">{t("plan.destination")}</span>
            <select value={q.destination} onChange={(e) => setQ({ ...q, destination: e.target.value })} className={control}>
              {!places.length && <option value={q.destination}>{q.destination}</option>}
              {places.map((d) => <option key={d.slug} value={d.slug}>{l(d.name)}</option>)}
            </select>
          </span>
        </label>
        <span className="hidden h-10 w-px bg-line lg:block" aria-hidden />
        <label className={box}>
          <CalendarBlank className="size-5 shrink-0 text-place" weight="duotone" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="caption-4 text-subtle">{t("plan.start")}</span>
            <input type="date" value={q.start} min={dhakaToday()} onChange={(e) => setQ({ ...q, start: e.target.value, end: e.target.value >= q.end ? addDays(e.target.value, 2) : q.end })} className={control} />
          </span>
        </label>
        <label className={box}>
          <CalendarBlank className="size-5 shrink-0 text-stay" weight="duotone" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="caption-4 text-subtle">{t("plan.end")}</span>
            <input type="date" value={q.end} min={addDays(q.start, 1)} max={addDays(q.start, 14)} onChange={(e) => setQ({ ...q, end: e.target.value })} className={control} />
          </span>
        </label>
        <label className={cn(box, "lg:max-w-36")}>
          <Users className="size-5 shrink-0 text-home" weight="duotone" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="caption-4 text-subtle">{t("plan.travellers")}</span>
            <select
              value={q.travellers}
              onChange={(e) => {
                const travellers = Number(e.target.value);
                setQ({ ...q, travellers, budget: budgetTouched ? q.budget : defaultBudget(travellers) });
              }}
              className={control}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{num(n)}</option>)}
            </select>
          </span>
        </label>
        {!full && <SubmitButton label={t("plan.make")} />}
      </div>
      {full && (
        <div className="flex flex-col gap-2 border-t border-line pt-2 lg:flex-row lg:items-center">
          <label className={cn(box, "lg:max-w-64")}>
            <Wallet className="size-5 shrink-0 text-shop" weight="duotone" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="caption-4 text-subtle">{t("plan.budget")} (৳)</span>
              <input
                type="number"
                inputMode="numeric"
                min={1000}
                step={500}
                value={q.budget}
                onChange={(e) => {
                  setBudgetTouched(true);
                  setQ({ ...q, budget: Number(e.target.value) });
                }}
                className={control}
              />
            </span>
          </label>
          <fieldset className="flex flex-1 flex-wrap items-center gap-2 px-4 py-2">
            <legend className="sr-only">{t("plan.likes")}</legend>
            <span className="caption-4 text-subtle">{t("plan.likes")}</span>
            {PREFS.map((p) => {
              const on = q.prefs.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setQ({ ...q, prefs: on ? q.prefs.filter((x) => x !== p) : [...q.prefs, p] })}
                  className={cn("rounded-full border px-3 py-1.5 button-sm transition-colors duration-300", on ? "border-plan bg-plan/12 text-plan" : "border-line text-muted hover:text-ink")}
                >
                  {t(`plan.pref.${p}` as TKey)}
                </button>
              );
            })}
          </fieldset>
          <SubmitButton label={t("plan.make")} />
        </div>
      )}
    </form>
  );
}

function SubmitButton({ label }: { label: string }) {
  return (
    <button type="submit" className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-ink px-6 button-md text-bg transition-[opacity,transform] duration-300 hover:opacity-90 active:scale-[0.98]">
      <Compass className="size-5" weight="bold" />
      {label}
    </button>
  );
}
