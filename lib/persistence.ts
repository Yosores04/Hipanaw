// Reject malformed local demo data before it can reach UI array and string operations.
type RecordValue = Record<string, unknown>;
const object = (v: unknown): v is RecordValue => !!v && typeof v === 'object' && !Array.isArray(v);
const strings = (v: unknown) => Array.isArray(v) && v.every((x) => typeof x === 'string');
const number = (v: unknown) => typeof v === 'number' && Number.isFinite(v);
const config = (v: unknown) =>
  object(v) &&
  ['name', 'start', 'end', 'origin'].every((k) => typeof v[k] === 'string') &&
  number(v.travelers) &&
  number(v.budget) &&
  strings(v.interests) &&
  strings(v.activities);
const item = (v: unknown) =>
  object(v) &&
  typeof v.id === 'string' &&
  typeof v.listingId === 'string' &&
  typeof v.time === 'string' &&
  number(v.day) &&
  Number(v.day) >= 1;
const trip = (v: unknown) =>
  object(v) &&
  config(v.config) &&
  Array.isArray(v.items) &&
  v.items.every(item) &&
  typeof v.saved === 'boolean';
export function validStoredState(v: unknown): boolean {
  if (!object(v) || !strings(v.favorites) || !trip(v.trip) || !Array.isArray(v.bookings))
    return false;
  if (v.partnerPlan !== undefined && v.partnerPlan !== 'free' && v.partnerPlan !== 'plus')
    return false;
  if (
    !v.bookings.every(
      (b) =>
        object(b) &&
        trip(b.trip) &&
        ['id', 'created', 'status', 'payment', 'traveler', 'email'].every(
          (k) => typeof b[k] === 'string'
        ) &&
        number(b.total)
    )
  )
    return false;
  if (
    v.profile !== undefined &&
    (!object(v.profile) ||
      !['name', 'email', 'phone', 'location', 'bio', 'currency', 'language'].every(
        (k) => typeof (v.profile as RecordValue)[k] === 'string'
      ) ||
      !['emailNotifications', 'tripReminders'].every(
        (k) => typeof (v.profile as RecordValue)[k] === 'boolean'
      ))
  )
    return false;
  if (
    v.reviews !== undefined &&
    (!Array.isArray(v.reviews) ||
      !v.reviews.every(
        (r) =>
          object(r) &&
          ['id', 'listingId', 'name', 'text', 'date'].every((k) => typeof r[k] === 'string') &&
          number(r.rating) &&
          (r.photo === undefined || typeof r.photo === 'string')
      ))
  )
    return false;
  if (
    v.partnerListings !== undefined &&
    (!Array.isArray(v.partnerListings) ||
      !v.partnerListings.every(
        (l) =>
          object(l) &&
          [
            'id',
            'kind',
            'name',
            'location',
            'description',
            'amenities',
            'transmission',
            'schedule',
            'requirements',
            'image',
          ].every((k) => typeof l[k] === 'string') &&
          number(l.price) &&
          number(l.capacity) &&
          typeof l.available === 'boolean'
      ))
  )
    return false;
  if (v.readNotifications !== undefined && !strings(v.readNotifications)) return false;
  if (
    v.partnerClosedDays !== undefined &&
    (!Array.isArray(v.partnerClosedDays) || !v.partnerClosedDays.every(number))
  )
    return false;
  if (
    v.messages !== undefined &&
    (!Array.isArray(v.messages) ||
      !v.messages.every((m) => object(m) && typeof m.id === 'string' && typeof m.text === 'string'))
  )
    return false;
  return true;
}
