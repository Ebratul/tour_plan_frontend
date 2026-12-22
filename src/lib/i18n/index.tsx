"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { dictionary, type TKey } from "./dictionary";
import { pick, money, formatDate, formatTime, toLocaleDigits, type Locale } from "../utils";

interface I18n {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: TKey, vars?: Record<string, string | number>) => string;
  l: (value: unknown) => string;
  money: (v: number | null | undefined) => string;
  date: (iso: string | Date, opts?: Intl.DateTimeFormatOptions) => string;
  time: (iso: string) => string;
  num: (v: number | string) => string;
}

const Ctx = createContext<I18n | null>(null);

export function I18nProvider({ initialLocale, children }: { initialLocale: Locale; children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.cookie = `tp_locale=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = next;
  }, []);

  const value = useMemo<I18n>(() => {
    const idx = locale === "bn" ? 1 : 0;
    return {
      locale,
      setLocale,
      t: (key, vars) => {
        let s: string = dictionary[key]?.[idx] ?? key;
        if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, toLocaleDigits(v, locale));
        return s;
      },
      l: (v) => pick(v, locale),
      money: (v) => money(v, locale),
      date: (iso, opts) => formatDate(iso, locale, opts),
      time: (iso) => formatTime(iso, locale),
      num: (v) => toLocaleDigits(v, locale),
    };
  }, [locale, setLocale]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useI18n = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
};
