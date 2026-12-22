"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bed, BowlFood, Bus, CheckCircle, Storefront, Ticket } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { BusTicket, FoodOrder, HotelBooking, Payment, PaymentPurpose, ShopOrder } from "@/lib/types";
import { Button, ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Badge, EmptyState, IconTile, PageHeader, Skeleton, StatusBadge, Tabs } from "@/components/ui/misc";
import { PayDialog } from "./pay-dialog";
import { QueryError } from "@/components/shared/query-state";

type Tab = "tickets" | "stays" | "orders" | "shop";

function useMine<T>(path: string, enabled: boolean) {
  return useQuery({ queryKey: ["mine", path], queryFn: async () => (await api.get<T[]>(path, { limit: 50 })).data, enabled });
}

function Row({ tone, icon, title, meta, side, action }: { tone: "bus" | "stay" | "food" | "shop"; icon: React.ReactNode; title: string; meta: React.ReactNode; side: React.ReactNode; action?: React.ReactNode }) {
  return (
    <li className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
      <IconTile tone={tone}>{icon}</IconTile>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="title-3 text-ink">{title}</p>
        <div className="caption-2 text-muted">{meta}</div>
      </div>
      <div className="flex items-center gap-3 sm:flex-col sm:items-end">{side}</div>
      {action}
    </li>
  );
}

