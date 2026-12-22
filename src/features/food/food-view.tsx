"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { BowlFood, CookingPot, ForkKnife } from "@phosphor-icons/react";
import { useI18n } from "@/lib/i18n";
import { EmptyState, PageHeader, Reveal, Tabs } from "@/components/ui/misc";
import { CardGridSkeleton, DishCard, KitchenCard, RestaurantCard } from "@/components/shared/cards";
import { QueryError } from "@/components/shared/query-state";
import { useKitchens, useRestaurants, useTodayDishes } from "../queries";
import { CartButton } from "../cart/cart-drawer";

type Tab = "home" | "restaurants";

export function FoodView() {
  const { t } = useI18n();
  const params = useSearchParams();
  const router = useRouter();
  const tab: Tab = params.get("tab") === "restaurants" ? "restaurants" : "home";
  const dishes = useTodayDishes({ limit: 48 });
  const kitchens = useKitchens();
  const restaurants = useRestaurants();

  return (
    <div className="container-page">
      <PageHeader title={t("food.title")} subtitle={t("food.subtitle")} tone="food" icon={<BowlFood className="size-7" weight="duotone" />} />
      <div className="mb-8">
        <Tabs<Tab>
          value={tab}
          onChange={(v) => router.replace(v === "home" ? "/food" : "/food?tab=restaurants", { scroll: false })}
          items={[
            { value: "home", label: t("food.tab.home"), icon: <CookingPot className="size-4" weight="duotone" /> },
            { value: "restaurants", label: t("food.tab.restaurants"), icon: <ForkKnife className="size-4" weight="duotone" /> },
          ]}
        />
      </div>

      {tab === "home" ? (
        <div className="flex flex-col gap-12">
          {dishes.isLoading ? (
            <CardGridSkeleton />
          ) : dishes.error ? (
            <QueryError error={dishes.error} onRetry={() => dishes.refetch()} />
          ) : !dishes.data?.data.length ? (
            <EmptyState tone="home" icon={<CookingPot className="size-7" weight="duotone" />} title={t("food.nothingToday")} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {dishes.data.data.map((d, i) => (
                <Reveal key={d.id} delay={Math.min(i * 0.04, 0.3)} className="h-full">
                  <DishCard d={d} />
                </Reveal>
              ))}
            </div>
          )}
          {!!kitchens.data?.data.length && (
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {kitchens.data.data.map((k) => <KitchenCard key={k.id} k={k} />)}
            </div>
          )}
        </div>
      ) : restaurants.isLoading ? (
        <CardGridSkeleton />
      ) : restaurants.error ? (
        <QueryError error={restaurants.error} onRetry={() => restaurants.refetch()} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {restaurants.data?.data.map((r, i) => (
            <Reveal key={r.id} delay={Math.min(i * 0.04, 0.3)} className="h-full">
              <RestaurantCard r={r} />
            </Reveal>
          ))}
        </div>
      )}
      <CartButton />
    </div>
  );
}
