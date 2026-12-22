import type { Metadata } from "next";
import { Suspense } from "react";
import { FoodView } from "@/features/food/food-view";

export const metadata: Metadata = { title: "Food" };
export default function Page() {
  return (
    <Suspense>
      <FoodView />
    </Suspense>
  );
}
