import type { Metadata } from "next";
import { RequireAuth } from "@/components/shared/require-auth";
import { TripsView } from "@/features/plan/trips-view";

export const metadata: Metadata = { title: "Trip plans" };
export default function Page() {
  return (
    <RequireAuth>
      <TripsView />
    </RequireAuth>
  );
}
