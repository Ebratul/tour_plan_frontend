import type { Metadata } from "next";
import { ForumView, type Tab } from "@/features/forum/forum-view";

const TABS: Tab[] = ["all", "TRIP", "QUESTION", "STORY", "mine"];

export const metadata: Metadata = { title: "Forum" };
export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return <ForumView initialTab={TABS.find((x) => x === tab) ?? "all"} />;
}
