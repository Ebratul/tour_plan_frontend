"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { ChatCircleText, UsersThree } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { ForumKind, ForumTopic } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/field";
import { useDestinations } from "../queries";

export function AskDialog({ open, onClose, kind: initialKind }: { open: boolean; onClose: () => void; kind: ForumKind }) {
  const { t, l } = useI18n();
  const router = useRouter();
  const [kind, setKind] = useState<ForumKind>(initialKind);
  const [form, setForm] = useState({ title: "", body: "", destinationId: "", startDate: "", endDate: "", spots: "4", budgetPerPerson: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const places = useDestinations({ limit: 100, sortBy: "createdAt", sortOrder: "asc" });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const trip = kind === "TRIP";

  const save = useMutation({
    mutationFn: () =>
      api.post<ForumTopic>("/forum-topics", {
        kind,
        title: form.title,
        body: form.body,
        destinationId: form.destinationId || null,
        ...(trip
          ? { startDate: form.startDate || null, endDate: form.endDate || null, spots: form.spots ? Number(form.spots) : null, budgetPerPerson: form.budgetPerPerson ? Number(form.budgetPerPerson) : null }
          : {}),
      }),
    onSuccess: (res) => {
      toast.success(t("forum.created"));
      onClose();
      router.push(`/forum/${res.data.id}`);
    },
    onError: (err) => {
      if (!(err instanceof ApiError)) return;
      setErrors(Object.fromEntries(err.fields.map((f) => [f.path.split(".").pop() ?? f.path, f.message])));
      if (!err.fields.length) toast.error(err.message);
    },
  });

  const kinds: { value: ForumKind; label: string; icon: typeof UsersThree }[] = [
    { value: "QUESTION", label: t("forum.ask"), icon: ChatCircleText },
    { value: "TRIP", label: t("forum.newTrip"), icon: UsersThree },
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={trip ? t("forum.newTrip") : t("forum.ask")}
      closeLabel={t("common.cancel")}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>
          <Button loading={save.isPending} onClick={() => { setErrors({}); save.mutate(); }}>{t("forum.post")}</Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div role="radiogroup" aria-label={t("forum.f.kind")} className="grid grid-cols-2 gap-3">
          {kinds.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              role="radio"
              aria-checked={kind === value}
              onClick={() => setKind(value)}
              className={cn(
                "flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors duration-300",
                kind === value ? (value === "TRIP" ? "border-place bg-place/8" : "border-plan bg-plan/8") : "border-line hover:bg-surface-2",
              )}
            >
              <span className={cn("inline-flex size-10 items-center justify-center rounded-xl", value === "TRIP" ? "bg-place/12 text-place" : "bg-plan/12 text-plan")}>
                <Icon className="size-5" weight="duotone" />
              </span>
              <span className="button-md text-ink">{label}</span>
            </button>
          ))}
        </div>

        <Input label={t("forum.f.title")} value={form.title} onChange={set("title")} error={errors.title} placeholder={trip ? t("forum.f.titleTrip") : t("forum.f.titleQuestion")} maxLength={140} />
        <Textarea label={t("forum.f.body")} value={form.body} onChange={set("body")} error={errors.body} rows={4} maxLength={5000} />
        <Select
          label={t("forum.f.place")}
          value={form.destinationId}
          onChange={set("destinationId")}
          error={errors.destinationId}
          options={[{ value: "", label: t("forum.anyPlace") }, ...(places.data?.data ?? []).map((d) => ({ value: d.id, label: l(d.name) })).sort((a, b) => a.label.localeCompare(b.label))]}
        />
        {trip && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input type="date" label={t("forum.f.start")} value={form.startDate} onChange={set("startDate")} error={errors.startDate} />
            <Input type="date" label={t("forum.f.end")} value={form.endDate} min={form.startDate || undefined} onChange={set("endDate")} error={errors.endDate} />
            <Input type="number" min={1} max={50} label={t("forum.f.spots")} value={form.spots} onChange={set("spots")} error={errors.spots} />
            <Input type="number" min={0} step={500} label={t("forum.f.budget")} value={form.budgetPerPerson} onChange={set("budgetPerPerson")} error={errors.budgetPerPerson} />
          </div>
        )}
      </div>
    </Dialog>
  );
}
