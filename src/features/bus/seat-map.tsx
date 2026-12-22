"use client";

import { SteeringWheel } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export interface SeatState { seatNo: string; booked: boolean }

export function SeatMap({ layout, selected, onToggle, max }: { layout: SeatState[][]; selected: string[]; onToggle: (seat: string) => void; max: number }) {
  const { t } = useI18n();
  const perRow = layout[0]?.length ?? 4;
  const aisleAfter = Math.floor(perRow / 2);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-4 caption-4 text-muted">
        <span className="inline-flex items-center gap-2"><span className="size-4 rounded-md border border-line bg-surface" />{t("bus.available")}</span>
        <span className="inline-flex items-center gap-2"><span className="size-4 rounded-md bg-bus" />{t("bus.selected")}</span>
        <span className="inline-flex items-center gap-2"><span className="size-4 rounded-md bg-line" />{t("bus.booked")}</span>
      </div>
      <div className="mx-auto w-fit rounded-[2rem] border border-line bg-surface-2 p-4">
        <div className="mb-3 flex justify-end pr-1 text-subtle" aria-label={t("bus.driver")}>
          <SteeringWheel className="size-7" weight="duotone" />
        </div>
        <div className="flex flex-col gap-2" role="group" aria-label={t("bus.selectSeats")}>
          {layout.map((row, r) => (
            <div key={r} className="flex gap-2">
              {row.map((s, i) => {
                const isSel = selected.includes(s.seatNo);
                const full = !isSel && selected.length >= max;
                return (
                  <span key={s.seatNo} className={cn("flex", i === aisleAfter - 1 && perRow > 2 ? "mr-6" : "")}>
                    <button
                      type="button"
                      disabled={s.booked || full}
                      aria-pressed={isSel}
                      aria-label={`${s.seatNo} ${s.booked ? t("bus.booked") : isSel ? t("bus.selected") : t("bus.available")}`}
                      onClick={() => onToggle(s.seatNo)}
                      className={cn(
                        "inline-flex size-11 items-center justify-center rounded-xl caption-3 transition-[transform,background-color,color] duration-300 ease-out-soft",
                        s.booked ? "cursor-not-allowed bg-line text-subtle" : isSel ? "scale-105 bg-bus text-white shadow-card" : "border border-line bg-surface text-ink hover:border-bus hover:text-bus",
                        full && !s.booked ? "opacity-50" : "",
                      )}
                    >
                      {s.seatNo}
                    </button>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
