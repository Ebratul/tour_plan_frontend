import { HotelDetail } from "@/features/hotels/hotel-detail";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <HotelDetail slug={slug} />;
}
