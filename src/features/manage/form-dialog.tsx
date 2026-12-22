"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { cn, pick } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field as FieldBox, Input, Select, Textarea, Toggle, inputClass } from "@/components/ui/field";
import type { Field, Resource } from "./config";
import { Uploader } from "./uploader";

type Values = Record<string, unknown>;

const get = (o: unknown, path: string): unknown => path.split(".").reduce<unknown>((acc, k) => (acc && typeof acc === "object" ? (acc as Record<string, unknown>)[k] : undefined), o);

/** ISO → "YYYY-MM-DDTHH:mm" in Asia/Dhaka. */
const toDhakaInput = (iso: string) => {
  const d = new Date(new Date(iso).getTime() + 6 * 3600_000);
  return d.toISOString().slice(0, 16);
};

const initialValue = (f: Field, row?: Values): unknown => {
  const v = row ? row[f.key] : undefined;
  switch (f.type) {
    case "localized":
    case "localizedLong":
      return { en: (v as { en?: string })?.en ?? "", bn: (v as { bn?: string })?.bn ?? "" };
    case "tags":
      return Array.isArray(v) ? (v as string[]).join(", ") : "";
    case "images":
      return Array.isArray(v) ? v : [];
    case "image":
      return v ? [v as string] : [];
    case "spots":
      return Array.isArray(v) ? (v as { name: string; address: string }[]).map((s) => `${s.name} | ${s.address}`).join("\n") : "";
    case "date":
      return typeof v === "string" ? v.slice(0, 10) : "";
    case "datetime":
      return typeof v === "string" ? toDhakaInput(v) : "";
    case "boolean":
      return v ?? f.defaultValue ?? false;
    case "password":
      return "";
    default:
      return v ?? f.defaultValue ?? "";
  }
};

