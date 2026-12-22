"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowLeft, Bed, Bus, CalendarBlank, CheckCircle, Flag, MapTrifold, Ticket, Users } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n/dictionary";
import type { BusTrip, TourPlan } from "@/lib/types";
import { cn, dhakaToday } from "@/lib/utils";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton, StatusBadge, tones } from "@/components/ui/misc";
import { Photo } from "@/components/shared/media";
import { QueryError } from "@/components/shared/query-state";
import { TripBooking } from "../bus/trip-booking";
import { BookingDialog } from "../hotels/booking-dialog";
import { BudgetCard, DayTimeline } from "./plan-parts";
import { usePlanDates } from "./trips-view";

type Leg = "OUTBOUND" | "RETURN";

export function TripDetail({ id }: { id: string }) {
  const { t, l } = useI18n();
  const qc = useQueryClient();
  const dates = usePlanDates();
  const [busLeg, setBusLeg] = useState<Leg | null>(null);
  const [roomOpen, setRoomOpen] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const plan = useQuery({ queryKey: ["tour-plan", id], queryFn: async () => (await api.get<TourPlan>(`/tour-plans/${id}`)).data });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["tour-plan", id] });
    qc.invalidateQueries({ queryKey: ["tour-plans"] });
  };

  const complete = useMutation({
    mutationFn: () => api.patch(`/tour-plans/${id}/complete`),
    onSuccess: () => {
      toast.success(t("trips.done"));
      refresh();
      qc.invalidateQueries({ queryKey: ["travel-map"] });
    },
    onError: (err) => err instanceof ApiError && toast.error(err.message),
  });
  const cancel = useMutation({
    mutationFn: () => api.patch(`/tour-plans/${id}/cancel`),
    onSuccess: () => {
      setConfirmCancel(false);
      refresh();
    },
    onError: (err) => err instanceof ApiError && toast.error(err.message),
  });

  if (plan.isLoading)
    return (
      <div className="container-page flex flex-col gap-6 pt-32 pb-16">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-48 w-full rounded-3xl" />
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  if (plan.error || !plan.data) return <div className="container-page pt-32"><QueryError error={plan.error} onRetry={() => plan.refetch()} /></div>;

  const p = plan.data;
  const open = p.status === "DRAFT" || p.status === "BOOKED";
  const started = p.startDate.slice(0, 10) <= dhakaToday();
  const outboundTicket = p.busTickets?.find((x) => x.direction === "OUTBOUND" && x.status !== "CANCELLED");
  const returnTicket = p.busTickets?.find((x) => x.direction === "RETURN" && x.status !== "CANCELLED");
  const stay = p.hotelBookings?.find((b) => b.status !== "CANCELLED");

  return (
    <div className="container-page flex flex-col gap-8 pt-28 pb-16">
      <ButtonLink href="/trips" variant="ghost" size="sm" className="self-start" icon={<ArrowLeft className="size-4" />}>{t("trips.title")}</ButtonLink>

      <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex items-start gap-4">
          <Photo src={p.destination.coverImage} alt={l(p.destination.name)} tone="place" className="hidden size-20 shrink-0 sm:flex" />
          <div className="flex flex-col gap-2">
            <span className="flex">
              <StatusBadge status={p.status} label={t(`status.${p.status}` as TKey)} />
            </span>
            <h1 className="heading-4 text-ink sm:heading-3">{p.title}</h1>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 caption-1 text-muted">
              <span className="inline-flex items-center gap-1.5"><CalendarBlank className="size-4" />{dates(p)}</span>
              <span className="inline-flex items-center gap-1.5"><Users className="size-4" />{t("trips.people", { n: p.travellers })}</span>
              <span className="inline-flex items-center gap-1.5"><MapTrifold className="size-4" />{l(p.originDistrict.name)} → {l(p.destination.name)}</span>
            </p>
          </div>
        </div>
        {open && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" className="text-danger" onClick={() => setConfirmCancel(true)}>{t("trips.cancel")}</Button>
            {started ? (
              <Button size="lg" loading={complete.isPending} icon={<Flag className="size-5" weight="fill" />} onClick={() => complete.mutate()} title={t("trips.completeHint")}>
                {t("trips.complete")}
              </Button>
            ) : (
              <span className="caption-2 text-subtle">{t("trips.notStarted", { date: dates(p).split(" – ")[0]! })}</span>
            )}
          </div>
        )}
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex min-w-0 flex-col gap-10">
          <section className="grid gap-4 sm:gap-6 md:grid-cols-3" aria-label={t("nav.bookings")}>
            <LegCard
              tone="bus"
              icon={<Bus className="size-5" weight="duotone" />}
              title={t("plan.goBus")}
              trip={p.outboundTrip}
              booked={outboundTicket ? `PNR ${outboundTicket.pnr} · ${outboundTicket.seats.join(", ")}` : null}
              action={open && p.outboundTrip ? <Button size="sm" onClick={() => setBusLeg("OUTBOUND")}>{t("trips.bookBus")}</Button> : null}
            />
            <article className="card flex h-full flex-col gap-3 p-5">
              <LegHeader tone="stay" icon={<Bed className="size-5" weight="duotone" />} title={t("plan.stay")} />
              {p.room ? (
                <>
                  <p className="title-3 text-ink">{l(p.room.hotel.name)}</p>
                  <p className="caption-5 text-subtle">{l(p.room.title)} · {t("plan.rooms", { n: p.roomUnits, nights: p.itinerary.length - 1 })}</p>
                </>
              ) : (
                <p className="caption-2 text-subtle">{t("plan.noHotel")}</p>
              )}
              <div className="mt-auto pt-2">
                {stay ? <BookedBadge text={`${l(stay.hotel.name)} · ${stay.status === "CONFIRMED" ? t("trips.booked") : t(`status.${stay.status}` as TKey)}`} /> : open && p.room ? <Button size="sm" onClick={() => setRoomOpen(true)}>{t("trips.bookRoom")}</Button> : null}
              </div>
            </article>
            <LegCard
              tone="bus"
              icon={<Bus className="size-5 -scale-x-100" weight="duotone" />}
              title={t("plan.backBus")}
              trip={p.returnTrip}
              booked={returnTicket ? `PNR ${returnTicket.pnr} · ${returnTicket.seats.join(", ")}` : null}
              action={open && p.returnTrip ? <Button size="sm" onClick={() => setBusLeg("RETURN")}>{t("trips.bookBus")}</Button> : null}
            />
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="flex items-center gap-2 heading-6 text-ink">
              <MapTrifold className="size-6 text-place" weight="duotone" />
              {t("plan.days")}
            </h2>
            <DayTimeline days={p.itinerary} />
          </section>
        </div>
        <aside className="lg:sticky lg:top-28">
          <BudgetCard b={p.breakdown} />
        </aside>
      </div>

      {busLeg && (
        <BusDialog
          tripId={(busLeg === "OUTBOUND" ? p.outboundTripId : p.returnTripId)!}
          leg={busLeg}
          planId={p.id}
          travellers={p.travellers}
          outboundTicketId={busLeg === "RETURN" ? outboundTicket?.id : undefined}
          onClose={() => setBusLeg(null)}
          onBooked={() => {
            setBusLeg(null);
            refresh();
          }}
        />
      )}
      {p.room && (
        <BookingDialog
          key={roomOpen ? "open" : "closed"}
          hotel={p.room.hotel}
          room={roomOpen ? p.room : null}
          open={roomOpen}
          onClose={() => setRoomOpen(false)}
          preset={{ checkIn: p.startDate.slice(0, 10), checkOut: p.endDate.slice(0, 10), units: p.roomUnits, guests: p.travellers, tourPlanId: p.id }}
          onBooked={refresh}
        />
      )}
      <Dialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        title={t("trips.cancel")}
        size="sm"
        closeLabel={t("common.close")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmCancel(false)}>{t("common.back")}</Button>
            <Button variant="danger" loading={cancel.isPending} onClick={() => cancel.mutate()}>{t("trips.cancel")}</Button>
          </>
        }
      >
        <p className="body-5 text-muted">{t("trips.cancelConfirm", { name: p.title })}</p>
      </Dialog>
    </div>
  );
}

