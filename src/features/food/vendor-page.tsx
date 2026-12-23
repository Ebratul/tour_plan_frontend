"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Clock, CookingPot, MapPin, Phone, Plus } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import type { HomeKitchen, MenuItem, Restaurant } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Badge, EmptyState, Rating, SectionHeader, Skeleton } from "@/components/ui/misc";
import { DishCard } from "@/components/shared/cards";
import { ZoomPhoto } from "@/components/shared/lightbox";
import { QueryError } from "@/components/shared/query-state";
import { useDetail } from "../queries";
import { useCart, type Cart, type CartItem } from "../cart/cart";
import { CartButton } from "../cart/cart-drawer";
import { ReviewsSection } from "../reviews/reviews-section";

export function VendorPage({ type, slug }: { type: "RESTAURANT" | "HOME_KITCHEN"; slug: string }) {
  const { t, l, money } = useI18n();
  const isKitchen = type === "HOME_KITCHEN";
  const q = useDetail<Restaurant & HomeKitchen>(isKitchen ? "kitchen" : "restaurant", `${isKitchen ? "/home-kitchens" : "/restaurants"}/${slug}`);
  const { add, clear } = useCart();
  const [conflict, setConflict] = useState<{ vendor: Omit<Cart, "items">; item: Omit<CartItem, "qty"> } | null>(null);

  if (q.isLoading) return <div className="container-page flex flex-col gap-4 pt-32"><Skeleton className="h-10 w-1/3" /><Skeleton className="aspect-[21/9] w-full rounded-3xl" /></div>;
  if (q.error || !q.data) return <div className="container-page pt-32"><QueryError error={q.error} onRetry={() => q.refetch()} /></div>;
  const v = q.data;
  const vendor = { vendorType: type, vendorId: v.id, vendorName: v.name, vendorSlug: v.slug };

  const addItem = (item: Omit<CartItem, "qty">) => {
    if (add(vendor, item) === "conflict") setConflict({ vendor, item });
    else toast.success(t("food.added", { name: l(item.name) }));
  };

  const menu = v.menuItems ?? [];
  const today = menu.filter((m) => m.onTodayMenu && m.isAvailable);
  const rest = menu.filter((m) => !m.onTodayMenu);
  const left = (m: MenuItem) => (m.todayPortions ?? 0) - m.soldToday;

  return (
    <div className="container-page pt-28">
      <Link href={isKitchen ? "/food" : "/food?tab=restaurants"} className="mb-6 inline-flex items-center gap-2 caption-1 text-muted hover:text-ink">
        <ArrowLeft className="size-4" />
        {t("nav.food")}
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:gap-10">
        <div className="card overflow-hidden p-2">
          <ZoomPhoto src={v.images[0]} alt={l(v.name)} tone={isKitchen ? "home" : "food"} className="aspect-[16/10] w-full" gallery={v.images.map((src) => ({ src, alt: l(v.name) }))} />
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Badge tone={isKitchen ? "home" : "food"} icon={isKitchen ? <CookingPot className="size-3" weight="fill" /> : undefined}>{isKitchen ? t("food.homemade") : t("food.tab.restaurants")}</Badge>
            <Rating value={v.avgRating} />
          </div>
          <h1 className="heading-4 text-ink sm:heading-3">{l(v.name)}</h1>
          <p className="body-3 text-muted">{l(isKitchen ? v.story : v.description)}</p>
          <div className="flex flex-col gap-2 caption-2 text-muted">
            <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-food" weight="fill" />{v.address}</span>
            {!isKitchen && v.openHours && <span className="inline-flex items-center gap-2"><Clock className="size-4 text-food" />{v.openHours}</span>}
            <span className="inline-flex items-center gap-2"><CookingPot className="size-4 text-food" />{t("food.delivers", { n: v.deliveryRadiusKm })}</span>
            {v.phone && <a href={`tel:${v.phone}`} className="inline-flex items-center gap-2 hover:text-ink"><Phone className="size-4 text-food" />{v.phone}</a>}
          </div>
          {!isKitchen && v.cuisine?.length > 0 && <div className="flex flex-wrap gap-1.5">{v.cuisine.map((c) => <Badge key={c} tone="food">{c}</Badge>)}</div>}
        </div>
      </div>

      {isKitchen ? (
        <section className="flex flex-col gap-8 py-12 lg:py-16">
          <SectionHeader title={t("food.todayMenu")} />
          {v.dishes?.length ? (
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {v.dishes.map((d) => (
                <DishCard key={d.id} d={d} addLabel={t("food.addToCart")} onAdd={() => addItem({ itemId: d.id, name: d.name, price: d.price, max: d.maxPortions - d.soldPortions })} />
              ))}
            </div>
          ) : (
            <EmptyState tone="home" icon={<CookingPot className="size-7" weight="duotone" />} title={t("food.nothingToday")} />
          )}
        </section>
      ) : (
        <>
          <section className="flex flex-col gap-8 py-12 lg:py-16">
            <SectionHeader title={t("food.todayMenu")} />
            {today.length ? (
              <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                {today.map((m) => (
                  <article key={m.id} className="card flex h-full flex-col p-2">
                    <ZoomPhoto src={m.image} alt={l(m.name)} tone="food" className="aspect-[16/11] w-full" gallery={today.filter((x) => x.image).map((x) => ({ src: x.image!, alt: l(x.name) }))} />
                    <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-3">
                      <h3 className="title-2 text-ink">{l(m.name)}</h3>
                      <div className="flex flex-wrap gap-1.5">
                        <Badge>{m.category}</Badge>
                        {m.todayPortions != null && <Badge tone={left(m) > 0 ? "success" : "danger"}>{left(m) > 0 ? t("food.portionsLeft", { n: left(m) }) : t("common.soldOut")}</Badge>}
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <span className="title-2 text-ink">{money(m.price)}</span>
                        <Button size="sm" disabled={m.todayPortions != null && left(m) <= 0} icon={<Plus className="size-4" weight="bold" />} onClick={() => addItem({ itemId: m.id, name: m.name, price: m.price, max: m.todayPortions != null ? left(m) : undefined })}>
                          {t("food.addToCart")}
                        </Button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState tone="food" icon={<CookingPot className="size-7" weight="duotone" />} title={t("food.nothingToday")} />
            )}
          </section>
          {rest.length > 0 && (
            <section className="flex flex-col gap-4 pb-12">
              <SectionHeader title={t("food.fullMenu")} subtitle={t("food.notToday")} />
              <ul className="card divide-y divide-line px-5">
                {rest.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-4 py-3">
                    <span className="title-4 text-ink">{l(m.name)} <span className="caption-5 text-subtle">· {m.category}</span></span>
                    <span className="caption-1 text-muted">{money(m.price)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <ReviewsSection targetType={type} targetId={v.id} />

      <Dialog
        open={!!conflict}
        onClose={() => setConflict(null)}
        title={t("food.cart")}
        size="sm"
        closeLabel={t("common.close")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConflict(null)}>{t("common.cancel")}</Button>
            <Button onClick={() => { clear(); if (conflict) add(conflict.vendor, conflict.item); setConflict(null); }}>{t("common.confirm")}</Button>
          </>
        }
      >
        <p className="body-6 text-muted">{t("food.oneVendor")}</p>
      </Dialog>
      <CartButton />
    </div>
  );
}
