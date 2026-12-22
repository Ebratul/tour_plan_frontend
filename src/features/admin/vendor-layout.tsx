"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { RequireAuth } from "@/components/shared/require-auth";
import { vendorResources } from "../manage/config";
import { ManageShell } from "./admin-shell";

function Inner({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return <ManageShell base="/dashboard" items={user ? vendorResources(user.role) : []}>{children}</ManageShell>;
}

export function VendorLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth roles={["HOTEL_MANAGER", "RESTAURANT_OWNER", "HOME_COOK", "BUS_OPERATOR", "SHOP_OWNER"]}>
      <Inner>{children}</Inner>
    </RequireAuth>
  );
}
