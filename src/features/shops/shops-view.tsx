"use client";

import { useDeferredValue, useState } from "react";
import { MagnifyingGlass, Storefront } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/field";
import { EmptyState, PageHeader, Reveal, SectionHeader } from "@/components/ui/misc";
import { CardGridSkeleton } from "@/components/shared/cards";
import { QueryError } from "@/components/shared/query-state";
import { useProducts, useShops } from "../queries";
import { ProductCard, ShopCard } from "./cards";

export function ShopsView() {
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const term = useDeferredValue(search.trim());
  const products = useProducts({ searchTerm: term || undefined, category: category || undefined, limit: 48 });
  const shops = useShops();
  const categories = [...new Set((products.data?.data ?? []).map((p) => p.category))].sort();

  return (
    <div className="container-page">
      <PageHeader title={t("shop.title")} subtitle={t("shop.subtitle")} tone="shop" icon={<Storefront className="size-7" weight="duotone" />} />

      {!!shops.data?.data.length && (
        <section className="mb-12 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3" aria-label={t("shop.shops")}>
          {shops.data.data.map((s) => <ShopCard key={s.id} s={s} />)}
        </section>
      )}

      <SectionHeader title={t("shop.products")} className="mb-6" />
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="w-full sm:max-w-sm">
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("shop.search")} aria-label={t("shop.search")} leading={<MagnifyingGlass className="size-4.5" />} />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("common.all")}>
          {["", ...(category && !categories.includes(category) ? [category] : []), ...categories].map((c) => (
            <button key={c || "all"} onClick={() => setCategory(c)} aria-pressed={category === c} className={cn("rounded-full border px-3 py-1 caption-1 transition-colors duration-300", category === c ? "border-transparent bg-ink text-bg" : "border-line bg-surface text-muted hover:text-ink")}>
              {c || t("common.all")}
            </button>
          ))}
        </div>
      </div>

      {products.isLoading ? (
        <CardGridSkeleton count={8} />
      ) : products.error ? (
        <QueryError error={products.error} onRetry={() => products.refetch()} />
      ) : !products.data?.data.length ? (
        <EmptyState tone="shop" icon={<Storefront className="size-7" weight="duotone" />} title={t("shop.empty")} />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {products.data.data.map((p, i) => (
            <Reveal key={p.id} delay={Math.min(i * 0.03, 0.3)} className="h-full">
              <ProductCard p={p} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
