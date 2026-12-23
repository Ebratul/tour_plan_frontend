"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CreditCard, DeviceMobile, Flask, Info, LockSimple } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { Payment, PaymentGateway, PaymentPurpose } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/misc";

const LOOK: Record<PaymentGateway, { icon: typeof CreditCard; color: string }> = {
  BKASH: { icon: DeviceMobile, color: "#e2136e" },
  SSLCOMMERZ: { icon: CreditCard, color: "#0b84d6" },
  DEMO: { icon: Flask, color: "#64748b" },
};

/** Pick a gateway, then leave for its page (bKash, SSLCommerz) or pay at once (demo). */
export function PayDialog({ purpose, refId, amount, label, onClose }: { purpose: PaymentPurpose; refId: string; amount: number; label: string; onClose: () => void }) {
  const { t, money } = useI18n();
  const qc = useQueryClient();
  const gateways = useQuery({ queryKey: ["payment-gateways"], queryFn: async () => (await api.get<PaymentGateway[]>("/payments/gateways")).data, staleTime: 60_000 });
  const [picked, setPicked] = useState<PaymentGateway | null>(null);
  const gateway = picked ?? gateways.data?.[0] ?? null;
  const [key] = useState(() => crypto.randomUUID()); // a double click never pays twice
  const [leaving, setLeaving] = useState(false);

  const pay = useMutation({
    mutationFn: async () => (await api.post<{ payment: Payment; redirectUrl: string | null }>("/payments/checkout", { purpose, refId, gateway }, { "Idempotency-Key": key })).data,
    onSuccess: ({ payment, redirectUrl }) => {
      if (redirectUrl) {
        setLeaving(true);
        window.location.assign(redirectUrl);
        return;
      }
      toast.success(t("pay.done", { txn: payment.txnId }));
      qc.invalidateQueries({ queryKey: ["mine"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
      onClose();
    },
    onError: (err) => toast.error(err instanceof ApiError ? err.message : t("common.errorBody")),
  });

  const list = gateways.data ?? [];
  return (
    <Dialog
      open
      onClose={onClose}
      size="sm"
      title={t("pay.title", { amount: money(amount) })}
      closeLabel={t("common.close")}
      footer={
        <Button size="lg" className="w-full" loading={pay.isPending || leaving} disabled={!gateway} onClick={() => pay.mutate()}>
          {leaving ? t("pay.redirecting") : gateway === "DEMO" ? t("pay.confirm", { amount: money(amount) }) : t("pay.continue", { amount: money(amount) })}
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        <p className="caption-1 text-muted">{label}</p>
        {gateways.isLoading ? (
          <Skeleton className="h-24 rounded-2xl" />
        ) : !list.length ? (
          <p className="flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-3 body-5 text-muted">
            <Info className="size-4.5 shrink-0" />
            {t("pay.none")}
          </p>
        ) : (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 title-4 text-ink">{t("pay.method")}</legend>
            <div className="flex flex-col gap-2" role="radiogroup">
              {list.map((g) => {
                const on = gateway === g;
                const look = LOOK[g];
                return (
                  <button
                    key={g}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setPicked(g)}
                    className={cn("flex min-h-16 items-center gap-3 rounded-2xl border-2 px-3 py-2 text-left transition-colors duration-300", on ? "bg-surface-2" : "border-line hover:bg-surface-2/60")}
                    style={on ? { borderColor: look.color } : undefined}
                  >
                    <span className="inline-flex size-10 items-center justify-center rounded-xl text-white" style={{ background: look.color }}>
                      <look.icon className="size-5" weight="fill" />
                    </span>
                    <span className="flex-1 title-4 text-ink">{t(`pay.gw.${g}`)}</span>
                    <span className={cn("size-5 rounded-full border-2 transition-colors", on ? "border-[6px]" : "border-line")} style={on ? { borderColor: look.color } : undefined} />
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}
        {gateway && (
          <p className="flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2 caption-2 text-muted">
            {gateway === "DEMO" ? <Info className="size-4 shrink-0" /> : <LockSimple className="size-4 shrink-0" />}
            {gateway === "DEMO" ? t("pay.demo") : t(`pay.secure.${gateway}`)}
          </p>
        )}
      </div>
    </Dialog>
  );
}
