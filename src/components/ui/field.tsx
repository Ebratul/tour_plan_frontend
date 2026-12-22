"use client";

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-xl border border-line bg-surface px-3 py-2 body-6 text-ink placeholder:text-subtle transition-[border-color,box-shadow] duration-300 ease-out-soft focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand/15 disabled:opacity-60 aria-[invalid=true]:border-danger";

export function Field({ label, error, hint, children, htmlFor, className }: { label?: string; error?: string; hint?: string; children: ReactNode; htmlFor?: string; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={htmlFor} className="title-4 text-ink">
          {label}
        </label>
      )}
      {children}
      {error ? <p className="caption-5 text-danger" role="alert">{error}</p> : hint ? <p className="caption-5 text-subtle">{hint}</p> : null}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label?: string; error?: string; hint?: string; leading?: ReactNode };

export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, error, hint, leading, className, id, ...rest }, ref) => {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Field label={label} error={error} hint={hint} htmlFor={fieldId}>
      <div className="relative">
        {leading && <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-subtle">{leading}</span>}
        <input ref={ref} id={fieldId} aria-invalid={!!error || undefined} className={cn(inputClass, leading ? "pl-10" : "", className)} {...rest} />
      </div>
    </Field>
  );
});
Input.displayName = "Input";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; error?: string; hint?: string };
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({ label, error, hint, className, id, ...rest }, ref) => {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Field label={label} error={error} hint={hint} htmlFor={fieldId}>
      <textarea ref={ref} id={fieldId} aria-invalid={!!error || undefined} className={cn(inputClass, "min-h-24 resize-y", className)} {...rest} />
    </Field>
  );
});
Textarea.displayName = "Textarea";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label?: string; error?: string; hint?: string; options: { value: string; label: string }[] };
export const Select = forwardRef<HTMLSelectElement, SelectProps>(({ label, error, hint, options, className, id, ...rest }, ref) => {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Field label={label} error={error} hint={hint} htmlFor={fieldId}>
      <select ref={ref} id={fieldId} aria-invalid={!!error || undefined} className={cn(inputClass, "appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9", className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 256 256' fill='%238a8983'%3E%3Cpath d='M213.66 101.66l-80 80a8 8 0 0 1-11.32 0l-80-80a8 8 0 0 1 11.32-11.32L128 164.69l74.34-74.35a8 8 0 0 1 11.32 11.32Z'/%3E%3C/svg%3E\")" }} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
});
Select.displayName = "Select";

export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn("relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-300 ease-out-soft disabled:opacity-50", checked ? "bg-brand" : "bg-line")}
    >
      <span className={cn("inline-block size-5 rounded-full bg-white shadow transition-transform duration-300 ease-out-soft", checked ? "translate-x-5.5" : "translate-x-0.5")} />
    </button>
  );
}
