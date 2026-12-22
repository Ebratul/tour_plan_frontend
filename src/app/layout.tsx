import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Hind_Siliguri, Manrope } from "next/font/google";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ChatWidget } from "@/components/chat/chat-widget";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const hind = Hind_Siliguri({ subsets: ["bengali"], weight: ["400", "500", "600", "700"], variable: "--font-hind", display: "swap" });

export const metadata: Metadata = {
  title: { default: "TourPlan BD · Plan and book your Cox's Bazar trip", template: "%s · TourPlan BD" },
  description: "Book the bus, a hotel that fits your budget, restaurant and homemade food in Cox's Bazar and across Bangladesh.",
  openGraph: { title: "TourPlan BD", description: "Your whole trip to Cox's Bazar in one place", type: "website" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f5f1" },
    { media: "(prefers-color-scheme: dark)", color: "#131209" },
  ],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const store = await cookies();
  const locale = store.get("tp_locale")?.value === "bn" ? "bn" : "en";
  return (
    <html lang={locale} suppressHydrationWarning className={`${manrope.variable} ${hind.variable}`}>
      <body className="min-h-dvh">
        <Providers locale={locale}>
          <Navbar />
          <main id="main" className="min-h-[70vh]">
            {children}
          </main>
          <Footer />
          <ChatWidget />
        </Providers>
      </body>
    </html>
  );
}
