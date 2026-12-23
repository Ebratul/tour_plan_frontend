import type { Role } from "@/lib/types";
import type { Localized } from "@/lib/utils";

export type FieldType = "text" | "email" | "password" | "tel" | "textarea" | "number" | "money" | "boolean" | "select" | "localized" | "localizedLong" | "tags" | "images" | "image" | "date" | "datetime" | "time" | "relation" | "spots";

export interface Field {
  key: string;
  label: Localized;
  type: FieldType;
  required?: boolean;
  options?: string[];
  /** relation: list endpoint + label path */
  relation?: { path: string; label: string; scoped?: boolean };
  adminOnly?: boolean;
  createOnly?: boolean;
  placeholder?: string;
  full?: boolean;
  defaultValue?: unknown;
}

export type ColumnType = "text" | "localized" | "money" | "status" | "date" | "datetime" | "boolean" | "image" | "list";
export interface Column { key: string; label: Localized; type?: ColumnType }

export type Tone = "stay" | "bus" | "food" | "home" | "place" | "shop" | "plan" | "brand" | "neutral";

export interface Resource {
  slug: string;
  path: string;
  title: Localized;
  tone: Tone;
  icon: string;
  group: "people" | "content" | "stays" | "food" | "shops" | "transport" | "trips" | "system";
  columns: Column[];
  fields: Field[];
  /** Roles that manage their own rows (scope=mine). Admin always sees everything. */
  vendorRoles?: Role[];
  create?: boolean;
  vendorCreate?: boolean;
  edit?: boolean;
  remove?: boolean;
  vendorRemove?: boolean;
  /** PATCH /:id/status values; vendorStatus = vendors may also change it. */
  statuses?: string[];
  vendorStatus?: boolean;
  todayToggle?: boolean;
  /** Pass scope= on list requests. */
  scoped?: boolean;
}

const L = (en: string, bn: string): Localized => ({ en, bn });
const LISTING = ["PENDING", "APPROVED", "REJECTED", "BLOCKED"];
const name = { key: "name", label: L("Name", "নাম"), type: "localized" as const, required: true, full: true };
const destination = { key: "destinationId", label: L("Destination", "গন্তব্য"), type: "relation" as const, required: true, relation: { path: "/destinations", label: "name" } };
const geo: Field[] = [
  { key: "lat", label: L("Latitude", "অক্ষাংশ"), type: "number", required: true, defaultValue: 21.4272 },
  { key: "lng", label: L("Longitude", "দ্রাঘিমাংশ"), type: "number", required: true, defaultValue: 92.0058 },
];
const listingStatus: Field = { key: "status", label: L("Status", "অবস্থা"), type: "select", options: LISTING, adminOnly: true };
const statusCol: Column = { key: "status", label: L("Status", "অবস্থা"), type: "status" };
const nameCol: Column = { key: "name", label: L("Name", "নাম"), type: "localized" };
const createdCol: Column = { key: "createdAt", label: L("Created", "তৈরি"), type: "date" };

