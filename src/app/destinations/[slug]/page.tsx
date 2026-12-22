import { DestinationDetail } from "@/features/destinations/destination-detail";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <DestinationDetail slug={slug} />;
}
