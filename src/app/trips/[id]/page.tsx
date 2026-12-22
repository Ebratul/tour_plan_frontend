import type { Metadata } from "next";
import { RequireAuth } from "@/components/shared/require-auth";
import { TripDetail } from "@/features/plan/trip-detail";

export const metadata: Metadata = { title: "Trip plan" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RequireAuth>
      <TripDetail id={id} />
    </RequireAuth>
  );
}
