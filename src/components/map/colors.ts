/** Travel map status colours. Kept apart from the Leaflet code so pages can import them during SSR. */
export type DistrictStatus = "VISITED" | "PLANNED" | "WISHLIST";
export const STATUS_COLOR: Record<DistrictStatus, string> = { VISITED: "#16A34A", PLANNED: "#2563EB", WISHLIST: "#F59E0B" };
