"use client";

import { useId, useMemo, useRef, useState } from "react";
import { MapPin, X } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";
import type { DistancePlace } from "./types";

const KIND_TONE: Record<DistancePlace["kind"], string> = {
  destination: "bg-place/12 text-place",
  attraction: "bg-food/12 text-food",
  district: "bg-plan/12 text-plan",
};

/** Searchable place field (combobox). Matches English and Bangla names, and the district. */
export function PlacePicker({ label, places, value, onChange, accent }: { label: string; places: DistancePlace[]; value: string | null; onChange: (key: string | null) => void; accent: string }) {
  const { t, l } = useI18n();
  const id = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const selected = places.find((p) => p.key === value);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const hit = (p: DistancePlace) => !q || [p.name.en, p.name.bn, p.district.name.en, p.district.name.bn].some((s) => s.toLowerCase().includes(q));
    return places.filter(hit).slice(0, 40);
  }, [places, query]);

  const choose = (p: DistancePlace) => {
    onChange(p.key);
    setQuery("");
    setOpen(false);
    input.current?.blur();
  };

  return (
    <div className="relative flex flex-col gap-1.5">
      <label htmlFor={id} className="caption-2 text-muted">
        {label}
      </label>
      <div className="flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-3 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/30">
        <MapPin className="size-5 shrink-0" weight="fill" style={{ color: accent }} aria-hidden />
        <input
          id={id}
          ref={input}
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          autoComplete="off"
          placeholder={selected ? l(selected.name) : t("distance.search")}
          value={open ? query : selected ? l(selected.name) : ""}
          onFocus={() => { setOpen(true); setActive(0); }}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onChange={(e) => { setQuery(e.target.value); setActive(0); setOpen(true); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            else if (e.key === "Enter" && results[active]) { e.preventDefault(); choose(results[active]!); }
            else if (e.key === "Escape") { setOpen(false); input.current?.blur(); }
          }}
          className="h-11 min-w-0 flex-1 bg-transparent body-2 text-ink placeholder:text-subtle"
          style={{ outline: "none" }}
        />
        {selected && (
          <button type="button" aria-label={t("common.clear")} onClick={() => onChange(null)} className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink">
            <X className="size-4" />
          </button>
        )}
      </div>
      {open && (
        <ul id={`${id}-list`} role="listbox" className="absolute top-full z-[500] mt-2 max-h-80 w-full overflow-y-auto rounded-2xl border border-line bg-surface p-1.5 shadow-[0_12px_40px_rgb(0_0_0/0.16)]">
          {results.length === 0 && <li className="px-3 py-3 caption-2 text-muted">{t("distance.noMatch")}</li>}
          {results.map((p, i) => (
            <li
              key={p.key}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => { e.preventDefault(); choose(p); }}
              onMouseEnter={() => setActive(i)}
              className={cn("flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5", i === active && "bg-surface-2")}
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate title-4 text-ink">{l(p.name)}</span>
                {p.kind !== "district" && <span className="truncate caption-4 text-subtle">{l(p.district.name)}</span>}
              </span>
              <span className={cn("shrink-0 rounded-full px-2 py-0.5 caption-5", KIND_TONE[p.kind])}>{t(`distance.kind.${p.kind}` as TKey)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
