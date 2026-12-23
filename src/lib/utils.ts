import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export type Locale = "en" | "bn";
export type Localized = { en: string; bn: string };

const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
export const toLocaleDigits = (value: string | number, locale: Locale) =>
  locale === "bn" ? String(value).replace(/\d/g, (d) => bnDigits[Number(d)]!) : String(value);

export const money = (value: number | null | undefined, locale: Locale) =>
  value === null || value === undefined ? "" : `৳${toLocaleDigits(value.toLocaleString("en-US"), locale)}`;

export const pick = (value: unknown, locale: Locale): string => {
  if (!value) return "";
  if (typeof value === "string") return value;
  const v = value as Partial<Localized>;
  return (locale === "bn" ? v.bn || v.en : v.en || v.bn) ?? "";
};

export const formatDate = (iso: string | Date, locale: Locale, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) =>
  new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { timeZone: "Asia/Dhaka", ...opts }).format(new Date(iso));

export const formatTime = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { timeZone: "Asia/Dhaka", hour: "numeric", minute: "2-digit" }).format(new Date(iso));

export const dhakaToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
export const addDays = (ymd: string, days: number) => {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/** "3 hours ago" in the reader's language. */
export const timeAgo = (iso: string, locale: Locale) => {
  const secs = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { numeric: "auto" });
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [["year", 31_536_000], ["month", 2_592_000], ["week", 604_800], ["day", 86_400], ["hour", 3_600], ["minute", 60]];
  for (const [unit, size] of steps) if (Math.abs(secs) >= size) return rtf.format(Math.trunc(secs / size), unit);
  return rtf.format(0, "minute");
};
