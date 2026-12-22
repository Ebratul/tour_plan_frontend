"use client";

import { useDeferredValue, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CheckCircle, MagnifyingGlass, PencilSimple, Plus, Prohibit, Sun, Trash, XCircle } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n/dictionary";
import { cn, pick } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/field";
import { Badge, EmptyState, Pagination, Skeleton, StatusBadge } from "@/components/ui/misc";
import { Photo } from "@/components/shared/media";
import { QueryError } from "@/components/shared/query-state";
import type { Column, Resource } from "./config";
import { FormDialog } from "./form-dialog";

type Row = Record<string, unknown> & { id: string };
const get = (o: unknown, path: string): unknown => path.split(".").reduce<unknown>((acc, k) => (acc && typeof acc === "object" ? (acc as Record<string, unknown>)[k] : undefined), o);

function Cell({ row, col }: { row: Row; col: Column }) {
  const { t, locale, money, date, time } = useI18n();
  const v = get(row, col.key);
  if (v === undefined || v === null || v === "") return <span className="text-subtle">—</span>;
  switch (col.type) {
    case "localized":
      return <span className="line-clamp-1">{pick(v, locale)}</span>;
    case "money":
      return <span className="tabular-nums">{money(Number(v))}</span>;
    case "date":
      return <span className="whitespace-nowrap">{date(String(v))}</span>;
    case "datetime":
      return <span className="whitespace-nowrap">{date(String(v))} · {time(String(v))}</span>;
    case "boolean":
      return v ? <CheckCircle className="size-5 text-success" weight="fill" aria-label={t("common.yes")} /> : <XCircle className="size-5 text-subtle" aria-label={t("common.no")} />;
    case "status": {
      const s = String(v);
      const key = `status.${s}` as TKey;
      const role = `role.${s}` as TKey;
      const label = t(key) !== key ? t(key) : t(role) !== role ? t(role) : s.replaceAll("_", " ").toLowerCase();
      return <StatusBadge status={s} label={label} />;
    }
    case "image": {
      const src = Array.isArray(v) ? (v[0] as string | undefined) : String(v);
      return <Photo src={src} alt="" tone="place" rounded="rounded-lg" className="size-10" />;
    }
    case "list": {
      const arr = Array.isArray(v) ? v : [];
      const text = arr.map((x) => (typeof x === "object" && x ? `${pick((x as { name: unknown }).name, locale)} × ${(x as { qty?: number }).qty ?? 1}` : String(x))).join(", ");
      return <span className="line-clamp-1 max-w-56">{text}</span>;
    }
    default:
      return <span className="line-clamp-1 max-w-64">{String(v)}</span>;
  }
}

