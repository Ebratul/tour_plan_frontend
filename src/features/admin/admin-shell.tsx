"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";
import { tones } from "@/components/ui/misc";
import { RESOURCES, type Resource } from "../manage/config";
import { ICONS, type IconName } from "../manage/icons";

const GROUPS: Resource["group"][] = ["people", "content", "stays", "food", "shops", "transport", "trips", "system"];

function NavItem({ href, icon, label, tone, active }: { href: string; icon: IconName; label: string; tone: keyof typeof tones; active: boolean }) {
  const Icon = ICONS[icon];
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-3 rounded-xl px-2 py-1.5 title-4 transition-colors duration-300", active ? "bg-surface-2 text-ink" : "text-muted hover:bg-surface-2/60 hover:text-ink")}>
      <span className={cn("inline-flex size-7 items-center justify-center rounded-lg", tones[tone])}><Icon className="size-4" weight={active ? "fill" : "duotone"} /></span>
      <span className="truncate">{label}</span>
    </Link>
  );
}

export function SideNav({ base, items, extra }: { base: string; items: Resource[]; extra?: { href: string; icon: IconName; label: string; tone: keyof typeof tones }[] }) {
  const pathname = usePathname();
  const { t, l } = useI18n();
  const groups = base === "/admin" ? GROUPS : [null];
  return (
    <nav className="flex flex-col gap-5" aria-label="Sections">
      {extra && (
        <div className="flex flex-col gap-0.5">
          {extra.map((e) => <NavItem key={e.href} {...e} active={pathname === e.href} />)}
        </div>
      )}
      {groups.map((g) => {
        const list = g ? items.filter((r) => r.group === g) : items;
        if (!list.length) return null;
        return (
          <div key={g ?? "all"} className="flex flex-col gap-0.5">
            {g && <p className="px-2 pb-1 caption-4 text-subtle">{t(`admin.group.${g}` as TKey)}</p>}
            {list.map((r) => <NavItem key={r.slug} href={`${base}/${r.slug}`} icon={r.icon as IconName} label={l(r.title)} tone={r.tone} active={pathname === `${base}/${r.slug}`} />)}
            {g === "system" && base === "/admin" && (
              <>
                <NavItem href="/admin/settings" icon="gear" label={t("admin.settings")} tone="neutral" active={pathname === "/admin/settings"} />
                <NavItem href="/admin/logs" icon="pulse" label={t("admin.logs")} tone="danger" active={pathname === "/admin/logs"} />
                <NavItem href="/admin/audit" icon="audit" label={t("admin.audit")} tone="neutral" active={pathname === "/admin/audit"} />
              </>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function ManageShell({ base, items, extra, children }: { base: string; items: Resource[]; extra?: { href: string; icon: IconName; label: string; tone: keyof typeof tones }[]; children: ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-[90rem] gap-6 px-4 pt-28 sm:px-6 lg:grid-cols-[240px_1fr] lg:px-8">
      <aside className="lg:sticky lg:top-28 lg:h-[calc(100dvh-8rem)] lg:overflow-y-auto lg:pr-2">
        <details className="card p-3 lg:hidden">
          <summary className="cursor-pointer title-4 text-ink">≡</summary>
          <div className="pt-3"><SideNav base={base} items={items} extra={extra} /></div>
        </details>
        <div className="hidden lg:block"><SideNav base={base} items={items} extra={extra} /></div>
      </aside>
      <section className="min-w-0 pb-12">{children}</section>
    </div>
  );
}

export const adminExtra = (t: (k: TKey) => string) => [{ href: "/admin", icon: "grid" as IconName, label: t("admin.overview"), tone: "brand" as const }];
export const allResources = RESOURCES;
