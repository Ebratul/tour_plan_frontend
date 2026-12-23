import type { Localized } from "./utils";

export type Role = "TOURIST" | "HOTEL_MANAGER" | "RESTAURANT_OWNER" | "HOME_COOK" | "BUS_OPERATOR" | "SHOP_OWNER" | "ADMIN";
export type ListingStatus = "PENDING" | "APPROVED" | "REJECTED" | "BLOCKED";

export interface User { id: string; name: string; email: string; role: Role; avatarUrl: string | null; preferredLanguage: string; phone?: string | null }
export interface District { id: string; name: Localized; slug: string; division: string; lat: number; lng: number }
export interface Attraction { id: string; name: Localized; description: Localized; type: string; entryFee: number; openHours?: string; image?: string; lat: number; lng: number }
export interface FamousFood { id: string; name: Localized; description: Localized; image?: string; priceRange?: string; spots: { name: string; address: string }[] }
export interface Room { id: string; hotelId: string; title: Localized; type: string; capacity: number; bedCount: number; pricePerNight: number; totalUnits: number; amenities: string[]; images: string[] }
export interface Hotel {
  id: string; slug: string; name: Localized; description: Localized; address: string; lat: number; lng: number; starRating: number; avgRating: number;
  amenities: string[]; images: string[]; videos: string[]; checkInTime: string; checkOutTime: string; phone?: string; status: ListingStatus;
  destination?: { id: string; name: Localized; slug: string }; rooms?: Room[]; minPrice?: number | null; valueScore?: number; destinationId: string;
}
export interface MenuItem { id: string; restaurantId: string; name: Localized; category: string; price: number; image?: string; isAvailable: boolean; todayDate?: string | null; todayPortions?: number | null; soldToday: number; onTodayMenu?: boolean; restaurant?: { id: string; name: Localized; slug: string } }
export interface Restaurant { id: string; slug: string; name: Localized; description: Localized; address: string; cuisine: string[]; openHours: string; images: string[]; avgRating: number; phone?: string; menuItems?: MenuItem[]; status: ListingStatus; deliveryRadiusKm: number }
export interface Dish { id: string; kitchenId: string; name: Localized; mealType: string; price: number; image?: string; date: string; maxPortions: number; soldPortions: number; kitchen?: { id: string; name: Localized; slug: string } }
export interface HomeKitchen { id: string; slug: string; name: Localized; story: Localized; address: string; images: string[]; avgRating: number; phone?: string; dishes?: Dish[]; status: ListingStatus; deliveryRadiusKm: number }
export interface Destination {
  id: string; slug: string; name: Localized; summary: Localized; description: Localized; coverImage?: string; gallery: string[]; bestTime?: Localized; avgBudgetPerDay: number;
  lat: number; lng: number; isFeatured: boolean; tags?: string[]; district?: { id: string; name: Localized; slug: string; division?: string }; _count?: { attractions: number; hotels: number };
  attractions?: Attraction[]; famousFoods?: FamousFood[]; hotels?: Hotel[]; restaurants?: Restaurant[]; homeKitchens?: HomeKitchen[];
}
export interface BusTrip {
  id: string; departureAt: string; arrivalAt: string; fare: number; boardingPoint: string; droppingPoint: string; status: string; totalSeats: number; availableSeats: number;
  bus: { id: string; busNumber: string; type: string; rows: number; seatsPerRow: number; operator: { id: string; name: string; phone: string; logo?: string } };
  fromDistrict: { name: Localized; slug: string }; toDistrict: { name: Localized; slug: string };
}
export interface BusTicket { id: string; pnr: string; seats: string[]; total: number; fare: number; passengerName: string; phone: string; status: string; direction: string; createdAt: string; trip: Pick<BusTrip, "id" | "departureAt" | "arrivalAt" | "boardingPoint" | "droppingPoint" | "status" | "fromDistrict" | "toDistrict"> & { bus: { busNumber: string; type: string; operator: { name: string; phone: string } } } }
export interface HotelBooking { id: string; checkIn: string; checkOut: string; units: number; guests: number; totalAmount: number; nightlyPrice: number; status: string; guestName: string; createdAt: string; hotel: { id: string; name: Localized; slug: string; address: string; images: string[] }; room: { id: string; title: Localized; type: string } }
export interface FoodOrder { id: string; vendorType: string; vendorName: string; items: { itemId: string; name: Localized; price: number; qty: number; subtotal: number }[]; total: number; status: string; deliveryAddress: string; phone: string; createdAt: string; user?: { name: string } }
export type ActionKind = "BUS_TICKET" | "HOTEL_BOOKING" | "TOUR_PLAN";
export type ActionSummary =
  | { kind: "BUS_TICKET"; title: Localized; operator: string; busType: string; departureAt: string; seats: string[]; passengerName: string }
  | { kind: "HOTEL_BOOKING"; title: Localized; room: Localized; checkIn: string; checkOut: string; nights: number; units: number; guests: number }
  | { kind: "TOUR_PLAN"; title: Localized; origin: Localized; startDate: string; endDate: string; travellers: number; budget: number };
