"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Compass, CaretDown, CaretUp, Camera, DotsSixVertical, FilmStrip, MapPin, Minus, Pause, Play } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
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

  const section = useRef<HTMLElement>(null);
  const go = (i: number) => setIndex((i + HERO_SLIDES.length) % HERO_SLIDES.length);

  return (
    <section
      ref={section}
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
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-20 bg-gradient-to-t from-bg to-transparent" />

      <Reel bounds={section} />

      <div className="container-page flex flex-1 flex-col justify-end gap-10 pt-32 pb-10 sm:pt-40">
        <div>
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
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.18, ease }} onFocusCapture={() => setHeld(true)} onBlurCapture={() => setHeld(false)}>
              <Link
                href={`/plan?destination=${slide.slug}`}
                className="group inline-flex h-14 items-center gap-3 rounded-full bg-white pr-6 pl-2 button-md text-neutral-900 shadow-[0_16px_40px_rgb(0_0_0/0.35)] transition-transform duration-500 ease-out-soft hover:-translate-y-0.5"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-full text-white transition-colors duration-700" style={{ background: accent.solid }}>
                  <Compass className="size-5" weight="bold" />
                </span>
                {t("home.cta")}
                <ArrowRight className="size-4 transition-transform duration-500 ease-out-soft group-hover:translate-x-1" />
              </Link>
            </motion.div>

          </div>
        </div>

        {/* Dots on small screens; the side rail takes over from md up */}
        <div className="flex items-center justify-center gap-1.5 md:hidden" role="tablist" aria-label={t("hero.label")}>
          {HERO_SLIDES.map((s, i) => (
            <button key={s.slug} role="tab" aria-selected={i === index} aria-label={l(s.name)} onClick={() => go(i)} className="flex h-11 items-center">
              <span className={cn("block h-1.5 rounded-full transition-[width] duration-500", i === index ? "w-8" : "w-3 bg-ink/20")} style={i === index ? { background: accent.solid } : undefined} />
            </button>
          ))}
        </div>
      </div>

      {/* Side rail: slideshow controls */}
      <nav aria-label={t("hero.label")} className="absolute top-1/2 right-3 z-10 hidden -translate-y-1/2 flex-col items-center gap-1 rounded-full bg-black/30 p-1 text-white shadow-lg ring-1 ring-white/15 backdrop-blur-md md:flex xl:right-4">
        <RailButton label={t("hero.prev")} onClick={() => go(index - 1)}>
          <CaretUp className="size-4" weight="bold" />
        </RailButton>
        <div className="flex flex-col items-center" role="tablist" aria-orientation="vertical">
          {HERO_SLIDES.map((s, i) => (
            <button key={s.slug} role="tab" aria-selected={i === index} aria-label={l(s.name)} title={l(s.name)} onClick={() => go(i)} className="group flex w-9 justify-center py-1">
              <span className={cn("relative block w-1.5 overflow-hidden rounded-full bg-white/30 transition-[height] duration-500", i === index ? "h-10" : "h-2.5 group-hover:h-4")}>
                {i === index && (
                  <span
                    key={index}
                    className={cn("absolute inset-0 rounded-full", auto ? "hero-progress-y" : "")}
                    style={{ background: accent.solid, animationDuration: `${SLIDE_MS}ms`, animationPlayState: held ? "paused" : "running" }}
                    onAnimationEnd={auto ? () => go(index + 1) : undefined}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
        <RailButton label={t("hero.next")} onClick={() => go(index + 1)}>
          <CaretDown className="size-4" weight="bold" />
        </RailButton>
        {!reduce && (
          <RailButton label={stopped ? t("hero.play") : t("hero.pause")} onClick={() => setStopped((s) => !s)}>
            {stopped ? <Play className="size-3.5" weight="fill" /> : <Pause className="size-3.5" weight="fill" />}
          </RailButton>
        )}
        <a
          href={commonsUrl(slide.file)}
          target="_blank"
          rel="noreferrer"
          aria-label={`${t("hero.photo")}: ${slide.credit} · ${slide.license}`}
          title={`${t("hero.photo")}: ${slide.credit} · ${slide.license}`}
          className="inline-flex size-9 items-center justify-center rounded-full text-white/70 transition-colors duration-300 hover:bg-white/15 hover:text-white"
        >
          <Camera className="size-4" />
        </a>
      </nav>
    </section>
  );
}

function RailButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="inline-flex size-9 items-center justify-center rounded-full transition-colors duration-300 hover:bg-white/15">
      {children}
    </button>
  );
}

/** Floating mini player docked at the right; drag it anywhere inside the hero, or tuck it away. */
function Reel({ bounds }: { bounds: React.RefObject<HTMLElement | null> }) {
  const { t, l } = useI18n();
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(!reduce);
  const [open, setOpen] = useState(true);
  const [dragging, setDragging] = useState(false);
  const reel = HERO_REELS[i]!;
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (playing && open) v.play().catch(() => setPlaying(false));
    else v.pause();
  }, [playing, open, i]);

  return (
    <motion.div
      drag
      dragConstraints={bounds}
      dragElastic={0.08}
      dragMomentum={false}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => setDragging(false)}
      whileDrag={{ scale: 1.04 }}
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.9, delay: 0.3, ease }}
      className={cn("absolute top-28 right-16 z-20 hidden touch-none select-none md:block xl:right-20", dragging ? "cursor-grabbing" : "cursor-grab")}
    >
      <AnimatePresence mode="wait" initial={false}>
        {open ? (
          <motion.figure
            key="player"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.3, ease }}
            className="group relative w-40 overflow-hidden rounded-3xl bg-black shadow-[0_20px_50px_rgb(0_0_0/0.5)] ring-1 ring-white/20 xl:w-48"
          >
            <video
              key={reel.src}
              ref={video}
              src={reel.src}
              poster={reel.poster}
              muted
              playsInline
              preload="metadata"
              draggable={false}
              onEnded={() => setI((n) => (n + 1) % HERO_REELS.length)}
              className="pointer-events-none aspect-[9/16] w-full object-cover"
              aria-label={l(reel.place)}
            />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/40" />
            {/* Top bar: handle, play, hide */}
            <div className="absolute inset-x-0 top-0 flex items-center justify-between p-1.5 text-white">
              <span className="inline-flex h-9 items-center gap-0.5 rounded-full bg-black/35 pr-2.5 pl-1.5 caption-4 backdrop-blur-md" title={t("hero.dragVideo")}>
                <DotsSixVertical className="size-4" weight="bold" />
                {t("hero.watch")}
              </span>
              <span className="flex items-center gap-0.5">
                <IconBtn label={playing ? t("hero.pauseVideo") : t("hero.playVideo")} onClick={() => setPlaying((p) => !p)}>
                  {playing ? <Pause className="size-3.5" weight="fill" /> : <Play className="size-3.5" weight="fill" />}
                </IconBtn>
                <IconBtn label={t("hero.hideVideo")} onClick={() => setOpen(false)}>
                  <Minus className="size-3.5" weight="bold" />
                </IconBtn>
              </span>
            </div>
            <figcaption className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 p-3 text-white">
              <Link href={`/destinations/${reel.slug}`} draggable={false} onPointerDownCapture={(e) => e.stopPropagation()} className="title-4 leading-tight hover:underline">
                {l(reel.place)}
              </Link>
              <a href={commonsUrl(reel.file)} target="_blank" rel="noreferrer" draggable={false} onPointerDownCapture={(e) => e.stopPropagation()} className="caption-5 text-white/60 hover:text-white">
                {reel.credit} · {reel.license}
              </a>
            </figcaption>
          </motion.figure>
        ) : (
          <motion.button
            key="pill"
            type="button"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3, ease }}
            onClick={() => !dragging && setOpen(true)}
            aria-label={t("hero.showVideo")}
            title={t("hero.showVideo")}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-black/45 pr-4 pl-1.5 button-sm text-white shadow-lg ring-1 ring-white/20 backdrop-blur-md transition-colors duration-300 hover:bg-black/60"
          >
            <span className="inline-flex size-9 items-center justify-center rounded-full bg-[var(--accent)] transition-colors duration-700">
              <FilmStrip className="size-4.5" weight="fill" />
            </span>
            {t("hero.watch")}
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      onPointerDownCapture={(e) => e.stopPropagation()}
      aria-label={label}
      title={label}
      className="inline-flex size-9 items-center justify-center rounded-full bg-black/35 backdrop-blur-md transition-colors duration-300 hover:bg-black/60"
    >
      {children}
    </button>
  );
}
