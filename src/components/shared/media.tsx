"use client";

import { useState } from "react";
import { Bed, Bus, BowlFood, CookingPot, MapPinArea, Storefront } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { tones, type Tone } from "../ui/misc";

const icons = { stay: Bed, bus: Bus, food: BowlFood, home: CookingPot, place: MapPinArea, shop: Storefront } as const;

/** Photo with a colourful, on-brand fallback when there is no image or it fails to load. */
export function Photo({ src, alt, tone = "place", className, rounded = "rounded-2xl" }: { src?: string | null; alt: string; tone?: keyof typeof icons; className?: string; rounded?: string }) {
  const [failed, setFailed] = useState(false);
  const Icon = icons[tone];
  if (!src || failed) {
    return (
      <div className={cn("relative flex items-center justify-center overflow-hidden", rounded, tones[tone as Tone], className)} role="img" aria-label={alt}>
        <svg className="absolute inset-0 size-full opacity-[0.14]" aria-hidden>
          <defs>
            <pattern id={`dots-${tone}`} width="18" height="18" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.6" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#dots-${tone})`} />
        </svg>
        <Icon className="relative size-12" weight="duotone" />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={cn("object-cover", rounded, className)} />
  );
}
