"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Bed, Bus, BowlFood, CookingPot, GlobeHemisphereEast, MapTrifold, Path, Sparkle, Storefront } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import type { TKey } from "@/lib/i18n/dictionary";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { Reveal, SectionHeader, tones, type Tone } from "@/components/ui/misc";
import { CardGridSkeleton, DestinationCard, DishCard, HotelCard } from "@/components/shared/cards";
import { PlanForm } from "../plan/plan-form";
import { useDestinations, useHotels, useTodayDishes } from "../queries";
import { Tagline } from "./tagline";

const ease = [0.22, 1, 0.36, 1] as const;

const categories: { href: string; key: string; icon: typeof Bus; tone: Tone }[] = [
  { href: "/bus", key: "bus", icon: Bus, tone: "bus" },
  { href: "/hotels", key: "hotel", icon: Bed, tone: "stay" },
  { href: "/food?tab=restaurants", key: "food", icon: BowlFood, tone: "food" },
  { href: "/food", key: "home", icon: CookingPot, tone: "home" },
  { href: "/shops", key: "shop", icon: Storefront, tone: "shop" },
  { href: "/destinations", key: "place", icon: MapTrifold, tone: "place" },
  { href: "/plan", key: "plan", icon: Path, tone: "plan" },
  { href: "/map", key: "map", icon: GlobeHemisphereEast, tone: "brand" },
];