export interface ActionCardData { type: "action"; id: string; kind: ActionKind; status: string; summary: ActionSummary; total: number; expiresAt: string; href?: string }
export interface ChatCard { type: "hotel" | "bus" | "food" | "destination" | "kitchen" | "shop" | "plan"; id: string; title: string; subtitle?: string; price?: number | null; image?: string | null; href: string }
export interface Product { id: string; shopId: string; name: Localized; description: Localized; category: string; price: number; stock: number; images: string[]; isActive: boolean; shop?: { id: string; name: Localized; slug: string } }
export interface Shop { id: string; slug: string; name: Localized; description: Localized; category: string; address: string; lat: number; lng: number; images: string[]; phone?: string; avgRating: number; deliveryRadiusKm: number; status: ListingStatus; products?: Product[]; destination?: { id: string; name: Localized; slug: string } }
export interface ShopOrder { id: string; shopId: string; shopName: string; items: { productId: string; name: Localized; price: number; qty: number; subtotal: number }[]; total: number; status: string; deliveryAddress: string; phone: string; createdAt: string }

export interface BusOption { tripId: string; operator: string; busType: string; departureAt: string; arrivalAt: string; fare: number; total: number; availableSeats: number; boardingPoint: string; droppingPoint: string }
export interface HotelOption { hotelId: string; slug: string; name: Localized; image: string | null; rating: number; starRating: number; roomId: string; roomTitle: Localized; capacity: number; units: number; pricePerNight: number; stayCost: number; valueScore: number; withinBudget: boolean }
export type ItemType = "TRANSPORT" | "STAY" | "ATTRACTION" | "MEAL" | "FREE";
export interface ItineraryItem { time: string; type: ItemType; title: Localized; note?: Localized; refId?: string; href?: string; cost: number }
export interface ItineraryDay { day: number; date: string; items: ItineraryItem[] }
export interface Breakdown { budget: number; transport: number; stay: number; food: number; activities: number; buffer: number; total: number; remaining: number; overBudget: boolean }
export interface Suggestion {
  origin: { id: string; slug: string; name: Localized };
  destination: { id: string; slug: string; name: Localized; districtId: string; coverImage: string | null };
  startDate: string; endDate: string; nights: number; days: number; travellers: number;
  outbound: BusOption[]; inbound: BusOption[]; hotels: HotelOption[];
  selection: { outboundTripId: string | null; returnTripId: string | null; roomId: string | null; roomUnits: number };
  breakdown: Breakdown; itinerary: ItineraryDay[];
}
export type PlanStatus = "DRAFT" | "BOOKED" | "COMPLETED" | "CANCELLED";
type PlanTrip = Pick<BusTrip, "id" | "departureAt" | "arrivalAt" | "fare" | "boardingPoint" | "droppingPoint" | "status" | "fromDistrict" | "toDistrict"> & { bus: { type: string; busNumber: string; operator: { name: string } } };
export interface TourPlan {
  id: string; title: string; startDate: string; endDate: string; travellers: number; budget: number; preferences: string[]; status: PlanStatus;
  outboundTripId: string | null; returnTripId: string | null; roomId: string | null; roomUnits: number;
  itinerary: ItineraryDay[]; breakdown: Breakdown; estimatedTotal: number; createdAt: string;
  originDistrict: { id: string; name: Localized; slug: string }; destination: { id: string; name: Localized; slug: string; coverImage: string | null; districtId: string };
  user?: { name: string; email: string };
  outboundTrip?: PlanTrip | null; returnTrip?: PlanTrip | null;
  room?: (Room & { hotel: { id: string; name: Localized; slug: string; images: string[]; address: string } }) | null;
  busTickets?: (BusTicket & { trip: PlanTrip })[]; hotelBookings?: (HotelBooking & { hotel: { name: Localized; slug: string }; room: { title: Localized } })[];
}
export type MarkStatus = "WISHLIST" | "PLANNED" | "VISITED";
export interface TravelMark { id: string; districtId: string; status: MarkStatus; visitedAt: string | null; district: { id: string; slug: string; name: Localized; division: string } }
export interface MapStats { totalDistricts: number; visited: number; planned: number; wishlist: number; byDivision: { division: string; visited: number; total: number }[] }
export type ReviewTarget = "HOTEL" | "RESTAURANT" | "HOME_KITCHEN" | "SHOP" | "BUS_OPERATOR" | "DESTINATION";
export interface Review { id: string; userId: string; targetType: ReviewTarget; targetId: string; rating: number; comment: string; status: string; createdAt: string; user: { id: string; name: string; avatarUrl: string | null } }
export interface ReviewSummary { average: number; count: number; distribution: number[] }
export type PaymentPurpose = "HOTEL_BOOKING" | "BUS_TICKET" | "FOOD_ORDER" | "SHOP_ORDER";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "CANCELLED" | "REFUNDED" | "REFUND_PENDING";
export type PaymentGateway = "BKASH" | "SSLCOMMERZ" | "DEMO";
export interface Payment { id: string; purpose: PaymentPurpose; refId: string; amount: number; provider: string; method: string; txnId: string; gatewayTxnId: string | null; failureReason: string | null; status: PaymentStatus; paidAt: string | null; createdAt: string }
export interface AppNotification { id: string; type: string; title: Localized; body: Localized; href: string | null; readAt: string | null; createdAt: string }

export type ForumKind = "QUESTION" | "TRIP" | "STORY";
export type ForumStatus = "OPEN" | "CLOSED" | "HIDDEN";
export interface Person { id: string; name: string; avatarUrl: string | null }
export interface ForumReply { id: string; topicId: string; userId: string; body: string; createdAt: string; user: Person }
export interface ForumTopic {
  id: string; userId: string; kind: ForumKind; title: string; body: string; status: ForumStatus; isPinned: boolean;
  destinationId: string | null; startDate: string | null; endDate: string | null; spots: number | null; budgetPerPerson: number | null;
  replyCount: number; memberCount: number; lastPostAt: string; createdAt: string;
  user: Person;
  destination: { id: string; slug: string; name: Localized; coverImage: string | null } | null;
  replies: (Pick<ForumReply, "createdAt"> & Partial<ForumReply> & { user: Pick<Person, "id" | "name"> })[];
}
export interface ForumTopicDetail extends Omit<ForumTopic, "replies"> {
  replies: ForumReply[];
  members: { id: string; userId: string; createdAt: string; user: Person }[];
  joined: boolean;
}
export interface ForumTop { id: string; title: string; kind: ForumKind; replyCount: number; memberCount: number; spots: number | null }
