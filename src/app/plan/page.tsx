import type { Metadata } from "next";
import { Suspense } from "react";
import { PlanView } from "@/features/plan/plan-view";

export const metadata: Metadata = { title: "Plan a trip" };
export default function Page() {
  return (
    <Suspense>
      <PlanView />
    </Suspense>
  );
}
