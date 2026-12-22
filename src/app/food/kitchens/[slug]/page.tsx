import { VendorPage } from "@/features/food/vendor-page";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <VendorPage type="HOME_KITCHEN" slug={slug} />;
}
