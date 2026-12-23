"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Checks } from "@phosphor-icons/react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { AppNotification } from "@/lib/types";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

export function NotificationBell() {
  const { user } = useAuth();
  const { t, l, num, date, time } = useI18n();
  const router = useRouter();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const list = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => (await api.get<AppNotification[]>("/notifications/my", { limit: 8 })) as { data: AppNotification[]; meta?: { unread?: number } },
    enabled: !!user,
    refetchInterval: 60_000,
  });
  const markAll = useMutation({ mutationFn: () => api.patch("/notifications/read-all"), onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }) });
  const markOne = useMutation({ mutationFn: (id: string) => api.patch(`/notifications/${id}/read`), onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }) });

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (!user) return null;
  const unread = list.data?.meta?.unread ?? 0;
  const items = list.data?.data ?? [];

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={unread ? `${t("notif.open")} · ${t("notif.unread", { n: unread })}` : t("notif.open")}
        title={t("notif.title")}
        className="relative inline-flex size-10 items-center justify-center rounded-full text-current transition-colors duration-300 hover:bg-current/10"
      >
        <Bell className="size-5" weight={unread ? "fill" : "regular"} />
        {unread > 0 && (
          <span className="absolute top-1.5 right-1.5 inline-flex min-w-4 items-center justify-center rounded-full bg-food px-1 text-[10px] leading-4 font-semibold text-white">{num(unread > 9 ? "9+" : unread)}</span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={t("notif.title")}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3, ease }}
            className="absolute right-0 mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-line bg-surface p-2 shadow-lift"
          >
            <div className="flex items-center justify-between gap-2 px-3 py-2">
              <p className="title-3 text-ink">{t("notif.title")}</p>
              {unread > 0 && (
                <button onClick={() => markAll.mutate()} className="inline-flex items-center gap-1 caption-2 text-brand hover:underline">
                  <Checks className="size-4" />
                  {t("notif.readAll")}
                </button>
              )}
            </div>
            {items.length ? (
              <ul className="flex max-h-96 flex-col overflow-y-auto">
                {items.map((n) => (
                  <li key={n.id}>
                    <button
                      onClick={() => {
                        if (!n.readAt) markOne.mutate(n.id);
                        setOpen(false);
                        if (n.href) router.push(n.href);
                      }}
                      className="flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-300 hover:bg-surface-2"
                    >
                      <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.readAt ? "bg-transparent" : "bg-food")} aria-hidden />
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className={cn("title-4", n.readAt ? "text-muted" : "text-ink")}>{l(n.title)}</span>
                        <span className="line-clamp-2 caption-5 text-subtle">{l(n.body)}</span>
                        <span className="caption-5 text-subtle">{date(n.createdAt, { day: "numeric", month: "short" })} · {time(n.createdAt)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-3 py-8 text-center caption-1 text-subtle">{t("notif.empty")}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
