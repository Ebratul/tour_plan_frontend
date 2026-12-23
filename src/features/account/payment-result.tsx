"use client";

import { useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { motion } from "motion/react";
import { CheckCircle, Clock, Prohibit, XCircle } from "@phosphor-icons/react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { Payment } from "@/lib/types";
import { ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/misc";

type Shown = "paid" | "pending" | "failed" | "cancelled";
const LOOK: Record<Shown, { icon: typeof CheckCircle; color: string }> = {
  paid: { icon: CheckCircle, color: "var(--color-success)" },
  pending: { icon: Clock, color: "var(--color-warning)" },
  failed: { icon: XCircle, color: "var(--color-danger)" },
  cancelled: { icon: Prohibit, color: "var(--color-muted)" },
};

const fromPayment = (p: Payment): Shown =>
  p.status === "PAID" || p.status === "REFUNDED" || p.status === "REFUND_PENDING" ? "paid" : p.status === "PENDING" ? "pending" : p.status === "CANCELLED" ? "cancelled" : "failed";

/** Landing page after bKash or SSLCommerz. The server already decided; this page only reads the stored payment. */
export function PaymentResult() {
  const { t, money } = useI18n();
  const params = useSearchParams();
  const { user, ready } = useAuth();
  const qc = useQueryClient();
  const id = params.get("id");
  const q = useQuery({ queryKey: ["payment", id], queryFn: async () => (await api.get<Payment>(`/payments/${id}`)).data, enabled: !!id && !!user });
  const hint = (["paid", "pending", "failed", "cancelled"] as const).find((s) => s === params.get("status")) ?? "failed";
  const shown: Shown = q.data ? fromPayment(q.data) : hint;
  const look = LOOK[shown];

  useEffect(() => {
    if (q.data) qc.invalidateQueries({ queryKey: ["mine"] });
  }, [q.data, qc]);

  const loading = !ready || (!!id && !!user && q.isLoading);
  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center pt-28 pb-16">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="card flex w-full max-w-md flex-col items-center gap-5 p-8 text-center">
        {loading ? (
          <>
            <Skeleton className="size-20 rounded-full" />
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-64" />
          </>
        ) : (
          <>
            <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="inline-flex size-20 items-center justify-center rounded-full" style={{ background: `color-mix(in oklab, ${look.color} 14%, transparent)`, color: look.color }}>
              <look.icon className="size-11" weight="fill" />
            </motion.span>
            <h1 className="heading-6 text-ink">{t(`pay.result.${shown}`)}</h1>
            <p className="body-5 text-muted">{shown === "paid" ? t("pay.result.paidBody", { amount: money(q.data?.amount ?? 0) }) : t("pay.result.retryBody")}</p>
            {q.data && (
              <dl className="grid w-full grid-cols-2 gap-3 rounded-2xl bg-surface-2 p-4 text-left">
                <div>
                  <dt className="caption-5 text-subtle">{t("pay.result.txn")}</dt>
                  <dd className="title-4 break-all text-ink">{q.data.txnId}</dd>
                </div>
                <div>
                  <dt className="caption-5 text-subtle">{t("pay.result.method")}</dt>
                  <dd className="title-4 text-ink">{q.data.method}</dd>
                </div>
              </dl>
            )}
            <ButtonLink href="/account" size="lg" className="w-full">
              {shown === "paid" ? t("pay.result.bookings") : t("pay.result.retry")}
            </ButtonLink>
          </>
        )}
      </motion.div>
    </div>
  );
}
