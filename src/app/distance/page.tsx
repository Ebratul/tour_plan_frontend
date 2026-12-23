import type { Metadata } from "next";
import { Suspense } from "react";
import { DistanceView } from "@/features/distance/distance-view";

export const metadata: Metadata = { title: "Distance" };
export default function Page() {
  return (
    <Suspense>
      <DistanceView />
    </Suspense>
  );
}
