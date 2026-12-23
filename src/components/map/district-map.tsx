"use client";

import "leaflet/dist/leaflet.css";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import type { Layer, LeafletMouseEvent, PathOptions } from "leaflet";
import { GeoJSON, MapContainer } from "react-leaflet";
import { useTheme } from "next-themes";

import { SELECTED_COLOR, STATUS_COLOR, type DistrictStatus } from "./colors";

type Props = { slug: string };

/** Bangladesh districts coloured by the traveller's marks. Click a district to select it. */
export default function DistrictMap({ geo, marks, selected, names, onSelect }: { geo: FeatureCollection<Geometry, Props>; marks: Record<string, DistrictStatus>; selected: string | null; names: Record<string, string>; onSelect: (slug: string) => void }) {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const empty = dark ? "#26262a" : "#ecebe8";
  const edge = dark ? "#4a4a52" : "#ffffff";

  const style = (f?: Feature<Geometry, Props>): PathOptions => {
    const slug = f?.properties.slug ?? "";
    const status = marks[slug];
    const isSelected = slug === selected;
    return {
      // Marked districts and the selected one are filled with solid colour.
      fillColor: status ? STATUS_COLOR[status] : isSelected ? SELECTED_COLOR : empty,
      fillOpacity: 1,
      color: isSelected ? (dark ? "#fafaf9" : "#1c1917") : edge,
      weight: isSelected ? 2.5 : 1,
    };
  };

  const onEach = (f: Feature<Geometry, Props>, layer: Layer) => {
    const slug = f.properties.slug;
    layer.bindTooltip(names[slug] ?? slug, { sticky: true, direction: "top", className: "district-tip" });
    layer.on({
      click: () => onSelect(slug),
      mouseover: (e: LeafletMouseEvent) => e.target.setStyle({ fillOpacity: 0.75 }),
      mouseout: (e: LeafletMouseEvent) => e.target.setStyle(style(f)),
    });
  };

  return (
    <MapContainer
      center={[23.75, 90.3]}
      zoom={7}
      zoomSnap={0.25}
      minZoom={6.5}
      maxZoom={10}
      maxBounds={[[20.3, 87.8], [26.8, 92.9]]}
      scrollWheelZoom={false}
      attributionControl
      className="district-map"
      style={{ height: "100%", width: "100%", background: "transparent" }}
    >
      <GeoJSON key={`${JSON.stringify(marks)}|${selected}|${dark}|${Object.keys(names).length}`} data={geo} style={style} onEachFeature={onEach} attribution="geoBoundaries (CC BY 3.0 IGO)" />
    </MapContainer>
  );
}
