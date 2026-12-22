"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { Badge, EmptyState, Pagination, Skeleton } from "@/components/ui/misc";
import { QueryError } from "@/components/shared/query-state";
import { ClockCounterClockwise } from "@phosphor-icons/react";
import { ManageHeader } from "./admin-resource-page";

interface Audit { id: string; action: string; entity: string; entityId: string; createdAt: string; adminId: string }

export function AuditView() {
  const { t, num, date, time } = useI18n();
  const [page, setPage] = useState(1);
  const q = useQuery({ queryKey: ["audit", page], queryFn: () => api.get<Audit[]>("/admin/audit-logs", { page, limit: 30 }), placeholderData: keepPreviousData });
  const rows = q.data?.data ?? [];
  return (
    <div className="flex flex-col gap-6">
      <ManageHeader title={t("admin.audit")} tone="neutral" icon="audit" />
      {q.isLoading ? <Skeleton className="h-96 rounded-3xl" /> : q.error ? <QueryError error={q.error} onRetry={() => q.refetch()} /> : !rows.length ? (
        <EmptyState icon={<ClockCounterClockwise className="size-7" weight="duotone" />} title={t("common.emptyTitle")} />
      ) : (
        <div className="card overflow-hidden p-0">
          <ul className="divide-y divide-line">
            {rows.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <Badge tone={a.action === "DELETE" ? "danger" : a.action === "CREATE" ? "success" : "brand"}>{a.action}</Badge>
                <span className="title-4 text-ink">{a.entity}</span>
                <span className="font-mono text-xs text-subtle">{a.entityId}</span>
                <span className="ml-auto caption-2 text-muted">{a.adminId.slice(-6)} · {date(a.createdAt, { day: "numeric", month: "short" })} {time(a.createdAt)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-line px-4 py-3">
            <Pagination page={page} totalPages={q.data?.meta?.totalPages ?? 1} onChange={setPage} labels={{ prev: t("common.prev"), next: t("common.next"), page: `${num(page)} / ${num(q.data?.meta?.totalPages ?? 1)}` }} />
          </div>
        </div>
      )}
    </div>
  );
}
