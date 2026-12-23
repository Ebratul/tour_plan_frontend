"use client";

import Link from "next/link";
import { ArrowRight, Bus as BusIcon, CookingPot, MapPin, Clock, Users } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import type { BusTrip, Destination, Dish, Hotel, HomeKitchen, Restaurant } from "@/lib/types";
import { Badge, Rating } from "../ui/misc";
import { Photo } from "./media";
import { ZoomPhoto } from "./lightbox";

function CardShell({ href, children, label }: { href: string; children: React.ReactNode; label: string }) {
  return (
    <Link href={href} aria-label={label} className="card lift group flex h-full flex-col p-2">
      {children}
    </Link>
  );
}

export function DestinationCard({ d }: { d: Destination }) {
  const { l, t, money } = useI18n();
  return (
    <CardShell href={`/destinations/${d.slug}`} label={l(d.name)}>
      <div className="relative">
        <Photo src={d.coverImage} alt={l(d.name)} tone="place" className="aspect-[16/11] w-full" />
        {d.district && <Badge tone="neutral" className="absolute top-3 left-3 bg-surface/90 backdrop-blur" icon={<MapPin className="size-3" weight="fill" />}>{l(d.district.name)}</Badge>}
      </div>
      <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-3">
        <h3 className="title-2 text-ink">{l(d.name)}</h3>
        <p className="line-clamp-2 body-6 text-muted">{l(d.summary)}</p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="caption-2 text-subtle">
            {t("dest.budget")} <span className="caption-3 text-ink">{money(d.avgBudgetPerDay)}</span>
          </span>
          <ArrowRight className="size-4 text-muted transition-transform duration-500 ease-out-soft group-hover:translate-x-1" />
        </div>
      </div>
    </CardShell>
  );
}

export function HotelCard({ h, best }: { h: Hotel; best?: boolean }) {
  const { l, t, money } = useI18n();
  return (
    <CardShell href={`/hotels/${h.slug}`} label={l(h.name)}>
      <div className="relative">
        <Photo src={h.images?.[0]} alt={l(h.name)} tone="stay" className="aspect-[16/11] w-full" />
        {best && <Badge tone="plan" className="absolute top-3 left-3 bg-surface/90 backdrop-blur">{t("hotel.bestValue")}</Badge>}
      </div>
      <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="title-2 text-ink">{l(h.name)}</h3>
          <Rating value={h.avgRating} />
        </div>
        <p className="flex items-center gap-1 caption-2 text-muted">
          <MapPin className="size-3.5 shrink-0 text-stay" weight="fill" />
          <span className="truncate">{h.address}</span>
        </p>
        <div className="flex flex-wrap gap-1.5">
          {h.amenities.slice(0, 3).map((a) => <Badge key={a}>{a}</Badge>)}
        </div>
        <div className="mt-auto flex items-end justify-between pt-3">
          <span className="caption-5 text-subtle">{"★".repeat(h.starRating)}</span>
          {h.minPrice ? (
            <span className="text-right">
              <span className="caption-5 text-subtle">{t("common.fromPrice")} </span>
              <span className="title-2 text-ink">{money(h.minPrice)}</span>
              <span className="caption-5 text-subtle"> / {t("common.perNight")}</span>
            </span>
          ) : null}
        </div>
      </div>
    </CardShell>
  );
}

export function DishCard({ d, onAdd, addLabel }: { d: Dish; onAdd?: () => void; addLabel?: string }) {
  const { l, t, money } = useI18n();
  const left = d.maxPortions - d.soldPortions;
  const body = (
    <>
      <div className="relative">
        {onAdd ? (
          <ZoomPhoto src={d.image} alt={l(d.name)} tone="home" className="aspect-[16/11] w-full" />
        ) : (
          <Photo src={d.image} alt={l(d.name)} tone="home" className="aspect-[16/11] w-full" />
        )}
        <Badge tone="home" className="absolute top-3 left-3 bg-surface/90 backdrop-blur" icon={<CookingPot className="size-3" weight="fill" />}>{t("food.homemade")}</Badge>
      </div>
      <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-3">
        <h3 className="title-2 text-ink">{l(d.name)}</h3>
        {d.kitchen && <p className="caption-2 text-muted">{l(d.kitchen.name)}</p>}
        <div className="flex flex-wrap gap-1.5">
          <Badge>{t(`food.meal.${d.mealType}` as never)}</Badge>
          <Badge tone={left > 0 ? "success" : "danger"}>{left > 0 ? t("food.portionsLeft", { n: left }) : t("common.soldOut")}</Badge>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="title-2 text-ink">{money(d.price)}</span>
          {onAdd ? (
            <button onClick={onAdd} disabled={left <= 0} className="rounded-xl bg-ink px-3 py-1.5 button-sm text-bg transition-opacity duration-300 hover:opacity-90 active:scale-95 disabled:opacity-40">
              {addLabel}
            </button>
          ) : (
            <ArrowRight className="size-4 text-muted transition-transform duration-500 ease-out-soft group-hover:translate-x-1" />
          )}
        </div>
      </div>
    </>
  );
  if (onAdd) return <div className="card flex h-full flex-col p-2">{body}</div>;
  return <CardShell href={`/food/kitchens/${d.kitchen?.slug}`} label={l(d.name)}>{body}</CardShell>;
}

