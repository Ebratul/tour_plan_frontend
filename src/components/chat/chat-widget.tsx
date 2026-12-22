"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sparkle, X } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { ChatPanel } from "./chat-panel";

export function ChatWidget() {
  const pathname = usePathname();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  if (pathname.startsWith("/assistant") || pathname.startsWith("/admin")) return null;
  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-4 bottom-24 z-40 flex h-[min(640px,calc(100dvh-8rem))] w-[min(420px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-lift"
          >
            <ChatPanel compact />
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? t("common.close") : t("ai.open")}
        aria-expanded={open}
        className="fixed right-4 bottom-4 z-40 inline-flex h-14 items-center gap-2 rounded-2xl bg-ink px-4 text-bg shadow-lift transition-transform duration-500 ease-out-soft hover:-translate-y-0.5 active:scale-95"
      >
        {open ? <X className="size-5" weight="bold" /> : <Sparkle className="size-5" weight="fill" />}
        <span className="button-sm hidden sm:inline">{open ? t("common.close") : t("nav.assistant")}</span>
      </button>
    </>
  );
}
