"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { BusTrip, Destination, District, Dish, Hotel, HomeKitchen, Product, Restaurant, Shop } from "@/lib/types";

type Q = Record<string, string | number | boolean | undefined>;

export const useList = <T,>(key: string, path: string, query: Q = {}, enabled = true) =>
  useQuery({ queryKey: [key, query], queryFn: () => api.get<T[]>(path, query), enabled });

export const useDetail = <T,>(key: string, path: string, enabled = true) =>
  useQuery({ queryKey: [key, path], queryFn: async () => (await api.get<T>(path)).data, enabled });

export const useDistricts = () => useQuery({ queryKey: ["districts"], queryFn: async () => (await api.get<District[]>("/districts", { limit: 100, sortBy: "slug", sortOrder: "asc" })).data, staleTime: 3600_000 });
export const useDestinations = (q: Q = {}) => useList<Destination>("destinations", "/destinations", { limit: 24, ...q });
export const useHotels = (q: Q = {}) => useList<Hotel>("hotels", "/hotels", q);
export const useTodayDishes = (q: Q = {}) => useList<Dish>("dishes-today", "/dishes", { today: true, limit: 24, ...q });
export const useRestaurants = (q: Q = {}) => useList<Restaurant>("restaurants", "/restaurants", { limit: 24, ...q });
export const useKitchens = (q: Q = {}) => useList<HomeKitchen>("kitchens", "/home-kitchens", { limit: 24, ...q });
export const useTrips = (q: Q, enabled: boolean) => useList<BusTrip>("trips", "/bus-trips", { limit: 50, sortBy: "departureAt", sortOrder: "asc", ...q }, enabled);
export const useShops = (q: Q = {}) => useList<Shop>("shops", "/shops", { limit: 24, ...q });
export const useProducts = (q: Q = {}) => useList<Product>("products", "/products", { limit: 24, ...q });