export function RestaurantCard({ r }: { r: Restaurant }) {
  const { l } = useI18n();
  return (
    <CardShell href={`/food/restaurants/${r.slug}`} label={l(r.name)}>
      <Photo src={r.images?.[0]} alt={l(r.name)} tone="food" className="aspect-[16/11] w-full" />
      <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="title-2 text-ink">{l(r.name)}</h3>
          <Rating value={r.avgRating} />
        </div>
        <p className="flex items-center gap-1 caption-2 text-muted">
          <MapPin className="size-3.5 shrink-0 text-food" weight="fill" />
          <span className="truncate">{r.address}</span>
        </p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
          {r.cuisine.map((c) => <Badge key={c} tone="food">{c}</Badge>)}
          <Badge icon={<Clock className="size-3" />}>{r.openHours}</Badge>
        </div>
      </div>
    </CardShell>
  );
}

export function KitchenCard({ k }: { k: HomeKitchen }) {
  const { l, t } = useI18n();
  return (
    <CardShell href={`/food/kitchens/${k.slug}`} label={l(k.name)}>
      <Photo src={k.images?.[0]} alt={l(k.name)} tone="home" className="aspect-[16/11] w-full" />
      <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="title-2 text-ink">{l(k.name)}</h3>
          <Rating value={k.avgRating} />
        </div>
        <p className="line-clamp-2 body-6 text-muted">{l(k.story)}</p>
        <div className="mt-auto pt-3">
          <Badge tone="home">{t("food.delivers", { n: k.deliveryRadiusKm })}</Badge>
        </div>
      </div>
    </CardShell>
  );
}

export function TripSummary({ trip }: { trip: BusTrip }) {
  const { l, t, time, money } = useI18n();
  const minutes = Math.round((new Date(trip.arrivalAt).getTime() - new Date(trip.departureAt).getTime()) / 60000);
  return (
    <div className="grid flex-1 grid-cols-[auto_1fr] items-center gap-4 sm:grid-cols-[auto_1fr_auto]">
      <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-bus/12 text-bus">
        <BusIcon className="size-6" weight="duotone" />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="title-3 text-ink">{trip.bus.operator.name}</p>
          <Badge tone="bus">{t(`bus.type.${trip.bus.type}` as never)}</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 caption-2 text-muted">
          <span className="title-4 text-ink">{time(trip.departureAt)}</span>
          <span className="h-px w-8 bg-line" aria-hidden />
          <span>{Math.floor(minutes / 60)}h {minutes % 60 ? `${minutes % 60}m` : ""}</span>
          <span className="h-px w-8 bg-line" aria-hidden />
          <span className="title-4 text-ink">{time(trip.arrivalAt)}</span>
        </div>
        <p className="caption-5 text-subtle truncate">
          {l(trip.fromDistrict.name)} · {trip.boardingPoint} → {l(trip.toDistrict.name)} · {trip.droppingPoint}
        </p>
      </div>
      <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:flex-col sm:items-end">
        <span className="title-1 text-ink">{money(trip.fare)}</span>
        <span className="inline-flex items-center gap-1 caption-4 text-muted">
          <Users className="size-3.5" />
          {t("bus.seatsLeft", { n: trip.availableSeats })}
        </span>
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card flex flex-col gap-4 p-2 pb-4">
          <div className="skeleton aspect-[16/11] w-full rounded-2xl" />
          <div className="flex flex-col gap-2 px-3">
            <div className="skeleton h-5 w-2/3" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
