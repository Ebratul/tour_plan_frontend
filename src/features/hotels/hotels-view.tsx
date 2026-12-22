"use client";

import { useSearchParams } from "next/navigation";
import { useDeferredValue, useState } from "react";
import { Bed, MagnifyingGlass } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { Input, Select } from "@/components/ui/field";
import { EmptyState, PageHeader, Pagination, Reveal } from "@/components/ui/misc";
import { CardGridSkeleton, HotelCard } from "@/components/shared/cards";
import { QueryError } from "@/components/shared/query-state";
import { useDestinations, useHotels } from "../queries";

export function HotelsView() {
  const { t, l, num } = useI18n();
  const params = useSearchParams();
  const [search, setSearch] = useState("");
  const [destinationId, setDestinationId] = useState(params.get("destinationId") ?? "");
  const [sortBy, setSortBy] = useState("value");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);
  const term = useDeferredValue(search.trim());
  const destinations = useDestinations({ limit: 100 });
  const q = useHotels({ searchTerm: term || undefined, destinationId: destinationId || undefined, sortBy, maxPrice: maxPrice || undefined, page, limit: 12 });

  const reset = <T,>(fn: (v: T) => void) => (v: T) => {
    fn(v);
    setPage(1);
  };

  return (
    <div className="container-page">
      <PageHeader title={t("hotel.title")} subtitle={t("hotel.subtitle")} tone="stay" icon={<Bed className="size-7" weight="duotone" />} />
      <div className="card mb-8 grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <Input label={t("common.search")} value={search} onChange={(e) => reset(setSearch)(e.target.value)} leading={<MagnifyingGlass className="size-4.5" />} />
        <Select
          label={t("hotel.destination")}
          value={destinationId}
          onChange={(e) => reset(setDestinationId)(e.target.value)}
          options={[{ value: "", label: t("hotel.anyDestination") }, ...(destinations.data?.data ?? []).map((d) => ({ value: d.id, label: l(d.name) }))]}
        />
        <Select
          label={t("hotel.sort")}
          value={sortBy}
          onChange={(e) => reset(setSortBy)(e.target.value)}
          options={[
            { value: "value", label: t("hotel.sort.value") },
            { value: "price", label: t("hotel.sort.price") },
            { value: "rating", label: t("hotel.sort.rating") },
          ]}
        />
        <Input label={t("hotel.maxPrice")} type="number" inputMode="numeric" min={0} step={500} value={maxPrice} onChange={(e) => reset(setMaxPrice)(e.target.value)} placeholder="৳" />
      </div>

      {q.isLoading ? (
        <CardGridSkeleton />
      ) : q.error ? (
        <QueryError error={q.error} onRetry={() => q.refetch()} />
      ) : !q.data?.data.length ? (
        <EmptyState tone="stay" icon={<Bed className="size-7" weight="duotone" />} title={t("hotel.empty")} />
      ) : (
        <div className="flex flex-col gap-10">
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {q.data.data.map((h, i) => (
              <Reveal key={h.id} delay={Math.min(i * 0.04, 0.3)} className="h-full">
                <HotelCard h={h} best={sortBy === "value" && page === 1 && i === 0} />
              </Reveal>
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={q.data.meta?.totalPages ?? 1}
            onChange={setPage}
            labels={{ prev: t("common.prev"), next: t("common.next"), page: `${num(page)} / ${num(q.data.meta?.totalPages ?? 1)}` }}
          />
        </div>
      )}
    </div>
  );
}
