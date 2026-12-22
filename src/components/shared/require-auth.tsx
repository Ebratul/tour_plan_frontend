"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { LockKey } from "@phosphor-icons/react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import type { Role } from "@/lib/types";
import { ButtonLink } from "../ui/button";
import { EmptyState, Skeleton } from "../ui/misc";

export function RequireAuth({ roles, children }: { roles?: Role[]; children: ReactNode }) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useI18n();
  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, user, router, pathname]);
  if (!ready || !user)
    return (
      <div className="container-page flex flex-col gap-4 pt-32">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  if (roles && !roles.includes(user.role) && user.role !== "ADMIN")
    return (
      <div className="container-page pt-32">
        <EmptyState tone="danger" icon={<LockKey className="size-7" weight="duotone" />} title={t("common.errorTitle")} body="403" action={<ButtonLink href="/">{t("notFound.home")}</ButtonLink>} />
      </div>
    );
  return <>{children}</>;
}
