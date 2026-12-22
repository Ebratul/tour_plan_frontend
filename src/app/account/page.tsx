import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountView } from "@/features/account/account-view";
import { RequireAuth } from "@/components/shared/require-auth";

export const metadata: Metadata = { title: "My trips" };
export default function Page() {
  return (
    <RequireAuth>
      <Suspense>
        <AccountView />
      </Suspense>
    </RequireAuth>
  );
}
