'use client';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  Route,
  MapPin,
  CalendarDays,
  UsersRound,
  Save,
  Sparkles,
  Clock,
  CarFront,
  BedDouble,
  Mountain,
  Compass,
  Check,
  Map,
  List,
  Pencil,
} from 'lucide-react';
import { useStore } from '@/components/store';
import { catalog, interests, kindLabel, municipalities } from '@/data/catalog';
import {
  dateCount,
  dateLabel,
  generateItinerary,
  money,
  tripPrice,
  validateTrip,
} from '@/lib/travel';
import type { Kind, TripConfig } from '@/lib/types';
import {
  PageIntro,
  Button,
  Field,
  Modal,
  Photo,
  EmptyState,
  Badge,
  DemoNote,
} from '@/components/ui';
import { DiscoveryMap } from '@/components/discovery-map';
const icons = { destination: Mountain, stay: BedDouble, vehicle: CarFront, experience: Compass };
export function Planner() {
  const { state, setConfig, setTrip, saveTrip, removeItem, reorder, updateItem, addItem, notify } =
    useStore();
  const { trip } = state;
  const [setup, setSetup] = useState(false);
  const [draft, setDraft] = useState<TripConfig>(trip.config);
  const [error, setError] = useState('');
  const [picker, setPicker] = useState<Kind | null>(null);
  const [pickDay, setPickDay] = useState(1);
  const [search, setSearch] = useState('');
  const [map, setMap] = useState(false);
  const price = tripPrice(trip);
  const days = Math.min(14, Math.max(2, dateCount(trip.config.start, trip.config.end) + 1 || 3));
  function openSetup() {
    setDraft({ ...trip.config });
    setError('');
    setSetup(true);
  }
  function apply(generate: boolean) {
    const err = validateTrip(draft);
    if (err) {
      setError(err);
      return;
    }
    if (generate) {
      const generated = generateItinerary(draft);
      const retained = trip.items.filter(
        (x) =>
          catalog.find((l) => l.id === x.listingId)?.kind === 'stay' ||
          catalog.find((l) => l.id === x.listingId)?.kind === 'vehicle'
      );
      setTrip({
        config: draft,
        items: [
          ...generated,
          ...retained.map((x) => ({
            ...x,
            day: Math.min(x.day, dateCount(draft.start, draft.end) + 1),
          })),
        ],
        saved: false,
      });
      notify('A little highland inspiration, ready to make your own.');
    } else {
      setTrip({
        ...trip,
        config: draft,
        items: trip.items.map((x) => ({
          ...x,
          day: Math.min(x.day, dateCount(draft.start, draft.end) + 1),
        })),
        saved: false,
      });
    }
    setSetup(false);
  }
  const hasBookable = trip.items.some(
    (x) => catalog.find((l) => l.id === x.listingId)?.kind !== 'destination'
  );
  return (
    <div className="page-surface">
      <div className="container planner-page">
        <PageIntro
          eyebrow="A LITTLE PLANNING. A LOT TO LOOK FORWARD TO."
          title="Your next chapter starts here."
          description="Bring your favorite places, stays, and experiences into one beautiful trip."
        >
          <div className="inline-actions">
            <Button variant="secondary" onClick={saveTrip}>
              <Save size={15} />
              {trip.saved ? 'Trip saved' : 'Save trip'}
            </Button>
            <Button onClick={openSetup}>
              <Sparkles size={16} />
              Build my itinerary
            </Button>
          </div>
        </PageIntro>
        <div className="trip-overview">
          <div className="trip-overview-icon">
            <Route size={27} />
          </div>
          <div>
            <input
              aria-label="Trip name"
              value={trip.config.name}
              onChange={(e) => setConfig({ ...trip.config, name: e.target.value })}
            />
            <div className="trip-overview-meta">
              <span>
                <CalendarDays size={13} />
                {dateLabel(trip.config.start)} – {dateLabel(trip.config.end)}
              </span>
              <span>
                <UsersRound size={13} />
                {trip.config.travelers} travelers
              </span>
              <span>
                <MapPin size={13} />
                From {trip.config.origin}
              </span>
            </div>
          </div>
          <button className="icon-button" aria-label="Edit trip details" onClick={openSetup}>
            <Pencil size={17} />
          </button>
        </div>
        <div className="planner-layout">
          <div className="itinerary-column">
            <div className="itinerary-toolbar">
              <div className="section-tabs">
                <button className={!map ? 'active' : ''} onClick={() => setMap(false)}>
                  <List size={15} />
                  Itinerary
                </button>
                <button className={map ? 'active' : ''} onClick={() => setMap(true)}>
                  <Map size={15} />
                  Map view
                </button>
              </div>
              <span>
                {days} days · {trip.items.length} possibilities
              </span>
            </div>
            {map ? (
              <DiscoveryMap
                listings={trip.items.flatMap((x) => {
                  const l = catalog.find((l) => l.id === x.listingId);
                  return l ? [l] : [];
                })}
              />
            ) : trip.items.length === 0 ? (
              <div className="planner-empty panel">
                <div className="empty-state">
                  <div className="empty-icon">
                    <Route size={32} />
                  </div>
                  <h3>Your adventure is a blank page.</h3>
                  <p>
                    Tell us what you love, and we’ll sketch a little inspiration. Or start with a
                    place that caught your eye.
                  </p>
                  <Button onClick={openSetup}>
                    <Sparkles size={16} />
                    Create my itinerary
                  </Button>
                  <Button href="/explore" variant="ghost">
                    Explore first
                    <ArrowRight size={15} />
                  </Button>
                </div>
                <div className="planner-empty-bottom">
                  <span>
                    <Mountain size={17} />
                    Nature
                  </span>
                  <span>
                    <Compass size={17} />
                    Adventure
                  </span>
                  <span>
                    <BedDouble size={17} />
                    Slow mornings
                  </span>
                </div>
              </div>
            ) : (
              Array.from({ length: days }, (_, i) => {
                const day = i + 1;
                const items = trip.items.filter((x) => x.day === day);
                const dayDate = new Date(trip.config.start + 'T12:00:00');
                dayDate.setDate(dayDate.getDate() + i);
                return (
                  <section key={day} className="itinerary-day">
                    <div className="day-heading">
                      <span className="day-number">{String(day).padStart(2, '0')}</span>
                      <div>
                        <h2>
                          Day {day}{' '}
                          <span>
                            {i === 0
                              ? 'Let the adventure begin.'
                              : i === days - 1
                                ? 'One more view before you go.'
                                : 'A little further off the beaten path.'}
                          </span>
                        </h2>
                        <p>
                          {dayDate.toLocaleDateString('en-PH', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setPickDay(day);
                          setPicker('destination');
                        }}
                      >
                        <Plus size={15} />
                        Add a stop
                      </Button>
                    </div>
                    {items.length === 0 ? (
                      <div className="empty-day">
                        <p>A little room for spontaneity.</p>
                        <button
                          className="text-link"
                          onClick={() => {
                            setPickDay(day);
                            setPicker('destination');
                          }}
                        >
                          Find a place to go
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    ) : (
                      items.map((item, index) => {
                        const l = catalog.find((l) => l.id === item.listingId);
                        if (!l) return null;
                        const Icon = icons[l.kind];
                        return (
                          <div className="itinerary-stop-wrap" key={item.id}>
                            {index > 0 && (
                              <div className="travel-between">
                                <CarFront size={12} />
                                Allow 30–60 min between stops <span>· Planning estimate</span>
                              </div>
                            )}
                            <article className="itinerary-stop">
                              <div className="stop-time">
                                <input
                                  type="time"
                                  aria-label={`Time for ${l.name}`}
                                  value={item.time}
                                  onChange={(e) => updateItem(item.id, { time: e.target.value })}
                                />
                                <span className="stop-timeline-dot" />
                              </div>
                              <Photo src={l.image} alt="" />
                              <div className="stop-info">
                                <span className="stop-kind">
                                  <Icon size={12} />
                                  {kindLabel[l.kind]}
                                </span>
                                <Link href={`/listing/${l.id}`}>
                                  <h3>{l.name}</h3>
                                </Link>
                                <span className="stop-location">
                                  <MapPin size={11} />
                                  {l.location} <span>· {l.duration}</span>
                                </span>
                                <div className="stop-bottom">
                                  <strong>
                                    {l.price ? money(l.price) : 'Free'} <span>/ {l.unit}</span>
                                  </strong>
                                  <Badge soft>Not booked</Badge>
                                </div>
                              </div>
                              <div className="stop-actions">
                                <button
                                  className="icon-button"
                                  aria-label={`Move ${l.name} up`}
                                  disabled={index === 0}
                                  onClick={() => reorder(item.id, -1)}
                                >
                                  <ArrowUp size={14} />
                                </button>
                                <button
                                  className="icon-button"
                                  aria-label={`Move ${l.name} down`}
                                  disabled={index === items.length - 1}
                                  onClick={() => reorder(item.id, 1)}
                                >
                                  <ArrowDown size={14} />
                                </button>
                                <button
                                  className="icon-button"
                                  aria-label={`Remove ${l.name}`}
                                  onClick={() => removeItem(item.id)}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </article>
                          </div>
                        );
                      })
                    )}
                  </section>
                );
              })
            )}
            <div className="trip-add-options">
              {(['destination', 'stay', 'vehicle', 'experience'] as Kind[]).map((kind) => {
                const Icon = icons[kind];
                return (
                  <button
                    key={kind}
                    onClick={() => {
                      setPicker(kind);
                      setPickDay(1);
                    }}
                  >
                    <Icon size={19} />
                    <span>
                      Add{' '}
                      {kind === 'experience'
                        ? 'an experience'
                        : `a ${kindLabel[kind].toLowerCase()}`}
                    </span>
                    <Plus size={14} />
                  </button>
                );
              })}
            </div>
          </div>
          <aside className="aside-sticky">
            <div className="panel trip-summary">
              <div className="panel-heading">
                <h2>Your trip, together.</h2>
                <Route size={20} />
              </div>
              <div className="summary-stats">
                <div>
                  <strong>{days}</strong>
                  <span>days away</span>
                </div>
                <div>
                  <strong>{trip.config.travelers}</strong>
                  <span>travelers</span>
                </div>
                <div>
                  <strong>{trip.items.length}</strong>
                  <span>good ideas</span>
                </div>
              </div>
              <div className="divider" />
              {(['stay', 'vehicle', 'experience'] as Kind[]).map((kind) => (
                <div className="price-row" key={kind}>
                  <span>{kindLabel[kind]}s</span>
                  <span>
                    {money(
                      price.lines
                        .filter((x) => x.listing.kind === kind)
                        .reduce((s, x) => s + x.amount, 0)
                    )}
                  </span>
                </div>
              ))}
              <div className="price-row">
                <span>Service fee (5%)</span>
                <span>{money(price.fee)}</span>
              </div>
              <div className="price-row total">
                <span>Booking total</span>
                <strong>{money(price.total)}</strong>
              </div>
              <div className="budget-meter">
                <div>
                  <span>Trip budget</span>
                  <strong>{money(trip.config.budget)}</strong>
                </div>
                <div className="budget-track">
                  <span
                    style={{
                      width: `${Math.min(100, (price.estimate / trip.config.budget) * 100)}%`,
                      background: price.estimate > trip.config.budget ? '#b56848' : undefined,
                    }}
                  />
                </div>
                <small>
                  {price.estimate > trip.config.budget
                    ? `${money(price.estimate - trip.config.budget)} over your budget`
                    : `${money(trip.config.budget - price.estimate)} left for food & little discoveries`}
                </small>
              </div>
              {price.entryFees > 0 && (
                <p className="small-caption entry-note">
                  Allow {money(price.entryFees)} for entry fees, paid locally. Included in the
                  budget estimate.
                </p>
              )}
              {hasBookable ? (
                <Button href="/checkout" className="full-width">
                  Continue to booking
                  <ArrowRight size={16} />
                </Button>
              ) : (
                <Button onClick={() => setPicker('stay')} className="full-width">
                  Find a stay for your trip
                  <ArrowRight size={15} />
                </Button>
              )}
              <span className="subtle-note centered">Your plans. One simple checkout.</span>
            </div>
            <div className="planner-tip">
              <Sparkles size={18} />
              <p>Leave a little space in your itinerary. Some of the best stops aren’t planned.</p>
            </div>
            <DemoNote>
              Sample recommendations and travel times. Confirm routes, opening hours, and
              availability locally.
            </DemoNote>
          </aside>
        </div>
      </div>
      <Modal
        open={setup}
        onClose={() => setSetup(false)}
        title="What does your kind of adventure look like?"
        wide
      >
        <div className="planner-setup">
          <div className="form-grid">
            <Field label="Trip name">
              <input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </Field>
            <Field label="Starting from">
              <select
                value={draft.origin}
                onChange={(e) => setDraft({ ...draft, origin: e.target.value })}
              >
                {municipalities.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </Field>
            <Field label="Arrival date">
              <input
                type="date"
                value={draft.start}
                onChange={(e) => setDraft({ ...draft, start: e.target.value })}
              />
            </Field>
            <Field label="Return date">
              <input
                type="date"
                min={draft.start}
                value={draft.end}
                onChange={(e) => setDraft({ ...draft, end: e.target.value })}
              />
            </Field>
            <Field label="Number of travelers">
              <input
                type="number"
                min="1"
                max="12"
                value={draft.travelers}
                onChange={(e) => setDraft({ ...draft, travelers: Number(e.target.value) })}
              />
            </Field>
            <Field label="Total budget (PHP)">
              <input
                type="number"
                min="500"
                step="500"
                value={draft.budget}
                onChange={(e) => setDraft({ ...draft, budget: Number(e.target.value) })}
              />
            </Field>
          </div>
          <div className="setup-choice">
            <h3>What do you love?</h3>
            <p>Choose a few things that make you want to get out there.</p>
            <div className="tag-options">
              {interests.map((x) => (
                <button
                  key={x}
                  aria-pressed={draft.interests.includes(x)}
                  className={draft.interests.includes(x) ? 'active' : ''}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      interests: draft.interests.includes(x)
                        ? draft.interests.filter((t) => t !== x)
                        : [...draft.interests, x],
                    })
                  }
                >
                  {draft.interests.includes(x) && <Check size={12} />}
                  {x}
                </button>
              ))}
            </div>
          </div>
          <div className="setup-choice">
            <h3>A few preferred activities</h3>
            <div className="tag-options">
              {['Sightseeing', 'Trekking', 'Camping', 'Food & culture'].map((x) => (
                <button
                  key={x}
                  aria-pressed={draft.activities.includes(x)}
                  className={draft.activities.includes(x) ? 'active' : ''}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      activities: draft.activities.includes(x)
                        ? draft.activities.filter((t) => t !== x)
                        : [...draft.activities, x],
                    })
                  }
                >
                  {x}
                </button>
              ))}
            </div>
          </div>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="setup-actions">
            <Button variant="secondary" onClick={() => apply(false)}>
              Save preferences
            </Button>
            <Button onClick={() => apply(true)}>
              <Sparkles size={16} />
              Generate sample itinerary
            </Button>
          </div>
          <p className="small-caption">
            Generating replaces destination and activity stops. Your selected stays and vehicles are
            kept.
          </p>
        </div>
      </Modal>
      <Modal
        open={picker !== null}
        onClose={() => {
          setPicker(null);
          setSearch('');
        }}
        title={`Add ${picker ? kindLabel[picker].toLowerCase() : 'a stop'} to your trip`}
        wide
      >
        <div className="picker-controls">
          <Field label="Find a listing">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or location"
            />
          </Field>
          <Field label="Add to day">
            <select value={pickDay} onChange={(e) => setPickDay(Number(e.target.value))}>
              {Array.from({ length: days }, (_, i) => (
                <option key={i} value={i + 1}>
                  Day {i + 1}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="picker-list">
          {catalog
            .filter(
              (l) =>
                l.kind === picker &&
                `${l.name} ${l.location}`.toLowerCase().includes(search.toLowerCase())
            )
            .map((l) => (
              <div key={l.id}>
                <Photo src={l.image} alt="" />
                <span>
                  <strong>{l.name}</strong>
                  <small>
                    {l.location} · {money(l.price)} / {l.unit}
                  </small>
                </span>
                <Button
                  variant="secondary"
                  disabled={trip.items.some((x) => x.listingId === l.id)}
                  onClick={() => addItem(l.id, pickDay)}
                >
                  {trip.items.some((x) => x.listingId === l.id) ? 'Added' : 'Add'}
                  <Plus size={14} />
                </Button>
              </div>
            ))}
        </div>
      </Modal>
    </div>
  );
}
