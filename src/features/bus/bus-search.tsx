"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowsLeftRight, CalendarBlank, MagnifyingGlass, MapPin, NavigationArrow } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { addDays, cn, dhakaToday } from "@/lib/utils";
import { useDistricts } from "../queries";

export interface BusQuery { from: string; to: string; date: string }

const fieldBox = "flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-3 transition-colors duration-300 hover:bg-surface-2 focus-within:bg-surface-2";

export function BusSearch({ initial, onSearch, className }: { initial?: Partial<BusQuery>; onSearch?: (q: BusQuery) => void; className?: string }) {
  const { t, l } = useI18n();
  const router = useRouter();
  const { data: districts = [] } = useDistricts();
  const [q, setQ] = useState<BusQuery>({ from: initial?.from ?? "dhaka", to: initial?.to ?? "coxs-bazar", date: initial?.date ?? addDays(dhakaToday(), 1) });
  const options = [...districts].sort((a, b) => l(a.name).localeCompare(l(b.name)));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) onSearch(q);
    else router.push(`/bus?from=${q.from}&to=${q.to}&date=${q.date}`);
  };

  const select = (key: "from" | "to", icon: React.ReactNode, label: string) => (
    <label className={fieldBox}>
      {icon}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="caption-4 text-subtle">{label}</span>
        <select value={q[key]} onChange={(e) => setQ({ ...q, [key]: e.target.value })} className="w-full min-w-0 appearance-none truncate bg-transparent title-3 text-ink focus:outline-none">
          {options.length === 0 && <option value={q[key]}>{q[key]}</option>}
          {options.map((d) => (
            <option key={d.slug} value={d.slug}>
              {l(d.name)}
            </option>
          ))}
        </select>
      </span>
    </label>
  );

  return (
    <form onSubmit={submit} className={cn("card flex flex-col gap-1 p-2 text-left md:flex-row md:items-center", className)} role="search" aria-label={t("bus.title")}>
      {select("from", <NavigationArrow className="size-5 shrink-0 text-bus" weight="duotone" />, t("common.from"))}
      <button type="button" onClick={() => setQ({ ...q, from: q.to, to: q.from })} aria-label={t("bus.swap")} title={t("bus.swap")} className="mx-auto inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted transition-transform duration-500 ease-out-soft hover:rotate-180 hover:text-ink">
        <ArrowsLeftRight className="size-4 rotate-90 md:rotate-0" weight="bold" />
      </button>
      {select("to", <MapPin className="size-5 shrink-0 text-food" weight="duotone" />, t("common.to"))}
      <span className="hidden h-10 w-px bg-line md:block" aria-hidden />
      <label className={fieldBox}>
        <CalendarBlank className="size-5 shrink-0 text-place" weight="duotone" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="caption-4 text-subtle">{t("common.date")}</span>
          <input type="date" value={q.date} min={dhakaToday()} onChange={(e) => setQ({ ...q, date: e.target.value })} className="w-full bg-transparent title-3 text-ink focus:outline-none" />
        </span>
      </label>
      <button type="submit" className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-ink px-6 button-md text-bg transition-[opacity,transform] duration-300 hover:opacity-90 active:scale-[0.98]">
        <MagnifyingGlass className="size-5" weight="bold" />
        {t("bus.searchCta")}
      </button>
    </form>
  );
}