export const RESOURCES: Resource[] = [
  {
    slug: "users", path: "/users", title: L("Users", "ইউজার"), tone: "plan", icon: "users", group: "people", create: true, edit: true, remove: true, statuses: ["ACTIVE", "BLOCKED"],
    columns: [{ key: "name", label: L("Name", "নাম") }, { key: "email", label: L("Email", "ইমেইল") }, { key: "role", label: L("Role", "ভূমিকা"), type: "status" }, statusCol, createdCol],
    fields: [
      { key: "name", label: L("Name", "নাম"), type: "text", required: true },
      { key: "email", label: L("Email", "ইমেইল"), type: "email", required: true },
      { key: "phone", label: L("Phone", "ফোন"), type: "tel" },
      { key: "password", label: L("Password", "পাসওয়ার্ড"), type: "password", placeholder: "••••••••" },
      { key: "role", label: L("Role", "ভূমিকা"), type: "select", required: true, options: ["TOURIST", "HOTEL_MANAGER", "RESTAURANT_OWNER", "HOME_COOK", "BUS_OPERATOR", "SHOP_OWNER", "ADMIN"], defaultValue: "TOURIST" },
      { key: "status", label: L("Status", "অবস্থা"), type: "select", options: ["ACTIVE", "BLOCKED"], defaultValue: "ACTIVE" },
    ],
  },
  {
    slug: "districts", path: "/districts", title: L("Districts", "জেলা"), tone: "place", icon: "map", group: "content", create: true, edit: true, remove: true,
    columns: [nameCol, { key: "slug", label: L("Slug", "স্লাগ") }, { key: "division", label: L("Division", "বিভাগ") }],
    fields: [name, { key: "slug", label: L("Slug", "স্লাগ"), type: "text", required: true }, { key: "division", label: L("Division", "বিভাগ"), type: "text", required: true }, ...geo],
  },
  {
    slug: "destinations", path: "/destinations", title: L("Destinations", "গন্তব্য"), tone: "place", icon: "mapPin", group: "content", create: true, edit: true, remove: true,
    columns: [{ key: "coverImage", label: L("Photo", "ছবি"), type: "image" }, nameCol, { key: "district.name", label: L("District", "জেলা"), type: "localized" }, { key: "avgBudgetPerDay", label: L("Budget a day", "দৈনিক বাজেট"), type: "money" }, { key: "isFeatured", label: L("Featured", "ফিচারড"), type: "boolean" }],
    fields: [
      name,
      { key: "slug", label: L("Slug", "স্লাগ"), type: "text", required: true },
      { key: "districtId", label: L("District", "জেলা"), type: "relation", required: true, relation: { path: "/districts", label: "name" } },
      { key: "summary", label: L("Summary", "সংক্ষেপ"), type: "localized", required: true, full: true },
      { key: "description", label: L("Description", "বর্ণনা"), type: "localizedLong", required: true, full: true },
      { key: "bestTime", label: L("Best time", "সেরা সময়"), type: "localized", full: true },
      { key: "avgBudgetPerDay", label: L("Budget a day", "দৈনিক বাজেট"), type: "money" },
      { key: "isFeatured", label: L("Featured", "ফিচারড"), type: "boolean" },
      { key: "tags", label: L("Interests", "আগ্রহ"), type: "tags", full: true, placeholder: "beach, hill, tea, heritage, river, forest, island" },
      ...geo,
      { key: "coverImage", label: L("Cover photo", "কভার ছবি"), type: "image", full: true },
      { key: "gallery", label: L("Gallery", "গ্যালারি"), type: "images", full: true },
    ],
  },
  {
    slug: "attractions", path: "/attractions", title: L("Attractions", "দর্শনীয় স্থান"), tone: "place", icon: "camera", group: "content", create: true, edit: true, remove: true,
    columns: [{ key: "image", label: L("Photo", "ছবি"), type: "image" }, nameCol, { key: "destination.name", label: L("Destination", "গন্তব্য"), type: "localized" }, { key: "type", label: L("Type", "ধরন") }, { key: "entryFee", label: L("Entry fee", "প্রবেশ ফি"), type: "money" }],
    fields: [
      destination, name,
      { key: "description", label: L("Description", "বর্ণনা"), type: "localizedLong", required: true, full: true },
      { key: "type", label: L("Type", "ধরন"), type: "select", options: ["BEACH", "HILL", "WATERFALL", "ISLAND", "HISTORIC", "RELIGIOUS", "PARK", "MARKET", "VIEWPOINT", "OTHER"], defaultValue: "OTHER" },
      { key: "entryFee", label: L("Entry fee", "প্রবেশ ফি"), type: "money", defaultValue: 0 },
      { key: "openHours", label: L("Open hours", "খোলার সময়"), type: "text", placeholder: "08:00-18:00" },
      ...geo,
      { key: "image", label: L("Photo", "ছবি"), type: "image", full: true },
    ],
  },
  {
    slug: "famous-foods", path: "/famous-foods", title: L("Famous foods", "বিখ্যাত খাবার"), tone: "food", icon: "bowl", group: "content", create: true, edit: true, remove: true,
    columns: [{ key: "image", label: L("Photo", "ছবি"), type: "image" }, nameCol, { key: "destination.name", label: L("Destination", "গন্তব্য"), type: "localized" }, { key: "priceRange", label: L("Price range", "দামের পরিসর") }],
    fields: [
      destination, name,
      { key: "description", label: L("Description", "বর্ণনা"), type: "localizedLong", required: true, full: true },
      { key: "priceRange", label: L("Price range", "দামের পরিসর"), type: "text", placeholder: "৳150-400" },
      { key: "spots", label: L("Where to eat (name | address, one per line)", "কোথায় পাবেন (নাম | ঠিকানা, প্রতি লাইনে একটি)"), type: "spots", full: true },
      { key: "image", label: L("Photo", "ছবি"), type: "image", full: true },
    ],
  },
  {
    slug: "knowledge", path: "/knowledge", title: L("Assistant knowledge", "সহকারীর তথ্যভান্ডার"), tone: "plan", icon: "book", group: "system", create: true, edit: true, remove: true,
    columns: [{ key: "title", label: L("Title", "শিরোনাম") }, { key: "tags", label: L("Tags", "ট্যাগ"), type: "list" }, { key: "isActive", label: L("Active", "সক্রিয়"), type: "boolean" }, createdCol],
    fields: [
      { key: "title", label: L("Title", "শিরোনাম"), type: "text", required: true, full: true },
      { key: "content", label: L("Content", "বিষয়বস্তু"), type: "textarea", required: true, full: true },
      { key: "tags", label: L("Tags", "ট্যাগ"), type: "tags" },
      { key: "isActive", label: L("Active", "সক্রিয়"), type: "boolean", defaultValue: true },
    ],
  },
  {
    slug: "hotels", path: "/hotels", title: L("Hotels", "হোটেল"), tone: "stay", icon: "bed", group: "stays", scoped: true, create: true, vendorCreate: true, edit: true, remove: true, vendorRemove: true, statuses: LISTING, vendorRoles: ["HOTEL_MANAGER"],
    columns: [{ key: "images", label: L("Photo", "ছবি"), type: "image" }, nameCol, { key: "destination.name", label: L("Destination", "গন্তব্য"), type: "localized" }, { key: "starRating", label: L("Stars", "তারকা") }, statusCol],
    fields: [
      name, destination,
      { key: "description", label: L("Description", "বর্ণনা"), type: "localizedLong", required: true, full: true },
      { key: "address", label: L("Address", "ঠিকানা"), type: "text", required: true, full: true },
      ...geo,
      { key: "starRating", label: L("Stars", "তারকা"), type: "number", defaultValue: 3 },
      { key: "phone", label: L("Phone", "ফোন"), type: "tel" },
      { key: "checkInTime", label: L("Check in time", "চেক ইন সময়"), type: "time", defaultValue: "14:00" },
      { key: "checkOutTime", label: L("Check out time", "চেক আউট সময়"), type: "time", defaultValue: "12:00" },
      { key: "amenities", label: L("Amenities", "সুবিধা"), type: "tags", full: true, placeholder: "WiFi, Pool, Sea view" },
      { key: "images", label: L("Photos", "ছবি"), type: "images", full: true },
      { key: "videos", label: L("Videos", "ভিডিও"), type: "images", full: true },
      listingStatus,
    ],
  },
  {
    slug: "rooms", path: "/rooms", title: L("Rooms", "রুম"), tone: "stay", icon: "door", group: "stays", scoped: true, create: true, vendorCreate: true, edit: true, remove: true, vendorRemove: true, vendorRoles: ["HOTEL_MANAGER"],
    columns: [{ key: "images", label: L("Photo", "ছবি"), type: "image" }, { key: "title", label: L("Room", "রুম"), type: "localized" }, { key: "hotel.name", label: L("Hotel", "হোটেল"), type: "localized" }, { key: "pricePerNight", label: L("Per night", "প্রতি রাত"), type: "money" }, { key: "capacity", label: L("Guests", "অতিথি") }, { key: "totalUnits", label: L("Units", "সংখ্যা") }],
    fields: [
      { key: "hotelId", label: L("Hotel", "হোটেল"), type: "relation", required: true, relation: { path: "/hotels", label: "name", scoped: true } },
      { key: "title", label: L("Room name", "রুমের নাম"), type: "localized", required: true, full: true },
      { key: "type", label: L("Type", "ধরন"), type: "select", options: ["SINGLE", "DOUBLE", "TWIN", "DELUXE", "FAMILY", "SUITE", "DORM"], defaultValue: "DOUBLE" },
      { key: "pricePerNight", label: L("Price per night", "প্রতি রাতের দাম"), type: "money", required: true },
      { key: "capacity", label: L("Guests per room", "প্রতি রুমে অতিথি"), type: "number", required: true, defaultValue: 2 },
      { key: "bedCount", label: L("Beds", "বেড"), type: "number", defaultValue: 1 },
      { key: "totalUnits", label: L("Number of rooms", "রুমের সংখ্যা"), type: "number", defaultValue: 1 },
      { key: "amenities", label: L("Amenities", "সুবিধা"), type: "tags", full: true },
      { key: "images", label: L("Photos", "ছবি"), type: "images", full: true },
      { key: "videos", label: L("Videos", "ভিডিও"), type: "images", full: true },
    ],
  },
  {
    slug: "hotel-bookings", path: "/hotel-bookings", title: L("Hotel bookings", "হোটেল বুকিং"), tone: "stay", icon: "calendar", group: "stays", scoped: true, remove: true, statuses: ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"], vendorStatus: true, vendorRoles: ["HOTEL_MANAGER"],
    columns: [{ key: "guestName", label: L("Guest", "অতিথি") }, { key: "hotel.name", label: L("Hotel", "হোটেল"), type: "localized" }, { key: "room.title", label: L("Room", "রুম"), type: "localized" }, { key: "checkIn", label: L("Check in", "চেক ইন"), type: "date" }, { key: "checkOut", label: L("Check out", "চেক আউট"), type: "date" }, { key: "totalAmount", label: L("Total", "মোট"), type: "money" }, statusCol],
    fields: [],
  },
  {
    slug: "restaurants", path: "/restaurants", title: L("Restaurants", "রেস্টুরেন্ট"), tone: "food", icon: "fork", group: "food", scoped: true, create: true, vendorCreate: true, edit: true, remove: true, vendorRemove: true, statuses: LISTING, vendorRoles: ["RESTAURANT_OWNER"],
    columns: [{ key: "images", label: L("Photo", "ছবি"), type: "image" }, nameCol, { key: "destination.name", label: L("Destination", "গন্তব্য"), type: "localized" }, { key: "openHours", label: L("Open hours", "খোলার সময়") }, statusCol],
    fields: [
      name, destination,
      { key: "description", label: L("Description", "বর্ণনা"), type: "localizedLong", required: true, full: true },
      { key: "address", label: L("Address", "ঠিকানা"), type: "text", required: true, full: true },
      ...geo,
      { key: "openHours", label: L("Open hours", "খোলার সময়"), type: "text", defaultValue: "10:00-22:00" },
      { key: "deliveryRadiusKm", label: L("Delivery radius (km)", "ডেলিভারি দূরত্ব (কিমি)"), type: "number", defaultValue: 5 },
      { key: "phone", label: L("Phone", "ফোন"), type: "tel" },
      { key: "cuisine", label: L("Cuisine", "খাবারের ধরন"), type: "tags", placeholder: "Seafood, Bangali" },
      { key: "images", label: L("Photos", "ছবি"), type: "images", full: true },
      listingStatus,
    ],
  },
  {
    slug: "menu-items", path: "/menu-items", title: L("Menu", "মেনু"), tone: "food", icon: "list", group: "food", scoped: true, create: true, vendorCreate: true, edit: true, remove: true, vendorRemove: true, todayToggle: true, vendorRoles: ["RESTAURANT_OWNER"],
    columns: [{ key: "image", label: L("Photo", "ছবি"), type: "image" }, nameCol, { key: "restaurant.name", label: L("Restaurant", "রেস্টুরেন্ট"), type: "localized" }, { key: "price", label: L("Price", "দাম"), type: "money" }, { key: "isAvailable", label: L("Available", "পাওয়া যায়"), type: "boolean" }],
    fields: [
      { key: "restaurantId", label: L("Restaurant", "রেস্টুরেন্ট"), type: "relation", required: true, relation: { path: "/restaurants", label: "name", scoped: true } },
      name,
      { key: "category", label: L("Category", "ক্যাটাগরি"), type: "text", defaultValue: "Main" },
      { key: "price", label: L("Price", "দাম"), type: "money", required: true },
      { key: "isAvailable", label: L("Available", "পাওয়া যায়"), type: "boolean", defaultValue: true },
      { key: "image", label: L("Photo", "ছবি"), type: "image", full: true },
    ],
  },
  {
    slug: "home-kitchens", path: "/home-kitchens", title: L("Home kitchens", "হোম কিচেন"), tone: "home", icon: "pot", group: "food", scoped: true, create: true, vendorCreate: true, edit: true, remove: true, vendorRemove: true, statuses: LISTING, vendorRoles: ["HOME_COOK"],
    columns: [{ key: "images", label: L("Photo", "ছবি"), type: "image" }, nameCol, { key: "destination.name", label: L("Destination", "গন্তব্য"), type: "localized" }, { key: "deliveryRadiusKm", label: L("Radius km", "দূরত্ব কিমি") }, statusCol],
    fields: [
      name, destination,
      { key: "story", label: L("Your story", "আপনার গল্প"), type: "localizedLong", required: true, full: true },
      { key: "address", label: L("Address", "ঠিকানা"), type: "text", required: true, full: true },
      ...geo,
      { key: "deliveryRadiusKm", label: L("Delivery radius (km)", "ডেলিভারি দূরত্ব (কিমি)"), type: "number", defaultValue: 3 },
      { key: "phone", label: L("Phone", "ফোন"), type: "tel" },
      { key: "images", label: L("Photos", "ছবি"), type: "images", full: true },
      listingStatus,
    ],
  },
  {
    slug: "dishes", path: "/dishes", title: L("Daily dishes", "আজকের রান্না"), tone: "home", icon: "bowl", group: "food", scoped: true, create: true, vendorCreate: true, edit: true, remove: true, vendorRemove: true, vendorRoles: ["HOME_COOK"],
    columns: [{ key: "image", label: L("Photo", "ছবি"), type: "image" }, nameCol, { key: "kitchen.name", label: L("Kitchen", "কিচেন"), type: "localized" }, { key: "date", label: L("Date", "তারিখ"), type: "date" }, { key: "price", label: L("Price", "দাম"), type: "money" }, { key: "soldPortions", label: L("Sold", "বিক্রি") }, { key: "maxPortions", label: L("Portions", "প্লেট") }],
    fields: [
      { key: "kitchenId", label: L("Kitchen", "কিচেন"), type: "relation", required: true, relation: { path: "/home-kitchens", label: "name", scoped: true } },
      name,
      { key: "mealType", label: L("Meal", "বেলা"), type: "select", options: ["BREAKFAST", "LUNCH", "SNACKS", "DINNER"], defaultValue: "LUNCH" },
      { key: "date", label: L("Cooking date", "রান্নার তারিখ"), type: "date" },
      { key: "price", label: L("Price", "দাম"), type: "money", required: true },
      { key: "maxPortions", label: L("Portions", "প্লেট সংখ্যা"), type: "number", required: true, defaultValue: 10 },
      { key: "image", label: L("Photo", "ছবি"), type: "image", full: true },
    ],
  },
  {
    slug: "food-orders", path: "/food-orders", title: L("Food orders", "খাবারের অর্ডার"), tone: "food", icon: "bag", group: "food", scoped: true, remove: true, statuses: ["PLACED", "ACCEPTED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"], vendorStatus: true, vendorRoles: ["RESTAURANT_OWNER", "HOME_COOK"],
    columns: [{ key: "vendorName", label: L("Vendor", "বিক্রেতা") }, { key: "user.name", label: L("Customer", "ক্রেতা") }, { key: "phone", label: L("Phone", "ফোন") }, { key: "items", label: L("Items", "আইটেম"), type: "list" }, { key: "total", label: L("Total", "মোট"), type: "money" }, statusCol, { key: "createdAt", label: L("Time", "সময়"), type: "datetime" }],
    fields: [],
  },
  {
    slug: "shops", path: "/shops", title: L("Shops", "দোকান"), tone: "shop", icon: "store", group: "shops", scoped: true, create: true, vendorCreate: true, edit: true, remove: true, vendorRemove: true, statuses: LISTING, vendorRoles: ["SHOP_OWNER"],
    columns: [{ key: "images", label: L("Photo", "ছবি"), type: "image" }, nameCol, { key: "category", label: L("Category", "ক্যাটাগরি") }, { key: "destination.name", label: L("Destination", "গন্তব্য"), type: "localized" }, statusCol],
    fields: [
      name, destination,
      { key: "description", label: L("Description", "বর্ণনা"), type: "localizedLong", required: true, full: true },
      { key: "category", label: L("Category", "ক্যাটাগরি"), type: "select", options: ["Souvenir", "Dry fish", "Clothing", "Handicraft", "Pearl and jewellery", "Beach gear", "Grocery", "Pharmacy", "Other"], defaultValue: "Souvenir", required: true },
      { key: "phone", label: L("Phone", "ফোন"), type: "tel" },
      { key: "address", label: L("Address", "ঠিকানা"), type: "text", required: true, full: true },
      ...geo,
      { key: "deliveryRadiusKm", label: L("Delivery radius (km)", "ডেলিভারি দূরত্ব (কিমি)"), type: "number", defaultValue: 5 },
      { key: "images", label: L("Photos", "ছবি"), type: "images", full: true },
      listingStatus,
    ],
  },
  {
    slug: "products", path: "/products", title: L("Products", "পণ্য"), tone: "shop", icon: "tag", group: "shops", scoped: true, create: true, vendorCreate: true, edit: true, remove: true, vendorRemove: true, vendorRoles: ["SHOP_OWNER"],
    columns: [{ key: "images", label: L("Photo", "ছবি"), type: "image" }, nameCol, { key: "shop.name", label: L("Shop", "দোকান"), type: "localized" }, { key: "price", label: L("Price", "দাম"), type: "money" }, { key: "stock", label: L("Stock", "স্টক") }, { key: "isActive", label: L("On sale", "বিক্রি চলছে"), type: "boolean" }],
    fields: [
      { key: "shopId", label: L("Shop", "দোকান"), type: "relation", required: true, relation: { path: "/shops", label: "name", scoped: true } },
      name,
      { key: "description", label: L("Description", "বর্ণনা"), type: "localizedLong", required: true, full: true },
      { key: "category", label: L("Category", "ক্যাটাগরি"), type: "text", defaultValue: "General" },
      { key: "price", label: L("Price", "দাম"), type: "money", required: true },
      { key: "stock", label: L("Stock", "স্টক"), type: "number", required: true, defaultValue: 10 },
      { key: "isActive", label: L("On sale", "বিক্রি চলছে"), type: "boolean", defaultValue: true },
      { key: "images", label: L("Photos", "ছবি"), type: "images", full: true },
    ],
  },
  {
    slug: "shop-orders", path: "/shop-orders", title: L("Shop orders", "দোকানের অর্ডার"), tone: "shop", icon: "bag", group: "shops", scoped: true, remove: true, statuses: ["PLACED", "ACCEPTED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"], vendorStatus: true, vendorRoles: ["SHOP_OWNER"],
    columns: [{ key: "shopName", label: L("Shop", "দোকান") }, { key: "user.name", label: L("Customer", "ক্রেতা") }, { key: "phone", label: L("Phone", "ফোন") }, { key: "items", label: L("Items", "আইটেম"), type: "list" }, { key: "total", label: L("Total", "মোট"), type: "money" }, statusCol, { key: "createdAt", label: L("Time", "সময়"), type: "datetime" }],
    fields: [],
  },
  {
    slug: "bus-operators", path: "/bus-operators", title: L("Bus operators", "বাস অপারেটর"), tone: "bus", icon: "buildings", group: "transport", scoped: true, create: true, vendorCreate: true, edit: true, remove: true, statuses: LISTING, vendorRoles: ["BUS_OPERATOR"],
    columns: [{ key: "name", label: L("Name", "নাম") }, { key: "counterAddress", label: L("Counter", "কাউন্টার") }, { key: "phone", label: L("Phone", "ফোন") }, statusCol],
    fields: [
      { key: "name", label: L("Name", "নাম"), type: "text", required: true },
      { key: "phone", label: L("Phone", "ফোন"), type: "tel", required: true },
      { key: "counterAddress", label: L("Counter address", "কাউন্টারের ঠিকানা"), type: "text", required: true, full: true },
      { key: "logo", label: L("Logo", "লোগো"), type: "image", full: true },
      listingStatus,
    ],
  },
  {
    slug: "buses", path: "/buses", title: L("Buses", "বাস"), tone: "bus", icon: "bus", group: "transport", scoped: true, create: true, vendorCreate: true, edit: true, remove: true, vendorRemove: true, vendorRoles: ["BUS_OPERATOR"],
    columns: [{ key: "busNumber", label: L("Bus number", "বাস নম্বর") }, { key: "operator.name", label: L("Operator", "অপারেটর") }, { key: "type", label: L("Type", "ধরন"), type: "status" }, { key: "rows", label: L("Rows", "সারি") }, { key: "seatsPerRow", label: L("Seats a row", "প্রতি সারিতে সিট") }],
    fields: [
      { key: "operatorId", label: L("Operator", "অপারেটর"), type: "relation", required: true, relation: { path: "/bus-operators", label: "name", scoped: true } },
      { key: "busNumber", label: L("Bus number", "বাস নম্বর"), type: "text", required: true },
      { key: "type", label: L("Type", "ধরন"), type: "select", options: ["AC", "NON_AC", "SLEEPER"], defaultValue: "AC" },
      { key: "rows", label: L("Rows", "সারি"), type: "number", defaultValue: 10 },
      { key: "seatsPerRow", label: L("Seats a row", "প্রতি সারিতে সিট"), type: "number", defaultValue: 4 },
    ],
  },
  {
    slug: "bus-trips", path: "/bus-trips", title: L("Trips", "ট্রিপ"), tone: "bus", icon: "route", group: "transport", scoped: true, create: true, vendorCreate: true, edit: true, remove: true, vendorRemove: true, vendorRoles: ["BUS_OPERATOR"],
    columns: [{ key: "fromDistrict.name", label: L("From", "থেকে"), type: "localized" }, { key: "toDistrict.name", label: L("To", "পর্যন্ত"), type: "localized" }, { key: "departureAt", label: L("Departs", "ছাড়বে"), type: "datetime" }, { key: "bus.busNumber", label: L("Bus", "বাস") }, { key: "fare", label: L("Fare", "ভাড়া"), type: "money" }, { key: "availableSeats", label: L("Seats left", "খালি সিট") }, statusCol],
    fields: [
      { key: "busId", label: L("Bus", "বাস"), type: "relation", required: true, relation: { path: "/buses", label: "busNumber", scoped: true } },
      { key: "fare", label: L("Fare per seat", "প্রতি সিট ভাড়া"), type: "money", required: true },
      { key: "fromDistrictId", label: L("From", "থেকে"), type: "relation", required: true, relation: { path: "/districts", label: "name" } },
      { key: "toDistrictId", label: L("To", "পর্যন্ত"), type: "relation", required: true, relation: { path: "/districts", label: "name" } },
      { key: "departureAt", label: L("Departs", "ছাড়বে"), type: "datetime", required: true },
      { key: "arrivalAt", label: L("Arrives", "পৌঁছাবে"), type: "datetime", required: true },
      { key: "boardingPoint", label: L("Boarding point", "ওঠার স্থান"), type: "text", required: true },
      { key: "droppingPoint", label: L("Dropping point", "নামার স্থান"), type: "text", required: true },
      { key: "status", label: L("Status", "অবস্থা"), type: "select", options: ["SCHEDULED", "DEPARTED", "CANCELLED"], defaultValue: "SCHEDULED" },
    ],
  },
  {
    slug: "bus-tickets", path: "/bus-tickets", title: L("Tickets", "টিকিট"), tone: "bus", icon: "ticket", group: "transport", scoped: true, remove: true, vendorRoles: ["BUS_OPERATOR"],
    columns: [{ key: "pnr", label: L("PNR", "PNR") }, { key: "passengerName", label: L("Passenger", "যাত্রী") }, { key: "phone", label: L("Phone", "ফোন") }, { key: "seats", label: L("Seats", "সিট"), type: "list" }, { key: "trip.departureAt", label: L("Departs", "ছাড়বে"), type: "datetime" }, { key: "total", label: L("Total", "মোট"), type: "money" }, statusCol],
    fields: [],
  },
  {
    slug: "tour-plans", path: "/tour-plans", title: L("Trip plans", "ট্রিপ প্ল্যান"), tone: "plan", icon: "compass", group: "trips", remove: true, statuses: ["DRAFT", "BOOKED", "COMPLETED", "CANCELLED"],
    columns: [{ key: "title", label: L("Plan", "প্ল্যান") }, { key: "user.name", label: L("Traveller", "ভ্রমণকারী") }, { key: "destination.name", label: L("Destination", "গন্তব্য"), type: "localized" }, { key: "startDate", label: L("Starts", "শুরু"), type: "date" }, { key: "travellers", label: L("People", "জন") }, { key: "estimatedTotal", label: L("Estimate", "আনুমানিক"), type: "money" }, statusCol],
    fields: [],
  },
  {
    slug: "payments", path: "/payments", title: L("Payments", "পেমেন্ট"), tone: "brand", icon: "money", group: "trips", remove: true, statuses: ["REFUNDED"],
    columns: [{ key: "txnId", label: L("Transaction", "লেনদেন") }, { key: "user.name", label: L("Paid by", "পরিশোধকারী") }, { key: "purpose", label: L("For", "কিসের জন্য"), type: "status" }, { key: "provider", label: L("Gateway", "গেটওয়ে") }, { key: "method", label: L("Method", "মাধ্যম") }, { key: "gatewayTxnId", label: L("Gateway ref", "গেটওয়ে রেফ") }, { key: "amount", label: L("Amount", "পরিমাণ"), type: "money" }, statusCol, { key: "createdAt", label: L("Time", "সময়"), type: "datetime" }],
    fields: [],
  },
  {
    slug: "chat-actions", path: "/chat-actions", title: L("Assistant requests", "সহকারীর অনুরোধ"), tone: "plan", icon: "ticket", group: "trips", remove: true, statuses: ["CANCELLED"],
    columns: [{ key: "user.name", label: L("Traveller", "ভ্রমণকারী") }, { key: "kind", label: L("Type", "ধরন"), type: "status" }, { key: "summary.title", label: L("For", "কিসের জন্য"), type: "localized" }, { key: "total", label: L("Total", "মোট"), type: "money" }, statusCol, { key: "createdAt", label: L("Time", "সময়"), type: "datetime" }],
    fields: [],
  },
  {
    slug: "reviews", path: "/reviews", title: L("Reviews", "রিভিউ"), tone: "shop", icon: "star", group: "trips", remove: true, statuses: ["VISIBLE", "HIDDEN"],
    columns: [{ key: "user.name", label: L("By", "লিখেছেন") }, { key: "targetType", label: L("On", "কিসের"), type: "status" }, { key: "rating", label: L("Stars", "স্টার") }, { key: "comment", label: L("Review", "রিভিউ") }, statusCol, createdCol],
    fields: [],
  },
  {
    slug: "forum-topics", path: "/forum-topics", title: L("Forum topics", "ফোরামের বিষয়"), tone: "plan", icon: "chat", group: "trips", scoped: true, edit: true, remove: true, statuses: ["OPEN", "CLOSED", "HIDDEN"],
    columns: [{ key: "title", label: L("Topic", "বিষয়") }, { key: "user.name", label: L("By", "লিখেছেন") }, { key: "kind", label: L("Type", "ধরন"), type: "status" }, { key: "replyCount", label: L("Replies", "উত্তর") }, { key: "isPinned", label: L("Pinned", "পিন"), type: "boolean" }, statusCol, { key: "lastPostAt", label: L("Last post", "শেষ পোস্ট"), type: "datetime" }],
    fields: [
      { key: "title", label: L("Title", "শিরোনাম"), type: "text", required: true, full: true },
      { key: "body", label: L("Details", "বিস্তারিত"), type: "textarea", required: true, full: true },
      { key: "isPinned", label: L("Pin to top", "উপরে পিন করুন"), type: "boolean" },
    ],
  },
  {
    slug: "forum-replies", path: "/forum-replies", title: L("Forum replies", "ফোরামের উত্তর"), tone: "plan", icon: "chat", group: "trips", scoped: true, edit: true, remove: true,
    columns: [{ key: "user.name", label: L("By", "লিখেছেন") }, { key: "topic.title", label: L("Topic", "বিষয়") }, { key: "body", label: L("Reply", "উত্তর") }, createdCol],
    fields: [{ key: "body", label: L("Reply", "উত্তর"), type: "textarea", required: true, full: true }],
  },
  {
    slug: "travel-marks", path: "/travel-map", title: L("Travel marks", "ভ্রমণ চিহ্ন"), tone: "place", icon: "globe", group: "trips", remove: true,
    columns: [{ key: "user.name", label: L("Traveller", "ভ্রমণকারী") }, { key: "district.name", label: L("District", "জেলা"), type: "localized" }, { key: "district.division", label: L("Division", "বিভাগ") }, statusCol, { key: "updatedAt", label: L("Updated", "আপডেট"), type: "date" }],
    fields: [],
  },
  {
    slug: "notifications", path: "/notifications", title: L("Notifications", "নোটিফিকেশন"), tone: "food", icon: "bell", group: "trips", create: true, remove: true,
    columns: [{ key: "user.name", label: L("To", "প্রাপক") }, { key: "type", label: L("Type", "ধরন"), type: "status" }, { key: "title", label: L("Title", "শিরোনাম"), type: "localized" }, { key: "readAt", label: L("Read", "পড়া হয়েছে"), type: "datetime" }, { key: "createdAt", label: L("Sent", "পাঠানো"), type: "datetime" }],
    fields: [
      { key: "audience", label: L("Send to", "যাদের পাঠাবেন"), type: "select", options: ["ALL", "TOURIST", "HOTEL_MANAGER", "RESTAURANT_OWNER", "HOME_COOK", "BUS_OPERATOR", "SHOP_OWNER", "ADMIN"], defaultValue: "ALL", required: true, createOnly: true },
      { key: "title", label: L("Title", "শিরোনাম"), type: "localized", required: true, full: true },
      { key: "body", label: L("Message", "বার্তা"), type: "localizedLong", required: true, full: true },
      { key: "href", label: L("Link (optional)", "লিংক (ঐচ্ছিক)"), type: "text", placeholder: "/plan" },
    ],
  },
];

export const getResource = (slug: string) => RESOURCES.find((r) => r.slug === slug);
export const vendorResources = (role: Role) => RESOURCES.filter((r) => r.vendorRoles?.includes(role));
