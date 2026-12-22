"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bus, Bed, BowlFood, MapTrifold, Storefront, Ticket, SquaresFour, ShieldCheck, SignOut, Compass, Path, GlobeHemisphereEast } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import type { TKey } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";
import { ButtonLink } from "../ui/button";
import { LanguageToggle, ThemeToggle } from "./toggles";
import { NotificationBell } from "./notification-bell";

const links: { href: string; key: TKey; icon: typeof Bus; color: string }[] = [
  { href: "/plan", key: "nav.plan", icon: Path, color: "text-plan" },
  { href: "/destinations", key: "nav.destinations", icon: MapTrifold, color: "text-place" },
  { href: "/bus", key: "nav.bus", icon: Bus, color: "text-bus" },
  { href: "/hotels", key: "nav.hotels", icon: Bed, color: "text-stay" },
  { href: "/food", key: "nav.food", icon: BowlFood, color: "text-food" },
  { href: "/shops", key: "nav.shops", icon: Storefront, color: "text-shop" },
];

/** Personal pages, shown in the account menu and the mobile menu. */
const personal: { href: string; key: TKey; icon: typeof Bus }[] = [
  { href: "/trips", key: "nav.plans", icon: Path },
  { href: "/account", key: "nav.bookings", icon: Ticket },
  { href: "/map", key: "nav.map", icon: GlobeHemisphereEast },
];

const ease = [0.22, 1, 0.36, 1] as const;

function MenuIcon({ open }: { open: boolean }) {
  return (
    <span className="relative block h-3.5 w-5" aria-hidden>
      <span className={cn("absolute left-0 h-0.5 w-5 rounded bg-current transition-transform duration-500 ease-out-soft", open ? "top-1.5 rotate-45" : "top-0")} />
      <span className={cn("absolute left-0 top-1.5 h-0.5 w-5 rounded bg-current transition-opacity duration-300", open ? "opacity-0" : "opacity-100")} />
      <span className={cn("absolute left-0 h-0.5 w-5 rounded bg-current transition-transform duration-500 ease-out-soft", open ? "top-1.5 -rotate-45" : "top-3")} />
    </span>
  );
}

function AccountMenu() {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  if (!user) return null;
  const isVendor = !["TOURIST", "ADMIN"].includes(user.role);
  const items = [
    ...personal.map((p) => ({ href: p.href, label: t(p.key), icon: p.icon })),
    ...(isVendor ? [{ href: "/dashboard", label: t("nav.dashboard"), icon: SquaresFour }] : []),
    ...(user.role === "ADMIN" ? [{ href: "/admin", label: t("nav.admin"), icon: ShieldCheck }] : []),
  ];
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" className="flex items-center gap-2 rounded-xl py-1 pr-2 pl-1 transition-colors duration-300 hover:bg-surface-2">
        <span className="inline-flex size-8 items-center justify-center rounded-lg bg-brand-soft text-brand-strong caption-3">{user.name.slice(0, 1).toUpperCase()}</span>
        <span className="hidden max-w-28 truncate title-4 text-ink xl:block">{user.name.split(" ")[0]}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="menu" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.3, ease }} className="absolute right-0 mt-2 w-60 rounded-2xl border border-line bg-surface p-2 shadow-lift">
            <div className="px-3 py-2">
              <p className="title-4 text-ink truncate">{user.name}</p>
              <p className="caption-5 text-subtle truncate">{t(`role.${user.role}` as TKey)}</p>
            </div>
            {items.map((it) => (
              <Link key={it.href} href={it.href} role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2 body-5 text-ink hover:bg-surface-2">
                <it.icon className="size-4.5 text-muted" />
                {it.label}
              </Link>
            ))}
            <button
              role="menuitem"
              onClick={async () => {
                setOpen(false);
                await logout();
                router.push("/");
              }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 body-5 text-danger hover:bg-danger/10"
            >
              <SignOut className="size-4.5" />
              {t("nav.logout")}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Navbar() {
  const { t } = useI18n();
  const { user, ready } = useAuth();
  const pathname = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (fn: (o: boolean) => boolean) => setOpenAt(fn(open) ? pathname : null);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-ink focus:px-3 focus:py-2 focus:text-bg">
        {t("nav.skip")}
      </a>
      <header className="fixed inset-x-0 top-4 z-40 flex justify-center px-4">
        <nav className="flex w-full max-w-6xl items-center justify-between gap-2 rounded-2xl border border-line/80 bg-surface/75 px-2 py-2 shadow-card backdrop-blur-xl" aria-label="Main">
          <Link href="/" className="flex items-center gap-2 rounded-xl px-2 py-1" aria-label={t("brand.name")}>
            <span className="inline-flex size-8 items-center justify-center rounded-xl bg-brand text-white">
              <Compass className="size-5" weight="bold" />
            </span>
            <span className="title-3 font-semibold text-ink">{t("brand.name")}</span>
          </Link>

          <ul className="hidden items-center gap-1 xl:flex">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={active(l.href) ? "page" : undefined}
                  className={cn("flex items-center gap-2 rounded-xl px-3 py-2 title-4 transition-colors duration-300 ease-out-soft", active(l.href) ? "bg-surface-2 text-ink" : "text-muted hover:text-ink")}
                >
                  <l.icon className={cn("size-4.5", l.color)} weight={active(l.href) ? "fill" : "duotone"} />
                  {t(l.key)}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-1">
            <LanguageToggle className="hidden sm:inline-flex" />
            <ThemeToggle />
            {ready && !user && (
              <div className="hidden items-center gap-1 sm:flex">
                <ButtonLink href="/login" variant="ghost" size="sm">
                  {t("nav.login")}
                </ButtonLink>
                <ButtonLink href="/register" size="sm">
                  {t("nav.register")}
                </ButtonLink>
              </div>
            )}
            <NotificationBell />
            <AccountMenu />
            <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={t("nav.menu")} className="inline-flex size-10 items-center justify-center rounded-xl text-ink hover:bg-surface-2 xl:hidden">
              <MenuIcon open={open} />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-30 bg-bg/95 px-6 pt-28 pb-10 backdrop-blur-2xl xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <ul className="flex flex-col gap-2">
              {links.map((l, i) => (
                <motion.li key={l.href} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.06, 0.4), duration: 0.5, ease }}>
                  <Link href={l.href} className="flex items-center gap-4 rounded-2xl px-3 py-3 heading-6 text-ink hover:bg-surface-2">
                    <l.icon className={cn("size-6", l.color)} weight="duotone" />
                    {t(l.key)}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <motion.div className="mt-8 flex flex-col gap-4" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.36, duration: 0.5, ease }}>
              <LanguageToggle className="self-start" />
              {ready && !user && (
                <div className="grid grid-cols-2 gap-3">
                  <ButtonLink href="/login" variant="secondary" size="lg">
                    {t("nav.login")}
                  </ButtonLink>
                  <ButtonLink href="/register" size="lg">
                    {t("nav.register")}
                  </ButtonLink>
                </div>
              )}
              {user && (
                <div className="grid grid-cols-3 gap-3">
                  {personal.map((p) => (
                    <ButtonLink key={p.href} href={p.href} variant="secondary" className="flex-col py-3" icon={<p.icon className="size-5 text-plan" weight="duotone" />}>
                      {t(p.key)}
                    </ButtonLink>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
