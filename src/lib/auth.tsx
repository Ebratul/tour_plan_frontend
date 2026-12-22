"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, tokenStore } from "./api";
import type { Role, User } from "./types";

interface AuthState {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (input: { name: string; email: string; phone?: string; password: string; role: Role }) => Promise<User>;
  logout: () => Promise<void>;
  hasRole: (...roles: Role[]) => boolean;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const qc = useQueryClient();

  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (!tokenStore.get()) {
        // a refresh cookie may still exist from an earlier visit; only ask when we had a session
        if (!localStorage.getItem("tp_session")) {
          if (alive) setReady(true);
          return;
        }
        const r = await api.post<{ accessToken: string; user: User }>("/auth/refresh").catch(() => null);
        if (r && alive) {
          tokenStore.set(r.data.accessToken);
          setUser(r.data.user);
        }
      } else {
        const me = await api.get<User>("/auth/me").catch(() => null);
        if (alive) setUser(me?.data ?? null);
        if (!me) tokenStore.set(null);
      }
      if (alive) setReady(true);
    };
    load();
    return () => {
      alive = false;
    };
  }, []);

  const finish = useCallback(
    (data: { accessToken: string; user: User }) => {
      tokenStore.set(data.accessToken);
      localStorage.setItem("tp_session", "1");
      setUser(data.user);
      qc.invalidateQueries();
      return data.user;
    },
    [qc],
  );

  const value: AuthState = {
    user,
    ready,
    login: async (email, password) => finish((await api.post<{ accessToken: string; user: User }>("/auth/login", { email, password })).data),
    register: async (input) => finish((await api.post<{ accessToken: string; user: User }>("/auth/register", input)).data),
    logout: async () => {
      await api.post("/auth/logout").catch(() => undefined);
      tokenStore.set(null);
      localStorage.removeItem("tp_session");
      setUser(null);
      qc.clear();
    },
    hasRole: (...roles) => !!user && (user.role === "ADMIN" || roles.includes(user.role)),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
