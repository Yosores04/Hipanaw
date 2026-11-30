import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dateCount,
  validateTrip,
  tripPrice,
  filterListings,
  moveItem,
  generateItinerary,
  updateTripConfig,
  defaultConfig,
} from '../lib/travel';
import { validStoredState } from '../lib/persistence';
import { catalog } from '../data/catalog';
import type { Trip } from '../lib/types';

test('stored partner plans support older sessions and reject invalid memberships', () => {
  const saved = {
    favorites: [],
    trip: { config: defaultConfig(), items: [], saved: false },
    bookings: [],
  };
  assert.equal(validStoredState(saved), true);
  for (const partnerPlan of ['free', 'plus']) {
    assert.equal(validStoredState({ ...saved, partnerPlan }), true);
  }
  for (const partnerPlan of ['enterprise', null, {}, 799]) {
    assert.equal(validStoredState({ ...saved, partnerPlan }), false);
  }
});

const config = {
  ...defaultConfig(),
  name: 'Weekend',
  travelers: 2,
  origin: 'Cagayan de Oro',
  budget: 20000,
  interests: ['Nature'],
  activities: ['Sightseeing'],
};
test('nights respect calendar boundaries', () => {
  assert.equal(dateCount('2026-11-06', '2026-11-08'), 2);
  assert.equal(dateCount('2026-12-31', '2027-01-02'), 2);
});
test('invalid dates and traveler counts cannot be checked out', () => {
  assert.ok(validateTrip({ ...config, end: config.start }));
  assert.ok(validateTrip({ ...config, travelers: 0 }));
  assert.ok(validateTrip({ ...config, start: '' }));
  assert.equal(validateTrip(config), '');
});
test('stay and vehicle use duration, experiences use traveler count, fees shown once', () => {
  const stay = catalog.find((x) => x.kind === 'stay')!;
  const car = catalog.find((x) => x.kind === 'vehicle')!;
  const activity = catalog.find((x) => x.kind === 'experience')!;
  const trip: Trip = {
    config,
    saved: false,
    items: [stay, car, activity].map((l, i) => ({
      id: String(i),
      listingId: l.id,
      day: 1,
      time: '09:00',
    })),
  };
  const price = tripPrice(trip);
  const subtotal = stay.price * 2 + car.price * 2 + activity.price * 2;
  assert.equal(price.subtotal, subtotal);
  assert.equal(price.fee, Math.round(subtotal * 0.05));
  assert.equal(price.total, price.subtotal + price.fee);
});
test('filters combine search, kind and budget', () => {
  const matches = filterListings(catalog, { query: 'Valencia', kind: 'stay', maxPrice: 5000 });
  assert.ok(matches.length > 0);
  assert.ok(matches.every((x) => x.kind === 'stay' && x.price <= 5000));
  assert.ok(matches.every((x) => x.location.includes('Valencia')));
  assert.deepEqual(filterListings(catalog, { query: 'zznonexistent' }), []);
  assert.ok(filterListings(catalog, { query: 'SUV rentals' }).some((x) => x.id === 'fortuner'));
});
test('reordering preserves every item and respects boundaries', () => {
  const items = ['a', 'b', 'c'].map((id) => ({ id, listingId: id, day: 1, time: '09:00' }));
  assert.deepEqual(
    moveItem(items, 'b', -1).map((x) => x.id),
    ['b', 'a', 'c']
  );
  assert.deepEqual(moveItem(items, 'a', -1), items);
});
test('recommendations stay inside travel dates and include selected interests', () => {
  const items = generateItinerary(config);
  assert.ok(items.length >= 3);
  assert.ok(items.every((x) => x.day >= 1 && x.day <= 3));
  assert.ok(items.some((x) => catalog.find((l) => l.id === x.listingId)?.tags.includes('Nature')));
});
test('reordering finds the previous stop on the same day even when days are interleaved', () => {
  const items = [
    { id: 'a', listingId: 'a', day: 1, time: '09:00' },
    { id: 'b', listingId: 'b', day: 2, time: '09:00' },
    { id: 'c', listingId: 'c', day: 1, time: '14:00' },
  ];
  assert.deepEqual(
    moveItem(items, 'c', -1)
      .filter((x) => x.day === 1)
      .map((x) => x.id),
    ['c', 'a']
  );
});
test('rejects past and nonexistent calendar dates', () => {
  assert.ok(validateTrip({ ...config, start: '2020-01-01', end: '2020-01-03' }));
  assert.ok(validateTrip({ ...config, start: '2027-02-30', end: '2027-03-04' }));
});
test('shortening dates keeps every priced stop visible within the trip', () => {
  const trip: Trip = {
    config,
    items: [{ id: 'last', listingId: 'ridge-trek', day: 3, time: '09:00' }],
    saved: true,
  };
  const nextDay = new Date(config.start + 'T00:00:00Z');
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  const updated = updateTripConfig(trip, { ...config, end: nextDay.toISOString().slice(0, 10) });
  assert.equal(updated.items[0].day, 2);
  assert.equal(updated.items.length, trip.items.length);
  assert.equal(updated.saved, false);
});
test('malformed persisted arrays and incomplete trip preferences are rejected', () => {
  const data = {
    favorites: [],
    trip: { config, items: [], saved: false },
    bookings: [],
    reviews: [],
    partnerListings: [],
  };
  assert.equal(validStoredState(data), true);
  assert.equal(validStoredState({ ...data, reviews: null }), false);
  assert.equal(validStoredState({ ...data, partnerListings: null }), false);
  assert.equal(
    validStoredState({ ...data, trip: { ...data.trip, config: { start: config.start } } }),
    false
  );
});
