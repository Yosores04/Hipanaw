'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  MapPin,
  Share2,
  Heart,
  Grid2X2,
  ShieldCheck,
  Star,
  UsersRound,
  Clock,
  Mountain,
  Check,
  Wifi,
  CarFront,
  Coffee,
  ArrowRight,
  Plus,
  MessageCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Camera,
} from 'lucide-react';
import type { Listing } from '@/lib/types';
import { catalog, kindLabel, kindRoute, photos } from '@/data/catalog';
import { dateCount, money, validateTrip } from '@/lib/travel';
import { useStore } from '@/components/store';
import {
  Photo,
  Button,
  Rating,
  Badge,
  Field,
  Breadcrumbs,
  SectionHeading,
  ListingCard,
  Modal,
  CheckLine,
  DemoNote,
} from '@/components/ui';
import { DiscoveryMap } from '@/components/discovery-map';

export function Detail({ listing: l }: { listing: Listing }) {
  const router = useRouter();
  const { state, addItem, setConfig, toggleFavorite, notify, addReview } = useStore();
  const [gallery, setGallery] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [stars, setStars] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewPhoto, setReviewPhoto] = useState('');
  const [error, setError] = useState('');
  const images = [
    l.image,
    ...(l.gallery || [
      l.kind === 'vehicle' ? photos.suv : photos.hills,
      l.kind === 'stay' ? photos.room : photos.forest,
    ]),
  ];
  const nights = Math.max(1, dateCount(state.trip.config.start, state.trip.config.end) || 1);
  const quantity = l.kind === 'stay' || l.kind === 'vehicle' ? nights : state.trip.config.travelers;
  const total = l.price * quantity;
  const fee = l.kind === 'destination' ? 0 : Math.round(total * 0.05);
  const added = state.trip.items.some((x) => x.listingId === l.id);
  const saved = state.favorites.includes(l.id);
  const related = catalog
    .filter((x) =>
      l.kind === 'destination' ? x.kind === 'stay' : x.kind === l.kind && x.id !== l.id
    )
    .sort(
      (a, b) => Number(b.location.includes(l.location)) - Number(a.location.includes(l.location))
    )
    .slice(0, 3);
  const reviews = state.reviews.filter((x) => x.listingId === l.id);
  function add(book = false) {
    const err = validateTrip(state.trip.config);
    if (err) {
      setError(err);
      return;
    }
    if (l.kind !== 'destination' && state.trip.config.travelers > l.capacity) {
      setError(
        `This listing accommodates up to ${l.capacity} travelers. Please adjust your group size.`
      );
      return;
    }
    setError('');
    if (!added) addItem(l.id);
    if (book) router.push('/checkout');
  }
  const booking = (
    <>
      <div className="booking-price">
        <strong>{l.price ? money(l.price) : 'Free entry'}</strong>
        {l.price > 0 && <span>/ {l.unit}</span>}
        <Rating value={l.rating} count={l.reviews} />
      </div>
      <div className="booking-fields">
        <div className="form-grid">
          <Field label={l.kind === 'vehicle' ? 'Pickup date' : 'Arrival date'}>
            <input
              type="date"
              value={state.trip.config.start}
              onChange={(e) => setConfig({ ...state.trip.config, start: e.target.value })}
            />
          </Field>
          <Field label={l.kind === 'vehicle' ? 'Return date' : 'Departure date'}>
            <input
              type="date"
              min={state.trip.config.start}
              value={state.trip.config.end}
              onChange={(e) => setConfig({ ...state.trip.config, end: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Travelers">
          <select
            value={state.trip.config.travelers}
            onChange={(e) => setConfig({ ...state.trip.config, travelers: Number(e.target.value) })}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1} {i === 0 ? 'traveler' : 'travelers'}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="booking-availability">
        <span />
        Available in this demo
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <Button
        onClick={() => add()}
        className="full-width"
        variant={added ? 'secondary' : 'primary'}
      >
        {added ? (
          <>
            <Check size={17} />
            Added to your trip
          </>
        ) : (
          <>
            <Plus size={17} />
            Add to my trip
          </>
        )}
      </Button>
      {l.kind !== 'destination' && (
        <Button onClick={() => add(true)} variant="secondary" className="full-width">
          Book this {kindLabel[l.kind].toLowerCase()}
          <ArrowRight size={16} />
        </Button>
      )}
      {added && (
        <Link href="/planner" className="booking-planner-link">
          View your trip
          <ArrowRight size={14} />
        </Link>
      )}
      <span className="subtle-note centered">
        {l.kind === 'destination'
          ? 'Plan a stop. Entry fees are paid locally.'
          : 'No charge. This is a simulated booking.'}
      </span>
      <div className="divider" />
      <div className="price-row">
        <span>
          {money(l.price)} × {quantity}{' '}
          {l.kind === 'stay' ? 'nights' : l.kind === 'vehicle' ? 'days' : 'travelers'}
        </span>
        <span>{money(total)}</span>
      </div>
      {l.kind !== 'destination' && (
        <div className="price-row">
          <span>Demo service fee (5%)</span>
          <span>{money(fee)}</span>
        </div>
      )}
      <div className="price-row total">
        <span>{l.kind === 'destination' ? 'Estimated entry' : 'Total'}</span>
        <strong>{money(total + fee)}</strong>
      </div>
      <div className="booking-assurance">
        <ShieldCheck size={16} />
        <span>Transparent prices. No hidden extras.</span>
      </div>
    </>
  );
  return (
    <div className="container detail-page">
      <Breadcrumbs
        items={[{ label: kindLabel[l.kind] + 's', href: kindRoute[l.kind] }, { label: l.name }]}
      />
      <div className="detail-heading">
        <div>
          <div className="detail-badges">
            <Badge soft>
              <ShieldCheck size={12} />{' '}
              {l.kind === 'vehicle' ? 'Verified Rental Partner' : `Verified ${kindLabel[l.kind]}`} ·
              Demo
            </Badge>
            <span>{l.category}</span>
          </div>
          <h1>{l.name}</h1>
          <div className="detail-meta">
            <Rating value={l.rating} count={l.reviews} />
            <a href="#reviews">Sample reviews</a>
            <span>
              <MapPin size={14} />
              {l.location}, Bukidnon
            </span>
          </div>
        </div>
        <div className="inline-actions">
          <button
            className="text-link"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(window.location.href);
                notify('Link copied.');
              } catch {
                notify('Copy this page’s address from your browser to share.');
              }
            }}
          >
            <Share2 size={15} />
            Share
          </button>
          <button className="text-link" onClick={() => toggleFavorite(l.id)}>
            <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
      <div className="detail-gallery">
        <button
          className="gallery-main"
          aria-label="Open photo gallery"
          onClick={() => {
            setImageIndex(0);
            setGallery(true);
          }}
        >
          <Photo src={images[0]} alt={l.name} priority />
        </button>
        {images.slice(1, 3).map((src, i) => (
          <button
            key={i}
            className="gallery-small"
            aria-label={`View photo ${i + 2}`}
            onClick={() => {
              setImageIndex(i + 1);
              setGallery(true);
            }}
          >
            <Photo src={src} alt={`Illustrative ${l.category.toLowerCase()} surroundings`} />
          </button>
        ))}
        <button className="gallery-all btn btn-light" onClick={() => setGallery(true)}>
          <Grid2X2 size={14} />
          View all photos
        </button>
        <span className="gallery-disclaimer">Illustrative photos · Demo listing</span>
      </div>
      <div className="detail-layout">
        <div className="detail-body">
          <div className="detail-summary">
            <div>
              <h2>
                {l.kind === 'stay'
                  ? 'Your own little highland hideaway.'
                  : l.kind === 'vehicle'
                    ? 'The freedom to explore your way.'
                    : l.kind === 'experience'
                      ? 'A different kind of good day.'
                      : 'A place to slow down and look around.'}
              </h2>
              <p>
                {l.kind === 'stay'
                  ? `Up to ${l.capacity} guests · Private space · Thoughtful local hosting`
                  : l.kind === 'vehicle'
                    ? `${l.capacity} seats · ${l.transmission} · ${l.duration}`
                    : `${l.duration} · ${l.difficulty || 'Go at your own pace'} · Local discovery`}
              </p>
            </div>
            <span className="host-avatar">{l.provider[0]}</span>
          </div>
          <p className="detail-description">{l.description}</p>
          <div className="detail-highlights">
            <div>
              <Mountain size={23} />
              <span>
                <strong>Made for the highlands</strong>
                <small>A memorable base for your Bukidnon story.</small>
              </span>
            </div>
            <div>
              <ShieldCheck size={23} />
              <span>
                <strong>A local connection</strong>
                <small>Hosted by {l.provider}.</small>
              </span>
            </div>
            <div>
              <CalendarDays size={23} />
              <span>
                <strong>Plan with a little flexibility</strong>
                <small>Read the sample cancellation policy before booking.</small>
              </span>
            </div>
          </div>
          <section className="detail-section">
            <h2>
              {l.kind === 'stay'
                ? 'A few comforts to come home to'
                : l.kind === 'vehicle'
                  ? 'Your ride, at a glance'
                  : 'What makes it special'}
            </h2>
            <div className="amenities-grid">
              {[
                ...l.tags,
                ...(l.kind === 'vehicle'
                  ? ['Fuel: return at pickup level', 'Valid license required']
                  : l.kind === 'stay'
                    ? ['Fresh linens', 'Local host recommendations']
                    : ['Local host', 'Small group experience']),
              ].map((x) => (
                <CheckLine key={x}>{x}</CheckLine>
              ))}
            </div>
          </section>
          {l.kind === 'stay' && (
            <section className="detail-section">
              <h2>Your space</h2>
              <div className="room-option">
                <Photo src={photos.room} alt="Illustrative guest room" />
                <div>
                  <Badge soft>Entire accommodation</Badge>
                  <h3>Private stay for up to {l.capacity}</h3>
                  <p>Fresh linens · Private bathroom · Check-in from 2 PM</p>
                  <strong>
                    {money(l.price)} <small>/ night</small>
                  </strong>
                </div>
                <Check size={20} />
              </div>
            </section>
          )}
          {l.kind === 'experience' && (
            <section className="detail-section">
              <h2>A little look at your day</h2>
              <div className="schedule-list">
                {[
                  [
                    '09:00',
                    'Meet your local guide',
                    'A quick hello, orientation, and a safety briefing.',
                  ],
                  [
                    '09:30',
                    'Let the adventure begin',
                    'Explore at a comfortable pace, with stops for stories and photos.',
                  ],
                  ['12:00', 'One last view', 'Share a few reflections before heading back.'],
                ].map(([time, title, desc]) => (
                  <div key={time}>
                    <time>{time}</time>
                    <span>
                      <strong>{title}</strong>
                      <p>{desc}</p>
                    </span>
                  </div>
                ))}
              </div>
              <div className="inclusion-grid">
                <div>
                  <h3>What’s included</h3>
                  <CheckLine>Local guide and briefing</CheckLine>
                  <CheckLine>Drinking water refill</CheckLine>
                  <CheckLine>Listed activity equipment</CheckLine>
                </div>
                <div>
                  <h3>What to bring</h3>
                  <CheckLine>Comfortable shoes and rain layer</CheckLine>
                  <CheckLine>Reusable water bottle</CheckLine>
                  <CheckLine>Personal snacks and sun protection</CheckLine>
                </div>
              </div>
            </section>
          )}
          <section className="detail-section">
            <h2>
              {l.kind === 'vehicle'
                ? 'Pickup location'
                : l.kind === 'experience'
                  ? 'Where we’ll meet'
                  : 'Find your way here'}
            </h2>
            <p className="section-body-copy">
              {l.location}, Bukidnon. Exact directions would be shared by the provider after a real
              reservation.
            </p>
            <DiscoveryMap listings={[l]} compact />
            <p className="small-caption map-caption">
              Illustrative location only. Travel conditions and access must be checked locally.
            </p>
          </section>
          <section className="detail-section">
            <div className="host-heading">
              <span className="host-avatar">{l.provider[0]}</span>
              <div>
                <h2>Meet {l.provider}</h2>
                <span className="small-caption">Local partner profile · Demonstration</span>
              </div>
            </div>
            <p className="section-body-copy">
              Thoughtful local hosting, a love for the highlands, and recommendations for the places
              between the landmarks. This is a fictional provider created for the HIPANAW prototype.
            </p>
            <Button href="/contact" variant="secondary">
              <MessageCircle size={15} />
              Contact information
            </Button>
          </section>
          <section className="detail-section" id="reviews">
            <div className="panel-heading">
              <h2>Good trips leave good stories.</h2>
              <Button variant="secondary" onClick={() => setReviewOpen(true)}>
                Write a review
              </Button>
            </div>
            <div className="review-score">
              <strong>{l.rating}</strong>
              <span>
                <Rating value={l.rating} />
                <small>
                  {l.reviews} sample reviews · {reviews.length} added locally
                </small>
              </span>
            </div>
            <div className="reviews-grid">
              {[
                ...reviews,
                ...[
                  {
                    id: 'demo-1',
                    name: 'Camille R.',
                    rating: 5,
                    text: 'The quiet mornings were the best part. A lovely addition to our highland weekend — we would happily make time for this again.',
                    date: '2026-09-14',
                  },
                  {
                    id: 'demo-2',
                    name: 'Miguel D.',
                    rating: 5,
                    text: 'Easy to fit into our trip, and the local recommendations made it even better. Give yourself extra time to enjoy the surroundings.',
                    date: '2026-08-29',
                  },
                ],
              ]
                .slice(0, 4)
                .map((r) => (
                  <article className="review" key={r.id}>
                    <div>
                      <span className="avatar">{r.name[0]}</span>
                      <span>
                        <strong>{r.name}</strong>
                        <small>
                          {new Date(r.date).toLocaleDateString('en-PH', {
                            month: 'long',
                            year: 'numeric',
                          })}{' '}
                          · Demo review
                        </small>
                      </span>
                      <Rating value={r.rating} />
                    </div>
                    <p>{r.text}</p>
                    {'photo' in r && r.photo && (
                      <Photo src={r.photo} alt="Review attachment" className="review-photo" />
                    )}
                  </article>
                ))}
            </div>
          </section>
          <section className="detail-section">
            <h2>Good to know before you go</h2>
            <div className="policy-grid">
              <div>
                <h3>{l.kind === 'vehicle' ? 'Rental rules' : 'A little preparation'}</h3>
                <p>
                  {l.kind === 'vehicle'
                    ? 'Valid driving license and ID required. Return with the same fuel level. No off-road driving. Deposit requirements must be confirmed with the provider.'
                    : l.kind === 'stay'
                      ? 'Sample check-in: 2:00 PM. Check-out: 11:00 AM. Quiet hours from 10:00 PM. Please respect the space and your neighbors.'
                      : 'Wear comfortable footwear, follow your guide, and check local weather and access conditions before departure.'}
                </p>
              </div>
              <div>
                <h3>Cancellation</h3>
                <p>
                  Demo bookings can be cancelled from My Trips. A real booking would show
                  provider-specific deadlines and refund terms before payment.
                </p>
                <Link href="/cancellation" className="text-link">
                  Read sample policy
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          </section>
          <DemoNote />
        </div>
        <aside className="booking-sidebar aside-sticky">
          <div className="panel">{booking}</div>
          <Link href="/safety" className="sidebar-safety">
            <ShieldCheck size={15} />
            Learn about trust & safety
          </Link>
        </aside>
      </div>
      <section className="section related-section">
        <SectionHeading
          title={
            l.kind === 'destination'
              ? 'Make a little more time for this place.'
              : 'A few more possibilities.'
          }
          description={
            l.kind === 'destination'
              ? 'Find a comfortable base for your next highland adventure.'
              : 'Keep exploring until you find your kind of perfect.'
          }
          href={l.kind === 'destination' ? '/stays' : kindRoute[l.kind]}
          linkLabel={l.kind === 'destination' ? 'Find nearby stays' : 'View all'}
        />
        <div className="card-grid">
          {related.map((x) => (
            <ListingCard key={x.id} listing={x} />
          ))}
        </div>
      </section>
      <div className="mobile-booking-bar">
        <div>
          <strong>{l.price ? money(l.price) : 'Free entry'}</strong>
          <small> / {l.unit}</small>
        </div>
        <Button onClick={() => add()}>
          {added ? 'Added to trip' : 'Add to my trip'}
          {added ? <Check size={15} /> : <Plus size={15} />}
        </Button>
      </div>
      <Modal
        open={gallery}
        onClose={() => setGallery(false)}
        title={`${l.name} · Photo ${imageIndex + 1} of ${images.length}`}
        wide
      >
        <div className="gallery-viewer">
          <Photo
            src={images[imageIndex]}
            alt={`Illustrative image ${imageIndex + 1} of ${l.name}`}
          />
          <div className="gallery-controls">
            <Button
              variant="secondary"
              onClick={() => setImageIndex((imageIndex - 1 + images.length) % images.length)}
            >
              <ChevronLeft size={17} />
              Previous
            </Button>
            <span className="small-caption">Illustrative placeholder imagery</span>
            <Button
              variant="secondary"
              onClick={() => setImageIndex((imageIndex + 1) % images.length)}
            >
              Next
              <ChevronRight size={17} />
            </Button>
          </div>
        </div>
      </Modal>
      <Modal open={reviewOpen} onClose={() => setReviewOpen(false)} title="Tell your travel story">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reviewText.trim()) return;
            addReview({
              id: crypto.randomUUID(),
              listingId: l.id,
              name: state.profile.name,
              rating: stars,
              text: reviewText,
              date: new Date().toISOString(),
              photo: reviewPhoto || undefined,
            });
            setReviewOpen(false);
            setReviewText('');
            setReviewPhoto('');
          }}
        >
          <p className="section-body-copy">Your review is saved in this browser as demo content.</p>
          <div className="star-input" role="group" aria-label="Review rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                type="button"
                key={n}
                aria-label={`${n} star${n > 1 ? 's' : ''}`}
                aria-pressed={stars === n}
                onClick={() => setStars(n)}
              >
                <Star size={29} fill={n <= stars ? 'currentColor' : 'none'} />
              </button>
            ))}
          </div>
          <Field label="Your experience">
            <textarea
              required
              minLength={10}
              maxLength={800}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="What made this stop memorable?"
            />
          </Field>
          <Field label="Add a photo (optional, up to 1 MB)">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > 1048576) {
                  notify('Choose an image smaller than 1 MB.');
                  e.target.value = '';
                  return;
                }
                const reader = new FileReader();
                reader.onload = () => setReviewPhoto(String(reader.result));
                reader.readAsDataURL(file);
              }}
            />
          </Field>
          <Button type="submit" className="full-width review-submit">
            Post demo review
          </Button>
        </form>
      </Modal>
    </div>
  );
}
