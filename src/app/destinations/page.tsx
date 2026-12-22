import type { Metadata } from "next";
import { DestinationsView } from "@/features/destinations/destinations-view";

export const metadata: Metadata = { title: "Destinations" };
export default function Page() {
  return <DestinationsView />;
}