export function HomeView() {
  const { t } = useI18n();
  const destinations = useDestinations({ isFeatured: true, limit: 3 });
  const hotels = useHotels({ sortBy: "value", limit: 3 });
  const dishes = useTodayDishes({ limit: 3 });
  const titleLines = t("home.title").split("\n");

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden pt-36 pb-16 sm:pt-44">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[640px]">
          <div className="absolute top-24 left-[8%] size-72 rounded-full bg-bus/20 blur-3xl" />
          <div className="absolute top-10 right-[10%] size-80 rounded-full bg-food/20 blur-3xl" />
          <div className="absolute top-72 left-[40%] size-72 rounded-full bg-stay/20 blur-3xl" />
        </div>
        <div className="container-page flex flex-col items-center gap-8 text-center">
          <motion.span initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3 py-1 caption-4 text-muted backdrop-blur">
            <span className="size-1.5 rounded-full bg-plan" />
            {t("home.eyebrow")}
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.05, ease }} className="hero-gradient heading-3 max-w-[680px] sm:heading-1">
            {titleLines.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.12, ease }} className="max-w-xl body-3 text-muted">
            {t("home.subtitle")}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease }} className="w-full max-w-5xl">
            <PlanForm />
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.35 }}>
            <Link href="/assistant" className="group inline-flex items-center gap-2 caption-1 text-muted hover:text-ink">
              <Sparkle className="size-4 text-plan" weight="fill" />
              {t("home.askAssistant")}
              <ArrowRight className="size-3.5 transition-transform duration-500 ease-out-soft group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-12" aria-labelledby="cat-title">
        <h2 id="cat-title" className="sr-only">{t("home.categories")}</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
          {categories.map((c, i) => (
            <Reveal key={c.key} delay={Math.min(i * 0.05, 0.3)} className="h-full">
              <Link href={c.href} className="card lift group flex h-full flex-col gap-4 p-5">
                <span className={cn("inline-flex size-12 items-center justify-center rounded-2xl transition-transform duration-500 ease-out-soft group-hover:scale-110", tones[c.tone])}>
                  <c.icon className="size-6" weight="duotone" />
                </span>
                <span className="flex flex-col gap-1">
                  <span className="title-3 text-ink">{t(`home.cat.${c.key}` as TKey)}</span>
                  <span className="caption-5 text-subtle">{t(`home.cat.${c.key}.d` as TKey)}</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Destinations */}
      <section className="container-page flex flex-col gap-8 py-12 lg:py-16">
        <Reveal>
          <SectionHeader title={t("home.featured")} action={<ButtonLink href="/destinations" variant="secondary" size="sm" icon={<ArrowRight className="size-4" />}>{t("common.viewAll")}</ButtonLink>} />
        </Reveal>
        {destinations.isLoading ? (
          <CardGridSkeleton count={3} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {destinations.data?.data.slice(0, 3).map((d, i) => (
              <Reveal key={d.id} delay={Math.min(i * 0.06, 0.3)} className="h-full">
                <DestinationCard d={d} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* Tagline */}
      <section className="container-page py-16 lg:py-24">
        <div className="max-w-4xl">
          <Tagline text={t("home.tagline")} />
        </div>
      </section>

      {/* Best value hotels */}
      <section className="container-page flex flex-col gap-8 py-12 lg:py-16">
        <Reveal>
          <SectionHeader title={t("home.bestValue")} action={<ButtonLink href="/hotels" variant="secondary" size="sm" icon={<ArrowRight className="size-4" />}>{t("common.viewAll")}</ButtonLink>} />
        </Reveal>
        {hotels.isLoading ? (
          <CardGridSkeleton count={3} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {hotels.data?.data.slice(0, 3).map((h, i) => (
              <Reveal key={h.id} delay={Math.min(i * 0.06, 0.3)} className="h-full">
                <HotelCard h={h} best={i === 0} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* Cooked today */}
      {(dishes.isLoading || (dishes.data?.data.length ?? 0) > 0) && (
        <section className="container-page flex flex-col gap-8 py-12 lg:py-16">
          <Reveal>
            <SectionHeader title={t("home.cookedToday")} action={<ButtonLink href="/food" variant="secondary" size="sm" icon={<ArrowRight className="size-4" />}>{t("common.viewAll")}</ButtonLink>} />
          </Reveal>
          {dishes.isLoading ? (
            <CardGridSkeleton count={3} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {dishes.data?.data.slice(0, 3).map((d, i) => (
                <Reveal key={d.id} delay={Math.min(i * 0.06, 0.3)} className="h-full">
                  <DishCard d={d} />
                </Reveal>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Steps */}
      <section className="container-page py-12 lg:py-16">
        <Reveal>
          <SectionHeader title={t("home.steps")} className="mb-8" />
        </Reveal>
        <ol className="grid gap-4 sm:gap-6 md:grid-cols-3">
          {([1, 2, 3] as const).map((n, i) => {
            const tone = (["bus", "stay", "food"] as const)[i]!;
            return (
              <Reveal key={n} delay={i * 0.08} className="h-full">
                <li className="card flex h-full flex-col gap-4 p-6">
                  <span className={cn("inline-flex size-10 items-center justify-center rounded-xl title-3", tones[tone])}>{n}</span>
                  <div className="flex flex-col gap-1">
                    <p className="title-2 text-ink">{t(`home.step${n}` as TKey)}</p>
                    <p className="body-6 text-muted">{t(`home.step${n}.d` as TKey)}</p>
                  </div>
                </li>
              </Reveal>
            );
          })}
        </ol>
      </section>

      {/* CTA */}
      <section className="container-page py-12">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-center sm:px-12">
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <div className="absolute -top-24 -left-12 size-72 rounded-full bg-brand/40 blur-3xl" />
              <div className="absolute -right-16 -bottom-24 size-72 rounded-full bg-food/30 blur-3xl" />
            </div>
            <div className="relative mx-auto flex max-w-xl flex-col items-center gap-6">
              <h2 className="heading-4 text-bg sm:heading-3">{t("home.ctaTitle")}</h2>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <ButtonLink href="/plan" variant="secondary" size="lg" icon={<Path className="size-5 text-plan" weight="bold" />}>
                  {t("home.cta")}
                </ButtonLink>
                <Link href="/assistant" className="inline-flex items-center gap-2 px-3 py-2 button-md text-bg/80 hover:text-bg">
                  <Sparkle className="size-4 text-plan" weight="fill" />
                  {t("home.askAssistant")}
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
