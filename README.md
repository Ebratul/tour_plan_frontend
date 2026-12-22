# TourPlan BD · Frontend

Next.js 16 web app for TourPlan BD: plan and book trips anywhere in Bangladesh (bus, hotel, restaurant and homemade food, local shops) plus vendor dashboards and a full admin panel.

## Run

```bash
cp .env.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
npm install
npm run dev                  # http://localhost:3000
```

Needs the backend (`tour_plan_backend`) running. The chat assistant also needs `tour_plan_rag_agent`.

## Pages

| Route | What it does |
|---|---|
| `/` | Full-screen hero slideshow of Bangladesh places with a travel video, trip planner form, featured places, best value hotels, food cooked today |
| `/plan`, `/trips/[id]` | Trip planner: buses, value-ranked hotels, day-by-day itinerary, budget, return bus |
| `/map` | Bangladesh district map: Visited / Planned / Wishlist |
| `/shops`, `/shops/[slug]` | Local shops and products, one-shop bag |
| `/destinations`, `/destinations/[slug]` | Sights, famous foods and where to eat them, map, nearby hotels and food |
| `/bus` | Search, live seat map, booking, return trip, PNR lookup |
| `/hotels`, `/hotels/[slug]` | Filters, value ranking, gallery, rooms, availability and booking |
| `/food`, `/food/kitchens/[slug]`, `/food/restaurants/[slug]` | Homemade dishes of the day, restaurant menus, one-vendor cart |
| `/assistant` | Full page AI chat (also a floating widget on every page). Bookings show a Confirm card; nothing is booked until you press it |
| `/account` | Tickets, stays and orders with cancel |
| `/dashboard/*` | Vendor tools (hotel, restaurant, home cook, bus operator) |
| `/admin/*` | Overview, CRUD for every module, approve/block, settings (AI model, keys, embedding, chunk size), logs, audit trail |

## Design

- Hero photos and the travel video are from Wikimedia Commons (CC BY / CC BY-SA); each slide links to its author and licence, see `src/features/home/hero-slides.ts`. District map boundaries are from geoBoundaries (CC BY 3.0 IGO).
- Place accents: green (hills, tea, forest), blue (sea, rivers), orange (sunsets, heritage), yellow (fields, sunrise).

- Manrope + Hind Siliguri, Phosphor icons, one colour per category (bus violet, stay teal, food orange, homemade pink, places blue, plan green).
- Light and dark themes (`next-themes`), EN ⇄ বাং toggle stored in the `tp_locale` cookie. Every string is in `src/lib/i18n/dictionary.ts`.
- Equal card gaps (16 px mobile, 24 px desktop), soft shadows, skeletons, empty states and a confirm dialog that names the item before any delete.
- Client errors are reported to `POST /logs/client` and show up in Admin › Logs.

## Structure

```
src/app/            routes (App Router)
src/components/     ui primitives, layout (navbar, toggles), shared cards, chat, map
src/features/       page logic per area (home, bus, hotels, food, account, admin, manage)
src/features/manage config driven CRUD used by both admin and vendor dashboards
src/lib/            api client, auth, i18n, types, utils
```
