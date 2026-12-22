"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, CaretLeft, CaretRight, MapPin, Pause, Play, Sparkle } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { PlanForm } from "../plan/plan-form";
import { ACCENTS, commonsUrl, HERO_REELS, HERO_SLIDES } from "./hero-slides";

const SLIDE_MS = 7000;
const ease = [0.22, 1, 0.36, 1] as const;

/** Full-bleed photo slideshow of Bangladesh with a video reel and the trip planner on top. */
export function Hero() {
  const { t, l } = useI18n();
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false); // pointer or focus inside the hero
  const [stopped, setStopped] = useState(false); // user pressed pause
  const slide = HERO_SLIDES[index]!;
  const accent = ACCENTS[slide.accent];
  const auto = !reduce && !stopped;

  const go = (i: number) => setIndex((i + HERO_SLIDES.length) % HERO_SLIDES.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("hero.label")}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden"
      style={{ "--accent": accent.solid } as React.CSSProperties}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      {/* Photos */}
      <div aria-hidden className="absolute inset-0 -z-20 bg-neutral-900">
        <AnimatePresence initial={false}>
          <motion.div key={slide.image} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.4, ease: "easeInOut" }}>
            <motion.div className="absolute inset-0" initial={{ scale: reduce ? 1 : 1.14 }} animate={{ scale: 1.02 }} transition={{ duration: SLIDE_MS / 1000 + 1.4, ease: "linear" }}>
              <Image src={slide.image} alt="" fill priority={index === 0} sizes="100vw" className="object-cover" />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
      {/* Shade for legible text, tinted with the place colour, fading into the page */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/40 to-black/10" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/50 to-transparent" />
      <div aria-hidden className="absolute inset-0 -z-10 opacity-35 mix-blend-soft-light transition-[background] duration-1000" style={{ background: `radial-gradient(60% 70% at 15% 80%, ${accent.solid}, transparent 70%)` }} />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-bg to-transparent" />

      <div className="container-page flex flex-1 flex-col justify-end gap-10 pt-32 pb-10 sm:pt-40">
        <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_auto]">
          {/* Words */}
          <div className="flex max-w-3xl flex-col gap-6 text-white">
            <motion.span initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }} className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 caption-4 backdrop-blur-md">
              <span className="size-1.5 rounded-full transition-colors duration-700" style={{ background: accent.solid }} />
              {t("home.eyebrow")}
            </motion.span>
            <motion.h1 initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.05, ease }} className="heading-3 text-balance drop-shadow-sm sm:heading-1">
              <span className="block">{t("home.title")}</span>
              <span className="block bg-clip-text pb-2 text-transparent transition-[background-image] duration-700" style={{ backgroundImage: `linear-gradient(90deg, ${accent.from}, ${accent.to})` }}>
                {t("home.titleHi")}
              </span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.12, ease }} className="max-w-xl body-3 text-white/85">
              {t("home.subtitle")}
            </motion.p>

            {/* Current place */}
            <div className="flex flex-wrap items-center gap-3" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div key={slide.slug} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease }} className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-2xl text-white shadow-lg" style={{ background: accent.solid }}>
                    <MapPin className="size-5" weight="fill" />
                  </span>
                  <span className="flex flex-col">
                    <span className="title-2">{l(slide.name)}</span>
                    <span className="caption-2 text-white/75">{l(slide.tag)}</span>
                  </span>
                </motion.div>
              </AnimatePresence>
              <Link href={`/destinations/${slide.slug}`} className="group ml-1 inline-flex h-11 items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-4 button-sm text-white backdrop-blur-md transition-colors duration-300 hover:bg-white/20">
                {t("hero.explore")}
                <ArrowRight className="size-3.5 transition-transform duration-500 ease-out-soft group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          <Reel />
        </div>

        {/* Planner */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease }} onFocusCapture={() => setHeld(true)} onBlurCapture={() => setHeld(false)}>
          <PlanForm className="shadow-[0_24px_64px_rgb(0_0_0/0.35)]" />
        </motion.div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-2">
            <CtrlButton label={t("hero.prev")} onClick={() => go(index - 1)}>
              <CaretLeft className="size-4" weight="bold" />
            </CtrlButton>
            <CtrlButton label={stopped ? t("hero.play") : t("hero.pause")} onClick={() => setStopped((s) => !s)} hidden={!!reduce}>
              {stopped ? <Play className="size-4" weight="fill" /> : <Pause className="size-4" weight="fill" />}
            </CtrlButton>
            <CtrlButton label={t("hero.next")} onClick={() => go(index + 1)}>
              <CaretRight className="size-4" weight="bold" />
            </CtrlButton>
            <div className="ml-1 flex items-center gap-1.5 rounded-full border border-line bg-surface/80 px-3 backdrop-blur" role="tablist" aria-label={t("hero.label")}>
              {HERO_SLIDES.map((s, i) => (
                <button
                  key={s.slug}
                  role="tab"
                  aria-selected={i === index}
                  aria-label={l(s.name)}
                  title={l(s.name)}
                  onClick={() => go(i)}
                  className="group flex h-11 items-center"
                >
                  <span className={cn("relative block h-1.5 overflow-hidden rounded-full bg-ink/15 transition-[width] duration-500", i === index ? "w-12" : "w-4 group-hover:w-6")}>
                    {i === index && (
                      <span
                        key={index}
                        className={cn("absolute inset-0 rounded-full", auto && "hero-progress")}
                        style={{ background: accent.solid, animationDuration: `${SLIDE_MS}ms`, animationPlayState: held ? "paused" : "running" }}
                        onAnimationEnd={auto ? () => go(index + 1) : undefined}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <a href={commonsUrl(slide.file)} target="_blank" rel="noreferrer" className="caption-5 text-subtle hover:text-ink">
            {t("hero.photo")}: {slide.credit} · {slide.license}
          </a>
        </div>
      </div>
    </section>
  );
}

function CtrlButton({ label, onClick, children, hidden }: { label: string; onClick: () => void; children: React.ReactNode; hidden?: boolean }) {
  if (hidden) return null;
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface/80 text-ink backdrop-blur transition-colors duration-300 hover:bg-surface-2">
      {children}
    </button>
  );
}

/** Portrait video card beside the headline; plays the reels one after another. */
function Reel() {
  const { t, l } = useI18n();
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(!reduce);
  const reel = HERO_REELS[i]!;
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (playing) v.play().catch(() => setPlaying(false));
    else v.pause();
  }, [playing, i]);

  return (
    <motion.figure initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, delay: 0.3, ease }} className="relative hidden w-56 shrink-0 overflow-hidden rounded-[1.75rem] border border-white/25 bg-black shadow-[0_24px_64px_rgb(0_0_0/0.45)] lg:block xl:w-64">
      <video
        key={reel.src}
        ref={video}
        src={reel.src}
        poster={reel.poster}
        muted
        playsInline
        preload="metadata"
        onEnded={() => setI((n) => (n + 1) % HERO_REELS.length)}
        className="aspect-[9/16] w-full object-cover"
        aria-label={l(reel.place)}
      />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
      <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1 caption-3 text-white backdrop-blur-md">
        <Sparkle className="size-3 text-[#FDE047]" weight="fill" />
        {t("hero.watch")}
      </span>
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? t("hero.pauseVideo") : t("hero.playVideo")}
        title={playing ? t("hero.pauseVideo") : t("hero.playVideo")}
        className="absolute top-2 right-2 inline-flex size-11 items-center justify-center rounded-full text-white transition-colors duration-300 hover:bg-white/15"
      >
        {playing ? <Pause className="size-4" weight="fill" /> : <Play className="size-4" weight="fill" />}
      </button>
      <figcaption className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-4 text-white">
        <Link href={`/destinations/${reel.slug}`} className="title-4 hover:underline">
          {l(reel.place)}
        </Link>
        <a href={commonsUrl(reel.file)} target="_blank" rel="noreferrer" className="caption-5 text-white/60 hover:text-white">
          {reel.credit} · {reel.license}
        </a>
      </figcaption>
    </motion.figure>
  );
}
