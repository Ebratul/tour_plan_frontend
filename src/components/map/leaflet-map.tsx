"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { useTheme } from "next-themes";

export interface MapPoint { id: string; lat: number; lng: number; label: string; color?: string; href?: string }

const pin = (color: string) =>
  L.divIcon({
    className: "",
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    html: `<span style="display:block;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:3px solid white;box-shadow:0 4px 12px rgb(0 0 0/.25)"></span>`,
  });

/** Zooms the map so every point is in view (used when two places are compared). */
function FitBounds({ points }: { points: MapPoint[] }) {
  const map = useMap();
  const key = points.map((p) => `${p.lat},${p.lng}`).join("|");
  useEffect(() => {
    if (points.length > 1) map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number])), { padding: [48, 48], maxZoom: 11 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map]);
  return null;
}

export default function LeafletMap({ points, center, zoom = 12, className, line }: { points: MapPoint[]; center?: [number, number]; zoom?: number; className?: string; line?: boolean }) {
  const { resolvedTheme } = useTheme();
  const first = points[0];
  const c: [number, number] = center ?? (first ? [first.lat, first.lng] : [21.4272, 92.0058]);
  const dark = resolvedTheme === "dark";
  return (
    <MapContainer center={c} zoom={zoom} scrollWheelZoom={false} className={`${className ?? ""} ${dark ? "map-dark" : ""}`} style={{ height: "100%", width: "100%" }}>
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
      {line && points.length > 1 && (
        <>
          <Polyline positions={points.map((p) => [p.lat, p.lng] as [number, number])} pathOptions={{ color: "#0e7c86", weight: 4, dashArray: "8 10", lineCap: "round" }} />
          <FitBounds points={points} />
        </>
      )}
      {points.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={pin(p.color ?? "#0e7c86")}>
          <Popup>{p.href ? <a href={p.href}>{p.label}</a> : p.label}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
