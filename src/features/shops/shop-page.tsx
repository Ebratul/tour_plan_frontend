"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, MapPin, Phone, Storefront, Truck } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import type { Shop } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Badge, EmptyState, Rating, SectionHeader, Skeleton } from "@/components/ui/misc";
import { ZoomPhoto } from "@/components/shared/lightbox";
import { QueryError } from "@/components/shared/query-state";
import { MapView } from "@/components/map";
import { useDetail } from "../queries";
import { useShopCart, type Cart, type CartItem } from "../cart/cart";
import { CartButton } from "../cart/cart-drawer";
import { ProductCard } from "./cards";
import { ReviewsSection } from "../reviews/reviews-section";

export function ShopPage({ slug }: { slug: string }) {
  const { t, l } = useI18n();
  const q = useDetail<Shop>("shop", `/shops/${slug}`);
  const { add, clear } = useShopCart();
  const [conflict, setConflict] = useState<{ vendor: Omit<Cart, "items">; item: Omit<CartItem, "qty"> } | null>(null);

  if (q.isLoading) return <div className="container-page flex flex-col gap-4 pt-32"><Skeleton className="h-10 w-1/3" /><Skeleton className="aspect-[21/9] w-full rounded-3xl" /></div>;
  if (q.error || !q.data) return <div className="container-page pt-32"><QueryError error={q.error} onRetry={() => q.refetch()} /></div>;
  const s = q.data;
  const vendor = { vendorType: "SHOP" as const, vendorId: s.id, vendorName: s.name, vendorSlug: s.slug };
  const addItem = (item: Omit<CartItem, "qty">) => {
    if (add(vendor, item) === "conflict") setConflict({ vendor, item });
    else toast.success(t("food.added", { name: l(item.name) }));
  };

  return (
    <div className="container-page pt-28">
      <Link href="/shops" className="mb-6 inline-flex items-center gap-2 caption-1 text-muted hover:text-ink">
        <ArrowLeft className="size-4" />
        {t("nav.shops")}
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:gap-10">
        <div className="card overflow-hidden p-2">
          <ZoomPhoto src={s.images[0]} alt={l(s.name)} tone="shop" className="aspect-[16/10] w-full" gallery={s.images.map((src) => ({ src, alt: l(s.name) }))} />
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Badge tone="shop" icon={<Storefront className="size-3" weight="fill" />}>{s.category}</Badge>
            <Rating value={s.avgRating} />
          </div>
          <h1 className="heading-4 text-ink sm:heading-3">{l(s.name)}</h1>
          <p className="body-3 text-muted">{l(s.description)}</p>
          <div className="flex flex-col gap-2 caption-2 text-muted">
            <span className="inline-flex items-center gap-2"><MapPin className="size-4 text-shop" weight="fill" />{s.address}</span>
            <span className="inline-flex items-center gap-2"><Truck className="size-4 text-shop" />{t("food.delivers", { n: s.deliveryRadiusKm })}</span>
            {s.phone && <a href={`tel:${s.phone}`} className="inline-flex items-center gap-2 hover:text-ink"><Phone className="size-4 text-shop" />{s.phone}</a>}
          </div>
          <div className="card mt-auto h-44 overflow-hidden p-1.5">
            <div className="size-full overflow-hidden rounded-[18px]">
              <MapView points={[{ id: s.id, lat: s.lat, lng: s.lng, label: l(s.name), color: "#d4a005" }]} zoom={15} />
            </div>
          </div>
        </div>
      </div>

      <section className="flex flex-col gap-8 py-12 lg:py-16">
        <SectionHeader title={t("shop.products")} />
        {s.products?.length ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {s.products.map((p) => (
              <ProductCard key={p.id} p={p} showShop={false} onAdd={() => addItem({ itemId: p.id, name: p.name, price: p.price, max: p.stock })} />
            ))}
          </div>
        ) : (
          <EmptyState tone="shop" icon={<Storefront className="size-7" weight="duotone" />} title={t("shop.noProducts")} />
        )}
      </section>

      <ReviewsSection targetType="SHOP" targetId={s.id} />

      <Dialog
        open={!!conflict}
        onClose={() => setConflict(null)}
        title={t("shop.bag")}
        size="sm"
        closeLabel={t("common.close")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConflict(null)}>{t("common.cancel")}</Button>
            <Button onClick={() => { clear(); if (conflict) add(conflict.vendor, conflict.item); setConflict(null); }}>{t("common.confirm")}</Button>
          </>
        }
      >
        <p className="body-6 text-muted">{t("shop.oneShop")}</p>
      </Dialog>
      <CartButton kind="shop" />
    </div>
  );
}
