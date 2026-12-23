"use client";

import { CalendarBlank, ChatCircleText, PushPin, UsersThree } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import type { ForumKind, ForumTopic, Person } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

const AVATAR_TONES = ["bg-plan/15 text-plan", "bg-place/15 text-place", "bg-food/15 text-food", "bg-stay/15 text-stay", "bg-bus/15 text-bus", "bg-shop/20 text-shop", "bg-home/15 text-home"];

export function Avatar({ person, size = "md" }: { person: Pick<Person, "name"> & Partial<Pick<Person, "avatarUrl">>; size?: "sm" | "md" | "lg" }) {
  const hash = [...person.name].reduce((a, c) => a + c.charCodeAt(0), 0);
  const dims = size === "sm" ? "size-7 caption-3" : size === "lg" ? "size-12 body-2" : "size-10 caption-1";
  if (person.avatarUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={person.avatarUrl} alt="" className={cn("shrink-0 rounded-full object-cover", dims)} />;
  }
  return (
    <span aria-hidden className={cn("inline-flex shrink-0 items-center justify-center rounded-full font-semibold", dims, AVATAR_TONES[hash % AVATAR_TONES.length])}>
      {person.name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

export function KindBadge({ kind }: { kind: ForumKind }) {
  const { t } = useI18n();
  const Icon = kind === "TRIP" ? UsersThree : ChatCircleText;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 caption-3", kind === "TRIP" ? "bg-place/12 text-place" : "bg-plan/12 text-plan")}>
      <Icon className="size-3.5" weight="bold" />
      {t(`forum.kind.${kind}`)}
    </span>
  );
}

export function PinnedMark() {
  const { t } = useI18n();
  return <PushPin className="size-4 shrink-0 text-food" weight="fill" aria-label={t("forum.pinned")} />;
}

export function TripDates({ topic, className }: { topic: Pick<ForumTopic, "startDate" | "endDate">; className?: string }) {
  const { locale } = useI18n();
  if (!topic.startDate) return null;
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <CalendarBlank className="size-3.5" weight="bold" />
      {formatDate(topic.startDate, locale, opts)}
      {topic.endDate && topic.endDate !== topic.startDate && <> – {formatDate(topic.endDate, locale, opts)}</>}
    </span>
  );
}

export function SpotsLeft({ topic }: { topic: Pick<ForumTopic, "spots" | "memberCount"> }) {
  const { t } = useI18n();
  if (topic.spots == null) return null;
  const left = topic.spots - topic.memberCount;
  return (
    <span className={cn("rounded-full px-2 py-0.5 caption-3", left > 0 ? "bg-success/12 text-success" : "bg-danger/12 text-danger")}>
      {left > 0 ? t("forum.spotsLeft", { n: left }) : t("forum.full")}
    </span>
  );
}
