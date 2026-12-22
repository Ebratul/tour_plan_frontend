"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CreditCard, DeviceMobile, Info, Wallet } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { Payment, PaymentPurpose } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";

const METHODS = [
  { value: "BKASH", icon: DeviceMobile, color: "#e2136e" },
  { value: "NAGAD", icon: Wallet, color: "#f6921e" },
  { value: "CARD", icon: CreditCard, color: "#0b84d6" },
] as const;

/** Mock checkout. One idempotency key per dialog, so a double click never pays twice. */
export function PayDialog({ purpose, refId, amount, label, onClose }: { purpose: PaymentPurpose; refId: string; amount: number; label: string; onClose: () => void }) {
  const { t, money } = useI18n();
  const qc = useQueryClient();
  const [method, setMethod] = useState<(typeof METHODS)[number]["value"]>("BKASH");
  const [key] = useState(() => crypto.randomUUID());

  const pay = useMutation({
    mutationFn: async () => (await api.post<Payment>("/payments", { purpose, refId, method }, { "Idempotency-Key": key })).data,
    onSuccess: (p) => {
      toast.success(t("pay.done", { txn: p.txnId }));
      qc.invalidateQueries({ queryKey: ["mine"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
      onClose();
    },
    onError: (err) => err instanceof ApiError && toast.error(err.message),
  });

  return (
    <Dialog
      open
      onClose={onClose}
      size="sm"
      title={t("pay.title", { amount: money(amount) })}
      closeLabel={t("common.close")}
      footer={<Button size="lg" className="w-full" loading={pay.isPending} onClick={() => pay.mutate()}>{t("pay.confirm", { amount: money(amount) })}</Button>}
    >
      <div className="flex flex-col gap-5">
        <p className="caption-1 text-muted">{label}</p>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 title-4 text-ink">{t("pay.method")}</legend>
          <div className="grid grid-cols-3 gap-2" role="radiogroup">
            {METHODS.map((m) => {
              const on = method === m.value;
              return (
                <button
                  key={m.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setMethod(m.value)}
                  className={cn("flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border-2 px-2 py-3 title-4 transition-colors duration-300", on ? "bg-surface-2 text-ink" : "border-line text-muted hover:text-ink")}
                  style={on ? { borderColor: m.color } : undefined}
                >
                  <m.icon className="size-6" weight="duotone" style={{ color: m.color }} />
                  {t(`pay.${m.value}`)}
                </button>
              );
            })}
          </div>
        </fieldset>
        <p className="flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2 caption-2 text-muted">
          <Info className="size-4 shrink-0" />
          {t("pay.demo")}
        </p>
      </div>
    </Dialog>
  );
}
