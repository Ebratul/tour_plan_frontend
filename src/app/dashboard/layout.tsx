import type { Metadata } from "next";
import { VendorLayout } from "@/features/admin/vendor-layout";

export const metadata: Metadata = { title: "Dashboard" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <VendorLayout>{children}</VendorLayout>;
}