function LegHeader({ tone, icon, title }: { tone: "bus" | "stay"; icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={cn("inline-flex size-9 items-center justify-center rounded-xl", tones[tone])}>{icon}</span>
      <h2 className="title-3 text-ink">{title}</h2>
    </div>
  );
}

function BookedBadge({ text }: { text: string }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-success/12 px-3 py-1 caption-3 text-success">
      <CheckCircle className="size-4 shrink-0" weight="fill" />
      <span className="truncate">{text}</span>
    </span>
  );
}

function LegCard({ tone, icon, title, trip, booked, action }: { tone: "bus"; icon: React.ReactNode; title: string; trip?: TourPlan["outboundTrip"]; booked: string | null; action: React.ReactNode }) {
  const { t, date, time, money } = useI18n();
  const gone = !!trip && (trip.status !== "SCHEDULED" || new Date(trip.departureAt) <= new Date());
  return (
    <article className="card flex h-full flex-col gap-3 p-5">
      <LegHeader tone={tone} icon={icon} title={title} />
      {trip ? (
        <>
          <p className="title-3 text-ink">{trip.bus.operator.name}</p>
          <p className="caption-5 text-subtle">
            {date(trip.departureAt, { weekday: "short", day: "numeric", month: "short" })} · {time(trip.departureAt)} → {time(trip.arrivalAt)} · {money(trip.fare)}
          </p>
        </>
      ) : (
        <p className="caption-2 text-subtle">{t("plan.noBus")}</p>
      )}
      <div className="mt-auto pt-2">{booked ? <BookedBadge text={booked} /> : gone ? <p className="caption-5 text-danger">{t("trips.gone")}</p> : action}</div>
    </article>
  );
}

function BusDialog({ tripId, leg, planId, travellers, outboundTicketId, onClose, onBooked }: { tripId: string; leg: Leg; planId: string; travellers: number; outboundTicketId?: string; onClose: () => void; onBooked: () => void }) {
  const { t, l } = useI18n();
  const trip = useQuery({ queryKey: ["trip", tripId], queryFn: async () => (await api.get<BusTrip>(`/bus-trips/${tripId}`)).data });
  return (
    <Dialog open onClose={onClose} size="lg" title={leg === "OUTBOUND" ? t("plan.goBus") : t("plan.backBus")} closeLabel={t("common.close")}>
      {trip.data ? (
        <div className="flex flex-col gap-2">
          <p className="inline-flex items-center gap-2 caption-1 text-muted">
            <Ticket className="size-4 text-bus" />
            {trip.data.bus.operator.name} · {l(trip.data.fromDistrict.name)} → {l(trip.data.toDistrict.name)}
          </p>
          <TripBooking trip={trip.data} direction={leg} outboundTicketId={outboundTicketId} tourPlanId={planId} maxSeats={travellers} onBooked={onBooked} />
        </div>
      ) : (
        <Skeleton className="h-96 w-full rounded-3xl" />
      )}
    </Dialog>
  );
}
