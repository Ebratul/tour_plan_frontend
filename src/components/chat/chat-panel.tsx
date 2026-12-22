"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, Bed, Bus, BowlFood, CookingPot, MapPinArea, Path, PlusCircle, Sparkle, Storefront, WarningCircle } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { ActionCardData, ChatCard } from "@/lib/types";
import { cn } from "@/lib/utils";
import { tones } from "../ui/misc";
import { ActionCard } from "./action-card";
import { RichText } from "./rich-text";

type AnyCard = ChatCard | ActionCardData;
interface Msg { role: "user" | "assistant"; text: string; cards?: AnyCard[]; error?: boolean }

const STORE = "tp_chat";
const newSession = () => `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
const cardIcon = { hotel: [Bed, "stay"], bus: [Bus, "bus"], food: [BowlFood, "food"], kitchen: [CookingPot, "home"], destination: [MapPinArea, "place"], shop: [Storefront, "shop"], plan: [Path, "plan"] } as const;

function Card({ card }: { card: ChatCard }) {
  const { money, t } = useI18n();
  const [Icon, tone] = cardIcon[card.type] ?? cardIcon.destination;
  return (
    <Link href={card.href} className="lift flex items-center gap-3 rounded-2xl border border-line bg-surface p-2 pr-3">
      <span className={cn("inline-flex size-11 shrink-0 items-center justify-center rounded-xl", tones[tone])}>
        <Icon className="size-5" weight="duotone" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate title-4 text-ink">{card.title}</span>
        {card.subtitle && <span className="block truncate caption-5 text-subtle">{card.subtitle}</span>}
      </span>
      {card.price ? <span className="caption-3 text-ink">{money(card.price)}</span> : <span className="caption-3 text-brand">{t("ai.open.card")}</span>}
    </Link>
  );
}

export function ChatPanel({ compact = false }: { compact?: boolean }) {
  const { t, locale } = useI18n();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [session, setSession] = useState("");
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) ?? "null") as { session: string; messages: Msg[] } | null;
      if (saved?.session) {
        setSession(saved.session);
        setMessages(saved.messages);
        return;
      }
    } catch {}
    setSession(newSession());
  }, []);

  useEffect(() => {
    if (session) sessionStorage.setItem(STORE, JSON.stringify({ session, messages: messages.slice(-40) }));
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, session]);

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: message }]);
    setBusy(true);
    try {
      const res = await api.post<{ reply: string; cards: AnyCard[] }>("/chatbot/message", { message, sessionId: session, locale });
      setMessages((m) => [...m, { role: "assistant", text: res.data.reply, cards: res.data.cards }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "assistant", text: err instanceof ApiError ? err.message : t("common.errorBody"), error: true }]);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  };

  const reset = () => {
    setMessages([]);
    setSession(newSession());
  };

  const suggestions = [t("ai.s1"), t("ai.s2"), t("ai.s3"), t("ai.s4")];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-plan/12 text-plan">
            <Sparkle className="size-5" weight="fill" />
          </span>
          <p className="title-3 text-ink">{t("ai.title")}</p>
        </div>
        {messages.length > 0 && (
          <button onClick={reset} className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 button-sm text-muted hover:bg-surface-2 hover:text-ink">
            <PlusCircle className="size-4" />
            {t("ai.new")}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4" aria-live="polite">
        {messages.length === 0 ? (
          <div className={cn("flex flex-col gap-4 py-4", compact ? "" : "mx-auto max-w-2xl py-10")}>
            {!compact && <p className="body-3 text-muted">{t("ai.subtitle")}</p>}
            <div className={cn("grid gap-2", compact ? "" : "sm:grid-cols-2")}>
              {suggestions.map((s) => (
                <button key={s} onClick={() => send(s)} className="lift rounded-2xl border border-line bg-surface px-4 py-3 text-left body-5 text-ink">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className={cn("flex flex-col gap-4 py-4", compact ? "" : "mx-auto max-w-2xl")}>
            <AnimatePresence initial={false}>
              {messages.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className={cn("flex flex-col gap-2", m.role === "user" ? "items-end" : "items-start")}>
                  <div
                    className={cn(
                      "max-w-[88%] rounded-2xl px-4 py-2.5 body-6",
                      m.role === "user" ? "rounded-br-md bg-ink text-bg" : m.error ? "flex items-start gap-2 rounded-bl-md bg-danger/10 text-danger" : "rounded-bl-md bg-surface-2 text-ink",
                    )}
                  >
                    {m.error && <WarningCircle className="mt-0.5 size-4 shrink-0" />}
                    {m.role === "assistant" && !m.error ? <RichText text={m.text} /> : m.text}
                  </div>
                  {m.cards && m.cards.length > 0 && (
                    <div className="grid w-full max-w-[88%] gap-2">
                      {m.cards.map((c) =>
                        c.type === "action" ? (
                          <ActionCard key={c.id} card={c} onChange={(next) => setMessages((all) => all.map((x, j) => (j === i ? { ...x, cards: x.cards?.map((y) => (y.id === next.id ? next : y)) } : x)))} />
                        ) : (
                          <Card key={c.id} card={c} />
                        ),
                      )}
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {busy && (
              <div className="flex items-center gap-2 caption-1 text-muted" role="status">
                <span className="flex gap-1">
                  {[0, 1, 2].map((d) => <span key={d} className="size-1.5 animate-bounce rounded-full bg-plan" style={{ animationDelay: `${d * 120}ms` }} />)}
                </span>
                {t("ai.thinking")}
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className={cn("p-3", compact ? "" : "mx-auto w-full max-w-2xl pb-6")}
      >
        <div className="flex items-end gap-2 rounded-2xl border border-line bg-surface p-2 shadow-card focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/15">
          <label htmlFor="chat-input" className="sr-only">{t("ai.placeholder")}</label>
          <textarea
            id="chat-input"
            ref={inputRef}
            rows={1}
            value={input}
            maxLength={4000}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder={t("ai.placeholder")}
            className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 body-6 text-ink placeholder:text-subtle focus:outline-none"
          />
          <button type="submit" disabled={!input.trim() || busy} aria-label={t("ai.send")} className="inline-flex size-10 items-center justify-center rounded-xl bg-ink text-bg transition-[opacity,transform] duration-300 active:scale-95 disabled:opacity-30">
            <ArrowUp className="size-5" weight="bold" />
          </button>
        </div>
      </form>
    </div>
  );
}
