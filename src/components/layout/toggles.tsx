"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "motion/react";
import { Moon, Sun } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useI18n();
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={t("theme.toggle")}
      title={t("theme.toggle")}
      className="relative inline-flex size-10 items-center justify-center overflow-hidden rounded-xl text-ink transition-colors duration-300 ease-out-soft hover:bg-surface-2"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={dark ? "moon" : "sun"} initial={{ y: 16, opacity: 0, rotate: -45 }} animate={{ y: 0, opacity: 1, rotate: 0 }} exit={{ y: -16, opacity: 0, rotate: 45 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
          {dark ? <Moon className="size-5" weight="duotone" /> : <Sun className="size-5" weight="duotone" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();
  return (
    <div role="group" aria-label={t("lang.toggle")} className={cn("relative inline-flex rounded-xl border border-line bg-surface-2 p-0.5", className)}>
      {(["en", "bn"] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLocale(l)}
          aria-pressed={locale === l}
          className={cn("relative z-10 rounded-[10px] px-2.5 py-1 caption-3 transition-colors duration-300 ease-out-soft", locale === l ? "text-bg" : "text-muted hover:text-ink")}
        >
          {locale === l && <motion.span layoutId="lang-pill" className="absolute inset-0 -z-10 rounded-[10px] bg-ink" transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} />}
          {l === "en" ? "EN" : "বাং"}
        </button>
      ))}
    </div>
  );
}
