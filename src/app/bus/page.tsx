import type { Metadata } from "next";
import { Suspense } from "react";
import { BusView } from "@/features/bus/bus-view";

export const metadata: Metadata = { title: "Bus tickets" };
export default function Page() {
  return (
    <Suspense>
      <BusView />
    </Suspense>
  );
}
