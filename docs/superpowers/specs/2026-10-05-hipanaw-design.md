# HIPANAW prototype design

The supplied 36-section brief is the product specification. The workspace was empty on inspection; no existing code or assets need preservation. Build locally using Next.js, TypeScript, Tailwind and Lucide. No production accounts, payments, or live availability are implied.

## Experience

An editorial travel homepage uses an original highland landscape, forest green brand accents, warm-white surfaces, Manrope headings and Inter UI. A mountain/trail wordmark and contour motifs provide identity. Desktop has primary navigation and utility controls; mobile has a compact header and bottom navigation. Discovery, marketplace grids, detail galleries, a day-by-day planner, checkout, and dashboards share components while varying layouts.

## Product boundaries

- Catalog: destination, stay, vehicle, experience records, filters, search and an explicitly schematic interactive map.
- Trip: configurable dates, travelers, starting point, budget and interests; deterministic sample itinerary; add/remove/reorder; budget calculation; save in this browser.
- Booking: options, review, traveler details, simulated payment selection, confirmation and trip history. No card/account credentials collected.
- Personal: saved items, notification center, editable profile/preferences, trip status and review submission, all local.
- Partner: overview, bookings, editable listings, availability calendar, reviews, demo messages, analytics and profile. Changes persist locally.
- Information: about, trust, help, cancellation, contact, terms and privacy clearly describe prototype behavior.

## Architecture and state

App Router with reusable client feature surfaces and static catalog detail routes. Catalog content lives in data/, domain types and pure calculations in lib/, shared UI in components/, workflows in features/. A versioned localStorage context persists demo trips, favorites, profile, partner listings and reviews. Guard corrupt/unavailable storage and show useful notices. No backend or paid services.

## Quality gates

Unit-test pricing, date validation, search/filter semantics and itinerary ordering. Browser-test discovery → detail → add stay/vehicle/activity → itinerary → checkout → confirmation → My Trips, persistence, partner editing, mobile overflow and keyboard dialogs. Run TypeScript and production build. Self-host fonts and imagery when possible; respect reduced motion, focus and semantic labels.
