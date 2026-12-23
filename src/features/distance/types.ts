import type { Localized } from "@/lib/utils";

export type PlaceKind = "district" | "destination" | "attraction";

export interface DistancePlace {
  key: string;
  kind: PlaceKind;
  name: Localized;
  district: { slug: string; name: Localized };
  lat: number;
  lng: number;
}

export interface DistanceResult {
  from: DistancePlace;
  to: DistancePlace;
  straightKm: number;
  roadKmApprox: number;
  driveMinApprox: number;
  bus: { trips: number; minFare: number; durationMin: number; nextDepartureAt: string | null } | null;
}
