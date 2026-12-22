"use client";

import { useDeferredValue, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowsClockwise, Broom, Bug, Info, MagnifyingGlass, Warning, XCircle } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, Drawer } from "@/components/ui/dialog";
import { Input, Toggle } from "@/components/ui/field";
import { EmptyState, Pagination, Skeleton, StatusBadge, tones, type Tone } from "@/components/ui/misc";
import { QueryError } from "@/components/shared/query-state";
import { ManageHeader } from "./admin-resource-page";

type Level = "DEBUG" | "INFO" | "WARN" | "ERROR";
interface Log { id: string; level: Level; source: string; message: string; method?: string | null; path?: string | null; statusCode?: number | null; durationMs?: number | null; ip?: string | null; userId?: string | null; stack?: string | null; context?: unknown; createdAt: string }
interface Stats { last24h: Partial<Record<Level, number>>; sources: Record<string, number>; total: number }

const LEVELS: { level: Level; icon: typeof Bug; tone: Tone }[] = [
  { level: "ERROR", icon: XCircle, tone: "danger" },
  { level: "WARN", icon: Warning, tone: "warning" },
  { level: "INFO", icon: Info, tone: "brand" },
  { level: "DEBUG", icon: Bug, tone: "neutral" },
];

export function LogsView() {
  const { t, num, date, time } = useI18n();
  const qc = useQueryClient();
  const [level, setLevel] = useState<Level | "">("");
  const [source, setSource] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [auto, setAuto] = useState(true);
  const [open, setOpen] = useState<Log | null>(null);
  const [clearing, setClearing] = useState(false);
  const term = useDeferredValue(search.trim());
  const query = { page, limit: 50, level: level || undefined, source: source || undefined, searchTerm: term || undefined };

  const stats = useQuery({ queryKey: ["log-stats"], queryFn: async () => (await api.get<Stats>("/logs/stats")).data, refetchInterval: auto ? 10_000 : false });
  const logs = useQuery({ queryKey: ["logs", query], queryFn: () => api.get<Log[]>("/logs", query), refetchInterval: auto ? 10_000 : false, placeholderData: keepPreviousData });
  const clear = useMutation({
    mutationFn: async () => (await api.del<{ deleted: number }>("/logs", { olderThanDays: 7 })).data,
    onSuccess: (r) => { toast.success(t("logs.cleared", { n: r?.deleted ?? 0 })); setClearing(false); qc.invalidateQueries({ queryKey: ["logs"] }); qc.invalidateQueries({ queryKey: ["log-stats"] }); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : t("common.errorBody")),
  });

  const sources = Object.keys(stats.data?.sources ?? {});
  const rows = logs.data?.data ?? [];
  const meta = logs.data?.meta;

  return (
    <div className="flex flex-col gap-6">
      <ManageHeader
        title={t("logs.title")}
        tone="danger"
        icon="pulse"
        action={
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 caption-1 text-muted">
              <Toggle checked={auto} onChange={setAuto} label={t("logs.autoRefresh")} />
              <span className="hidden sm:inline">{t("logs.autoRefresh")}</span>
            </label>
            <Button variant="secondary" size="sm" icon={<ArrowsClockwise className="size-4" />} onClick={() => { logs.refetch(); stats.refetch(); }} aria-label={t("common.retry")} />
            <Button variant="secondary" size="sm" icon={<Broom className="size-4" />} onClick={() => setClearing(true)}>{t("logs.clearOld")}</Button>
          </div>
        }
      />

      {/* Level cards double as filters */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {LEVELS.map((l) => {
          const active = level === l.level;
          return (
            <button key={l.level} onClick={() => { setLevel(active ? "" : l.level); setPage(1); }} aria-pressed={active} className={cn("card lift flex items-center gap-4 p-4 text-left", active && "ring-2 ring-brand")}>
              <span className={cn("inline-flex size-11 items-center justify-center rounded-2xl", tones[l.tone])}><l.icon className="size-5" weight="duotone" /></span>
              <span>
                <span className="block caption-4 text-subtle">{l.level} · 24h</span>
                <span className="block heading-6 tabular-nums text-ink">{stats.isLoading ? "…" : num(stats.data?.last24h[l.level] ?? 0)}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="w-full sm:max-w-sm">
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder={t("logs.message")} aria-label={t("common.search")} leading={<MagnifyingGlass className="size-4.5" />} />
        </div>
        <select aria-label={t("logs.source")} value={source} onChange={(e) => { setSource(e.target.value); setPage(1); }} className="rounded-xl border border-line bg-surface px-3 py-2 body-6 text-ink">
          <option value="">{t("logs.source")}: {t("common.all")}</option>
          {sources.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {logs.isLoading ? (
        <div className="card flex flex-col gap-2 p-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-10" />)}</div>
      ) : logs.error ? (
        <QueryError error={logs.error} onRetry={() => logs.refetch()} />
      ) : !rows.length ? (
        <EmptyState tone="success" icon={<Info className="size-7" weight="duotone" />} title={t("logs.empty")} />
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-line bg-surface-2/60">
                <tr>
                  {[t("logs.time"), t("logs.level"), t("logs.source"), t("logs.request"), t("logs.message")].map((h) => <th key={h} scope="col" className="px-4 py-3 caption-3 whitespace-nowrap text-subtle">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((log) => (
                  <tr key={log.id} onClick={() => setOpen(log)} onKeyDown={(e) => e.key === "Enter" && setOpen(log)} tabIndex={0} className="cursor-pointer body-6 text-ink transition-colors hover:bg-surface-2/50 focus:bg-surface-2/50 focus:outline-none">
                    <td className="px-4 py-2.5 caption-2 whitespace-nowrap text-muted">{date(log.createdAt, { day: "numeric", month: "short" })} · {time(log.createdAt)}</td>
                    <td className="px-4 py-2.5"><StatusBadge status={log.level} label={log.level} /></td>
                    <td className="px-4 py-2.5 caption-1 text-muted">{log.source}</td>
                    <td className="px-4 py-2.5 font-mono text-xs whitespace-nowrap text-muted">
                      {log.method && <span className="text-ink">{log.method} </span>}
                      <span className="inline-block max-w-56 truncate align-bottom">{log.path ?? ""}</span>
                      {log.statusCode && <span className={cn("ml-1", log.statusCode >= 500 ? "text-danger" : log.statusCode >= 400 ? "text-warning" : "text-success")}>{log.statusCode}</span>}
                    </td>
                    <td className="px-4 py-2.5"><span className="line-clamp-1 max-w-xl">{log.message}</span></td>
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

      <Drawer open={!!open} onClose={() => setOpen(null)} title={t("logs.details")} closeLabel={t("common.close")}>
        {open && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={open.level} label={open.level} />
              <span className="caption-1 text-muted">{open.source}</span>
              <span className="caption-2 text-subtle">{date(open.createdAt)} · {time(open.createdAt)}</span>
            </div>
            <p className="body-2 text-ink break-words">{open.message}</p>
            <dl className="grid grid-cols-2 gap-3">
              {([
                [t("logs.request"), open.method || open.path ? `${open.method ?? ""} ${open.path ?? ""}` : null],
                [t("common.status"), open.statusCode],
                [t("logs.duration"), open.durationMs != null ? `${open.durationMs} ms` : null],
                [t("logs.user"), open.userId],
                ["IP", open.ip],
                
              ] as const).filter(([, v]) => v !== null && v !== undefined && v !== "").map(([k, v]) => (
                <div key={k} className="rounded-xl bg-surface-2 px-3 py-2">
                  <dt className="caption-5 text-subtle">{k}</dt>
                  <dd className="font-mono text-xs break-all text-ink">{String(v)}</dd>
                </div>
              ))}
            </dl>
            {open.stack && (
              <div className="flex flex-col gap-2">
                <p className="title-4 text-ink">{t("logs.stack")}</p>
                <pre className="max-h-80 overflow-auto rounded-2xl bg-[#131209] p-4 font-mono text-xs leading-relaxed text-[#e9e7df]">{open.stack}</pre>
              </div>
            )}
            {open.context != null && (
              <div className="flex flex-col gap-2">
                <p className="title-4 text-ink">{t("logs.context")}</p>
                <pre className="max-h-80 overflow-auto rounded-2xl bg-surface-2 p-4 font-mono text-xs leading-relaxed text-ink">{JSON.stringify(open.context, null, 2)}</pre>
              </div>
            )}
            <Button variant="secondary" onClick={() => { navigator.clipboard?.writeText(JSON.stringify(open, null, 2)); toast.success(t("common.saved")); }}>{t("logs.copy")}</Button>
          </div>
        )}
      </Drawer>

      <Dialog open={clearing} onClose={() => setClearing(false)} size="sm" title={t("logs.clearOld")} closeLabel={t("common.close")} footer={<><Button variant="secondary" onClick={() => setClearing(false)}>{t("common.cancel")}</Button><Button variant="danger" loading={clear.isPending} onClick={() => clear.mutate()}>{t("common.delete")}</Button></>}>
        <p className="body-6 text-muted">{t("logs.clearConfirm")}</p>
      </Dialog>
    </div>
  );
}
