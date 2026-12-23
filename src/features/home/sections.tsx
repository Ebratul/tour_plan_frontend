"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft, ArrowRight, Bus, CalendarCheck, CookingPot, Leaf, Mountains, Path, PawPrint, Plant, SealCheck, ShieldCheck, Sun, Tree, Waves, Boat, Bank, Island, Star,
} from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n/dictionary";
import type { Destination, ForumTopic, Review } from "@/lib/types";
import type { Localized } from "@/lib/utils";
import { cn, timeAgo } from "@/lib/utils";
import { Reveal, Skeleton } from "@/components/ui/misc";
import { Photo } from "@/components/shared/media";

const ease = [0.22, 1, 0.36, 1] as const;

const ViewAll = ({ href }: { href: string }) => {
  const { t } = useI18n();
  return (
    <Link href={href} className="group inline-flex h-11 items-center gap-1.5 title-4 text-ink">
      {t("common.viewAll")}
      <ArrowRight className="size-4 text-food transition-transform duration-500 ease-out-soft group-hover:translate-x-1" weight="bold" />
    </Link>
  );
};

function Arrows({ onPrev, onNext }: { onPrev: () => void; onNext: () => void }) {
  const { t } = useI18n();
  const cls = "inline-flex size-12 items-center justify-center rounded-full border border-line bg-surface text-food shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-food hover:shadow-md";
  return (
    <div className="flex justify-center gap-3">
      <button type="button" onClick={onPrev} aria-label={t("common.previous")} title={t("common.previous")} className={cls}><ArrowLeft className="size-5" weight="bold" /></button>
      <button type="button" onClick={onNext} aria-label={t("common.next")} title={t("common.next")} className={cls}><ArrowRight className="size-5" weight="bold" /></button>
    </div>
  );
}

/* ------------------------------------------------------------ Trending carousel */

/** Pixels per second the trending row drifts right-to-left. */
const DRIFT_SPEED = 40;

