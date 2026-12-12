# HIPANAW

A complete, responsive Bukidnon travel prototype built with Next.js App Router, TypeScript, Tailwind CSS, Inter, Manrope, and Lucide icons.

## Run locally

Requirements: Node.js 20.9+ and npm (the project was validated with Node 20.17).

```sh
npm install
npm run dev
```

Open **http://127.0.0.1:3000**. The partner dashboard is at **http://127.0.0.1:3000/partner**.

Partner subscriptions are previewed at **http://127.0.0.1:3000/partner/plans** or under **Partner dashboard → Plans**. Compare Free with the proposed **PHP 799/month Partner Plus**, confirm a demo upgrade, or switch back to Free. The selection persists in this browser and resets with demo data. No charges or renewals occur. Advanced Plus tools are explicitly marked as planned; existing dashboard tools remain available on either plan and records are preserved when switching.

For a production preview:

```sh
npm run build
npm start
```

The lockfile pins the installed dependency versions. No environment variables, API keys, accounts, or paid services are required. Once installed, fonts, illustrations, and stock placeholders are served locally.

## GitHub Pages preview

The [GitHub Pages workflow](.github/workflows/deploy-pages.yml) publishes the prototype to [yosores04.github.io/Hipanaw](https://yosores04.github.io/Hipanaw/) on pushes to `main`. Set the repository's Pages source to **GitHub Actions** to enable deployment. The workflow gets the URL path from GitHub Pages and builds the static files into `out/`.

## Try the complete journey

1. Open Explore and choose Communal Ranch.
2. Select **Add to my trip** and browse the nearby stay suggestions.
3. Add Pinehaven Mountain Cabin, Toyota Fortuner, and a highland experience.
4. Open Trip Planner; set dates and traveler preferences, add stops, change times, reorder, and save.
5. Continue to booking, review the itemized prices, enter fictional traveler details, and choose a simulated GCash, Maya, or card payment.
6. Confirm the demo booking and open My Trips. Expand the itinerary, start/complete a demo trip, or cancel an upcoming booking.
7. Open Partner Dashboard to try sample reservations, create/edit listings, toggle calendar dates, write a local demo reply, and explore analytics.

Also included: universal search, location/category/price/capacity/amenity/rating filters, favorites, an interactive schematic map, review forms with optional local image attachments, notification center, profile/settings, About, Help, Contact, Trust & Safety, cancellation, terms, and privacy pages.

## Demo boundaries

- **No real bookings, payments, authentication, live inventory, or messages.** Payment choices never request card numbers or wallet credentials.
- Records persist in this browser's `localStorage`; they do not sync across devices. Use fictional information. Profile → Security → Reset demo data clears both traveler and partner records.
- Catalog records, provider identities, rates, ratings, reviews, partner metrics, and verification badges are illustrative. Partner listing edits remain in the partner workspace; they do not publish to the traveler catalog.
- Map pins and travel times are schematic estimates. The map is a replaceable UI component with no paid API dependency.
- Stay and vehicle rates cover the selected number of nights/days; experience rates multiply by traveler count. A 5% demo service fee is itemized. Destination entry fees appear in the trip budget but are excluded from checkout.
- Trips can span 2–14 calendar days with 1–12 travelers. Recommendations use interests, preferred activity categories, budget, and trip length; this is deterministic sample logic, not an AI service or route optimizer.
- Saved plans are browser-local. The current itinerary is editable; confirmed bookings retain an independent copy.
- Production launch would require real data, provider onboarding/verification, account and access controls, server persistence, operational support, policy review, and actual inventory/payment integrations.

## Structure

```text
app/                    Routes, metadata, global design system styles
components/             Shared UI, navigation, local store, schematic map
features/               Home, catalog, details, planner, checkout, account, partner, information
data/catalog.ts         Replaceable mock records and image paths
lib/types.ts            Domain types
lib/travel.ts           Pricing, dates, search, itinerary generation/reordering
lib/persistence.ts      Stored-data validation
public/images/          Local illustrative assets and provenance
tests/                  Domain regression tests and browser journeys
docs/superpowers/       Design and implementation notes
```

## Verification

```sh
npm test
npm run typecheck
npm run build
npm run test:e2e
```

Browser tests use the installed **Microsoft Edge** browser through Playwright and start/reuse the local development server. To use Playwright Chromium elsewhere, run `npx playwright install chromium` and remove `channel: 'msedge'` from `playwright.config.ts`.

Tests cover price units and fees, invalid dates, filtering, itinerary ordering, date shortening, malformed storage, favorites, partner editing, calendar changes, demo messages, hydrated profile details, complete checkout/cancellation, and desktop/mobile route overflow. Screenshots and failure traces are test artifacts; they are not application assets.

## Placeholder imagery

All imagery is illustrative and easily replaced via `data/catalog.ts`. The included images do **not** establish what a named destination, property, or vehicle actually looks like. Existing original landscape/camping illustrations were created using the built-in image generation tool before the instruction to continue with placeholders; no further generation is required. Full prompts are recorded in `public/images/hero-provenance.txt` and `public/images/camping-provenance.txt`. Downloaded stock source URLs are recorded in `public/images/stock-provenance.txt`.

Replace placeholders with reviewed, authorized destination/provider materials before commercial use. The HIPANAW icon is a small code-native mountain mark in `app/icon.svg`.
