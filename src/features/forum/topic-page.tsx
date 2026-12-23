"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ArrowLeft,
  LockSimple,
  LockSimpleOpen,
  PaperPlaneRight,
  SignIn,
  Trash,
  UsersThree,
  Wallet,
} from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { ForumTopicDetail } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/misc";
import { ZoomPhoto } from "@/components/shared/lightbox";
import { QueryError } from "@/components/shared/query-state";
import { useDetail } from "../queries";
import { Avatar, KindBadge, PinnedMark, SpotsLeft, TripDates } from "./parts";

export function TopicPage({ id }: { id: string }) {
  const { t, l, locale, money, num } = useI18n();
  const { user } = useAuth();
  const router = useRouter();
  const qc = useQueryClient();
  const topic = useDetail<ForumTopicDetail>(
    "forum-topic",
    `/forum-topics/${id}`,
  );
  const [reply, setReply] = useState("");
  const [replyError, setReplyError] = useState<string>();
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Returned to react-query so the button stays busy until the page shows the new state.
  const refresh = () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ["forum-topic"] }),
      qc.invalidateQueries({ queryKey: ["forum"] }),
    ]);
  const fail = (err: unknown) =>
    err instanceof ApiError && toast.error(err.message);

  const send = useMutation({
    mutationFn: () => api.post("/forum-replies", { topicId: id, body: reply }),
    onSuccess: async () => {
      await refresh();
      setReply("");
      toast.success(t("forum.replyPosted"));
    },
    onError: (err) =>
      err instanceof ApiError && err.fields.length
        ? setReplyError(err.fields[0]!.message)
        : fail(err),
  });
  const join = useMutation({
    mutationFn: (joined: boolean) =>
      joined
        ? api.del(`/forum-topics/${id}/join`)
        : api.post(`/forum-topics/${id}/join`, {}),
    onSuccess: async (_d, joined) => {
      await refresh();
      toast.success(t(joined ? "forum.left" : "forum.joined"));
    },
    onError: fail,
  });
  const setStatus = useMutation({
    mutationFn: (status: "OPEN" | "CLOSED") =>
      api.patch(`/forum-topics/${id}`, { status }),
    onSuccess: refresh,
    onError: fail,
  });
  const remove = useMutation({
    mutationFn: () => api.del(`/forum-topics/${id}`),
    onSuccess: () => {
      toast.success(t("forum.deleted"));
      qc.invalidateQueries({ queryKey: ["forum"] });
      router.push("/forum");
    },
    onError: fail,
  });
  const removeReply = useMutation({
    mutationFn: (replyId: string) => api.del(`/forum-replies/${replyId}`),
    onSuccess: refresh,
    onError: fail,
  });

  if (topic.isLoading) {
    return (
      <div className="container-page flex max-w-4xl flex-col gap-4 pt-32">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }
  if (topic.error || !topic.data)
    return (
      <div className="container-page pt-32">
        <QueryError error={topic.error} onRetry={() => topic.refetch()} />
      </div>
    );

  const d = topic.data;
  const mine = user?.id === d.userId;
  const canModerate = mine || user?.role === "ADMIN";
  const closed = d.status !== "OPEN";
  const trip = d.kind === "TRIP";
  const full = d.spots != null && d.memberCount >= d.spots;
  const login = `/login?next=${encodeURIComponent(`/forum/${id}`)}`;

  return (
    <div className="container-page max-w-5xl pb-16 pt-28">
      <Link
        href="/forum"
        className="mb-6 inline-flex items-center gap-2 caption-1 text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" weight="bold" /> {t("forum.title")}
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <article className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
            {d.kind === "STORY" && d.destination?.coverImage && (
              <ZoomPhoto
                src={d.destination.coverImage}
                alt={l(d.destination.name)}
                rounded="rounded-none"
                className="aspect-[21/9] w-full"
              />
            )}
            <div className="p-6 sm:p-8">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {d.isPinned && <PinnedMark />}
                <KindBadge kind={d.kind} />
                {closed && (
                  <span className="rounded-full bg-surface-2 px-2 py-0.5 caption-3 text-muted">
                    {t("forum.closed")}
                  </span>
                )}
                {d.destination && (
                  <Link
                    href={`/destinations/${d.destination.slug}`}
                    className="rounded-full bg-place/10 px-2 py-0.5 caption-3 text-place hover:bg-place/15"
                  >
                    {l(d.destination.name)}
                  </Link>
                )}
              </div>
              <h1 className="heading-5 text-ink sm:heading-4">{d.title}</h1>
              <div className="mt-4 flex items-center gap-3">
                <Avatar person={d.user} />
                <div className="flex flex-col">
                  <span className="button-sm text-ink">{d.user.name}</span>
                  <span className="caption-2 text-muted">
                    {timeAgo(d.createdAt, locale)}
                  </span>
                </div>
              </div>
              <p className="mt-6 whitespace-pre-line body-3 text-ink/90">
                {d.body}
              </p>

              {canModerate && (
                <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-4">
                  <Button
                    size="sm"
                    variant="ghost"
                    loading={setStatus.isPending}
                    icon={
                      closed ? (
                        <LockSimpleOpen className="size-4" />
                      ) : (
                        <LockSimple className="size-4" />
                      )
                    }
                    onClick={() => setStatus.mutate(closed ? "OPEN" : "CLOSED")}
                  >
                    {closed ? t("forum.reopen") : t("forum.close")}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-danger"
                    icon={<Trash className="size-4" />}
                    onClick={() => setConfirmDelete(true)}
                  >
                    {t("forum.deleteTopic")}
                  </Button>
                </div>
              )}
            </div>
          </article>

          <section
            aria-label={t("forum.col.replies")}
            className="flex flex-col gap-4"
          >
            <h2 className="heading-6 text-ink">
              {t(d.replies.length === 1 ? "forum.oneReply" : "forum.replies", {
                n: d.replies.length,
              })}
            </h2>
            {!d.replies.length && (
              <p className="body-4 text-muted">{t("forum.noReplies")}</p>
            )}
            <ul className="flex flex-col gap-4">
              {d.replies.map((r) => (
                <li
                  key={r.id}
                  className={cn(
                    "flex gap-3 rounded-2xl border bg-surface p-5 shadow-card",
                    r.userId === d.userId ? "border-brand/30" : "border-line",
                  )}
                >
                  <Avatar person={r.user} size="sm" />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="button-sm text-ink">{r.user.name}</span>
                      {r.userId === d.userId && (
                        <span className="rounded-full bg-brand-soft px-2 py-0.5 caption-3 text-brand-strong">
                          {t("forum.organiser")}
                        </span>
                      )}
                      <span className="caption-2 text-muted">
                        {timeAgo(r.createdAt, locale)}
                      </span>
                      {(r.userId === user?.id || user?.role === "ADMIN") && (
                        <button
                          onClick={() => removeReply.mutate(r.id)}
                          aria-label={t("common.delete")}
                          title={t("common.delete")}
                          className="ml-auto inline-flex size-8 items-center justify-center rounded-lg text-subtle transition-colors hover:bg-danger/10 hover:text-danger"
                        >
                          <Trash className="size-4" />
                        </button>
                      )}
                    </div>
                    <p className="whitespace-pre-line body-4 text-ink/90">
                      {r.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            {closed ? (
              <p className="flex items-center gap-2 rounded-2xl bg-surface-2 p-4 body-4 text-muted">
                <LockSimple className="size-4" /> {t("forum.closedNotice")}
              </p>
            ) : user ? (
              <form
                className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 shadow-card"
                onSubmit={(e) => {
                  e.preventDefault();
                  setReplyError(undefined);
                  send.mutate();
                }}
              >
                <Textarea
                  label={t("forum.yourReply")}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  error={replyError}
                  rows={3}
                  maxLength={3000}
                />
                <Button
                  type="submit"
                  className="self-end"
                  loading={send.isPending}
                  disabled={!reply.trim()}
                  icon={<PaperPlaneRight className="size-4" weight="bold" />}
                >
                  {t("forum.reply")}
                </Button>
              </form>
            ) : (
              <ButtonLink
                href={login}
                variant="secondary"
                icon={<SignIn className="size-4" />}
              >
                {t("forum.loginToReply")}
              </ButtonLink>
            )}
          </section>
        </div>

        {trip && (
          <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <div className="flex flex-col gap-3 body-4 text-ink">
                <TripDates topic={d} className="button-md" />
                {d.budgetPerPerson != null && (
                  <span className="inline-flex items-center gap-1 caption-1 text-muted">
                    <Wallet className="size-3.5" weight="bold" />{" "}
                    {t("forum.perPerson", { amount: money(d.budgetPerPerson) })}
                  </span>
                )}
                {d.spots != null && (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between caption-1">
                      <span className="text-muted">
                        {t("forum.joinedCount", {
                          n: d.memberCount,
                          total: d.spots,
                        })}
                      </span>
                      <SpotsLeft topic={d} />
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="h-full rounded-full bg-place transition-[width] duration-500"
                        style={{
                          width: `${Math.min(100, (d.memberCount / d.spots) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-5">
                {!user ? (
                  <ButtonLink
                    href={login}
                    className="w-full"
                    icon={<SignIn className="size-4" />}
                  >
                    {t("forum.join")}
                  </ButtonLink>
                ) : mine ? null : d.joined ? (
                  <Button
                    variant="secondary"
                    className="w-full"
                    loading={join.isPending}
                    onClick={() => join.mutate(true)}
                  >
                    {t("forum.leave")}
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    loading={join.isPending}
                    disabled={closed || full}
                    icon={<UsersThree className="size-4.5" weight="bold" />}
                    onClick={() => join.mutate(false)}
                  >
                    {full ? t("forum.full") : t("forum.join")}
                  </Button>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <h2 className="mb-3 heading-6 text-ink">
                {t("forum.going")}{" "}
                <span className="caption-1 text-muted">
                  {num(d.members.length + 1)}
                </span>
              </h2>
              <ul className="flex flex-col gap-3">
                <li className="flex items-center gap-3">
                  <Avatar person={d.user} size="sm" />
                  <span className="body-4 text-ink">{d.user.name}</span>
                  <span className="ml-auto rounded-full bg-brand-soft px-2 py-0.5 caption-3 text-brand-strong">
                    {t("forum.organiser")}
                  </span>
                </li>
                {d.members.map((m) => (
                  <li key={m.id} className="flex items-center gap-3">
                    <Avatar person={m.user} size="sm" />
                    <span className="body-4 text-ink">{m.user.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}
      </div>

      <Dialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title={t("forum.deleteConfirm", { title: d.title })}
        size="sm"
        closeLabel={t("common.cancel")}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="danger"
              loading={remove.isPending}
              onClick={() => remove.mutate()}
            >
              {t("common.delete")}
            </Button>
          </>
        }
      >
        <span className="sr-only">{d.title}</span>
      </Dialog>
    </div>
  );
}
