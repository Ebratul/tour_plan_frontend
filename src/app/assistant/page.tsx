import type { Metadata } from "next";
import { ChatPanel } from "@/components/chat/chat-panel";

export const metadata: Metadata = { title: "Assistant" };
export default function Page() {
  return (
    <div className="container-page pt-24">
      <div className="card flex h-[calc(100dvh-8rem)] min-h-[520px] flex-col overflow-hidden p-0">
        <ChatPanel />
      </div>
    </div>
  );
}
