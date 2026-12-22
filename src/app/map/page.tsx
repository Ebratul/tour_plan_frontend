import type { Metadata } from "next";
import { TravelMapView } from "@/features/travel-map/travel-map-view";

export const metadata: Metadata = { title: "Travel map" };
export default function Page() {
  return <TravelMapView />;
}
