"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUUpLeft, Bus, CaretDown, CheckCircle, MagnifyingGlass, Ticket } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { BusTicket } from "@/lib/types";
import { addDays, cn, dhakaToday } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Dialog } from "@/components/ui/dialog";
import { Badge, EmptyState, PageHeader, Skeleton } from "@/components/ui/misc";
import { TripSummary } from "@/components/shared/cards";
import { QueryError } from "@/components/shared/query-state";
import { useTrips } from "../queries";
import { BusSearch, type BusQuery } from "./bus-search";
import { TripBooking } from "./trip-booking";

function PnrLookup() {
  const { t, l, date, time } = useI18n();
  const [open, setOpen] = useState(false);
  const [pnr, setPnr] = useState("");
  const [ticket, setTicket] = useState<BusTicket | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const find = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      setTicket((await api.get<BusTicket>(`/bus-tickets/pnr/${pnr.trim().toUpperCase()}`)).data);
    } catch (err) {
      setTicket(null);
      setError(err instanceof ApiError ? err.message : t("common.errorBody"));
    } finally {
      setLoading(false);
    }
  };
  return (
    <>
      <Button variant="secondary" icon={<Ticket className="size-4.5" />} onClick={() => setOpen(true)}>{t("bus.pnrLookup")}</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={t("bus.pnrLookup")} size="sm" closeLabel={t("common.close")}>
        <form onSubmit={find} className="flex items-end gap-2">
          <Input label="PNR" value={pnr} onChange={(e) => setPnr(e.target.value)} placeholder="TP…" className="uppercase" error={error} />
          <Button type="submit" loading={loading} disabled={pnr.trim().length < 4} aria-label={t("common.search")}><MagnifyingGlass className="size-4.5" /></Button>
        </form>
        {ticket && (
          <div className="mt-4 flex flex-col gap-2 rounded-2xl bg-surface-2 p-4">
            <div className="flex items-center justify-between"><p className="title-3 text-ink">{ticket.pnr}</p><Badge tone={ticket.status === "CONFIRMED" ? "success" : "danger"}>{t(`status.${ticket.status}` as never)}</Badge></div>
            <p className="caption-2 text-muted">{l(ticket.trip.fromDistrict.name)} → {l(ticket.trip.toDistrict.name)}</p>
            <p className="caption-2 text-muted">{date(ticket.trip.departureAt)} · {time(ticket.trip.departureAt)} · {ticket.trip.bus.operator.name}</p>
            <p className="title-4 text-ink">{ticket.seats.join(", ")}</p>
          </div>
        )}
      </Dialog>
    </>
  );
}

export function BusView() {
  const { t, date } = useI18n();
  const params = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState<BusQuery>({ from: params.get("from") ?? "dhaka", to: params.get("to") || "coxs-bazar", date: params.get("date") ?? addDays(dhakaToday(), 1) });
  const [direction, setDirection] = useState<"OUTBOUND" | "RETURN">("OUTBOUND");
  const [outbound, setOutbound] = useState<BusTicket | null>(null);
  const [openTrip, setOpenTrip] = useState<string | null>(null);
  const [returnDate, setReturnDate] = useState("");
  const trips = useTrips({ from: query.from, to: query.to, date: query.date }, !!query.from && !!query.to);

  const search = (q: BusQuery) => {
    setQuery(q);
    setOpenTrip(null);
    router.replace(`/bus?from=${q.from}&to=${q.to}&date=${q.date}`, { scroll: false });
  };

  const onBooked = (ticket: BusTicket) => {
    setOpenTrip(null);
    if (direction === "OUTBOUND") {
      setOutbound(ticket);
      setReturnDate(addDays(query.date, 3));
    } else {
      router.push("/account");
    }
  };

  const startReturn = () => {
    if (!outbound) return;
    setDirection("RETURN");
    search({ from: query.to, to: query.from, date: returnDate || addDays(query.date, 3) });
  };

  return (
    <div className="container-page">
      <PageHeader title={t("bus.title")} subtitle={t("bus.subtitle")} tone="bus" icon={<Bus className="size-7" weight="duotone" />} action={<PnrLookup />} />

      <BusSearch key={`${query.from}-${query.to}-${query.date}`} initial={query} onSearch={search} />

      {/* Return trip prompt */}
      <AnimatePresence>
        {outbound && direction === "OUTBOUND" && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="mt-6 flex flex-col gap-4 rounded-3xl border border-success/30 bg-success/8 p-5 sm:flex-row sm:items-center">
            <CheckCircle className="size-8 shrink-0 text-success" weight="fill" />
            <div className="flex-1">
              <p className="title-3 text-ink">{t("bus.ticketBooked", { pnr: outbound.pnr })}</p>
              <p className="caption-2 text-muted">{outbound.seats.join(", ")} · {date(query.date)}</p>
            </div>
            <div className="flex items-end gap-2">
              <Input label={t("bus.return")} type="date" min={query.date} value={returnDate} onChange={(e) => setReturnDate(e.target.value)} />
              <Button icon={<ArrowUUpLeft className="size-4.5" weight="bold" />} onClick={startReturn}>{t("bus.bookReturn")}</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="mt-10 flex flex-col gap-4" aria-live="polite">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="heading-6 text-ink">{t("bus.results", { n: trips.data?.meta?.total ?? trips.data?.data.length ?? 0 })}</h2>
          <Badge tone={direction === "RETURN" ? "food" : "bus"}>{direction === "RETURN" ? t("bus.return") : t("bus.outbound")}</Badge>
          {trips.data && <span className="caption-2 text-subtle">{date(query.date)}</span>}
        </div>

        {trips.isLoading ? (
          Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-28 w-full rounded-3xl" />)
        ) : trips.error ? (
          <QueryError error={trips.error} onRetry={() => trips.refetch()} />
        ) : !trips.data?.data.length ? (
          <EmptyState tone="bus" icon={<Bus className="size-7" weight="duotone" />} title={t("bus.noResults")} action={<Button variant="secondary" onClick={() => search({ ...query, date: addDays(query.date, 1) })}>{date(addDays(query.date, 1))}</Button>} />
        ) : (
          trips.data.data.map((trip) => {
            const isOpen = openTrip === trip.id;
            return (
              <article key={trip.id} className={cn("card flex flex-col gap-4 p-5 transition-shadow duration-500", isOpen && "shadow-lift")}>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <TripSummary trip={trip} />
                  <Button variant={isOpen ? "secondary" : "primary"} disabled={trip.availableSeats === 0} onClick={() => setOpenTrip(isOpen ? null : trip.id)} icon={<CaretDown className={cn("size-4 transition-transform duration-500", isOpen && "rotate-180")} weight="bold" />}>
                    {trip.availableSeats === 0 ? t("common.soldOut") : isOpen ? t("bus.hideSeats") : t("bus.selectSeats")}
                  </Button>
                </div>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                      <TripBooking trip={trip} direction={direction} outboundTicketId={direction === "RETURN" ? outbound?.id : undefined} onBooked={onBooked} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </article>
            );
          })
        )}
        {direction === "RETURN" && (
          <p className="caption-2 text-subtle">
            {t("bus.outbound")}: {outbound?.pnr} · <Link href="/account" className="text-brand hover:underline">{t("nav.myTrips")}</Link>
          </p>
        )}
      </section>
    </div>
  );
}
