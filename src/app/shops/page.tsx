import type { Metadata } from "next";
import { ShopsView } from "@/features/shops/shops-view";

export const metadata: Metadata = { title: "Shops" };
export default function Page() {
  return <ShopsView />;
}
