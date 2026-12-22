import { AdminResourcePage } from "@/features/admin/admin-resource-page";

export default async function Page({ params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  return <AdminResourcePage slug={resource} scope="mine" />;
}
