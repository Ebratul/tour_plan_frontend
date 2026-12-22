"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Localized } from "@/lib/utils";

export interface CartItem { itemId: string; name: Localized; price: number; qty: number; max?: number }
export interface Cart { vendorType: "RESTAURANT" | "HOME_KITCHEN" | "SHOP"; vendorId: string; vendorName: Localized; vendorSlug: string; items: CartItem[] }


/** A cart in localStorage that holds items from one vendor at a time. */
export function createCart(KEY: string) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null = null;
  let cached: Cart | null = null;
  const read = (): Cart | null => {
    const raw = localStorage.getItem(KEY);
    if (raw === cachedRaw) return cached;
    cachedRaw = raw;
    try {
      cached = raw ? (JSON.parse(raw) as Cart) : null;
    } catch {
      cached = null;
    }
    return cached;
  };
  const write = (c: Cart | null) => {
    if (c && c.items.length) localStorage.setItem(KEY, JSON.stringify(c));
    else localStorage.removeItem(KEY);
    listeners.forEach((l) => l());
  };
  const subscribe = (cb: () => void) => {
    listeners.add(cb);
    window.addEventListener("storage", cb);
    return () => {
      listeners.delete(cb);
      window.removeEventListener("storage", cb);
    };
  };

  return function useCart() {
  const cart = useSyncExternalStore(subscribe, read, () => null);

  const add = useCallback((vendor: Omit<Cart, "items">, item: Omit<CartItem, "qty">): "added" | "conflict" => {
    const cur = read();
    if (cur && cur.vendorId !== vendor.vendorId) return "conflict";
    const items = [...(cur?.items ?? [])];
    const i = items.findIndex((x) => x.itemId === item.itemId);
    if (i >= 0) items[i] = { ...items[i]!, qty: Math.min(items[i]!.qty + 1, item.max ?? 50) };
    else items.push({ ...item, qty: 1 });
    write({ ...(cur ?? vendor), ...vendor, items });
    return "added";
  }, []);

  const setQty = useCallback((itemId: string, qty: number) => {
    const cur = read();
    if (!cur) return;
    write({ ...cur, items: cur.items.map((i) => (i.itemId === itemId ? { ...i, qty: Math.min(qty, i.max ?? 50) } : i)).filter((i) => i.qty > 0) });
  }, []);

  const clear = useCallback(() => write(null), []);
  const total = cart?.items.reduce((s, i) => s + i.price * i.qty, 0) ?? 0;
  const count = cart?.items.reduce((s, i) => s + i.qty, 0) ?? 0;
  return { cart, add, setQty, clear, total, count };
  };
}

/** Food: one kitchen or restaurant per order. */
export const useCart = createCart("tp_cart");
/** Shops: one shop per order. */
export const useShopCart = createCart("tp_shop_cart");