const serialize = (f: Field, v: unknown): unknown => {
  switch (f.type) {
    case "number":
    case "money":
      return v === "" || v === null ? undefined : Number(v);
    case "tags":
      return String(v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    case "image":
      return (v as string[])[0] ?? undefined;
    case "spots":
      return String(v ?? "").split("\n").map((line) => line.split("|").map((s) => s.trim())).filter(([n, a]) => n && a).map(([name, address]) => ({ name, address }));
    case "datetime":
      return v ? new Date(`${v}:00+06:00`).toISOString() : undefined;
    case "localized":
    case "localizedLong": {
      const o = v as { en: string; bn: string };
      return o.en || o.bn ? { en: o.en, bn: o.bn || o.en } : undefined;
    }
    case "password":
    case "date":
    case "tel":
    case "text":
    case "select":
    case "relation":
      return v === "" ? undefined : v;
    default:
      return v;
  }
};

function RelationSelect({ field, value, onChange, scope, error }: { field: Field; value: string; onChange: (v: string) => void; scope: "mine" | "admin"; error?: string }) {
  const { l, locale } = useI18n();
  const rel = field.relation!;
  const q = useQuery({
    queryKey: ["relation", rel.path, rel.scoped ? scope : "public"],
    queryFn: async () => (await api.get<Values[]>(rel.path, { limit: 100, ...(rel.scoped ? { scope } : {}) })).data,
    staleTime: 60_000,
  });
  const options = (q.data ?? []).map((r) => {
    const label = get(r, rel.label);
    return { value: String(r.id), label: typeof label === "object" ? pick(label, locale) : String(label ?? r.id) };
  });
  options.sort((a, b) => a.label.localeCompare(b.label));
  return <Select label={l(field.label)} value={value} onChange={(e) => onChange(e.target.value)} error={error} options={[{ value: "", label: "—" }, ...options]} required={field.required} />;
}

export function FormDialog({ resource, row, open, onClose, onSaved, scope }: { resource: Resource; row: Values | null; open: boolean; onClose: () => void; onSaved: () => void; scope: "mine" | "admin" }) {
  const { t, l } = useI18n();
  const isAdmin = scope === "admin";
  const fields = resource.fields.filter((f) => (isAdmin || !f.adminOnly) && (!row || !f.createOnly));
  const [values, setValues] = useState<Values>(() => Object.fromEntries(fields.map((f) => [f.key, initialValue(f, row ?? undefined)])));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = (k: string, v: unknown) => setValues((cur) => ({ ...cur, [k]: v }));

  const save = useMutation({
    mutationFn: () => {
      const body = Object.fromEntries(fields.map((f) => [f.key, serialize(f, values[f.key])]).filter(([, v]) => v !== undefined));
      return row ? api.patch(`${resource.path}/${row.id}`, body) : api.post(resource.path, body);
    },
    onSuccess: () => {
      toast.success(t("common.saved"));
      onSaved();
      onClose();
    },
    onError: (e) => {
      if (!(e instanceof ApiError)) return toast.error(t("common.errorBody"));
      setErrors(Object.fromEntries(e.fields.map((f) => [f.path.split(".").filter((p) => p !== "body")[0] ?? f.path, f.message])));
      toast.error(e.message);
    },
  });

  const render = (f: Field) => {
    const v = values[f.key];
    const err = errors[f.key];
    const label = `${l(f.label)}${f.required ? " *" : ""}`;
    switch (f.type) {
      case "localized":
      case "localizedLong": {
        const o = (v as { en: string; bn: string }) ?? { en: "", bn: "" };
        const Comp = f.type === "localizedLong" ? Textarea : Input;
        return (
          <FieldBox label={label} error={err}>
            <div className="grid gap-2 sm:grid-cols-2">
              <Comp aria-label={`${l(f.label)} EN`} placeholder="English" value={o.en} onChange={(e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => set(f.key, { ...o, en: e.target.value })} />
              <Comp aria-label={`${l(f.label)} BN`} placeholder="বাংলা" lang="bn" value={o.bn} onChange={(e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => set(f.key, { ...o, bn: e.target.value })} />
            </div>
          </FieldBox>
        );
      }
      case "textarea":
        return <Textarea label={label} value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)} error={err} rows={8} />;
      case "spots":
        return <Textarea label={label} value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)} error={err} rows={4} placeholder="Poushee Restaurant | Laboni Point" />;
      case "boolean":
        return (
          <FieldBox label={label} error={err}>
            <div className="flex h-10 items-center"><Toggle checked={!!v} onChange={(c) => set(f.key, c)} label={l(f.label)} /></div>
          </FieldBox>
        );
      case "select":
        return <Select label={label} value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)} error={err} options={[...(f.required ? [] : [{ value: "", label: "—" }]), ...(f.options ?? []).map((o) => ({ value: o, label: o.replaceAll("_", " ").toLowerCase() }))]} />;
      case "relation":
        return <RelationSelect field={{ ...f, label: { en: label, bn: label } }} value={String(v ?? "")} onChange={(x) => set(f.key, x)} scope={scope} error={err} />;
      case "images":
      case "image":
        return (
          <FieldBox label={label} error={err}>
            <Uploader value={(v as string[]) ?? []} onChange={(x) => set(f.key, x)} multiple={f.type === "images"} />
          </FieldBox>
        );
      default: {
        const type = f.type === "money" ? "number" : f.type === "datetime" ? "datetime-local" : f.type;
        return <Input label={label} type={type} step={f.type === "number" ? "any" : undefined} value={String(v ?? "")} onChange={(e) => set(f.key, e.target.value)} error={err} placeholder={f.placeholder} className={f.type === "money" ? "" : undefined} />;
      }
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="lg"
      title={`${l(resource.title)} · ${row ? t("common.edit") : t("common.add")}`}
      closeLabel={t("common.close")}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>{t("common.cancel")}</Button>
          <Button loading={save.isPending} onClick={() => save.mutate()}>{t("common.save")}</Button>
        </>
      }
    >
      <form onSubmit={(e) => { e.preventDefault(); save.mutate(); }} className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key} className={cn(f.full || f.type === "localizedLong" || f.type === "localized" ? "sm:col-span-2" : "")}>{render(f)}</div>
        ))}
        <button type="submit" hidden />
      </form>
      {errors._ && <p className={cn(inputClass, "mt-3 border-danger text-danger")}>{errors._}</p>}
    </Dialog>
  );
}
