"use client";

import { notFound } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { IconTile } from "@/components/ui/misc";
import { getResource } from "../manage/config";
import { ICONS, type IconName } from "../manage/icons";
import { ResourceManager } from "../manage/resource-manager";

export function ManageHeader({ title, tone, icon, action }: { title: string; tone: Parameters<typeof IconTile>[0]["tone"]; icon: IconName; action?: React.ReactNode }) {
  const Icon = ICONS[icon];
  return (
    <div className="mb-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <IconTile tone={tone}><Icon className="size-6" weight="duotone" /></IconTile>
        <h1 className="heading-5 text-ink">{title}</h1>
      </div>
      {action}
    </div>
  );
}

export function AdminResourcePage({ slug, scope = "admin" }: { slug: string; scope?: "admin" | "mine" }) {
  const { l } = useI18n();
  const resource = getResource(slug);
  if (!resource) notFound();
  return (
    <>
      <ManageHeader title={l(resource.title)} tone={resource.tone} icon={resource.icon as IconName} />
      <ResourceManager key={`${slug}-${scope}`} resource={resource} scope={scope} />
    </>
  );
}
