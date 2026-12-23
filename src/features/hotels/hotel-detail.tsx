"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Bed, Clock, MapPin, Phone, Users } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import type { Hotel, Room } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Badge, Rating, Reveal, SectionHeader, Skeleton } from "@/components/ui/misc";
import { Photo } from "@/components/shared/media";
import { ZoomPhoto } from "@/components/shared/lightbox";
import { QueryError } from "@/components/shared/query-state";
import { MapView } from "@/components/map";
import { useDetail } from "../queries";
import { BookingDialog } from "./booking-dialog";
import { ReviewsSection } from "../reviews/reviews-section";

export function HotelDetail({ slug }: { slug: string }) {
  const { t, l, money, num } = useI18n();
  const q = useDetail<Hotel>("hotel", `/hotels/${slug}`);
  const [room, setRoom] = useState<Room | null>(null);
  const [active, setActive] = useState(0);

  if (q.isLoading)
    return (
      <div className="container-page grid gap-6 pt-32 lg:grid-cols-2">
        <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
        <div className="flex flex-col gap-3"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-5 w-1/2" /><Skeleton className="h-24 w-full" /></div>
      </div>
    );
  if (q.error || !q.data) return <div className="container-page pt-32"><QueryError error={q.error} onRetry={() => q.refetch()} /></div>;
  const h = q.data;
  const images = h.images.length ? h.images : [undefined];
  const rooms = [...(h.rooms ?? [])].sort((a, b) => a.pricePerNight - b.pricePerNight);

  return (
    <div className="container-page pt-28">
      <Link href="/hotels" className="mb-6 inline-flex items-center gap-2 caption-1 text-muted hover:text-ink">
        <ArrowLeft className="size-4" />
        {t("nav.hotels")}
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
        {/* Gallery */}
        <div className="flex flex-col gap-3">
          <div className="card overflow-hidden p-2">
            <ZoomPhoto src={images[active]} alt={l(h.name)} tone="stay" className="aspect-[16/10] w-full" gallery={h.images.map((src) => ({ src, alt: l(h.name) }))} />
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((src, i) => (
                <button key={i} onClick={() => setActive(i)} aria-label={`${l(h.name)} ${i + 1}`} aria-pressed={active === i} className={`shrink-0 overflow-hidden rounded-xl border-2 transition-colors duration-300 ${active === i ? "border-brand" : "border-transparent opacity-70 hover:opacity-100"}`}>
                  <Photo src={src} alt="" tone="stay" rounded="rounded-[10px]" className="h-16 w-24" />
                </button>
              ))}
            </div>
          )}
          {h.videos.length > 0 && (
            <video controls preload="metadata" className="w-full rounded-3xl border border-line" src={h.videos[0]}>
              <track kind="captions" />
            </video>
          )}
        </div>

        {/* Summary */}
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Badge tone="stay">{"★".repeat(h.starRating)}</Badge>
              <Rating value={h.avgRating} />
            </div>
            <h1 className="heading-4 text-ink sm:heading-3">{l(h.name)}</h1>
            <p className="flex items-start gap-2 caption-2 text-muted">
              <MapPin className="mt-0.5 size-4 shrink-0 text-stay" weight="fill" />
              {h.address}
            </p>
          </div>
          <p className="body-3 text-muted">{l(h.description)}</p>
          <div className="flex flex-wrap gap-1.5">
            {h.amenities.map((a) => <Badge key={a}>{a}</Badge>)}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
              <Clock className="size-5 text-stay" weight="duotone" />
              <div><p className="caption-5 text-subtle">{t("common.checkIn")} / {t("common.checkOut")}</p><p className="title-4 text-ink">{h.checkInTime} · {h.checkOutTime}</p></div>
            </div>
            {h.phone && (
              <a href={`tel:${h.phone}`} className="flex items-center gap-3 rounded-2xl bg-surface-2 p-3 hover:bg-line/60">
                <Phone className="size-5 text-stay" weight="duotone" />
                <div><p className="caption-5 text-subtle">{t("common.call")}</p><p className="title-4 text-ink">{h.phone}</p></div>
              </a>
            )}
          </div>
          {rooms[0] && (
            <div className="mt-auto flex items-center justify-between gap-4 rounded-3xl border border-line bg-surface p-4 shadow-card">
              <div>
                <p className="caption-5 text-subtle">{t("common.fromPrice")}</p>
                <p className="heading-6 text-ink">{money(rooms[0].pricePerNight)} <span className="caption-5 text-subtle">/ {t("common.perNight")}</span></p>
              </div>
              <Button size="lg" onClick={() => document.getElementById("rooms")?.scrollIntoView({ behavior: "smooth" })}>{t("hotel.rooms")}</Button>
            </div>
          )}
        </div>
      </div>

      {/* Rooms */}
      <section id="rooms" className="flex scroll-mt-28 flex-col gap-8 py-12 lg:py-16">
        <SectionHeader title={t("hotel.rooms")} />
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {rooms.map((r, i) => (
            <Reveal key={r.id} delay={Math.min(i * 0.05, 0.3)} className="h-full">
              <article className="card flex h-full flex-col p-2">
                <ZoomPhoto src={r.images[0] ?? h.images[0]} alt={l(r.title)} tone="stay" className="aspect-[16/10] w-full" gallery={(r.images.length ? r.images : h.images).map((src) => ({ src, alt: l(r.title) }))} />
                <div className="flex flex-1 flex-col gap-3 px-3 pt-4 pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="title-2 text-ink">{l(r.title)}</h3>
                    <Badge tone="stay">{r.type.toLowerCase()}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 caption-2 text-muted">
                    <span className="inline-flex items-center gap-1"><Users className="size-4" />{t("hotel.fits", { n: r.capacity })}</span>
                    <span className="inline-flex items-center gap-1"><Bed className="size-4" />{num(r.bedCount)}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">{r.amenities.slice(0, 4).map((a) => <Badge key={a}>{a}</Badge>)}</div>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <span>
                      <span className="title-1 text-ink">{money(r.pricePerNight)}</span>
                      <span className="caption-5 text-subtle"> / {t("common.perNight")}</span>
                    </span>
                    <Button onClick={() => setRoom(r)}>{t("hotel.bookRoom")}</Button>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="pb-6">
        <div className="card h-[360px] overflow-hidden p-2">
          <div className="size-full overflow-hidden rounded-2xl">
            <MapView points={[{ id: h.id, lat: h.lat, lng: h.lng, label: l(h.name), color: "#0e9384" }]} zoom={14} />
          </div>
        </div>
      </section>

      <ReviewsSection targetType="HOTEL" targetId={h.id} />

      <BookingDialog key={room?.id ?? "none"} hotel={h} room={room} open={!!room} onClose={() => setRoom(null)} />
    </div>
  );
}
