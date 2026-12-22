"use client";

import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { RequireAuth } from "@/components/shared/require-auth";
import { RESOURCES } from "../manage/config";
import { ManageShell, adminExtra } from "./admin-shell";

export function AdminLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  return (
    <RequireAuth roles={["ADMIN"]}>
      <ManageShell base="/admin" items={RESOURCES} extra={adminExtra(t)}>
        {children}
      </ManageShell>
    </RequireAuth>
  );
}