export function ResourceManager({ resource, scope }: { resource: Resource; scope: "mine" | "admin" }) {
  const { t, l, num } = useI18n();
  const qc = useQueryClient();
  const isAdmin = scope === "admin";
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const term = useDeferredValue(search.trim());
  const [editing, setEditing] = useState<Row | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const openForm = (row: Row | null) => { setEditing(row); setFormKey((k) => k + 1); setFormOpen(true); };
  const [deleting, setDeleting] = useState<Row | null>(null);
  const [today, setToday] = useState<Row | null>(null);
  const [portions, setPortions] = useState("");

  const canCreate = isAdmin ? resource.create : resource.vendorCreate;
  const canEdit = resource.edit && (isAdmin || resource.vendorCreate);
  const canRemove = resource.remove && (isAdmin || resource.vendorRemove);
  const canStatus = !!resource.statuses && (isAdmin || resource.vendorStatus);

  const listPath = resource.path;
  const query = { page, limit: 20, searchTerm: term || undefined, status: statusFilter || undefined, ...(resource.scoped || isAdmin ? { scope } : {}) };
  const q = useQuery({ queryKey: ["manage", resource.slug, scope, query], queryFn: () => api.get<Row[]>(listPath, query), placeholderData: keepPreviousData });
  const refresh = () => qc.invalidateQueries({ queryKey: ["manage", resource.slug] });

  const name = (row: Row) => {
    for (const k of ["name", "title", "busNumber", "pnr", "guestName", "email", "vendorName"]) {
      const v = row[k];
      if (v) return typeof v === "object" ? l(v as { en: string; bn: string }) : String(v);
    }
    return row.id;
  };

  const onError = (e: unknown) => toast.error(e instanceof ApiError ? e.message : t("common.errorBody"));
  const remove = useMutation({ mutationFn: (row: Row) => api.del(`${resource.path}/${row.id}`), onSuccess: () => { toast.success(t("common.deleted")); setDeleting(null); refresh(); }, onError });
  const setStatus = useMutation({ mutationFn: ({ row, status }: { row: Row; status: string }) => api.patch(`${resource.path}/${row.id}/status`, { status }), onSuccess: () => { toast.success(t("common.saved")); refresh(); }, onError });
  const setTodayMenu = useMutation({
    mutationFn: ({ row, onToday }: { row: Row; onToday: boolean }) => api.patch(`${resource.path}/${row.id}/today`, { onToday, portions: portions ? Number(portions) : null }),
    onSuccess: () => { toast.success(t("common.saved")); setToday(null); refresh(); },
    onError,
  });

  const rows = q.data?.data ?? [];
  const meta = q.data?.meta;

  const statusAction = (row: Row) => {
    if (!canStatus) return null;
    const current = String(row.status ?? "");
    const listing = resource.statuses!.includes("APPROVED");
    if (listing && isAdmin) {
      return (
        <>
          {current !== "APPROVED" && <Button size="sm" variant="soft" icon={<CheckCircle className="size-4" />} onClick={() => setStatus.mutate({ row, status: "APPROVED" })}>{t("admin.approve")}</Button>}
          {current === "PENDING" && <Button size="sm" variant="ghost" onClick={() => setStatus.mutate({ row, status: "REJECTED" })}>{t("admin.reject")}</Button>}
          {current === "APPROVED" && <Button size="sm" variant="ghost" icon={<Prohibit className="size-4" />} onClick={() => setStatus.mutate({ row, status: "BLOCKED" })}>{t("admin.block")}</Button>}
        </>
      );
    }
    if (resource.slug === "users") {
      return current === "BLOCKED"
        ? <Button size="sm" variant="soft" onClick={() => setStatus.mutate({ row, status: "ACTIVE" })}>{t("admin.unblock")}</Button>
        : <Button size="sm" variant="ghost" icon={<Prohibit className="size-4" />} onClick={() => setStatus.mutate({ row, status: "BLOCKED" })}>{t("admin.block")}</Button>;
    }
    return (
      <select aria-label={t("admin.setStatus")} value={current} onChange={(e) => setStatus.mutate({ row, status: e.target.value })} className="rounded-lg border border-line bg-surface px-2 py-1 caption-4 text-ink">
        {resource.statuses!.map((s) => <option key={s} value={s}>{t(`status.${s}` as TKey)}</option>)}
      </select>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row">
          <div className="w-full sm:max-w-xs">
            <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder={t("admin.searchIn", { name: l(resource.title) })} aria-label={t("common.search")} leading={<MagnifyingGlass className="size-4.5" />} />
          </div>
          {resource.statuses && (
            <select aria-label={t("common.status")} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="rounded-xl border border-line bg-surface px-3 py-2 body-6 text-ink">
              <option value="">{t("common.all")}</option>
              {resource.statuses.map((s) => <option key={s} value={s}>{t(`status.${s}` as TKey)}</option>)}
            </select>
          )}
        </div>
        {canCreate && <Button icon={<Plus className="size-4.5" weight="bold" />} onClick={() => openForm(null)}>{t("common.add")}</Button>}
      </div>

      {q.isLoading ? (
        <div className="card flex flex-col gap-3 p-4">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
      ) : q.error ? (
        <QueryError error={q.error} onRetry={() => q.refetch()} />
      ) : !rows.length ? (
        <EmptyState icon={<MagnifyingGlass className="size-7" weight="duotone" />} title={t("common.emptyTitle")} action={canCreate && <Button icon={<Plus className="size-4.5" />} onClick={() => openForm(null)}>{t("common.add")}</Button>} />
      ) : (
        <div className={cn("card overflow-hidden p-0 transition-opacity", q.isFetching && "opacity-70")}>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-line bg-surface-2/60">
                <tr>
                  {resource.columns.map((c) => <th key={c.key} scope="col" className="px-4 py-3 caption-3 whitespace-nowrap text-subtle">{l(c.label)}</th>)}
                  <th scope="col" className="px-4 py-3 text-right caption-3 text-subtle">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((row) => (
                  <tr key={row.id} className="body-6 text-ink transition-colors hover:bg-surface-2/50">
                    {resource.columns.map((c) => <td key={c.key} className="px-4 py-3 align-middle"><Cell row={row} col={c} /></td>)}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {statusAction(row)}
                        {resource.todayToggle && (
                          <Button size="sm" variant={row.onTodayMenu || (row.todayDate && String(row.todayDate).slice(0, 10) === new Date().toISOString().slice(0, 10)) ? "soft" : "ghost"} icon={<Sun className="size-4" />} onClick={() => { setPortions(""); setToday(row); }}>
                            {t("admin.today")}
                          </Button>
                        )}
                        {canEdit && <button onClick={() => openForm(row)} aria-label={`${t("common.edit")} ${name(row)}`} title={t("common.edit")} className="inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink"><PencilSimple className="size-4.5" /></button>}
                        {canRemove && <button onClick={() => setDeleting(row)} aria-label={`${t("common.delete")} ${name(row)}`} title={t("common.delete")} className="inline-flex size-9 items-center justify-center rounded-lg text-muted hover:bg-danger/10 hover:text-danger"><Trash className="size-4.5" /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between gap-4 border-t border-line px-4 py-3">
            <span className="caption-4 text-subtle">{num(meta?.total ?? rows.length)}</span>
            <Pagination page={page} totalPages={meta?.totalPages ?? 1} onChange={setPage} labels={{ prev: t("common.prev"), next: t("common.next"), page: `${num(page)} / ${num(meta?.totalPages ?? 1)}` }} />
          </div>
        </div>
      )}

      {(canCreate || canEdit) && <FormDialog key={formKey} resource={resource} row={editing} open={formOpen} onClose={() => setFormOpen(false)} onSaved={refresh} scope={scope} />}

      <Dialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        size="sm"
        title={`${t("common.delete")}: ${deleting ? name(deleting) : ""}`}
        closeLabel={t("common.close")}
        footer={<><Button variant="secondary" onClick={() => setDeleting(null)}>{t("common.cancel")}</Button><Button variant="danger" loading={remove.isPending} onClick={() => deleting && remove.mutate(deleting)}>{t("common.delete")}</Button></>}
      >
        <p className="body-6 text-muted">{t("common.deleteConfirm")}</p>
      </Dialog>

      <Dialog
        open={!!today}
        onClose={() => setToday(null)}
        size="sm"
        title={`${t("admin.today")}: ${today ? name(today) : ""}`}
        closeLabel={t("common.close")}
        footer={<><Button variant="secondary" loading={setTodayMenu.isPending} onClick={() => today && setTodayMenu.mutate({ row: today, onToday: false })}>{t("admin.removeToday")}</Button><Button loading={setTodayMenu.isPending} onClick={() => today && setTodayMenu.mutate({ row: today, onToday: true })}>{t("admin.addToday")}</Button></>}
      >
        <Input label={t("admin.portions")} type="number" min={1} value={portions} onChange={(e) => setPortions(e.target.value)} hint={t("admin.portionsHint")} />
      </Dialog>
      {!!resource.statuses && !isAdmin && !resource.vendorStatus && <Badge>{t("dash.pendingNote")}</Badge>}
    </div>
  );
}
