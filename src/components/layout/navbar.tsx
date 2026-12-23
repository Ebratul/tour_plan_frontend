"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "next-themes";
import {
  ChatsCircle, Ruler,
  ArrowRight, Bed, BowlFood, Bus, Compass, GlobeHemisphereEast, List, MapTrifold, Moon, Path, ShieldCheck, SignIn, SignOut, SquaresFour, Storefront, Sun, Ticket, Translate, X,
} from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import type { TKey } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";
import { LanguageToggle } from "./toggles";
import { NotificationBell } from "./notification-bell";

const links: { href: string; key: TKey; icon: typeof Bus; tone: string }[] = [
  { href: "/plan", key: "nav.plan", icon: Path, tone: "bg-plan/12 text-plan" },
  { href: "/destinations", key: "nav.destinations", icon: MapTrifold, tone: "bg-place/12 text-place" },
  { href: "/bus", key: "nav.bus", icon: Bus, tone: "bg-bus/12 text-bus" },
  { href: "/hotels", key: "nav.hotels", icon: Bed, tone: "bg-stay/12 text-stay" },
  { href: "/food", key: "nav.food", icon: BowlFood, tone: "bg-food/12 text-food" },
  { href: "/shops", key: "nav.shops", icon: Storefront, tone: "bg-shop/15 text-shop" },
  { href: "/forum", key: "nav.forum", icon: ChatsCircle, tone: "bg-brand-soft text-brand-strong" },
  { href: "/distance", key: "nav.distance", icon: Ruler, tone: "bg-plan/12 text-plan" },
];

/** Personal pages, shown in the sidebar once logged in. */
const personal: { href: string; key: TKey; icon: typeof Bus }[] = [
  { href: "/trips", key: "nav.plans", icon: Path },
  { href: "/account", key: "nav.bookings", icon: Ticket },
  { href: "/map", key: "nav.map", icon: GlobeHemisphereEast },
];

const ease = [0.22, 1, 0.36, 1] as const;

/** Floating glass pill. Over the home photo it is dark glass with white text; elsewhere it follows the theme. */
const pill = (overPhoto: boolean) =>
  cn(
    "flex items-center rounded-full shadow-[0_8px_32px_rgb(0_0_0/0.12)] ring-1 backdrop-blur-xl transition-colors duration-500",
    overPhoto ? "bg-black/25 text-white ring-white/20" : "bg-surface/80 text-ink ring-line",
  );

function ThemeRow() {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useI18n();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors duration-300 hover:bg-surface-2"
    >
      <span className="inline-flex size-9 items-center justify-center rounded-xl bg-surface-2 text-ink">{dark ? <Moon className="size-4.5" weight="duotone" /> : <Sun className="size-4.5" weight="duotone" />}</span>
      <span className="flex-1 title-4 text-ink">{t("nav.darkMode")}</span>
      <span className={cn("relative h-6 w-11 rounded-full transition-colors duration-300", dark ? "bg-brand" : "bg-line")}>
        <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform duration-300 ease-out-soft", dark ? "translate-x-5.5" : "translate-x-0.5")} />
      </span>
    </button>
  );
}

