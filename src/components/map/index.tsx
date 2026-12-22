"use client";

import dynamic from "next/dynamic";

export type { MapPoint } from "./leaflet-map";
export const MapView = dynamic(() => import("./leaflet-map"), { ssr: false, loading: () => <div className="skeleton size-full rounded-none" /> });
export { STATUS_COLOR, type DistrictStatus } from "./colors";
export const DistrictMapView = dynamic(() => import("./district-map"), { ssr: false, loading: () => <div className="skeleton size-full rounded-none" /> });
