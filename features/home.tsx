'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  CalendarDays,
  UsersRound,
  Search,
  BedDouble,
  CarFront,
  Mountain,
  Compass,
  ShieldCheck,
  SlidersHorizontal,
  Route,
  Heart,
  Check,
  Sparkles,
  MoveUpRight,
} from 'lucide-react';
import { Button, Photo, SectionHeading, ListingCard, TrailArt } from '@/components/ui';
import { useStore } from '@/components/store';
import { catalog, photos } from '@/data/catalog';
const categories = [
  {
    label: 'Stays',
    icon: BedDouble,
    href: '/stays',
    description: 'Find your home in the highlands.',
  },
  {
    label: 'Vehicle rentals',
    icon: CarFront,
    href: '/vehicles',
    description: 'Your road. Your own pace.',
  },
  {
    label: 'Attractions',
    icon: Mountain,
    href: '/explore',
    description: 'Go where curiosity takes you.',
  },
  {
    label: 'Experiences',
    icon: Compass,
    href: '/experiences',
    description: 'Make a story worth telling.',
  },
];
export function Home() {
  const router = useRouter();
  const { state, setConfig } = useStore();
  const [tab, setTab] = useState('Stays');
  const [destination, setDestination] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [guests, setGuests] = useState('2');
  const [filter, setFilter] = useState('All');
  const places = catalog
    .filter(
      (x) =>
        x.kind === 'destination' &&
        (filter === 'All' || x.category === filter || x.tags.includes(filter))
    )
    .slice(0, 3);
  function search(e: React.FormEvent) {
    e.preventDefault();
    if (start && end && end <= start) {
      return;
    }
    setConfig({
      ...state.trip.config,
      ...(start && end ? { start, end } : {}),
      travelers: Number(guests),
    });
    const route = categories.find((x) => x.label === tab)?.href || '/explore';
    router.push(`${route}?q=${encodeURIComponent(destination)}`);
  }
  return (
    <>
      <section className="hero">
        <Photo
          src={photos.hills}
          alt="Morning light falling across lush, rolling Bukidnon-inspired highlands"
          className="hero-image"
          priority
        />
        <div className="hero-shade" />
        <div className="container hero-content">
          <div className="hero-eyebrow">
            <span /> THE HIGHLANDS ARE CALLING
          </div>
          <h1>
            Discover Bukidnon,
            <br />
            <span>your way.</span>
          </h1>
          <p>
            A little adventure. A breath of fresh air.
            <br />
            Your entire Bukidnon journey, all in one place.
          </p>
          <div className="hero-buttons">
            <Button href="/explore" variant="light">
              Explore Bukidnon
              <ArrowUpRight size={18} />
            </Button>
            <Link href="/planner" className="hero-secondary">
              Plan a trip
              <ArrowRight size={17} />
            </Link>
          </div>
          <div className="hero-caption">
            <MapPin size={15} />
            <span>The rolling highlands of Bukidnon</span>
            <span className="hero-image-credit">Illustrative landscape</span>
          </div>
        </div>
        <div className="hero-side-label">
          8° 25′ N &nbsp; 125° 00′ E <span /> TAKE THE SCENIC ROUTE
        </div>
      </section>
      <div className="container search-container">
        <div className="hero-search">
          <div className="search-tabs" role="tablist" aria-label="Search category">
            {categories.map(({ label, icon: Icon }) => (
              <button
                key={label}
                role="tab"
                aria-selected={tab === label}
                className={tab === label ? 'active' : ''}
                onClick={() => setTab(label)}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </div>
          <form className="search-fields" onSubmit={search}>
            <label className="destination-field">
              <MapPin size={21} />
              <span>
                <strong>Where are you going?</strong>
                <input
                  aria-label="Destination"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Explore anywhere in Bukidnon"
                  list="places"
                />
              </span>
            </label>
            <datalist id="places">
              {['Manolo Fortich', 'Dahilayan', 'Malaybalay', 'Impasug-ong', 'Valencia'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </datalist>
            <label>
              <CalendarDays size={20} />
              <span>
                <strong>Check-in</strong>
                <input
                  aria-label="Check-in"
                  type={start ? 'date' : 'text'}
                  onFocus={(e) => (e.currentTarget.type = 'date')}
                  min={new Date().toLocaleDateString('en-CA')}
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                  placeholder="Add dates"
                />
              </span>
            </label>
            <label>
              <CalendarDays size={20} />
              <span>
                <strong>Check-out</strong>
                <input
                  aria-label="Check-out"
                  type={end ? 'date' : 'text'}
                  onFocus={(e) => (e.currentTarget.type = 'date')}
                  min={start || undefined}
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                  placeholder="Add dates"
                />
              </span>
            </label>
            <label className="guest-field">
              <UsersRound size={20} />
              <span>
                <strong>Travelers</strong>
                <select
                  aria-label="Travelers"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                    <option value={n} key={n}>
                      {n} {n === 1 ? 'guest' : 'guests'}
                    </option>
                  ))}
                </select>
              </span>
            </label>
            <Button type="submit">
              <Search size={18} />
              Search
            </Button>
          </form>
          {start && end && end <= start && (
            <p className="form-error search-error">Choose a check-out date after check-in.</p>
          )}
        </div>
        <div className="search-reassurance">
          <span>
            <ShieldCheck size={15} />
            Local connections, thoughtful journeys
          </span>
          <span>
            <Check size={15} />
            One trip. Everything together.
          </span>
          <span>
            <Heart size={15} />
            Made for exploring Bukidnon
          </span>
        </div>
      </div>
      <section className="container section explore-home">
        <SectionHeading
          eyebrow="GO SOMEWHERE THAT STAYS WITH YOU"
          title="A place for every kind of explorer."
          description="Open spaces, hidden corners, and a thousand reasons to take the long way."
          href="/explore"
          linkLabel="Explore all destinations"
        />
        <div className="filter-tabs">
          {['All', 'Nature', 'Adventure', 'Culture', 'Relaxation', 'Hidden Gems'].map((x) => (
            <button key={x} className={filter === x ? 'active' : ''} onClick={() => setFilter(x)}>
              {x === 'All' && <Compass size={15} />}
              {x}
            </button>
          ))}
        </div>
        <div className="card-grid destination-grid">
          {places.map((x) => (
            <ListingCard key={x.id} listing={x} editorial />
          ))}
          {!places.length && <p>More local stories are coming soon.</p>}
        </div>
      </section>
      <section className="pillars-section">
        <div className="container">
          <div className="pillars-heading">
            <div className="eyebrow">LESS PLANNING. MORE LIVING.</div>
            <h2>
              One destination.
              <br />
              Everything you need.
            </h2>
            <p>
              From your first idea to your last mountain view.
              <br />
              We bring the pieces of your trip together.
            </p>
          </div>
          <div className="pillars-grid">
            {categories.map(({ label, icon: Icon, href, description }, i) => (
              <Link href={href} className="pillar" key={label}>
                <span className="pillar-number">0{i + 1}</span>
                <Icon size={28} strokeWidth={1.4} />
                <h3>
                  {
                    [
                      'Stay a little longer.',
                      'Take the scenic route.',
                      'Find your kind of place.',
                      'Bring home a story.',
                    ][i]
                  }
                </h3>
                <p>{description}</p>
                <span className="text-link">
                  Explore {label.toLowerCase()}
                  <ArrowUpRight size={16} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="container section">
        <SectionHeading
          eyebrow="GOOD MORNINGS START HERE"
          title="Stay somewhere special."
          description="Cozy cabins, lakeside hideaways, and a warm Bukidnon welcome."
          href="/stays"
          linkLabel="Find your stay"
        />
        <div className="card-grid">
          {catalog
            .filter((x) => x.kind === 'stay')
            .slice(0, 3)
            .map((x) => (
              <ListingCard key={x.id} listing={x} />
            ))}
        </div>
      </section>
      <section className="container planner-promo">
        <div className="planner-promo-copy">
          <div className="eyebrow">YOUR TRIP, BEAUTIFULLY TOGETHER</div>
          <h2>
            Planning shouldn’t be
            <br />
            the hardest part of
            <br />
            <span>your adventure.</span>
          </h2>
          <p>
            A place to stay. A way to get there. A few unforgettable stops. Build a trip that feels
            like you, all in one simple planner.
          </p>
          <Button href="/planner">
            Let’s plan your trip
            <ArrowUpRight size={17} />
          </Button>
          <span className="subtle-note">A little inspiration. A whole lot of possibilities.</span>
        </div>
        <div className="planner-promo-visual">
          <TrailArt />
          <div className="itinerary-preview">
            <div className="preview-top">
              <div className="preview-icon">
                <Route size={21} />
              </div>
              <span>
                <strong>A weekend in the highlands</strong>
                <small>3 days · 2 travelers · Endless possibilities</small>
              </span>
              <span className="mini-badge">Your trip</span>
            </div>
            <div className="preview-day">
              <span>01</span>
              <strong>A little altitude. A new perspective.</strong>
            </div>
            {[
              {
                time: '9:00 AM',
                name: 'Dahilayan Adventure Park',
                detail: 'A morning among the pines',
                image: photos.forest,
              },
              {
                time: '2:00 PM',
                name: 'Communal Ranch',
                detail: 'Rolling hills, wide-open skies',
                image: photos.hills,
              },
              {
                time: '6:00 PM',
                name: 'Pinehaven Mountain Cabin',
                detail: 'Settle in. You’re on highland time.',
                image: photos.cabin,
              },
            ].map((x) => (
              <div className="preview-stop" key={x.name}>
                <span className="preview-time">{x.time}</span>
                <div className="timeline-dot" />
                <Photo src={x.image} alt="" />
                <span>
                  <strong>{x.name}</strong>
                  <small>{x.detail}</small>
                </span>
              </div>
            ))}
            <div className="preview-bottom">
              <span>
                <Check size={14} /> All the good things, in one place
              </span>
              <Heart size={16} />
            </div>
          </div>
          <div className="floating-note">
            <Sparkles size={18} />
            <span>Your next great story starts here.</span>
          </div>
        </div>
      </section>
      <section className="container section">
        <SectionHeading
          eyebrow="DON’T JUST VISIT. EXPERIENCE."
          title="Come curious. Leave with stories."
          description="Local guides. Real connections. Moments beyond the usual itinerary."
          href="/experiences"
          linkLabel="Discover experiences"
        />
        <div className="experience-home-grid">
          {catalog
            .filter((x) => x.kind === 'experience')
            .slice(0, 3)
            .map((x) => (
              <Link href={`/listing/${x.id}`} key={x.id} className="experience-tile">
                <Photo src={x.image} alt={x.name} />
                <div className="experience-tile-shade" />
                <div>
                  <span>
                    {x.location} · {x.duration}
                  </span>
                  <h3>{x.name}</h3>
                  <span className="experience-tile-link">
                    Discover the experience
                    <ArrowUpRight size={18} />
                  </span>
                </div>
              </Link>
            ))}
        </div>
      </section>
      <section className="container partner-banner">
        <div>
          <div className="eyebrow">ROOTED IN BUKIDNON. BUILT FOR YOU.</div>
          <h2>
            Local businesses.
            <br />
            Bigger possibilities.
          </h2>
          <p>
            Grow your tourism business with HIPANAW.
            <br />
            Reach more travelers. Manage bookings. Share your corner of Bukidnon.
          </p>
        </div>
        <Button href="/partner" variant="light">
          Become a partner
          <ArrowUpRight size={18} />
        </Button>
        <TrailArt />
      </section>
    </>
  );
}