function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const closeBtn = useRef<HTMLButtonElement>(null);
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const isVendor = !!user && !["TOURIST", "ADMIN"].includes(user.role);
  const mine = user
    ? [
        ...personal.map((p) => ({ href: p.href, label: t(p.key), icon: p.icon })),
        ...(isVendor ? [{ href: "/dashboard", label: t("nav.dashboard"), icon: SquaresFour }] : []),
        ...(user.role === "ADMIN" ? [{ href: "/admin", label: t("nav.admin"), icon: ShieldCheck }] : []),
      ]
    : [];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div key="shade" className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={onClose} aria-hidden />
          <motion.aside
            key="panel"
            role="dialog"
            aria-modal="true"
            aria-label={t("nav.menu")}
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.5, ease }}
            className="fixed inset-y-0 left-0 z-50 flex w-full max-w-sm flex-col bg-surface shadow-[24px_0_64px_rgb(0_0_0/0.25)] sm:inset-y-3 sm:left-3 sm:rounded-3xl sm:ring-1 sm:ring-line"
          >
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
              <Link href="/" onClick={onClose} className="flex items-center gap-2.5" aria-label={t("brand.name")}>
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand text-white"><Compass className="size-5" weight="bold" /></span>
                <span className="title-2 text-ink">{t("brand.name")}</span>
              </Link>
              <button ref={closeBtn} type="button" onClick={onClose} aria-label={t("common.close")} title={t("common.close")} className="inline-flex size-11 items-center justify-center rounded-full text-ink transition-colors duration-300 hover:bg-surface-2">
                <X className="size-5" weight="bold" />
              </button>
            </div>

            <nav aria-label="Main" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 pb-4">
              <ul className="flex flex-col gap-0.5">
                {links.map((l, i) => (
                  <motion.li key={l.href} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.04, duration: 0.45, ease }}>
                    <Link
                      href={l.href}
                      onClick={onClose}
                      aria-current={active(l.href) ? "page" : undefined}
                      className={cn("group flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-300", active(l.href) ? "bg-surface-2" : "hover:bg-surface-2")}
                    >
                      <span className={cn("inline-flex size-10 items-center justify-center rounded-xl", l.tone)}>
                        <l.icon className="size-5" weight={active(l.href) ? "fill" : "duotone"} />
                      </span>
                      <span className="flex-1 title-3 text-ink">{t(l.key)}</span>
                      <ArrowRight className="size-4 text-subtle opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </Link>
                  </motion.li>
                ))}
              </ul>

              {mine.length > 0 && (
                <div className="flex flex-col gap-1">
                  <p className="px-3 caption-4 text-subtle uppercase">{t("nav.you")}</p>
                  <ul className="flex flex-col gap-0.5">
                    {mine.map((m) => (
                      <li key={m.href}>
                        <Link href={m.href} onClick={onClose} aria-current={active(m.href) ? "page" : undefined} className={cn("flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-300", active(m.href) ? "bg-surface-2" : "hover:bg-surface-2")}>
                          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-surface-2 text-muted"><m.icon className="size-4.5" weight="duotone" /></span>
                          <span className="title-4 text-ink">{m.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <p className="px-3 caption-4 text-subtle uppercase">{t("nav.preferences")}</p>
                <div className="flex items-center gap-3 rounded-2xl px-3 py-2.5">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-surface-2 text-ink"><Translate className="size-4.5" weight="duotone" /></span>
                  <span className="flex-1 title-4 text-ink">{t("nav.language")}</span>
                  <LanguageToggle />
                </div>
                <ThemeRow />
              </div>
            </nav>

            <div className="border-t border-line p-4">
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-full bg-brand-soft text-brand-strong title-4">{user.name.slice(0, 1).toUpperCase()}</span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate title-4 text-ink">{user.name}</span>
                    <span className="truncate caption-5 text-subtle">{t(`role.${user.role}` as TKey)}</span>
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      onClose();
                      await logout();
                      router.push("/");
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-full px-4 button-sm text-danger transition-colors duration-300 hover:bg-danger/10"
                  >
                    <SignOut className="size-4.5" />
                    {t("nav.logout")}
                  </button>
                </div>
              ) : ready ? (
                <Link href="/register" onClick={onClose} className="flex h-12 items-center justify-center rounded-full bg-ink button-md text-bg transition-opacity duration-300 hover:opacity-90">
                  {t("nav.register")}
                </Link>
              ) : null}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export function Navbar() {
  const { t } = useI18n();
  const { user, ready } = useAuth();
  const pathname = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname; // closes by itself on navigation
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const overPhoto = pathname === "/" && !scrolled;

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-ink focus:px-3 focus:py-2 focus:text-bg">
        {t("nav.skip")}
      </a>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
        <div className="container-page flex items-center justify-between gap-3 pt-4">
          <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpenAt(pathname)}
            aria-expanded={open}
            aria-haspopup="dialog"
            aria-label={t("nav.menu")}
            title={t("nav.menu")}
            className={cn(pill(overPhoto), "pointer-events-auto h-12 gap-2 pr-4 pl-1.5 button-sm")}
          >
            <span className={cn("inline-flex size-9 items-center justify-center rounded-full", overPhoto ? "bg-white text-neutral-900" : "bg-ink text-bg")}>
              <List className="size-4.5" weight="bold" />
            </span>
            <span className="hidden sm:inline">{t("nav.menu")}</span>
          </button>
          <Link href="/" aria-label={t("brand.name")} className={cn(pill(overPhoto), "pointer-events-auto h-12 gap-2.5 pr-4 pl-1.5")}>
            <span className="inline-flex size-9 items-center justify-center rounded-full bg-brand text-white"><Compass className="size-5" weight="bold" /></span>
            <span className="title-3 font-semibold">{t("brand.name")}</span>
          </Link>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            {user && (
              <div className={cn(pill(overPhoto), "h-12 px-1")}>
                <NotificationBell />
              </div>
            )}
            {user && (
              <Link href="/account" aria-label={user.name} title={user.name} className={cn(pill(overPhoto), "h-12 w-12 justify-center")}>
                <span className={cn("inline-flex size-9 items-center justify-center rounded-full title-4", overPhoto ? "bg-white text-neutral-900" : "bg-ink text-bg")}>{user.name.slice(0, 1).toUpperCase()}</span>
              </Link>
            )}
            {ready && !user && (
              <Link href="/login" className={cn(pill(overPhoto), "h-12 gap-2 px-5 button-sm hover:opacity-90")}>
                <SignIn className="size-4.5" weight="bold" />
                {t("nav.login")}
              </Link>
            )}
          </div>
        </div>
      </header>
      <Sidebar open={open} onClose={() => setOpenAt(null)} />
    </>
  );
}
