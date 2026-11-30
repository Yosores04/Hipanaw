import { catalog } from '../data/catalog';
import type { Listing, Trip, TripConfig, TripItem } from './types';

export const money = (value: number) =>
  new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
  }).format(value);
export function dateCount(start: string, end: string) {
  return Math.round((Date.parse(end + 'T00:00:00Z') - Date.parse(start + 'T00:00:00Z')) / 86400000);
}
export function dateLabel(value: string) {
  return value
    ? new Date(value + 'T12:00:00').toLocaleDateString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Choose a date';
}
export function defaultConfig(): TripConfig {
  const start = new Date();
  start.setDate(start.getDate() + 14);
  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  const iso = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return {
    name: 'My Bukidnon escape',
    start: iso(start),
    end: iso(end),
    travelers: 2,
    origin: 'Cagayan de Oro',
    budget: 20000,
    interests: ['Nature', 'Adventure'],
    activities: ['Sightseeing'],
  };
}
export function validateTrip(config: TripConfig): string {
  const nights = dateCount(config.start, config.end);
  if (!config.start || !config.end || !Number.isFinite(nights)) return 'Choose valid travel dates.';
  if (
    ![config.start, config.end].every(
      (x) =>
        /^\d{4}-\d{2}-\d{2}$/.test(x) && new Date(x + 'T00:00:00Z').toISOString().slice(0, 10) === x
    )
  )
    return 'Choose valid calendar dates.';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (new Date(config.start + 'T00:00:00') < today)
    return 'Choose an arrival date today or in the future.';
  if (nights < 1) return 'Your return date must be after your arrival date.';
  if (nights > 13) return 'Plan a trip of up to 14 days for this demo.';
  if (!Number.isInteger(config.travelers) || config.travelers < 1 || config.travelers > 12)
    return 'Choose between 1 and 12 travelers.';
  if (!Number.isFinite(config.budget) || config.budget < 500)
    return 'Set a budget of at least ₱500.';
  if (!config.name.trim()) return 'Give your trip a name.';
  return '';
}
export function tripPrice(trip: Trip) {
  const nights = Math.max(1, dateCount(trip.config.start, trip.config.end) || 1);
  const lines = trip.items.flatMap((item) => {
    const listing = catalog.find((x) => x.id === item.listingId);
    if (!listing) return [];
    const quantity =
      listing.kind === 'stay' || listing.kind === 'vehicle' ? nights : trip.config.travelers;
    return [{ ...item, listing, quantity, amount: listing.price * quantity }];
  });
  const subtotal = lines
    .filter((x) => x.listing.kind !== 'destination')
    .reduce((sum, x) => sum + x.amount, 0);
  const entryFees = lines
    .filter((x) => x.listing.kind === 'destination')
    .reduce((sum, x) => sum + x.amount, 0);
  const fee = Math.round(subtotal * 0.05);
  return {
    lines,
    subtotal,
    fee,
    total: subtotal + fee,
    entryFees,
    estimate: subtotal + fee + entryFees,
    nights,
  };
}
export type Filters = {
  query?: string;
  kind?: string;
  category?: string;
  location?: string;
  maxPrice?: number;
  capacity?: number;
  rating?: number;
  amenity?: string;
  transmission?: string;
  available?: boolean;
};
export function filterListings(listings: Listing[], f: Filters) {
  const query = (f.query || '').trim().toLowerCase();
  const vocabulary = {
    destination: 'places attractions destinations',
    stay: 'stays accommodation lodging',
    vehicle: 'vehicles car cars rental rentals transport',
    experience: 'experiences activity activities tour tours',
  };
  return listings.filter(
    (x) =>
      (!f.kind || f.kind === 'all' || x.kind === f.kind) &&
      (!query ||
        query
          .split(/\s+/)
          .every((word) =>
            `${x.name} ${x.location} ${x.category} ${x.tags.join(' ')} ${x.kind} ${vocabulary[x.kind]}`
              .toLowerCase()
              .includes(word)
          )) &&
      (!f.category ||
        f.category === 'All' ||
        x.category === f.category ||
        x.tags.includes(f.category)) &&
      (!f.location || x.location.includes(f.location)) &&
      (f.maxPrice === undefined || x.price <= f.maxPrice) &&
      (!f.capacity || x.capacity >= f.capacity) &&
      (!f.rating || x.rating >= f.rating) &&
      (!f.amenity || x.tags.includes(f.amenity)) &&
      (!f.transmission || x.transmission === f.transmission) &&
      (!f.available || x.available)
  );
}
export function moveItem(items: TripItem[], id: string, direction: number) {
  const copy = [...items];
  const index = copy.findIndex((x) => x.id === id);
  if (index < 0) return items;
  const indices = copy.flatMap((item, i) => (item.day === copy[index].day ? [i] : []));
  const target = indices[indices.indexOf(index) + direction];
  if (target === undefined) return items;
  [copy[index], copy[target]] = [copy[target], copy[index]];
  const times = items
    .filter((x) => x.day === copy[index].day)
    .map((x) => x.time)
    .sort();
  let n = 0;
  return copy.map((x) => (x.day === copy[index].day ? { ...x, time: times[n++] } : x));
}
export function updateTripConfig(trip: Trip, config: TripConfig): Trip {
  const nights = dateCount(config.start, config.end);
  return {
    ...trip,
    config,
    saved: false,
    items:
      Number.isFinite(nights) && nights >= 1 && nights <= 13
        ? trip.items.map((x) => ({ ...x, day: Math.min(x.day, nights + 1) }))
        : trip.items,
  };
}
export function generateItinerary(config: TripConfig): TripItem[] {
  const days = Math.min(14, Math.max(2, dateCount(config.start, config.end) + 1));
  const scored = catalog
    .filter((x) => x.kind === 'destination' || x.kind === 'experience')
    .map((x) => ({
      listing: x,
      score:
        x.tags.filter((t) => config.interests.includes(t)).length +
        (config.activities.some((t) => x.category.toLowerCase().includes(t.toLowerCase())) ? 2 : 0),
    }))
    .sort((a, b) => b.score - a.score || a.listing.price - b.listing.price);
  let spent = 0;
  const selected = scored
    .filter(({ listing }) => {
      const cost = listing.price * config.travelers;
      if (spent + cost > config.budget * 0.7) return false;
      spent += cost;
      return true;
    })
    .slice(0, Math.min(days * 2, 8));
  return selected.map(({ listing }, i) => ({
    id: `plan-${listing.id}`,
    listingId: listing.id,
    day: Math.min(days, Math.floor(i / 2) + 1),
    time: i % 2 === 0 ? '09:00' : '14:00',
  }));
}
