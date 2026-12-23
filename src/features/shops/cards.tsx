"use client";

import Link from "next/link";
import { MapPin, Plus } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import type { Product, Shop } from "@/lib/types";
import { Badge, Rating } from "@/components/ui/misc";
import { Photo } from "@/components/shared/media";
import { ZoomPhoto } from "@/components/shared/lightbox";

export function ProductCard({ p, onAdd, showShop = true }: { p: Product; onAdd?: () => void; showShop?: boolean }) {
  const { t, l, money } = useI18n();
  const inStock = p.stock > 0;
  const body = (
    <>
      {onAdd || !p.shop ? (
        <ZoomPhoto src={p.images[0]} alt={l(p.name)} tone="shop" className="aspect-square w-full" gallery={p.images.map((src) => ({ src, alt: l(p.name) }))} />
      ) : (
        <Photo src={p.images[0]} alt={l(p.name)} tone="shop" className="aspect-square w-full" />
      )}
      <div className="flex flex-1 flex-col gap-2 px-3 pt-4 pb-3">
        <h3 className="title-3 text-ink">{l(p.name)}</h3>
        {showShop && p.shop && <p className="caption-2 text-muted">{l(p.shop.name)}</p>}
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="shop">{p.category}</Badge>
          <Badge tone={inStock ? "success" : "danger"}>{inStock ? t("shop.inStock", { n: p.stock }) : t("shop.outOfStock")}</Badge>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="title-2 text-ink">{money(p.price)}</span>
          {onAdd && (
            <button onClick={onAdd} disabled={!inStock} aria-label={`${t("food.addToCart")} ${l(p.name)}`} className="inline-flex items-center gap-1 rounded-xl bg-ink px-3 py-1.5 button-sm text-bg transition-opacity duration-300 hover:opacity-90 active:scale-95 disabled:opacity-40">
              <Plus className="size-4" weight="bold" />
              {t("food.addToCart")}
            </button>
          )}
        </div>
      </div>
    </>
  );
  if (onAdd || !p.shop) return <article className="card flex h-full flex-col p-2">{body}</article>;
  return (
    <Link href={`/shops/${p.shop.slug}`} className="card lift flex h-full flex-col p-2" aria-label={l(p.name)}>
      {body}
    </Link>
  );
}

export function ShopCard({ s }: { s: Shop }) {
  const { l } = useI18n();
  return (
    <Link href={`/shops/${s.slug}`} className="card lift group flex h-full items-center gap-4 p-3" aria-label={l(s.name)}>
      <Photo src={s.images[0]} alt={l(s.name)} tone="shop" rounded="rounded-2xl" className="size-20 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate title-3 text-ink">{l(s.name)}</h3>
          <Rating value={s.avgRating} />
        </div>
        <p className="flex items-center gap-1 caption-2 text-muted"><MapPin className="size-3.5 shrink-0 text-shop" weight="fill" /><span className="truncate">{s.address}</span></p>
        <Badge tone="shop" className="w-fit">{s.category}</Badge>
      </div>
    </Link>
  );
}
