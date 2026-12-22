"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ChatCircleText, PencilSimple, Star } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { Review, ReviewSummary, ReviewTarget } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/field";
import { EmptyState, SectionHeader, Skeleton } from "@/components/ui/misc";

interface Eligibility { eligible: boolean; reason?: "LOGIN" | "OWN_LISTING" | "NO_COMPLETED_VISIT" | "ALREADY_REVIEWED"; review?: Review | null }
type ListResult = { data: Review[]; meta?: { total: number; summary?: ReviewSummary } };

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-hidden>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={cn("size-4", n <= Math.round(value) ? "text-shop" : "text-line")} weight="fill" />
      ))}
    </span>
  );
}

export function ReviewsSection({ targetType, targetId, className }: { targetType: ReviewTarget; targetId: string; className?: string }) {
  const { t, num, date } = useI18n();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const key = ["reviews", targetType, targetId];
  const list = useQuery({ queryKey: key, queryFn: async () => (await api.get<Review[]>("/reviews", { targetType, targetId, limit: 6 })) as ListResult });
  const eligibility = useQuery({
    queryKey: [...key, "eligibility", user?.id],
    queryFn: async () => (await api.get<Eligibility>("/reviews/eligibility", { targetType, targetId })).data,
    enabled: !!user,
  });

  const summary = list.data?.meta?.summary ?? { average: 0, count: 0, distribution: [0, 0, 0, 0, 0] };
  const mineReview = eligibility.data?.review ?? null;
  const canWrite = eligibility.data?.eligible || !!mineReview;

  return (
    <section className={cn("flex flex-col gap-8 py-12 lg:py-16", className)} aria-labelledby={`reviews-${targetId}`}>
      <SectionHeader
        title={t("review.title")}
        action={
          canWrite ? (
            <Button variant="secondary" size="sm" icon={mineReview ? <PencilSimple className="size-4" /> : <Star className="size-4" />} onClick={() => setOpen(true)}>
              {mineReview ? t("review.edit") : t("review.write")}
            </Button>
          ) : eligibility.data?.reason === "NO_COMPLETED_VISIT" ? (
            <p className="caption-2 text-subtle">{t("review.after")}</p>
          ) : null
        }
      />
      <span id={`reviews-${targetId}`} className="sr-only">{t("review.title")}</span>
      {list.isLoading ? (
        <Skeleton className="h-40 w-full rounded-3xl" />
      ) : !summary.count ? (
        <EmptyState tone="shop" icon={<ChatCircleText className="size-7" weight="duotone" />} title={t("review.none")} />
      ) : (
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-[280px_1fr]">
          <div className="card flex flex-col gap-4 p-5">
            <div className="flex items-end gap-3">
              <span className="heading-3 tabular-nums text-ink">{num(summary.average.toFixed(1))}</span>
              <span className="flex flex-col gap-1 pb-1.5">
                <Stars value={summary.average} />
                <span className="caption-5 text-subtle">{t("review.count", { n: summary.count })}</span>
              </span>
            </div>
            <ul className="flex flex-col gap-1.5">
              {[5, 4, 3, 2, 1].map((star) => {
                const n = summary.distribution[star - 1] ?? 0;
                return (
                  <li key={star} className="flex items-center gap-2 caption-3 text-muted">
                    <span className="w-3 tabular-nums">{num(star)}</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                      <span className="block h-full rounded-full bg-shop" style={{ width: `${(n / summary.count) * 100}%` }} />
                    </span>
                    <span className="w-6 text-right tabular-nums">{num(n)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6">
            {list.data?.data.map((r) => (
              <li key={r.id} className="card flex h-full flex-col gap-3 p-5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand-strong caption-3">{r.user.name.slice(0, 1).toUpperCase()}</span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate title-4 text-ink">{r.user.name}</span>
                    <span className="caption-5 text-subtle">{date(r.createdAt)}</span>
                  </span>
                  <span className="ml-auto" role="img" aria-label={t("review.stars", { n: r.rating })}>
                    <Stars value={r.rating} />
                  </span>
                </div>
                <p className="body-6 text-muted">{r.comment}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
      {open && <ReviewDialog key={mineReview?.id ?? "new"} targetType={targetType} targetId={targetId} existing={mineReview} onClose={() => setOpen(false)} />}
    </section>
  );
}

function ReviewDialog({ targetType, targetId, existing, onClose }: { targetType: ReviewTarget; targetId: string; existing: Review | null; onClose: () => void }) {
  const { t, num } = useI18n();
  const qc = useQueryClient();
  const [rating, setRating] = useState(existing?.rating ?? 5);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [error, setError] = useState<string>();

  const save = useMutation({
    mutationFn: () => (existing ? api.patch(`/reviews/${existing.id}`, { rating, comment }) : api.post("/reviews", { targetType, targetId, rating, comment })),
    onSuccess: () => {
      toast.success(t("review.thanks"));
      qc.invalidateQueries({ queryKey: ["reviews", targetType, targetId] });
      onClose();
    },
    onError: (err) => {
      if (!(err instanceof ApiError)) return;
      setError(err.fields.find((f) => f.path.endsWith("comment"))?.message);
      toast.error(err.message);
    },
  });

  return (
    <Dialog
      open
      onClose={onClose}
      title={existing ? t("review.edit") : t("review.write")}
      closeLabel={t("common.close")}
      footer={<Button size="lg" loading={save.isPending} disabled={comment.trim().length < 3} onClick={() => save.mutate()}>{t("review.post")}</Button>}
    >
      <div className="flex flex-col gap-5">
        <fieldset className="flex flex-col gap-2">
          <legend className="title-4 text-ink">{t("review.rating")}</legend>
          <div className="flex gap-1" role="radiogroup">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={t("review.stars", { n })}
                onClick={() => setRating(n)}
                className="inline-flex size-11 items-center justify-center rounded-xl transition-transform duration-300 hover:scale-110"
              >
                <Star className={cn("size-8", n <= rating ? "text-shop" : "text-line")} weight="fill" />
              </button>
            ))}
            <span className="ml-2 self-center caption-2 text-muted">{t("review.stars", { n: num(rating) })}</span>
          </div>
        </fieldset>
        <Textarea label={t("review.comment")} value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} error={error} rows={4} />
      </div>
    </Dialog>
  );
}
