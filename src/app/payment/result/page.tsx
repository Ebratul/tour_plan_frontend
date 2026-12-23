import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentResult } from "@/features/account/payment-result";

export const metadata: Metadata = { title: "Payment" };
export default function Page() {
  return (
    <Suspense>
      <PaymentResult />
    </Suspense>
  );
}
