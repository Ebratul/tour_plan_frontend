"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { HotelBooking, Hotel, Room } from "@/lib/types";
import { addDays, dhakaToday } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/field";

export interface BookingPreset { checkIn: string; checkOut: string; units: number; guests: number; tourPlanId: string }

export function BookingDialog({ hotel, room, open, onClose, preset, onBooked }: { hotel: Pick<Hotel, "name" | "slug">; room: Room | null; open: boolean; onClose: () => void; preset?: BookingPreset; onBooked?: (b: HotelBooking) => void }) {
  const { t, l, money, num } = useI18n();
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const [checkIn, setCheckIn] = useState(preset?.checkIn ?? addDays(dhakaToday(), 1));
  const [checkOut, setCheckOut] = useState(preset?.checkOut ?? addDays(dhakaToday(), 3));
  const [units, setUnits] = useState(preset?.units ?? 1);
  const [guests, setGuests] = useState(preset?.guests ?? Math.min(2, room?.capacity ?? 2));
  const [guestName, setGuestName] = useState(user?.name ?? "");
  const [guestPhone, setGuestPhone] = useState(user?.phone ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});


  const validDates = checkOut > checkIn;
  const nights = validDates ? Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86_400_000) : 0;
  const availability = useQuery({
    queryKey: ["availability", room?.id, checkIn, checkOut],
    queryFn: async () => (await api.get<{ available: number }>(`/rooms/${room!.id}/availability`, { checkIn, checkOut })).data,
    enabled: open && !!room && validDates,
  });

  const book = useMutation({
    mutationFn: async () => (await api.post<HotelBooking>("/hotel-bookings", { roomId: room!.id, checkIn, checkOut, units, guests, guestName: guestName || undefined, guestPhone: guestPhone || undefined, tourPlanId: preset?.tourPlanId })).data,
    onSuccess: (booking) => {
      toast.success(t("hotel.booked"));
      qc.invalidateQueries({ queryKey: ["availability"] });
      onClose();
      if (onBooked) onBooked(booking);
      else router.push("/account?tab=stays");
    },
    onError: (err) => {
      if (err instanceof ApiError) {
        setErrors(Object.fromEntries(err.fields.map((f) => [f.path.split(".").pop() ?? f.path, f.message])));
        toast.error(err.message);
      }
    },
  });

  if (!room) return null;
  const available = availability.data?.available;
  const total = nights * units * room.pricePerNight;
  const capacity = room.capacity * units;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`${l(room.title)} · ${l(hotel.name)}`}
      closeLabel={t("common.close")}
      footer={
        user ? (
          <Button size="lg" loading={book.isPending} disabled={!validDates || available === 0 || guests > capacity} onClick={() => { setErrors({}); book.mutate(); }}>
            {t("hotel.bookRoom")} · {money(total)}
          </Button>
        ) : (
          <Button size="lg" onClick={() => router.push(`/login?next=/hotels/${hotel.slug}`)}>{t("common.loginToBook")}</Button>
        )
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <Input label={t("common.checkIn")} type="date" min={dhakaToday()} value={checkIn} onChange={(e) => { setCheckIn(e.target.value); if (e.target.value >= checkOut) setCheckOut(addDays(e.target.value, 1)); }} error={errors.checkIn} />
          <Input label={t("common.checkOut")} type="date" min={addDays(checkIn, 1)} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} error={errors.checkOut} />
          <Input label={t("hotel.units")} type="number" min={1} max={room.totalUnits} value={units} onChange={(e) => setUnits(Math.max(1, Number(e.target.value)))} error={errors.units} />
          <Input label={t("common.guests")} type="number" min={1} max={capacity} value={guests} onChange={(e) => setGuests(Math.max(1, Number(e.target.value)))} error={errors.guests ?? (guests > capacity ? t("hotel.fits", { n: capacity }) : undefined)} />
        </div>
        {user && (
          <div className="grid grid-cols-2 gap-4">
            <Input label={t("hotel.guestName")} value={guestName} onChange={(e) => setGuestName(e.target.value)} error={errors.guestName} />
            <Input label={t("common.phone")} type="tel" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} error={errors.guestPhone} placeholder="01XXXXXXXXX" />
          </div>
        )}
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 py-3">
          <span className="caption-1 text-muted">
            {num(nights)} {t("common.nights")} × {num(units)} × {money(room.pricePerNight)}
          </span>
          {validDates && available !== undefined && (
            <span className={available > 0 ? "inline-flex items-center gap-1 caption-3 text-success" : "inline-flex items-center gap-1 caption-3 text-danger"}>
              {available > 0 ? <CheckCircle className="size-4" weight="fill" /> : <WarningCircle className="size-4" weight="fill" />}
              {available > 0 ? t("hotel.available", { n: available }) : t("hotel.notAvailable")}
            </span>
          )}
        </div>
      </div>
    </Dialog>
  );
}
