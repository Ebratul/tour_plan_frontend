"use client";

import dynamic from "next/dynamic";

export type { MapPoint } from "./leaflet-map";
export const MapView = dynamic(() => import("./leaflet-map"), { ssr: false, loading: () => <div className="skeleton size-full rounded-none" /> });
