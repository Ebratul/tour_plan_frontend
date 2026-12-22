"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { Star } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export const tones = {
  stay: "bg-stay/12 text-stay",
  bus: "bg-bus/12 text-bus",
  food: "bg-food/12 text-food",
  home: "bg-home/12 text-home",
  place: "bg-place/12 text-place",
  shop: "bg-shop/15 text-shop",
  plan: "bg-plan/12 text-plan",
  neutral: "bg-surface-2 text-muted",
  success: "bg-success/12 text-success",
  warning: "bg-warning/12 text-warning",
  danger: "bg-danger/12 text-danger",
  brand: "bg-brand-soft text-brand-strong",
} as const;
export type Tone = keyof typeof tones;

export function Badge({ tone = "neutral", children, className, icon }: { tone?: Tone; children: ReactNode; className?: string; icon?: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 caption-3", tones[tone], className)}>
      {icon}
      {children}
    </span>
  );
}

const statusTone: Record<string, Tone> = {
  APPROVED: "success", ACTIVE: "success", CONFIRMED: "success", COMPLETED: "brand", DELIVERED: "success", SCHEDULED: "brand",
  PENDING: "warning", PLACED: "warning", ACCEPTED: "brand", PREPARING: "food", OUT_FOR_DELIVERY: "bus",
  REJECTED: "danger", BLOCKED: "danger", CANCELLED: "danger", DEPARTED: "neutral",
  ERROR: "danger", WARN: "warning", INFO: "brand", DEBUG: "neutral",
  DRAFT: "neutral", BOOKED: "success", PAID: "success", REFUNDED: "neutral", FAILED: "danger", VISIBLE: "success", HIDDEN: "neutral",
  VISITED: "success", PLANNED: "place", WISHLIST: "warning",
};
export function StatusBadge({ status, label }: { status: string; label: string }) {
  return <Badge tone={statusTone[status] ?? "neutral"}>{label}</Badge>;
}

export function IconTile({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex size-12 shrink-0 items-center justify-center rounded-2xl", tones[tone], className)}>{children}</span>;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} aria-hidden />;
}

export function Rating({ value, label }: { value: number; label?: string }) {
  if (!value) return null;
  return (
    <span className="inline-flex items-center gap-1 caption-3 text-ink" aria-label={label ?? `Rated ${value} out of 5`}>
      <Star weight="fill" className="size-3.5 text-shop" />
      {value.toFixed(1)}
    </span>
  );
}

export function EmptyState({ icon, title, body, action, tone = "brand" }: { icon: ReactNode; title: string; body?: string; action?: ReactNode; tone?: Tone }) {
  return (
    <div className="card flex flex-col items-center gap-4 px-6 py-12 text-center">
      <IconTile tone={tone} className="size-14">{icon}</IconTile>
      <div className="flex max-w-sm flex-col gap-1">
        <p className="title-2 text-ink">{title}</p>
        {body && <p className="body-6 text-muted">{body}</p>}
      </div>
      {action}
    </div>
  );
}

export function SectionHeader({ title, subtitle, action, className }: { title: string; subtitle?: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="flex max-w-2xl flex-col gap-1">
        <h2 className="heading-5 text-ink sm:heading-4">{title}</h2>
        {subtitle && <p className="body-6 text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ title, subtitle, action, tone, icon }: { title: string; subtitle?: string; action?: ReactNode; tone?: Tone; icon?: ReactNode }) {
  return (
    <div className="flex flex-col gap-6 pt-32 pb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex items-start gap-4">
        {icon && tone && <IconTile tone={tone} className="hidden size-14 sm:inline-flex">{icon}</IconTile>}
        <div className="flex max-w-2xl flex-col gap-2">
          <h1 className="heading-4 text-ink sm:heading-3">{title}</h1>
          {subtitle && <p className="body-3 text-muted">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Pagination({ page, totalPages, onChange, labels }: { page: number; totalPages: number; onChange: (p: number) => void; labels: { prev: string; next: string; page: string } }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="flex items-center justify-center gap-3" aria-label="Pagination">
      <button className="rounded-xl border border-line bg-surface px-3 py-1.5 button-sm disabled:opacity-40" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        {labels.prev}
      </button>
      <span className="caption-1 text-muted">{labels.page}</span>
      <button className="rounded-xl border border-line bg-surface px-3 py-1.5 button-sm disabled:opacity-40" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        {labels.next}
      </button>
    </nav>
  );
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { value: T; label: string; icon?: ReactNode; count?: number }[] }) {
  return (
    <div role="tablist" className="inline-flex flex-wrap gap-1 rounded-2xl border border-line bg-surface p-1">
      {items.map((it) => (
        <button
          key={it.value}
          role="tab"
          aria-selected={value === it.value}
          onClick={() => onChange(it.value)}
          className={cn(
            "inline-flex items-center gap-2 rounded-xl px-3 py-1.5 button-sm transition-colors duration-300 ease-out-soft",
            value === it.value ? "bg-ink text-bg" : "text-muted hover:text-ink",
          )}
        >
          {it.icon}
          {it.label}
          {it.count !== undefined && <span className="caption-4 opacity-70">{it.count}</span>}
        </button>
      ))}
    </div>
  );
}