export function TrendingDestinations({ items, loading }: { items: Destination[]; loading: boolean }) {
  const { t, l, num } = useI18n();
  const row = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const holdUntil = useRef(0);
  // Items are rendered twice so the drift can loop without a visible jump.
  const loop = items.length > 2 ? [...items, ...items] : items;

  useEffect(() => {
    const el = row.current;
    if (!el || items.length <= 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let pos = el.scrollLeft;
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      const half = el.scrollWidth / 2;
      if (paused.current || now < holdUntil.current) {
        pos = el.scrollLeft;
      } else {
        pos += DRIFT_SPEED * dt;
        if (pos >= half) pos -= half;
        el.scrollLeft = pos;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [items.length]);

  const scroll = (dir: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    holdUntil.current = performance.now() + 2500;
    const half = el.scrollWidth / 2;
    if (dir === -1 && el.scrollLeft < el.clientWidth) el.scrollLeft += half;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  const pause = () => { paused.current = true; };
  const resume = () => { paused.current = false; };

  return (
    <section className="flex flex-col gap-8 py-12 lg:py-16" aria-labelledby="trend-title">
      <Reveal className="container-page">
        <div className="flex flex-col gap-1">
          <h2 id="trend-title" className="heading-5 text-ink sm:heading-3">{t("home.trending")}</h2>
          <ViewAll href="/destinations" />
        </div>
      </Reveal>
      <div className="container-page">
      <div
        ref={row}
        onMouseEnter={pause}
        onMouseLeave={resume}
        onTouchStart={pause}
        onTouchEnd={() => { holdUntil.current = performance.now() + 2500; resume(); }}
        onFocusCapture={pause}
        onBlurCapture={resume}
        className="no-scrollbar flex gap-4 overflow-x-auto pt-2 pb-8 sm:gap-6 [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]"
      >
        {loading
          ? Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="aspect-[3/4] w-60 shrink-0 rounded-2xl" />)
          : loop.map((d, i) => {
              const clone = i >= items.length && loop.length > items.length;
              return (
                <motion.div key={`${d.id}-${clone ? "b" : "a"}`} aria-hidden={clone || undefined} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.6, delay: Math.min((i % items.length) * 0.05, 0.3), ease }} className="w-60 shrink-0 sm:w-64">
                  <Link href={`/destinations/${d.slug}`} tabIndex={clone ? -1 : undefined} className="group flex flex-col gap-4">
                    <div className="overflow-hidden rounded-2xl shadow-[0_8px_24px_rgb(0_0_0/0.18),0_2px_6px_rgb(0_0_0/0.10)] transition-[box-shadow,transform] duration-500 ease-out-soft group-hover:-translate-y-1.5 group-hover:shadow-[0_20px_40px_rgb(0_0_0/0.28),0_4px_10px_rgb(0_0_0/0.12)]">
                      <Photo src={d.coverImage} alt={clone ? "" : l(d.name)} className="aspect-[3/4] w-full transition-transform duration-700 ease-out-soft group-hover:scale-105" />
                    </div>
                    <div className="flex flex-col gap-0.5 px-1">
                      <span className="caption-2 text-muted">{t("home.placesToSee", { n: num(d._count?.attractions ?? 0) })}</span>
                      <span className="title-2 text-ink transition-colors duration-300 group-hover:text-food">{l(d.name)}</span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
      </div>
      </div>
      <Arrows onPrev={() => scroll(-1)} onNext={() => scroll(1)} />
    </section>
  );
}

/* ------------------------------------------------------------ By division (tabs + mosaic) */

const DIVISIONS: { key: string; name: Localized }[] = [
  { key: "Chattogram", name: { en: "Chattogram", bn: "চট্টগ্রাম" } },
  { key: "Sylhet", name: { en: "Sylhet", bn: "সিলেট" } },
  { key: "Dhaka", name: { en: "Dhaka", bn: "ঢাকা" } },
  { key: "Khulna", name: { en: "Khulna", bn: "খুলনা" } },
  { key: "Barishal", name: { en: "Barishal", bn: "বরিশাল" } },
  { key: "Rajshahi", name: { en: "Rajshahi", bn: "রাজশাহী" } },
  { key: "Rangpur", name: { en: "Rangpur", bn: "রংপুর" } },
  { key: "Mymensingh", name: { en: "Mymensingh", bn: "ময়মনসিংহ" } },
];

export function DestinationsByDivision({ items, loading }: { items: Destination[]; loading: boolean }) {
  const { t, l, num } = useI18n();
  const groups = useMemo(() => DIVISIONS.map((d) => ({ ...d, places: items.filter((x) => x.district?.division === d.key) })).filter((g) => g.places.length), [items]);
  const [picked, setPicked] = useState<string | null>(null);
  const active = groups.find((g) => g.key === picked) ?? groups[0];
  const places = (active?.places ?? []).slice(0, 7);

  return (
    <section className="container-page flex flex-col gap-8 py-12 lg:py-16" aria-labelledby="div-title">
      <Reveal>
        <h2 id="div-title" className="heading-5 text-ink sm:heading-3">{t("home.byDivision")}</h2>
      </Reveal>
      <div className="no-scrollbar -mx-4 overflow-x-auto px-4">
        <div role="tablist" aria-label={t("home.byDivision")} className="flex min-w-max gap-6 border-b border-line sm:gap-10">
          {groups.map((g) => {
            const on = g.key === active?.key;
            return (
              <button key={g.key} role="tab" aria-selected={on} onClick={() => setPicked(g.key)} className={cn("relative h-12 title-4 transition-colors duration-300", on ? "text-ink" : "text-muted hover:text-ink")}>
                {l(g.name)}
                {on && <motion.span layoutId="div-underline" className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-food" transition={{ duration: 0.4, ease }} />}
              </button>
            );
          })}
        </div>
      </div>
      {loading ? (
        <Skeleton className="h-[30rem] rounded-3xl" />
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={active?.key}
            role="tabpanel"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease }}
            className="grid auto-rows-[14rem] grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4"
          >
            {places.map((d, i) => (
              <Link
                key={d.id}
                href={`/destinations/${d.slug}`}
                className={cn("group relative overflow-hidden rounded-2xl shadow-card", i === 0 && "col-span-2 row-span-2")}
              >
                <Photo src={d.coverImage} alt={l(d.name)} rounded="rounded-none" className="absolute inset-0 size-full transition-transform duration-700 ease-out-soft group-hover:scale-105" />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 p-4 text-white sm:p-5">
                  <span className={cn(i === 0 ? "heading-6" : "title-2")}>{l(d.name)}</span>
                  <span className="caption-4 uppercase tracking-wide text-white/80">{t("home.placesToSee", { n: num(d._count?.attractions ?? 0) })}</span>
                </span>
              </Link>
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </section>
  );
}

/* ------------------------------------------------------------ By interest (chips + compact list) */

const INTERESTS: { tag: string; icon: typeof Waves }[] = [
  { tag: "beach", icon: Waves },
  { tag: "hill", icon: Mountains },
  { tag: "tea", icon: Leaf },
  { tag: "forest", icon: Tree },
  { tag: "wildlife", icon: PawPrint },
  { tag: "heritage", icon: Bank },
  { tag: "river", icon: Boat },
  { tag: "island", icon: Island },
  { tag: "trek", icon: Path },
];

export function TripsByInterest({ items, loading }: { items: Destination[]; loading: boolean }) {
  const { t, l, money } = useI18n();
  const present = INTERESTS.filter((i) => items.some((d) => d.tags?.includes(i.tag)));
  const [picked, setPicked] = useState<string | null>(null);
  const tag = picked ?? present[0]?.tag ?? "beach";
  const list = items.filter((d) => d.tags?.includes(tag)).slice(0, 8);

  return (
    <section className="container-page flex flex-col gap-8 py-12 lg:py-16" aria-labelledby="int-title">
      <Reveal>
        <h2 id="int-title" className="heading-5 text-ink sm:heading-3">{t("home.byInterest")}</h2>
      </Reveal>
      <div role="tablist" aria-label={t("home.byInterest")} className="flex flex-wrap gap-2 sm:gap-3">
        {present.map((i) => {
          const on = i.tag === tag;
          return (
            <button
              key={i.tag}
              role="tab"
              aria-selected={on}
              onClick={() => setPicked(i.tag)}
              className={cn("inline-flex h-11 items-center gap-2 rounded-full border px-5 title-4 transition-all duration-300", on ? "border-food bg-food/10 text-food" : "border-line text-ink hover:border-ink/30")}
            >
              <i.icon className="size-4.5" weight={on ? "fill" : "duotone"} />
              {t(`interest.${i.tag}` as TKey)}
            </button>
          );
        })}
      </div>
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.ul key={tag} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="grid gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((d, i) => (
              <motion.li key={d.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.04, ease }}>
                <Link href={`/destinations/${d.slug}`} className="group flex items-center gap-4">
                  <div className="size-24 shrink-0 overflow-hidden rounded-2xl shadow-card">
                    <Photo src={d.coverImage} alt={l(d.name)} rounded="rounded-2xl" className="size-full transition-transform duration-700 ease-out-soft group-hover:scale-110" />
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate title-3 text-ink transition-colors duration-300 group-hover:text-food">{l(d.name)}</span>
                    {d.district && <span className="truncate caption-2 text-muted">{l(d.district.name)}</span>}
                    <span className="caption-2 text-subtle">{t("home.fromPerDay", { amount: money(d.avgBudgetPerDay) })}</span>
                  </div>
                </Link>
              </motion.li>
            ))}
          </motion.ul>
        </AnimatePresence>
      )}
    </section>
  );
}

/* ------------------------------------------------------------ Good to know */

const INFO: { key: "season" | "travel"; image: string; icon: typeof Sun; href: string; tone: string }[] = [
  { key: "season", image: "/hero/sreemangal.jpg", icon: CalendarCheck, href: "/plan", tone: "text-plan" },
  { key: "travel", image: "/hero/sajek.jpg", icon: Bus, href: "/bus", tone: "text-bus" },
];

export function TravelInfo() {
  const { t } = useI18n();
  return (
    <section className="container-page flex flex-col gap-10 py-12 lg:py-16" aria-labelledby="info-title">
      <Reveal>
        <h2 id="info-title" className="heading-5 text-ink sm:heading-3">{t("home.goodToKnow")}</h2>
      </Reveal>
      <div className="flex flex-col divide-y divide-line">
        {INFO.map((it, i) => (
          <Reveal key={it.key} delay={i * 0.08}>
            <article className="grid items-center gap-6 py-8 first:pt-0 last:pb-0 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-12">
              <div className="relative aspect-[16/11] overflow-hidden rounded-2xl shadow-card">
                <Image src={it.image} alt="" fill sizes="(min-width: 768px) 22rem, 100vw" className="object-cover" />
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="flex items-center gap-3 heading-6 text-ink sm:heading-5">
                  <it.icon className={cn("size-7 shrink-0", it.tone)} weight="duotone" />
                  {t(`home.info.${it.key}` as TKey)}
                </h3>
                <p className="max-w-2xl body-4 text-muted">{t(`home.info.${it.key}.d` as TKey)}</p>
                <Link href={it.href} className="group inline-flex h-11 w-fit items-center gap-1.5 title-4 text-ink">
                  {t(`home.info.${it.key}.cta` as TKey)}
                  <ArrowRight className="size-4 text-food transition-transform duration-500 ease-out-soft group-hover:translate-x-1" weight="bold" />
                </Link>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ Why travel with us */

const WHY: { key: string; icon: typeof Sun; bg: string; fg: string }[] = [
  { key: "confirm", icon: ShieldCheck, bg: "bg-plan/8", fg: "text-plan" },
  { key: "prices", icon: SealCheck, bg: "bg-bus/8", fg: "text-bus" },
  { key: "food", icon: CookingPot, bg: "bg-food/8", fg: "text-food" },
  { key: "local", icon: Plant, bg: "bg-shop/10", fg: "text-shop" },
];

export function WhyUs() {
  const { t } = useI18n();
  return (
    <section className="container-page flex flex-col gap-8 py-12 lg:py-16" aria-labelledby="why-title">
      <Reveal>
        <h2 id="why-title" className="heading-5 text-ink sm:heading-3">{t("home.why")}</h2>
      </Reveal>
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
        {WHY.map((w, i) => (
          <Reveal key={w.key} delay={i * 0.06} className="h-full">
            <div className={cn("flex h-full flex-col gap-6 rounded-2xl p-6 ring-1 ring-line/60", w.bg)}>
              <w.icon className={cn("size-10", w.fg)} weight="duotone" />
              <div className="flex flex-col gap-2">
                <h3 className="title-1 text-ink">{t(`home.why.${w.key}` as TKey)}</h3>
                <p className="body-6 text-muted">{t(`home.why.${w.key}.d` as TKey)}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}


const DHAKA = { lat: 23.8103, lng: 90.4125 };
const kmFrom = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const r = (x: number) => (x * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
};

/** Places a straight-line distance of 20–260 km from Dhaka: close enough for a two-day trip. */
export function WeekendGetaways({ items, loading }: { items: Destination[]; loading: boolean }) {
  const { t, l, num, money } = useI18n();
  const near = useMemo(
    () =>
      items
        .map((d) => ({ d, km: kmFrom(DHAKA, d) }))
        .filter((x) => x.km > 20 && x.km < 260)
        // nearest first, but places with a photo ahead of those without
        .sort((a, b) => Number(!a.d.coverImage) - Number(!b.d.coverImage) || a.km - b.km)
        .slice(0, 6)
        .sort((a, b) => a.km - b.km),
    [items],
  );
  if (!loading && !near.length) return null;
  return (
    <section className="container-page flex flex-col gap-8 py-12 lg:py-16" aria-labelledby="weekend-title">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h2 id="weekend-title" className="heading-4 text-ink sm:heading-3">{t("home.weekend")}</h2>
          <p className="body-3 text-muted">{t("home.weekendSub")}</p>
        </div>
        <ViewAll href="/destinations" />
      </Reveal>
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="aspect-[16/10] rounded-2xl" />)}</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {near.map(({ d, km }, i) => (
            <Reveal key={d.id} delay={Math.min(i * 0.05, 0.3)} className="h-full">
              <Link href={`/destinations/${d.slug}`} className="card lift group flex h-full flex-col overflow-hidden">
                <div className="relative overflow-hidden">
                  <Photo src={d.coverImage} alt={l(d.name)} rounded="rounded-none" className="aspect-[16/10] w-full transition-transform duration-700 ease-out-soft group-hover:scale-105" />
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 caption-2 text-white backdrop-blur">
                    <Bus className="size-3.5" weight="bold" /> {t("home.kmFromDhaka", { km: num(Math.round(km / 10) * 10) })}
                  </span>
                </div>
                <div className="flex flex-1 items-end justify-between gap-3 p-5">
                  <div className="flex flex-col gap-1">
                    <span className="title-2 text-ink">{l(d.name)}</span>
                    {d.district && <span className="caption-2 text-muted">{l(d.district.name)}</span>}
                  </div>
                  {d.avgBudgetPerDay > 0 && (
                    <span className="flex flex-col items-end">
                      <span className="caption-3 text-subtle">{t("home.twoDays")}</span>
                      <span className="title-3 text-place">{money(d.avgBudgetPerDay * 2)}</span>
                    </span>
                  )}
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

/** Latest 4–5★ reviews written by travellers. Hidden until there are some. */
export function TravellerReviews({ reviews, places }: { reviews: Review[]; places: Destination[] }) {
  const { t, l, locale } = useI18n();
  const byId = useMemo(() => new Map(places.map((p) => [p.id, p])), [places]);
  const good = reviews.filter((r) => r.rating >= 4 && r.comment.trim().length >= 20).slice(0, 3);
  if (!good.length) return null;
  return (
    <section className="container-page flex flex-col gap-8 py-12 lg:py-16" aria-labelledby="reviews-title">
      <Reveal><h2 id="reviews-title" className="heading-4 text-ink sm:heading-3">{t("home.reviews")}</h2></Reveal>
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
        {good.map((r, i) => {
          const place = r.targetType === "DESTINATION" ? byId.get(r.targetId) : undefined;
          return (
            <Reveal key={r.id} delay={Math.min(i * 0.06, 0.3)} className="h-full">
              <figure className="card flex h-full flex-col gap-4 p-6">
                <div className="flex gap-0.5 text-warning" aria-label={t("home.stars", { n: r.rating })}>
                  {Array.from({ length: 5 }, (_, k) => <Star key={k} className="size-4.5" weight={k < r.rating ? "fill" : "regular"} />)}
                </div>
                <blockquote className="line-clamp-5 body-3 text-ink">“{r.comment}”</blockquote>
                <figcaption className="mt-auto flex items-center gap-3 border-t border-line pt-4">
                  <span aria-hidden className="inline-flex size-10 items-center justify-center rounded-full bg-place/12 title-4 text-place">{r.user.name.charAt(0).toUpperCase()}</span>
                  <span className="flex flex-col">
                    <span className="button-sm text-ink">{r.user.name}</span>
                    <span className="caption-2 text-muted">{place ? l(place.name) : t(`status.${r.targetType}` as TKey)} · {timeAgo(r.createdAt, locale)}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

/** Newest travel stories shared in the forum. */
export function TravelStories({ stories, loading }: { stories: ForumTopic[]; loading: boolean }) {
  const { t, l, locale } = useI18n();
  if (!loading && !stories.length) return null;
  const [first, ...rest] = stories;
  return (
    <section className="container-page flex flex-col gap-8 py-12 lg:py-16" aria-labelledby="stories-title">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="stories-title" className="heading-4 text-ink sm:heading-3">{t("home.stories")}</h2>
        <ViewAll href="/forum?tab=STORY" />
      </Reveal>
      {loading || !first ? (
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-2"><Skeleton className="aspect-[16/10] rounded-2xl" /><Skeleton className="aspect-[16/10] rounded-2xl" /></div>
      ) : (
        <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
          <Reveal className="h-full">
            <Link href={`/forum/${first.id}`} className="group relative flex h-full min-h-[22rem] flex-col justify-end overflow-hidden rounded-2xl shadow-card">
              <Photo src={first.destination?.coverImage ?? undefined} alt={first.destination ? l(first.destination.name) : first.title} rounded="rounded-none" className="absolute inset-0 size-full transition-transform duration-700 ease-out-soft group-hover:scale-105" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <div className="relative flex flex-col gap-2 p-6 text-white">
                {first.destination && <span className="caption-2 text-white/80">{l(first.destination.name)}</span>}
                <span className="heading-5">{first.title}</span>
                <span className="line-clamp-2 body-4 text-white/85">{first.body}</span>
                <span className="caption-2 text-white/70">{first.user.name} · {timeAgo(first.createdAt, locale)}</span>
              </div>
            </Link>
          </Reveal>
          <div className="flex flex-col gap-4 sm:gap-6">
            {rest.map((s, i) => (
              <Reveal key={s.id} delay={0.06 * (i + 1)} className="h-full">
                <Link href={`/forum/${s.id}`} className="card lift group grid h-full grid-cols-[8rem_minmax(0,1fr)] overflow-hidden sm:grid-cols-[11rem_minmax(0,1fr)]">
                  <Photo src={s.destination?.coverImage ?? undefined} alt={s.destination ? l(s.destination.name) : s.title} rounded="rounded-none" className="size-full min-h-40 transition-transform duration-700 ease-out-soft group-hover:scale-105" />
                  <div className="flex flex-col gap-1.5 p-5">
                    {s.destination && <span className="caption-2 text-place">{l(s.destination.name)}</span>}
                    <span className="line-clamp-2 title-3 text-ink">{s.title}</span>
                    <span className="line-clamp-2 body-4 text-muted">{s.body}</span>
                    <span className="mt-auto caption-2 text-subtle">{s.user.name} · {timeAgo(s.createdAt, locale)}</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
