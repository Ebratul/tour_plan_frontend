"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { CaretLeft, CaretRight, MagnifyingGlassPlus, X } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Photo } from "./media";

export interface LightboxImage {
  src: string;
  alt: string;
}

type PhotoProps = Parameters<typeof Photo>[0];

/**
 * A photo that opens full screen when clicked. Pass `gallery` (and this photo's `index` in it)
 * to step through related photos with arrows, the keyboard or a swipe.
 * Without a real image it renders the normal placeholder and is not clickable.
 */
export function ZoomPhoto({ gallery, index = 0, wrapperClassName, ...photo }: PhotoProps & { gallery?: LightboxImage[]; index?: number; wrapperClassName?: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState<number | null>(null);
  const images = (gallery ?? (photo.src ? [{ src: photo.src, alt: photo.alt }] : [])).filter((g) => !!g.src);
  if (!photo.src || !images.length) return <Photo {...photo} />;
  const start = Math.max(0, images.findIndex((g) => g.src === photo.src) >= 0 ? images.findIndex((g) => g.src === photo.src) : index);

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(start);
        }}
        aria-label={`${t("photo.open")}: ${photo.alt}`}
        title={t("photo.open")}
        className={cn("group/zoom relative block w-full cursor-zoom-in overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand", photo.rounded ?? "rounded-2xl", wrapperClassName)}
      >
        <Photo {...photo} className={cn(photo.className, "transition-transform duration-700 ease-out-soft group-hover/zoom:scale-[1.03]")} />
        <span aria-hidden className="pointer-events-none absolute right-3 bottom-3 inline-flex size-9 items-center justify-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur transition-opacity duration-300 group-hover/zoom:opacity-100 group-focus-visible/zoom:opacity-100">
          <MagnifyingGlassPlus className="size-4.5" weight="bold" />
        </span>
      </button>
      {open !== null && <Lightbox images={images} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}

export function Lightbox({ images, start, onClose }: { images: LightboxImage[]; start: number; onClose: () => void }) {
  const { t, num } = useI18n();
  const [i, setI] = useState(start);
  const [dir, setDir] = useState(0);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const many = images.length > 1;
  const go = useCallback(
    (step: number) => {
      if (!many) return;
      setDir(step);
      setI((v) => (v + step + images.length) % images.length);
    },
    [many, images.length],
  );

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      prevFocus?.focus();
    };
  }, [go, onClose]);

  const img = images[i]!;
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60) go(1);
    else if (info.offset.x > 60) go(-1);
    else if (Math.abs(info.offset.y) > 120) onClose();
  };
  const arrow = "absolute top-1/2 z-10 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors duration-300 hover:bg-white/20";

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={img.alt}
      className="fixed inset-0 z-[70] flex flex-col bg-black/90 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
    >
      <div className="flex items-center justify-between gap-4 px-4 pt-4 text-white sm:px-6" onClick={(e) => e.stopPropagation()}>
        <span className="caption-1 text-white/70">{many ? `${num(i + 1)} / ${num(images.length)}` : ""}</span>
        <button ref={closeBtn} type="button" onClick={onClose} aria-label={t("common.close")} title={t("common.close")} className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20">
          <X className="size-5" weight="bold" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-4 sm:px-20">
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.img
            key={img.src}
            src={img.src}
            alt={img.alt}
            custom={dir}
            variants={{ enter: (d: number) => ({ x: d * 80, opacity: 0 }), center: { x: 0, opacity: 1 }, exit: (d: number) => ({ x: d * -80, opacity: 0 }) }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            drag
            dragSnapToOrigin
            dragElastic={0.6}
            onDragEnd={onDragEnd}
            onClick={(e) => e.stopPropagation()}
            draggable={false}
            className="max-h-full max-w-full cursor-grab touch-none rounded-xl object-contain shadow-2xl select-none active:cursor-grabbing"
          />
        </AnimatePresence>
        {many && (
          <>
            <button type="button" onClick={(e) => { e.stopPropagation(); go(-1); }} aria-label={t("common.previous")} title={t("common.previous")} className={cn(arrow, "left-3 sm:left-6")}>
              <CaretLeft className="size-5" weight="bold" />
            </button>
            <button type="button" onClick={(e) => { e.stopPropagation(); go(1); }} aria-label={t("common.next")} title={t("common.next")} className={cn(arrow, "right-3 sm:right-6")}>
              <CaretRight className="size-5" weight="bold" />
            </button>
          </>
        )}
      </div>

      <div className="flex flex-col items-center gap-3 px-4 pb-5" onClick={(e) => e.stopPropagation()}>
        {img.alt && <p className="title-4 text-center text-white">{img.alt}</p>}
        {many && (
          <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
            {images.map((g, k) => (
              <button
                key={g.src + k}
                type="button"
                onClick={() => { setDir(k > i ? 1 : -1); setI(k); }}
                aria-label={`${g.alt} ${num(k + 1)}`}
                aria-current={k === i}
                className={cn("shrink-0 overflow-hidden rounded-lg border-2 transition-opacity duration-300", k === i ? "border-white" : "border-transparent opacity-50 hover:opacity-90")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.src} alt="" className="h-12 w-16 object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </motion.div>,
    document.body,
  );
}
