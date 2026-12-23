"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ArrowsClockwise, Brain, CloudArrowUp, CreditCard, Database, Gear, Graph, Lightning, Ticket } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n/dictionary";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea, Toggle } from "@/components/ui/field";
import { Badge, IconTile, Skeleton, type Tone } from "@/components/ui/misc";
import { QueryError } from "@/components/shared/query-state";
import { ManageHeader } from "./admin-resource-page";

type Value = string | number | boolean;
interface Setting { key: string; group: string; label: string; type: "text" | "secret" | "number" | "boolean" | "textarea" | "select"; value: Value; options?: string[]; description?: string; isSet: boolean }
interface AgentStatus { status: string; uptime: number; configured?: boolean; enabled?: boolean; model?: string; embedding?: string; langsmith?: boolean }

const GROUP_META: Record<string, { icon: typeof Brain; tone: Tone }> = {
  ai: { icon: Brain, tone: "plan" },
  embedding: { icon: Graph, tone: "place" },
  rag: { icon: Database, tone: "bus" },
  langsmith: { icon: Lightning, tone: "shop" },
  site: { icon: Gear, tone: "neutral" },
  booking: { icon: Ticket, tone: "stay" },
  payment: { icon: CreditCard, tone: "food" },
  storage: { icon: CloudArrowUp, tone: "place" },
};

function AgentPanel() {
  const { t } = useI18n();
  const status = useQuery({ queryKey: ["agent-status"], queryFn: async () => (await api.get<AgentStatus>("/chatbot/status")).data, retry: false });
  const rebuild = useMutation({
    mutationFn: async () => (await api.post<{ chunks: number; documents: number }>("/chatbot/reindex")).data,
    onSuccess: (r) => { toast.success(t("admin.rebuilt", { chunks: r.chunks, docs: r.documents })); status.refetch(); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : t("common.errorBody")),
  });
  const s = status.data;
  const online = !!s?.status && !status.error;
  return (
    <div className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
      <span className={`relative inline-flex size-3 rounded-full ${online ? "bg-success" : "bg-danger"}`}>
        {online && <span className="absolute inset-0 animate-ping rounded-full bg-success/60" />}
      </span>
      <div className="flex flex-1 flex-col gap-1">
        <p className="title-3 text-ink">{t("admin.agentStatus")}</p>
        <div className="flex flex-wrap gap-2 caption-2 text-muted">
          {status.isLoading ? <Skeleton className="h-4 w-48" /> : online ? (
            <>
              <Badge tone={s?.configured ? "success" : "warning"}>{s?.configured ? t("admin.configured") : t("admin.notConfigured")}</Badge>
              {s?.model && <Badge>{s.model}</Badge>}
              {s?.embedding && <Badge tone="place">{s.embedding}</Badge>}
              {s?.langsmith && <Badge tone="shop">LangSmith</Badge>}
            </>
          ) : <span>{t("admin.agentOffline")}</span>}
        </div>
      </div>
      <Button variant="secondary" icon={<ArrowsClockwise className="size-4.5" />} loading={rebuild.isPending} disabled={!online} onClick={() => rebuild.mutate()}>{t("admin.rebuild")}</Button>
    </div>
  );
}

export function SettingsView() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["settings"], queryFn: async () => (await api.get<Setting[]>("/settings")).data });
  const [draft, setDraft] = useState<Record<string, Value>>({});

  const groups = useMemo(() => {
    const map = new Map<string, Setting[]>();
    for (const s of q.data ?? []) map.set(s.group, [...(map.get(s.group) ?? []), s]);
    return [...map.entries()];
  }, [q.data]);

  const changed = (q.data ?? []).filter((s) => draft[s.key] !== undefined && draft[s.key] !== s.value);
  const save = useMutation({
    mutationFn: async () => (await api.patch<Setting[]>("/settings", { values: Object.fromEntries(changed.map((s) => [s.key, draft[s.key]!])) })).data,
    onSuccess: (data) => { qc.setQueryData(["settings"], data); setDraft({}); toast.success(t("common.saved")); qc.invalidateQueries({ queryKey: ["agent-status"] }); },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : t("common.errorBody")),
  });

  const field = (s: Setting) => {
    const v = s.key in draft ? draft[s.key] : s.value;
    const set = (x: Value) => setDraft((d) => ({ ...d, [s.key]: x }));
    switch (s.type) {
      case "boolean":
        return (
          <div className="flex items-center justify-between gap-4 rounded-2xl bg-surface-2 px-4 py-3">
            <div><p className="title-4 text-ink">{s.label}</p>{s.description && <p className="caption-5 text-subtle">{s.description}</p>}</div>
            <Toggle checked={!!v} onChange={set} label={s.label} />
          </div>
        );
      case "textarea":
        return <Textarea label={s.label} value={String(v ?? "")} onChange={(e) => set(e.target.value)} rows={8} hint={s.description} />;
      case "select":
        return <Select label={s.label} value={String(v ?? "")} onChange={(e) => set(e.target.value)} options={(s.options ?? []).map((o) => ({ value: o, label: o }))} hint={s.description} />;
      case "secret":
        return <Input label={s.label} type="password" autoComplete="off" value={String(v ?? "")} onFocus={() => String(v).startsWith("••••") && set("")} onChange={(e) => set(e.target.value)} placeholder={s.isSet ? "••••••••" : ""} hint={t("admin.secretHint")} />;
      case "number":
        return <Input label={s.label} type="number" step="any" value={String(v ?? "")} onChange={(e) => set(e.target.value === "" ? "" : Number(e.target.value))} hint={s.description} />;
      default:
        return <Input label={s.label} value={String(v ?? "")} onChange={(e) => set(e.target.value)} hint={s.description} />;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <ManageHeader title={t("admin.settings")} tone="neutral" icon="gear" action={<Button loading={save.isPending} disabled={!changed.length} onClick={() => save.mutate()}>{t("common.save")}{changed.length ? ` · ${changed.length}` : ""}</Button>} />
      <AgentPanel />
      {q.isLoading ? (
        <Skeleton className="h-96 rounded-3xl" />
      ) : q.error ? (
        <QueryError error={q.error} onRetry={() => q.refetch()} />
      ) : (
        groups.map(([group, items]) => {
          const meta = GROUP_META[group] ?? GROUP_META.site!;
          return (
            <section key={group} className="card flex flex-col gap-5 p-5" aria-labelledby={`g-${group}`}>
              <div className="flex items-center gap-3">
                <IconTile tone={meta.tone} className="size-10"><meta.icon className="size-5" weight="duotone" /></IconTile>
                <h2 id={`g-${group}`} className="title-2 text-ink">{t(`admin.settings.${group}` as TKey)}</h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {items.map((s) => <div key={s.key} className={s.type === "textarea" ? "md:col-span-2" : ""}>{field(s)}</div>)}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}
