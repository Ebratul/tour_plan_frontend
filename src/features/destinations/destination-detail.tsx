"use client";

import Link from "next/link";
import { ArrowLeft, CalendarCheck, MapPin, Storefront, Ticket, Wallet, Compass } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import type { Destination } from "@/lib/types";
import { ButtonLink } from "@/components/ui/button";
import { Badge, EmptyState, Reveal, SectionHeader, Skeleton } from "@/components/ui/misc";
import { HotelCard, KitchenCard, RestaurantCard } from "@/components/shared/cards";
import { ZoomPhoto } from "@/components/shared/lightbox";
import type { Localized } from "@/lib/utils";
import { QueryError } from "@/components/shared/query-state";
import { MapView, type MapPoint } from "@/components/map";
import { useDetail } from "../queries";
import { ReviewsSection } from "../reviews/reviews-section";

export function DestinationDetail({ slug }: { slug: string }) {
  const { t, l, money } = useI18n();
  const q = useDetail<Destination>("destination", `/destinations/${slug}`);
  if (q.isLoading)
    return (
      <div className="container-page flex flex-col gap-6 pt-32">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="aspect-[21/9] w-full rounded-3xl" />
      </div>
    );
  if (q.error || !q.data) return <div className="container-page pt-32"><QueryError error={q.error} onRetry={() => q.refetch()} /></div>;
  const d = q.data;
  const pics = (items: { image?: string | null; name: Localized }[] = []) => items.filter((x) => x.image).map((x) => ({ src: x.image!, alt: l(x.name) }));
  const attractionPhotos = pics(d.attractions);
  const foodPhotos = pics(d.famousFoods);
  const placePhotos = [
    ...(d.coverImage ? [{ src: d.coverImage, alt: l(d.name) }] : []),
    ...(d.gallery ?? []).map((src) => ({ src, alt: l(d.name) })),
    ...attractionPhotos,
  ];

  const points: MapPoint[] = [
    ...(d.attractions ?? []).map((a) => ({ id: a.id, lat: a.lat, lng: a.lng, label: l(a.name), color: "#0b84d6" })),
    ...(d.hotels ?? []).map((h) => ({ id: h.id, lat: h.lat, lng: h.lng, label: l(h.name), color: "#0e9384", href: `/hotels/${h.slug}` })),
  ];

  return (
    <div className="container-page">
      <div className="flex flex-col gap-6 pt-28">
        <Link href="/destinations" className="inline-flex w-fit items-center gap-2 caption-1 text-muted hover:text-ink">
          <ArrowLeft className="size-4" />
          {t("nav.destinations")}
        </Link>
        <div className="relative overflow-hidden rounded-[2rem]">
          <ZoomPhoto src={d.coverImage} alt={l(d.name)} tone="place" rounded="rounded-[2rem]" className="aspect-[4/3] w-full sm:aspect-[21/9]" gallery={placePhotos} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" aria-hidden />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-3 p-6 sm:p-10">
            {d.district && (
              <span className="inline-flex w-fit items-center gap-1 rounded-full bg-white/20 px-3 py-1 caption-3 text-white backdrop-blur">
                <MapPin className="size-3.5" weight="fill" />
                {l(d.district.name)}
              </span>
            )}
            <h1 className="heading-3 text-white sm:heading-1">{l(d.name)}</h1>
            <p className="max-w-2xl body-3 text-white/85">{l(d.summary)}</p>
          </div>
        </div>
      </div>

      {/* Quick facts + primary action */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3 sm:gap-6">
        <div className="card flex items-center gap-4 p-5">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-plan/12 text-plan"><CalendarCheck className="size-6" weight="duotone" /></span>
          <div><p className="caption-4 text-subtle">{t("dest.bestTime")}</p><p className="title-3 text-ink">{d.bestTime ? l(d.bestTime) : "—"}</p></div>
        </div>
        <div className="card flex items-center gap-4 p-5">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-shop/15 text-shop"><Wallet className="size-6" weight="duotone" /></span>
          <div><p className="caption-4 text-subtle">{t("dest.budget")}</p><p className="title-3 text-ink">{money(d.avgBudgetPerDay)}</p></div>
        </div>
        <ButtonLink href={`/plan?destination=${d.slug}`} size="lg" className="h-full min-h-20 rounded-3xl" icon={<Compass className="size-5" weight="fill" />}>
          {t("map.planHere")}
        </ButtonLink>
      </div>

      <p className="mt-10 max-w-3xl body-3 text-muted">{l(d.description)}</p>

      {/* Attractions */}
      {!!d.attractions?.length && (
        <section className="flex flex-col gap-8 py-12 lg:py-16">
          <SectionHeader title={t("dest.attractions")} />
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {d.attractions.map((a, i) => (
              <Reveal key={a.id} delay={Math.min(i * 0.05, 0.3)} className="h-full">
                <article className="card flex h-full flex-col p-2">
                  <ZoomPhoto src={a.image} alt={l(a.name)} tone="place" className="aspect-[16/11] w-full" gallery={attractionPhotos} />
                  <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-3">
                    <h3 className="title-2 text-ink">{l(a.name)}</h3>
                    <p className="line-clamp-3 body-6 text-muted">{l(a.description)}</p>
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                      <Badge tone="place">{a.type.toLowerCase()}</Badge>
                      <Badge icon={<Ticket className="size-3" />}>{a.entryFee ? money(a.entryFee) : t("common.free")}</Badge>
                      {a.openHours && <Badge>{a.openHours}</Badge>}
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Famous foods */}
      {!!d.famousFoods?.length && (
        <section className="flex flex-col gap-8 py-12 lg:py-16">
          <SectionHeader title={t("dest.foods")} />
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {d.famousFoods.map((f, i) => (
              <Reveal key={f.id} delay={Math.min(i * 0.05, 0.3)} className="h-full">
                <article className="card flex h-full flex-col p-2">
                  <ZoomPhoto src={f.image} alt={l(f.name)} tone="food" className="aspect-[16/11] w-full" gallery={foodPhotos} />
                  <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="title-2 text-ink">{l(f.name)}</h3>
                      {f.priceRange && <Badge tone="food">{f.priceRange}</Badge>}
                    </div>
                    <p className="line-clamp-3 body-6 text-muted">{l(f.description)}</p>
                    {f.spots.length > 0 && (
                      <div className="mt-auto flex flex-col gap-2 border-t border-line pt-3">
                        <p className="caption-3 text-subtle">{t("dest.whereToEat")}</p>
                        {f.spots.map((s) => (
                          <p key={s.name} className="flex items-start gap-2 caption-2 text-ink">
                            <Storefront className="mt-0.5 size-4 shrink-0 text-food" weight="duotone" />
                            <span><span className="font-medium">{s.name}</span> <span className="text-subtle">· {s.address}</span></span>
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* Map */}
      {points.length > 0 && (
        <section className="py-6">
          <div className="card h-[420px] overflow-hidden p-2">
            <div className="size-full overflow-hidden rounded-2xl">
              <MapView points={points} center={[d.lat, d.lng]} zoom={11} />
            </div>
          </div>
        </section>
      )}

      {/* Hotels */}
      <section className="flex flex-col gap-8 py-12 lg:py-16">
        <SectionHeader title={t("dest.hotelsNearby")} action={<ButtonLink href={`/hotels?destinationId=${d.id}`} variant="secondary" size="sm">{t("common.viewAll")}</ButtonLink>} />
        {d.hotels?.length ? (
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {d.hotels.slice(0, 6).map((h) => <HotelCard key={h.id} h={h} />)}
          </div>
        ) : (
          <EmptyState tone="stay" icon={<MapPin className="size-7" />} title={t("hotel.empty")} />
        )}
      </section>

      {/* Food nearby */}
      {(!!d.restaurants?.length || !!d.homeKitchens?.length) && (
        <section className="flex flex-col gap-8 py-12 lg:py-16">
          <SectionHeader title={t("dest.foodNearby")} action={<ButtonLink href="/food" variant="secondary" size="sm">{t("common.viewAll")}</ButtonLink>} />
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {d.homeKitchens?.map((k) => <KitchenCard key={k.id} k={k} />)}
            {d.restaurants?.map((r) => <RestaurantCard key={r.id} r={r} />)}
          </div>
        </section>
      )}

      <ReviewsSection targetType="DESTINATION" targetId={d.id} />
    </div>
  );
}
