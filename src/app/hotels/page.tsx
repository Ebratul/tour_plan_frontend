import type { Metadata } from "next";
import { Suspense } from "react";
import { HotelsView } from "@/features/hotels/hotels-view";

export const metadata: Metadata = { title: "Hotels" };
export default function Page() {
  return (
    <Suspense>
      <HotelsView />
    </Suspense>
  );
}
