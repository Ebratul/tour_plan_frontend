"use client";

import { useDeferredValue, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { BookOpenText, ChatCircleText, ChatsCircle, MagnifyingGlass, UsersThree } from "@phosphor-icons/react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { ForumKind, ForumTop, ForumTopic } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { EmptyState, PageHeader, Pagination, Skeleton, Tabs } from "@/components/ui/misc";
import { QueryError } from "@/components/shared/query-state";
import { useDestinations, useList } from "../queries";
import { AskDialog } from "./ask-dialog";
import { Avatar, KindBadge, PinnedMark, SpotsLeft, TripDates } from "./parts";

export type Tab = "all" | ForumKind | "mine";

export function ForumView({ initialTab = "all" }: { initialTab?: Tab }) {
  const { t, l, num } = useI18n();
  const { user } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [search, setSearch] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [page, setPage] = useState(1);
  const [asking, setAsking] = useState<ForumKind | null>(null);
  const term = useDeferredValue(search.trim());
  const places = useDestinations({ limit: 100 });

  const topics = useList<ForumTopic>("forum", "/forum-topics", {
    page,
    limit: 15,
    searchTerm: term || undefined,
    destinationId: destinationId || undefined,
    kind: tab !== "all" && tab !== "mine" ? tab : undefined,
    joined: tab === "mine" ? "true" : undefined,
  });
  const upcoming = useList<ForumTopic>("forum-upcoming", "/forum-topics", { upcoming: "true", status: "OPEN", sortBy: "startDate", sortOrder: "asc", limit: 3 });
  const top = useQuery({ queryKey: ["forum-top"], queryFn: async () => (await api.get<ForumTop[]>("/forum-topics/top")).data });

  const open = (kind: ForumKind) => (user ? setAsking(kind) : router.push(`/login?next=${encodeURIComponent("/forum")}`));
  const change = <T,>(fn: (v: T) => void) => (v: T) => { fn(v); setPage(1); };

  return (
    <div className="container-page pb-16">
      <PageHeader
        title={t("forum.title")}
        subtitle={t("forum.subtitle")}
        tone="brand"
        icon={<ChatsCircle className="size-7" weight="duotone" />}
        action={
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" icon={<UsersThree className="size-4.5" weight="bold" />} onClick={() => open("TRIP")}>{t("forum.newTrip")}</Button>
            <Button icon={<ChatCircleText className="size-4.5" weight="bold" />} onClick={() => open("QUESTION")}>{t("forum.ask")}</Button>
          </div>
        }
      />

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs<Tab>
          value={tab}
          onChange={change(setTab)}
          items={[
            { value: "all", label: t("forum.tab.all") },
            { value: "TRIP", label: t("forum.tab.trips"), icon: <UsersThree className="size-4" weight="bold" /> },
            { value: "QUESTION", label: t("forum.tab.questions"), icon: <ChatCircleText className="size-4" weight="bold" /> },
            { value: "STORY", label: t("forum.tab.stories"), icon: <BookOpenText className="size-4" weight="bold" /> },
            ...(user ? [{ value: "mine" as const, label: t("forum.tab.mine") }] : []),
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-[1fr_14rem] lg:w-[34rem]">
          <Input value={search} onChange={(e) => change(setSearch)(e.target.value)} placeholder={t("forum.search")} aria-label={t("forum.search")} leading={<MagnifyingGlass className="size-4.5" />} />
          <Select
            aria-label={t("forum.f.place")}
            value={destinationId}
            onChange={(e) => change(setDestinationId)(e.target.value)}
            options={[{ value: "", label: t("forum.anyPlace") }, ...(places.data?.data ?? []).map((d) => ({ value: d.id, label: l(d.name) })).sort((a, b) => a.label.localeCompare(b.label))]}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-label={t("forum.title")} className="flex flex-col gap-6">
          <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
            <div className="hidden grid-cols-[minmax(0,1fr)_6rem_11rem] gap-4 border-b border-line bg-surface-2/60 px-5 py-3 caption-2 text-muted sm:grid">
              <span>{t("forum.col.topic")}</span>
              <span className="text-center">{t("forum.col.replies")}</span>
              <span>{t("forum.col.last")}</span>
            </div>
            {topics.isLoading ? (
              <div className="flex flex-col divide-y divide-line">
                {Array.from({ length: 6 }, (_, i) => <div key={i} className="flex gap-4 px-5 py-4"><Skeleton className="size-10 rounded-full" /><div className="flex flex-1 flex-col gap-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-1/3" /></div></div>)}
              </div>
            ) : topics.error ? (
              <div className="p-6"><QueryError error={topics.error} onRetry={() => topics.refetch()} /></div>
            ) : !topics.data?.data.length ? (
              <div className="p-6"><EmptyState icon={<ChatsCircle className="size-7" weight="duotone" />} title={t("forum.empty")} action={<Button onClick={() => open("QUESTION")}>{t("forum.ask")}</Button>} /></div>
            ) : (
              <ul className="divide-y divide-line">
                {topics.data.data.map((topic) => <TopicRow key={topic.id} topic={topic} />)}
              </ul>
            )}
          </div>
          {(topics.data?.meta?.totalPages ?? 0) > 1 && (
            <Pagination page={page} totalPages={topics.data!.meta!.totalPages} onChange={setPage} labels={{ prev: t("common.previous"), next: t("common.next"), page: t("common.page") }} />
          )}
        </section>

        <aside className="flex flex-col gap-6">
          {!!upcoming.data?.data.length && (
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <h2 className="mb-4 heading-6 text-ink">{t("forum.upcoming")}</h2>
              <ul className="flex flex-col gap-3">
                {upcoming.data.data.map((trip) => (
                  <li key={trip.id}>
                    <Link href={`/forum/${trip.id}`} className="group flex flex-col gap-2 rounded-xl bg-place/6 p-3 transition-colors duration-300 hover:bg-place/12">
                      <span className="line-clamp-2 button-md text-ink group-hover:text-place">{trip.title}</span>
                      <span className="flex flex-wrap items-center gap-2 caption-2 text-muted">
                        <TripDates topic={trip} />
                        {trip.destination && <span>· {l(trip.destination.name)}</span>}
                        <SpotsLeft topic={trip} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {!!top.data?.length && (
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <h2 className="mb-4 heading-6 text-ink">{t("forum.top")}</h2>
              <ol className="flex flex-col gap-3">
                {top.data.map((q, i) => (
                  <li key={q.id} className="flex gap-3">
                    <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-soft caption-3 text-brand-strong">{num(i + 1)}</span>
                    <Link href={`/forum/${q.id}`} className="flex flex-col gap-0.5 hover:text-brand-strong">
                      <span className="line-clamp-2 body-4 text-ink">{q.title}</span>
                      <span className="caption-3 text-muted">{t(q.replyCount === 1 ? "forum.oneReply" : "forum.replies", { n: q.replyCount })}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </aside>
      </div>

      {asking && <AskDialog open onClose={() => setAsking(null)} kind={asking} />}
    </div>
  );
}

function TopicRow({ topic }: { topic: ForumTopic }) {
  const { t, l, locale, num, money } = useI18n();
  const last = topic.replies[0];
  return (
    <li>
      <Link href={`/forum/${topic.id}`} className="group grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4 px-5 py-4 transition-colors duration-300 hover:bg-surface-2/70 sm:grid-cols-[auto_minmax(0,1fr)_6rem_11rem] sm:items-center">
        <Avatar person={topic.user} />
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="flex items-start gap-2">
            {topic.isPinned && <PinnedMark />}
            <span className="line-clamp-2 button-md text-ink transition-colors group-hover:text-brand-strong">{topic.title}</span>
          </span>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 caption-2 text-muted">
            <KindBadge kind={topic.kind} />
            {topic.status === "CLOSED" && <span className="rounded-full bg-surface-2 px-2 py-0.5 caption-3">{t("forum.closed")}</span>}
            {topic.destination && <span className="text-place">{l(topic.destination.name)}</span>}
            <span>{t("forum.by", { name: topic.user.name })}</span>
            <span className="sm:hidden">· {t(topic.replyCount === 1 ? "forum.oneReply" : "forum.replies", { n: topic.replyCount })}</span>
          </span>
          {topic.kind === "TRIP" && (
            <span className="flex flex-wrap items-center gap-2 caption-2 text-muted">
              <TripDates topic={topic} />
              {topic.budgetPerPerson != null && <span>· {t("forum.perPerson", { amount: money(topic.budgetPerPerson) })}</span>}
              <SpotsLeft topic={topic} />
            </span>
          )}
        </div>
        <span className={cn("hidden text-center heading-6 sm:block", topic.replyCount ? "text-ink" : "text-subtle")}>{num(topic.replyCount)}</span>
        <span className="hidden flex-col gap-0.5 caption-2 sm:flex">
          <span className="text-ink">{timeAgo(topic.lastPostAt, locale)}</span>
          <span className="truncate text-muted">{t("forum.by", { name: last?.user.name ?? topic.user.name })}</span>
        </span>
      </Link>
    </li>
  );
}