export function AccountView() {
  const { t, l, money, date, time } = useI18n();
  const params = useSearchParams();
  const router = useRouter();
  const qc = useQueryClient();
  const tab = (["tickets", "stays", "orders", "shop"].includes(params.get("tab") ?? "") ? params.get("tab") : "tickets") as Tab;
  const tickets = useMine<BusTicket>("/bus-tickets/my", tab === "tickets");
  const stays = useMine<HotelBooking>("/hotel-bookings/my", tab === "stays");
  const orders = useMine<FoodOrder>("/food-orders/my", tab === "orders");
  const shopOrders = useMine<ShopOrder>("/shop-orders/my", tab === "shop");
  const [confirm, setConfirm] = useState<{ path: string; label: string } | null>(null);
  const [paying, setPaying] = useState<{ purpose: PaymentPurpose; refId: string; amount: number; label: string } | null>(null);
  const payments = useQuery({ queryKey: ["mine", "/payments/my"], queryFn: async () => (await api.get<Payment[]>("/payments/my", { limit: 100 })).data });
  const paid = new Set((payments.data ?? []).filter((p) => p.status === "PAID").map((p) => `${p.purpose}:${p.refId}`));

  const cancel = useMutation({
    mutationFn: (path: string) => api.patch(path),
    onSuccess: () => {
      toast.success(t("account.cancelled"));
      qc.invalidateQueries({ queryKey: ["mine"] });
      setConfirm(null);
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : t("common.errorBody")),
  });

  const status = (s: string) => <StatusBadge status={s} label={t(`status.${s}` as never)} />;
  const cancelBtn = (path: string, label: string) => (
    <Button variant="ghost" size="sm" className="text-danger" onClick={() => setConfirm({ path, label })}>{t("account.cancelBooking")}</Button>
  );

  /** Pay button, or a Paid badge once the mock payment went through. */
  const pay = (purpose: PaymentPurpose, refId: string, amount: number, label: string, payable: boolean) =>
    paid.has(`${purpose}:${refId}`) ? (
      <Badge tone="success" icon={<CheckCircle className="size-3.5" weight="fill" />}>{t("pay.paid")}</Badge>
    ) : payable ? (
      <Button size="sm" variant="soft" onClick={() => setPaying({ purpose, refId, amount, label })}>{t("pay.now")}</Button>
    ) : null;
  const actions = (...nodes: React.ReactNode[]) => (nodes.some(Boolean) ? <div className="flex flex-wrap items-center gap-2">{nodes}</div> : undefined);

  const body = () => {
    const active = tab === "tickets" ? tickets : tab === "stays" ? stays : tab === "shop" ? shopOrders : orders;
    if (active.isLoading) return Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-24 w-full rounded-3xl" />);
    if (active.error) return <QueryError error={active.error} onRetry={() => active.refetch()} />;
    if (tab === "tickets") {
      if (!tickets.data?.length) return <EmptyState tone="bus" icon={<Ticket className="size-7" weight="duotone" />} title={t("account.noTickets")} action={<ButtonLink href="/bus">{t("bus.searchCta")}</ButtonLink>} />;
      return tickets.data.map((k) => (
        <Row key={k.id} tone="bus" icon={<Bus className="size-6" weight="duotone" />}
          title={`${l(k.trip.fromDistrict.name)} → ${l(k.trip.toDistrict.name)}`}
          meta={<>{date(k.trip.departureAt)} · {time(k.trip.departureAt)} · {k.trip.bus.operator.name} · <span className="text-ink">{k.seats.join(", ")}</span> · PNR <span className="font-semibold text-ink">{k.pnr}</span></>}
          side={<>{status(k.status)}<span className="title-3 text-ink">{money(k.total)}</span></>}
          action={actions(
            pay("BUS_TICKET", k.id, k.total, `PNR ${k.pnr}`, k.status === "CONFIRMED"),
            k.status === "CONFIRMED" && new Date(k.trip.departureAt) > new Date() ? cancelBtn(`/bus-tickets/${k.id}/cancel`, k.pnr) : null,
          )}
        />
      ));
    }
    if (tab === "stays") {
      if (!stays.data?.length) return <EmptyState tone="stay" icon={<Bed className="size-7" weight="duotone" />} title={t("account.noStays")} action={<ButtonLink href="/hotels">{t("nav.hotels")}</ButtonLink>} />;
      return stays.data.map((b) => (
        <Row key={b.id} tone="stay" icon={<Bed className="size-6" weight="duotone" />}
          title={l(b.hotel.name)}
          meta={<>{l(b.room.title)} · {date(b.checkIn)} → {date(b.checkOut)} · {b.guests} {t("common.guests")}</>}
          side={<>{status(b.status)}<span className="title-3 text-ink">{money(b.totalAmount)}</span></>}
          action={actions(
            pay("HOTEL_BOOKING", b.id, b.totalAmount, l(b.hotel.name), ["PENDING", "CONFIRMED"].includes(b.status)),
            ["PENDING", "CONFIRMED"].includes(b.status) ? cancelBtn(`/hotel-bookings/${b.id}/cancel`, l(b.hotel.name)) : null,
          )}
        />
      ));
    }
    if (tab === "shop") {
      if (!shopOrders.data?.length) return <EmptyState tone="shop" icon={<Storefront className="size-7" weight="duotone" />} title={t("account.noShopOrders")} action={<ButtonLink href="/shops">{t("nav.shops")}</ButtonLink>} />;
      return shopOrders.data.map((o) => (
        <Row key={o.id} tone="shop" icon={<Storefront className="size-6" weight="duotone" />}
          title={o.shopName}
          meta={<>{date(o.createdAt)} · {time(o.createdAt)} · {o.items.map((i) => `${l(i.name)} × ${i.qty}`).join(", ")}</>}
          side={<>{status(o.status)}<span className="title-3 text-ink">{money(o.total)}</span></>}
          action={actions(
            pay("SHOP_ORDER", o.id, o.total, o.shopName, o.status !== "CANCELLED"),
            ["PLACED", "ACCEPTED"].includes(o.status) ? cancelBtn(`/shop-orders/${o.id}/cancel`, o.shopName) : null,
          )}
        />
      ));
    }
    if (!orders.data?.length) return <EmptyState tone="food" icon={<BowlFood className="size-7" weight="duotone" />} title={t("account.noOrders")} action={<ButtonLink href="/food">{t("nav.food")}</ButtonLink>} />;
    return orders.data.map((o) => (
      <Row key={o.id} tone="food" icon={<BowlFood className="size-6" weight="duotone" />}
        title={o.vendorName}
        meta={<>{date(o.createdAt)} · {time(o.createdAt)} · {o.items.map((i) => `${l(i.name)} × ${i.qty}`).join(", ")}</>}
        side={<>{status(o.status)}<span className="title-3 text-ink">{money(o.total)}</span></>}
        action={actions(
          pay("FOOD_ORDER", o.id, o.total, o.vendorName, o.status !== "CANCELLED"),
          o.status === "PLACED" ? cancelBtn(`/food-orders/${o.id}/cancel`, o.vendorName) : null,
        )}
      />
    ));
  };

  return (
    <div className="container-page">
      <PageHeader title={t("account.title")} />
      <div className="mb-6">
        <Tabs<Tab>
          value={tab}
          onChange={(v) => router.replace(`/account?tab=${v}`, { scroll: false })}
          items={[
            { value: "tickets", label: t("account.tickets"), icon: <Bus className="size-4" weight="duotone" /> },
            { value: "stays", label: t("account.stays"), icon: <Bed className="size-4" weight="duotone" /> },
            { value: "orders", label: t("account.orders"), icon: <BowlFood className="size-4" weight="duotone" /> },
            { value: "shop", label: t("account.shopOrders"), icon: <Storefront className="size-4" weight="duotone" /> },
          ]}
        />
      </div>
      <ul className="flex flex-col gap-4">{body()}</ul>
      <Dialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={`${t("account.cancelBooking")}: ${confirm?.label ?? ""}`}
        size="sm"
        closeLabel={t("common.close")}
        footer={<><Button variant="secondary" onClick={() => setConfirm(null)}>{t("common.no")}</Button><Button variant="danger" loading={cancel.isPending} onClick={() => confirm && cancel.mutate(confirm.path)}>{t("common.yes")}</Button></>}
      >
        <p className="body-6 text-muted">{t("common.deleteConfirm")}</p>
      </Dialog>
      {paying && <PayDialog key={paying.refId} {...paying} onClose={() => setPaying(null)} />}
    </div>
  );
}
