"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Minus, Plus, ShoppingBag, Trash } from "@phosphor-icons/react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/field";
import { EmptyState } from "@/components/ui/misc";
import { useCart, useShopCart, type Cart } from "./cart";

type Kind = "food" | "shop";
const KIND = {
  food: { useHook: useCart, bag: "food.cart", done: "food.ordered", tab: "orders", color: "bg-food" },
  shop: { useHook: useShopCart, bag: "shop.bag", done: "shop.ordered", tab: "shop", color: "bg-shop" },
} as const;

const orderRequest = (cart: Cart, form: { deliveryAddress: string; phone: string; note?: string }) =>
  cart.vendorType === "SHOP"
    ? api.post("/shop-orders", { shopId: cart.vendorId, items: cart.items.map((i) => ({ productId: i.itemId, qty: i.qty })), ...form })
    : api.post("/food-orders", { vendorType: cart.vendorType, vendorId: cart.vendorId, items: cart.items.map((i) => ({ itemId: i.itemId, qty: i.qty })), ...form });

export function CartButton({ kind = "food" }: { kind?: Kind }) {
  const { t, money, num } = useI18n();
  const { count, total } = KIND[kind].useHook();
  const [open, setOpen] = useState(false);
  return (
    <>
      {count > 0 && (
        <button onClick={() => setOpen(true)} className={`fixed bottom-4 left-1/2 z-40 inline-flex h-14 -translate-x-1/2 items-center gap-3 rounded-2xl ${KIND[kind].color} px-5 text-white shadow-lift transition-transform duration-500 ease-out-soft hover:-translate-y-0.5 active:scale-95`}>
          <ShoppingBag className="size-5" weight="fill" />
          <span className="button-sm">{t(KIND[kind].bag)} · {num(count)}</span>
          <span className="h-5 w-px bg-white/40" aria-hidden />
          <span className="button-sm">{money(total)}</span>
        </button>
      )}
      <CartDrawer kind={kind} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export function CartDrawer({ kind = "food", open, onClose }: { kind?: Kind; open: boolean; onClose: () => void }) {
  const { t, l, money, num } = useI18n();
  const { user } = useAuth();
  const router = useRouter();
  const { cart, setQty, clear, total } = KIND[kind].useHook();
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const order = useMutation({
    mutationFn: () => orderRequest(cart!, { deliveryAddress: address, phone, note: note || undefined }),
    onSuccess: () => {
      toast.success(t(KIND[kind].done));
      clear();
      onClose();
      router.push(`/account?tab=${KIND[kind].tab}`);
    },
    onError: (err) => {
      if (!(err instanceof ApiError)) return;
      setErrors(Object.fromEntries(err.fields.map((f) => [f.path.split(".").pop() ?? f.path, f.message])));
      toast.error(err.message);
    },
  });

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={cart ? l(cart.vendorName) : t(KIND[kind].bag)}
      closeLabel={t("common.close")}
      footer={
        cart &&
        (user ? (
          <Button size="lg" className="w-full" loading={order.isPending} onClick={() => { setErrors({}); order.mutate(); }}>
            {t("food.placeOrder")} · {money(total)}
          </Button>
        ) : (
          <Button size="lg" className="w-full" onClick={() => router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`)}>{t("common.loginToBook")}</Button>
        ))
      }
    >
      {!cart ? (
        <EmptyState tone="food" icon={<ShoppingBag className="size-7" weight="duotone" />} title={t("food.cartEmpty")} />
      ) : (
        <div className="flex flex-col gap-6">
          <ul className="flex flex-col divide-y divide-line">
            {cart.items.map((i) => (
              <li key={i.itemId} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate title-4 text-ink">{l(i.name)}</p>
                  <p className="caption-5 text-subtle">{money(i.price)}</p>
                </div>
                <div className="inline-flex items-center gap-1 rounded-xl border border-line p-0.5">
                  <button onClick={() => setQty(i.itemId, i.qty - 1)} aria-label="−" className="inline-flex size-8 items-center justify-center rounded-lg hover:bg-surface-2">{i.qty === 1 ? <Trash className="size-4 text-danger" /> : <Minus className="size-4" />}</button>
                  <span className="w-6 text-center caption-3 text-ink">{num(i.qty)}</span>
                  <button onClick={() => setQty(i.itemId, i.qty + 1)} aria-label="+" disabled={i.max !== undefined && i.qty >= i.max} className="inline-flex size-8 items-center justify-center rounded-lg hover:bg-surface-2 disabled:opacity-40"><Plus className="size-4" /></button>
                </div>
                <span className="w-20 text-right title-4 text-ink">{money(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          {errors.items && <p className="caption-5 text-danger">{errors.items}</p>}
          <div className="flex flex-col gap-4">
            <Textarea label={t("food.deliveryAddress")} value={address} onChange={(e) => setAddress(e.target.value)} error={errors.deliveryAddress} rows={2} />
            <Input label={t("common.phone")} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} error={errors.phone} placeholder="01XXXXXXXXX" />
            <Input label={t("food.note")} value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} />
          </div>
          <div className="flex items-center justify-between rounded-2xl bg-surface-2 px-4 py-3">
            <span className="caption-1 text-muted">{t("food.cod")}</span>
            <button onClick={clear} className="caption-3 text-danger hover:underline">{t("food.clear")}</button>
          </div>
        </div>
      )}
    </Drawer>
  );
}
