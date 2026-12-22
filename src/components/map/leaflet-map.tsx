"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { useTheme } from "next-themes";

export interface MapPoint { id: string; lat: number; lng: number; label: string; color?: string; href?: string }

const pin = (color: string) =>
  L.divIcon({
    className: "",
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    html: `<span style="display:block;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:3px solid white;box-shadow:0 4px 12px rgb(0 0 0/.25)"></span>`,
  });

export default function LeafletMap({ points, center, zoom = 12, className }: { points: MapPoint[]; center?: [number, number]; zoom?: number; className?: string }) {
  const { resolvedTheme } = useTheme();
  const first = points[0];
  const c: [number, number] = center ?? (first ? [first.lat, first.lng] : [21.4272, 92.0058]);
  const tiles = resolvedTheme === "dark" ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
  return (
    <MapContainer center={c} zoom={zoom} scrollWheelZoom={false} className={className} style={{ height: "100%", width: "100%" }}>
      <TileLayer key={tiles} url={tiles} attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; CARTO' />
      {points.map((p) => (
        <Marker key={p.id} position={[p.lat, p.lng]} icon={pin(p.color ?? "#0e7c86")}>
          <Popup>{p.href ? <a href={p.href}>{p.label}</a> : p.label}</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
