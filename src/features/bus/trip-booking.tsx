"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { BusTicket, BusTrip } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/misc";
import { SeatMap, type SeatState } from "./seat-map";

export function TripBooking({ trip, direction, outboundTicketId, tourPlanId, maxSeats = 6, onBooked }: { trip: BusTrip; direction: "OUTBOUND" | "RETURN"; outboundTicketId?: string; tourPlanId?: string; maxSeats?: number; onBooked: (t: BusTicket) => void }) {
  const { t, money, num } = useI18n();
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const [selected, setSelected] = useState<string[]>([]);
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const seats = useQuery({ queryKey: ["seats", trip.id], queryFn: async () => (await api.get<{ layout: SeatState[][] }>(`/bus-trips/${trip.id}/seats`)).data, refetchInterval: 20_000 });

  const book = useMutation({
    mutationFn: async () => (await api.post<BusTicket>("/bus-tickets", { tripId: trip.id, seats: selected, passengerName: name, phone, direction, outboundTicketId, tourPlanId })).data,
    onSuccess: (ticket) => {
      toast.success(t("bus.ticketBooked", { pnr: ticket.pnr }));
      qc.invalidateQueries({ queryKey: ["seats", trip.id] });
      qc.invalidateQueries({ queryKey: ["trips"] });
      setSelected([]);
      onBooked(ticket);
    },
    onError: (err) => {
      if (!(err instanceof ApiError)) return;
      setErrors(Object.fromEntries(err.fields.map((f) => [f.path.split(".").pop() ?? f.path, f.message])));
      toast.error(err.message);
      if (err.code === "SEAT_TAKEN") {
        setSelected([]);
        seats.refetch();
      }
    },
  });

  const toggle = (s: string) => setSelected((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s].sort()));

  return (
    <div className="grid gap-6 border-t border-line pt-6 lg:grid-cols-[auto_1fr]">
      {seats.isLoading ? <Skeleton className="h-96 w-64 rounded-[2rem]" /> : seats.data && <SeatMap layout={seats.data.layout} selected={selected} onToggle={toggle} max={Math.min(6, maxSeats)} />}
      <div className="flex flex-col gap-4">
        <div className="rounded-2xl bg-surface-2 p-4">
          <p className="caption-4 text-subtle">{t("bus.selected")}</p>
          <p className="title-2 text-ink">{selected.length ? selected.join(", ") : t("bus.pickSeat")}</p>
          {errors.seats && <p className="caption-5 text-danger">{errors.seats}</p>}
        </div>
        {user ? (
          <>
            <Input label={t("bus.passenger")} value={name} onChange={(e) => setName(e.target.value)} error={errors.passengerName} autoComplete="name" />
            <Input label={t("common.phone")} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone} placeholder="01XXXXXXXXX" autoComplete="tel" />
            <div className="mt-auto flex items-center justify-between gap-4 border-t border-line pt-4">
              <span>
                <span className="caption-5 text-subtle">{t("common.total")} </span>
                <span className="heading-6 text-ink">{money(selected.length * trip.fare)}</span>
                <span className="caption-5 text-subtle"> · {num(selected.length)} {t("common.seats")}</span>
              </span>
              <Button size="lg" disabled={!selected.length} loading={book.isPending} onClick={() => { setErrors({}); book.mutate(); }}>
                {t("bus.bookSeats", { n: selected.length || 1 })}
              </Button>
            </div>
          </>
        ) : (
          <Button size="lg" className="mt-auto" onClick={() => router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`)}>{t("common.loginToBook")}</Button>
        )}
      </div>
    </div>
  );
}
