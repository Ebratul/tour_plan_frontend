"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, Bed, Bus, CheckCircle, Clock, Path, XCircle } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { ActionCardData } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { tones } from "../ui/misc";

const KIND = { BUS_TICKET: [Bus, "bus"], HOTEL_BOOKING: [Bed, "stay"], TOUR_PLAN: [Path, "plan"] } as const;

/** A booking the assistant prepared. Nothing happens until the traveller presses Confirm. */
export function ActionCard({ card, onChange }: { card: ActionCardData; onChange: (next: ActionCardData) => void }) {
  const { t, l, money, date, time, num } = useI18n();
  const [busy, setBusy] = useState<"confirm" | "cancel" | null>(null);
  const [openedAt] = useState(() => Date.now());
  const [Icon, tone] = KIND[card.kind];
  const s = card.summary;
  const expired = card.status === "PENDING" && new Date(card.expiresAt).getTime() < openedAt;
  const status = (expired ? "EXPIRED" : card.status) as "PENDING" | "CONFIRMED" | "CANCELLED" | "EXPIRED" | "FAILED";

  const rows: [string, string][] =
    s.kind === "BUS_TICKET"
      ? [[t("act.when"), `${date(s.departureAt)} · ${time(s.departureAt)}`], [t("act.bus"), `${s.operator} · ${s.busType.replace("_", " ")}`], [t("act.seats"), s.seats.join(", ")]]
      : s.kind === "HOTEL_BOOKING"
        ? [[t("act.room"), l(s.room)], [t("act.dates"), `${date(s.checkIn, { day: "numeric", month: "short" })} – ${date(s.checkOut, { day: "numeric", month: "short" })} · ${num(s.nights)} ${t("act.nights")}`], [t("act.guests"), `${num(s.guests)} · ${num(s.units)} ${t("act.rooms")}`]]
        : [[t("act.from"), l(s.origin)], [t("act.dates"), `${date(s.startDate, { day: "numeric", month: "short" })} – ${date(s.endDate, { day: "numeric", month: "short" })}`], [t("act.travellers"), num(s.travellers)]];

  const run = async (what: "confirm" | "cancel") => {
    setBusy(what);
    try {
      const { data: next } = await api.patch<{ status: string; href?: string }>(`/chat-actions/${card.id}/${what}`);
      onChange({ ...card, status: next.status, href: next.href });
      if (what === "confirm") toast.success(t(`act.done.${card.kind}`));
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : t("act.failed");
      toast.error(msg);
      if (err instanceof ApiError && err.status === 409) {
        // already settled elsewhere (another tab, a reload): show what really happened
        const fresh = await api.get<{ status: string; href?: string }>(`/chat-actions/${card.id}`).catch(() => null);
        onChange({ ...card, status: fresh?.data.status ?? (err.code === "ACTION_EXPIRED" ? "EXPIRED" : "FAILED"), href: fresh?.data.href });
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className={cn("rounded-2xl border bg-surface p-4 shadow-card", status === "PENDING" ? "border-brand/40" : "border-line")}>
      <div className="flex items-center gap-3">
        <span className={cn("inline-flex size-11 shrink-0 items-center justify-center rounded-xl", tones[tone])}>
          <Icon className="size-5" weight="duotone" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="caption-5 text-subtle">{t(`act.kind.${card.kind}`)}</p>
          <p className="truncate title-4 text-ink">{l(s.title)}</p>
        </div>
        <span className="title-4 text-ink">{money(card.total)}</span>
      </div>

      <dl className="mt-3 grid gap-1.5 border-t border-line pt-3">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 caption-3">
            <dt className="text-subtle">{k}</dt>
            <dd className="truncate text-right text-ink">{v}</dd>
          </div>
        ))}
      </dl>

      {status === "PENDING" ? (
        <div className="mt-4 flex gap-2">
          <Button size="sm" className="flex-1" loading={busy === "confirm"} disabled={!!busy} onClick={() => run("confirm")} icon={<CheckCircle className="size-4" weight="bold" />}>
            {t("act.confirm")}
          </Button>
          <Button size="sm" variant="ghost" loading={busy === "cancel"} disabled={!!busy} onClick={() => run("cancel")}>
            {t("act.cancel")}
          </Button>
        </div>
      ) : (
        <div className={cn("mt-4 flex items-center gap-2 rounded-xl px-3 py-2 caption-3", status === "CONFIRMED" ? "bg-success/10 text-success" : "bg-surface-2 text-muted")}>
          {status === "CONFIRMED" ? <CheckCircle className="size-4" weight="fill" /> : status === "EXPIRED" ? <Clock className="size-4" /> : <XCircle className="size-4" />}
          <span className="flex-1">{t(`act.status.${status}`)}</span>
          {status === "CONFIRMED" && card.href && (
            <Link href={card.href} className="inline-flex items-center gap-1 font-medium hover:underline">
              {t("act.view")} <ArrowRight className="size-3.5" />
            </Link>
          )}
        </div>
      )}
      {status === "PENDING" && <p className="mt-2 caption-5 text-subtle">{t("act.note")}</p>}
    </div>
  );
}
