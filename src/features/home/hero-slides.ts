import type { Localized as LocalizedText } from "@/lib/utils";

export type Accent = "green" | "blue" | "orange" | "yellow";

/** Each place gets its own colour: sea and lakes blue, hills and forests green, heritage and sunsets orange, mountain light yellow. */
export const ACCENTS: Record<Accent, { from: string; to: string; solid: string }> = {
  green: { from: "#4ADE80", to: "#BEF264", solid: "#22C55E" },
  blue: { from: "#38BDF8", to: "#60A5FA", solid: "#0EA5E9" },
  orange: { from: "#FB923C", to: "#FACC15", solid: "#F97316" },
  yellow: { from: "#FDE047", to: "#FB923C", solid: "#EAB308" },
};

export interface HeroSlide {
  slug: string;
  image: string;
  name: LocalizedText;
  tag: LocalizedText;
  accent: Accent;
  credit: string;
  license: string;
  /** Wikimedia Commons file name, for the credit link. */
  file: string;
}

/** Photos from Wikimedia Commons, resized into /public/hero. */
export const HERO_SLIDES: HeroSlide[] = [
  { slug: "coxs-bazar", image: "/hero/cox-beach.jpg", name: { en: "Cox's Bazar", bn: "কক্সবাজার" }, tag: { en: "The world's longest sea beach", bn: "পৃথিবীর দীর্ঘতম সমুদ্রসৈকত" }, accent: "blue", credit: "Tanweer Morshed", license: "CC BY-SA 3.0", file: "Cox's_Bazar_sea_beach_01.jpg" },
  { slug: "sajek-valley", image: "/hero/sajek.jpg", name: { en: "Sajek Valley", bn: "সাজেক ভ্যালি" }, tag: { en: "A village above the clouds", bn: "মেঘের উপরের গ্রাম" }, accent: "green", credit: "Biplobkgc", license: "CC BY-SA 3.0", file: "Sajek_Valley_2_(cropped).jpg" },
  { slug: "kuakata", image: "/hero/kuakata.jpg", name: { en: "Kuakata", bn: "কুয়াকাটা" }, tag: { en: "Sunrise and sunset over the sea", bn: "সাগরে সূর্যোদয় আর সূর্যাস্ত" }, accent: "orange", credit: "S.H. Tanim", license: "CC BY 2.0", file: "Sunset!_Their_best_moment_together.jpg" },
  { slug: "tetulia", image: "/hero/tetulia.jpg", name: { en: "Tetulia", bn: "তেঁতুলিয়া" }, tag: { en: "Kanchenjunga from Bangladesh", bn: "বাংলাদেশ থেকে কাঞ্চনজঙ্ঘা" }, accent: "yellow", credit: "Sajjad hossain photography", license: "CC BY-SA 4.0", file: "Kanchenjunga_view_from_Bangladesh.jpg" },
  { slug: "sreemangal", image: "/hero/sreemangal.jpg", name: { en: "Sreemangal", bn: "শ্রীমঙ্গল" }, tag: { en: "The tea capital", bn: "চায়ের রাজধানী" }, accent: "green", credit: "Mar11", license: "CC BY-SA 4.0", file: "Sreemangal_tea_garden_2017-08-20.jpg" },
  { slug: "paharpur", image: "/hero/paharpur.jpg", name: { en: "Paharpur", bn: "পাহাড়পুর" }, tag: { en: "A 1,200 year old monastery", bn: "১২০০ বছরের পুরোনো বিহার" }, accent: "orange", credit: "Abdulmominbd", license: "CC BY-SA 4.0", file: "Paharpur_Buddhist_Bihar.jpg" },
  { slug: "sundarbans", image: "/hero/sundarbans.jpg", name: { en: "Sundarbans", bn: "সুন্দরবন" }, tag: { en: "Home of the Royal Bengal tiger", bn: "রয়েল বেঙ্গল টাইগারের আবাস" }, accent: "green", credit: "Shihabur Rahman", license: "CC BY-SA 4.0", file: "Save_the_sundarbans_20.jpg" },
];

export interface HeroReel {
  src: string;
  poster: string;
  slug: string;
  place: LocalizedText;
  credit: string;
  license: string;
  file: string;
}

export const HERO_REELS: HeroReel[] = [
  { src: "/hero/reel1.mp4", poster: "/hero/reel1.jpg", slug: "bandarban", place: { en: "Sukhiya Valley, Bandarban", bn: "সুখিয়া ভ্যালি, বান্দরবান" }, credit: "Tanvir Rahat", license: "CC BY-SA 4.0", file: "Sukhiya_Valley,_Lama_upazila,_Bandarban_district,_Bangladesh.webm" },
  { src: "/hero/reel2.mp4", poster: "/hero/reel2.jpg", slug: "bandarban", place: { en: "Morning fog, Bandarban", bn: "ভোরের কুয়াশা, বান্দরবান" }, credit: "Tanvir Rahat", license: "CC BY-SA 4.0", file: "Sukhiya_Valley,_Lama_upazila,_Bandarban_district,_Bangladesh_5.webm" },
];

export const commonsUrl = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_"))}`;
