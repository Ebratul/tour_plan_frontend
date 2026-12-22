"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Bed, Bus, CookingPot, Compass, ForkKnife, Storefront, Suitcase } from "@phosphor-icons/react";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n/dictionary";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { tones, type Tone } from "@/components/ui/misc";

const roles: { role: Role; icon: typeof Bus; tone: Tone }[] = [
  { role: "TOURIST", icon: Suitcase, tone: "plan" },
  { role: "HOTEL_MANAGER", icon: Bed, tone: "stay" },
  { role: "RESTAURANT_OWNER", icon: ForkKnife, tone: "food" },
  { role: "HOME_COOK", icon: CookingPot, tone: "home" },
  { role: "BUS_OPERATOR", icon: Bus, tone: "bus" },
  { role: "SHOP_OWNER", icon: Storefront, tone: "shop" },
];

const demo = [
  { label: "TOURIST", email: "tourist@tourplan.bd", password: "Tourist@123" },
  { label: "HOTEL_MANAGER", email: "hotel@tourplan.bd", password: "Vendor@123" },
  { label: "RESTAURANT_OWNER", email: "restaurant@tourplan.bd", password: "Vendor@123" },
  { label: "HOME_COOK", email: "homecook@tourplan.bd", password: "Vendor@123" },
  { label: "BUS_OPERATOR", email: "bus@tourplan.bd", password: "Vendor@123" },
  { label: "ADMIN", email: "admin@tourplan.bd", password: "Admin@12345" },
];

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const { t } = useI18n();
  const { login, register } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", role: "TOURIST" as Role });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  const next = (role: Role) => {
    const n = params.get("next");
    if (n && n.startsWith("/")) return n;
    return role === "ADMIN" ? "/admin" : role === "TOURIST" ? "/" : "/dashboard";
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const user = mode === "login" ? await login(form.email, form.password) : await register({ name: form.name, email: form.email, phone: form.phone || undefined, password: form.password, role: form.role });
      router.push(next(user.role));
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(Object.fromEntries(err.fields.map((f) => [f.path.split(".").pop() ?? f.path, f.message])));
        toast.error(err.message);
      } else toast.error(t("common.errorBody"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-page flex min-h-dvh items-center justify-center py-28">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-4 text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-brand text-white shadow-card"><Compass className="size-7" weight="bold" /></span>
          <h1 className="heading-5 text-ink">{mode === "login" ? t("auth.loginTitle") : t("auth.registerTitle")}</h1>
        </div>
        <form onSubmit={submit} className="card flex flex-col gap-4 p-6" noValidate>
          {mode === "register" && (
            <>
              <fieldset className="flex flex-col gap-2">
                <legend className="mb-1.5 title-4 text-ink">{t("auth.role")}</legend>
                <div className="grid grid-cols-3 gap-2">
                  {roles.map((r) => (
                    <label key={r.role} className={cn("flex cursor-pointer flex-col items-center gap-2 rounded-2xl border p-3 text-center transition-colors duration-300", form.role === r.role ? "border-brand bg-brand-soft/60" : "border-line hover:bg-surface-2")}>
                      <input type="radio" name="role" value={r.role} checked={form.role === r.role} onChange={() => setForm({ ...form, role: r.role })} className="sr-only" />
                      <span className={cn("inline-flex size-9 items-center justify-center rounded-xl", tones[r.tone])}><r.icon className="size-5" weight="duotone" /></span>
                      <span className="caption-4 text-ink">{t(`role.${r.role}` as TKey)}</span>
                    </label>
                  ))}
                </div>
                {form.role !== "TOURIST" && <p className="caption-5 text-subtle">{t("auth.vendorNote")}</p>}
              </fieldset>
              <Input label={t("common.name")} value={form.name} onChange={set("name")} error={errors.name} autoComplete="name" required />
              <Input label={t("common.phone")} type="tel" value={form.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel" placeholder="01XXXXXXXXX" />
            </>
          )}
          <Input label={t("common.email")} type="email" value={form.email} onChange={set("email")} error={errors.email} autoComplete="email" required />
          <Input label={t("common.password")} type="password" value={form.password} onChange={set("password")} error={errors.password} autoComplete={mode === "login" ? "current-password" : "new-password"} required />
          <Button type="submit" size="lg" loading={loading} className="mt-2">
            {mode === "login" ? t("auth.loginCta") : t("auth.registerCta")}
          </Button>
          <p className="text-center caption-2 text-muted">
            {mode === "login" ? t("auth.noAccount") : t("auth.haveAccount")}{" "}
            <Link href={mode === "login" ? "/register" : "/login"} className="caption-3 text-brand hover:underline">
              {mode === "login" ? t("nav.register") : t("nav.login")}
            </Link>
          </p>
        </form>
        {mode === "login" && (
          <div className="mt-6 flex flex-col gap-2">
            <p className="text-center caption-4 text-subtle">{t("auth.demo")}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {demo.map((d) => (
                <button key={d.email} type="button" onClick={() => setForm({ ...form, email: d.email, password: d.password })} className="rounded-full border border-line bg-surface px-3 py-1 caption-4 text-muted transition-colors hover:text-ink">
                  {t(`role.${d.label}` as TKey)}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
