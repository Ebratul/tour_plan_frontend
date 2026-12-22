"use client";

import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { CircleNotch } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "soft";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl transition-[transform,background-color,color,box-shadow,opacity] duration-300 ease-out-soft active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 select-none";
const variants: Record<Variant, string> = {
  primary: "bg-ink text-bg hover:opacity-90 shadow-card",
  secondary: "bg-surface text-ink border border-line hover:bg-surface-2",
  ghost: "text-ink hover:bg-surface-2",
  danger: "bg-danger text-white hover:opacity-90",
  soft: "bg-brand-soft text-brand-strong hover:opacity-90",
};
const sizes: Record<Size, string> = {
  sm: "button-sm px-3 py-1.5",
  md: "button-md px-3 py-2",
  lg: "button-md px-6 py-3",
};

export const buttonClass = (variant: Variant = "primary", size: Size = "md", className?: string) => cn(base, variants[variant], sizes[size], className);

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, Props>(({ variant = "primary", size = "md", loading, icon, className, children, disabled, ...rest }, ref) => (
  <button ref={ref} className={buttonClass(variant, size, className)} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
    {loading ? <CircleNotch className="size-4 animate-spin" weight="bold" /> : icon}
    {children}
  </button>
));
Button.displayName = "Button";

export function ButtonLink({ href, variant = "primary", size = "md", className, children, icon }: { href: string; variant?: Variant; size?: Size; className?: string; children: ReactNode; icon?: ReactNode }) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)}>
      {icon}
      {children}
    </Link>
  );
}

export function IconButton({ label, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn("inline-flex size-10 items-center justify-center rounded-xl text-ink transition-colors duration-300 ease-out-soft hover:bg-surface-2 active:scale-[0.96]", className)}
      {...rest}
    >
      {children}
    </button>
  );
}
