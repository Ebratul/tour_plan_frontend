"use client";

import { useDeferredValue, useState } from "react";
import { MagnifyingGlass, MapTrifold } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { Input } from "@/components/ui/field";
import { EmptyState, PageHeader, Reveal } from "@/components/ui/misc";
import { CardGridSkeleton, DestinationCard } from "@/components/shared/cards";
import { QueryError } from "@/components/shared/query-state";
import { useDestinations } from "../queries";

export function DestinationsView() {
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const term = useDeferredValue(search.trim());
  const q = useDestinations({ searchTerm: term || undefined, limit: 48 });
  return (
    <div className="container-page">
      <PageHeader title={t("dest.title")} subtitle={t("dest.subtitle")} tone="place" icon={<MapTrifold className="size-7" weight="duotone" />} />
      <div className="mb-8 max-w-md">
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("dest.searchPlaceholder")} aria-label={t("common.search")} leading={<MagnifyingGlass className="size-4.5" />} />
      </div>
      {q.isLoading ? (
        <CardGridSkeleton />
      ) : q.error ? (
        <QueryError error={q.error} onRetry={() => q.refetch()} />
      ) : !q.data?.data.length ? (
        <EmptyState tone="place" icon={<MapTrifold className="size-7" weight="duotone" />} title={t("dest.empty")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {q.data.data.map((d, i) => (
            <Reveal key={d.id} delay={Math.min(i * 0.05, 0.3)} className="h-full">
              <DestinationCard d={d} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
