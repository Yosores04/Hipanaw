'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  UsersRound,
  Route,
  Heart,
  Bell,
  Check,
  CheckCircle2,
  Clock,
  X,
  MapPin,
  CreditCard,
  ShieldCheck,
  UserRound,
  SlidersHorizontal,
  LogOut,
  ChevronDown,
  MessageCircle,
  Star,
  Tag,
  Bookmark,
  CircleHelp,
  Download,
  Settings2,
} from 'lucide-react';
import { useStore } from '@/components/store';
import { catalog, kindLabel, photos } from '@/data/catalog';
import { dateLabel, money, tripPrice } from '@/lib/travel';
import type { Booking } from '@/lib/types';
import {
  Button,
  PageIntro,
  Photo,
  EmptyState,
  ListingCard,
  Field,
  Modal,
  DemoNote,
  Badge,
} from '@/components/ui';

export function Saved() {
  const { state } = useStore();
  const [tab, setTab] = useState('All');
  const listings = catalog.filter(
    (x) => state.favorites.includes(x.id) && (tab === 'All' || kindLabel[x.kind] === tab)
  );
  return (
    <div className="container account-page">
      <PageIntro
        eyebrow="KEEP A LITTLE INSPIRATION CLOSE"
        title="Places you’re dreaming of."
        description="All your saved stays, scenic stops, and someday adventures, together."
      />
      <div className="section-tabs">
        {['All', 'Destination', 'Stay', 'Vehicle', 'Experience'].map((x) => (
          <button key={x} className={tab === x ? 'active' : ''} onClick={() => setTab(x)}>
            {x === 'All' ? 'All saved' : `${x}s`}{' '}
            <span className="tab-count">
              {
                catalog.filter(
                  (l) => state.favorites.includes(l.id) && (x === 'All' || kindLabel[l.kind] === x)
                ).length
              }
            </span>
          </button>
        ))}
      </div>
      {listings.length ? (
        <div className="card-grid saved-grid">
          {listings.map((x) => (
            <ListingCard key={x.id} listing={x} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Heart}
          title="Your next favorite place is out there."
          description="Tap the heart on anything that catches your eye. We’ll keep it here for when you’re ready."
          href="/explore"
        />
      )}
      <div className="saved-tip">
        <Bookmark size={17} />
        <span>Saved locally in this browser. A little inspiration for your next trip.</span>
      </div>
    </div>
  );
}

export function Trips() {
  const { state, updateBooking, setTrip, notify } = useStore();
  const [tab, setTab] = useState('Upcoming');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [cancel, setCancel] = useState<string | null>(null);
  const bookings = state.bookings.filter((b) => b.status === tab);
  return (
    <div className="page-surface">
      <div className="container account-page">
        <PageIntro
          eyebrow="YOUR JOURNEYS, ALL TOGETHER"
          title="A world of good memories."
          description="Your plans, reservations, and favorite moments have a home here."
        >
          <Button href="/planner">
            <PlusIcon />
            Plan a new adventure
          </Button>
        </PageIntro>
        <div className="section-tabs">
          {['Upcoming', 'Ongoing', 'Completed', 'Cancelled'].map((x) => (
            <button className={tab === x ? 'active' : ''} key={x} onClick={() => setTab(x)}>
              {x}
              <span className="tab-count">
                {state.bookings.filter((b) => b.status === x).length}
              </span>
            </button>
          ))}
        </div>
        {bookings.length ? (
          <div className="trips-list">
            {bookings.map((b) => {
              const lines = tripPrice(b.trip).lines;
              return (
                <article className="trip-card panel" key={b.id}>
                  <div className="trip-card-banner">
                    <Photo src={photos.hills} alt="Bukidnon highlands" />
                    <div>
                      <span className={`status ${b.status.toLowerCase()}`}>{b.status} · Demo</span>
                      <h2>{b.trip.config.name}</h2>
                      <p>
                        <CalendarDays size={14} />
                        {dateLabel(b.trip.config.start)} – {dateLabel(b.trip.config.end)}
                        <span>· {b.trip.config.travelers} travelers</span>
                      </p>
                    </div>
                  </div>
                  <div className="trip-card-content">
                    <div className="trip-reference">
                      <span>Booking {b.id}</span>
                      <span>{b.traveler}</span>
                      <span>
                        Simulated total <strong>{money(b.total)}</strong>
                      </span>
                    </div>
                    <div className="booked-items">
                      {lines.map((x) => (
                        <Link href={`/listing/${x.listing.id}`} key={x.id}>
                          <Photo src={x.listing.image} alt="" />
                          <span>
                            <small>{kindLabel[x.listing.kind]}</small>
                            <strong>{x.listing.name}</strong>
                            <span>
                              {x.listing.kind === 'destination'
                                ? 'Itinerary stop'
                                : b.status === 'Cancelled'
                                  ? 'Cancelled'
                                  : 'Demo confirmed'}
                            </span>
                          </span>
                          {x.listing.kind !== 'destination' && <CheckCircle2 size={16} />}
                        </Link>
                      ))}
                    </div>
                    <div className="trip-card-actions">
                      <Button
                        variant="secondary"
                        onClick={() => setExpanded(expanded === b.id ? null : b.id)}
                      >
                        {expanded === b.id ? 'Hide itinerary' : 'View itinerary'}
                        <ChevronDown size={15} />
                      </Button>
                      {b.status === 'Upcoming' && (
                        <>
                          <Button
                            variant="ghost"
                            onClick={() => {
                              updateBooking(b.id, 'Ongoing');
                              setTab('Ongoing');
                            }}
                          >
                            Start demo trip
                            <ArrowRight size={14} />
                          </Button>
                          <button className="subtle-button" onClick={() => setCancel(b.id)}>
                            Cancel booking
                          </button>
                        </>
                      )}
                      {b.status === 'Ongoing' && (
                        <Button
                          onClick={() => {
                            updateBooking(b.id, 'Completed');
                            setTab('Completed');
                          }}
                        >
                          Mark trip completed
                          <Check size={14} />
                        </Button>
                      )}
                      {b.status === 'Completed' && (
                        <Button
                          href={`/listing/${lines.find((x) => x.listing.kind !== 'destination')?.listing.id || 'pinehaven-cabin'}#reviews`}
                          variant="ghost"
                        >
                          Leave a review
                          <Star size={14} />
                        </Button>
                      )}
                    </div>
                    {expanded === b.id && (
                      <div className="booked-itinerary">
                        <h3>Your itinerary</h3>
                        {[...b.trip.items]
                          .sort((a, c) => a.day - c.day || a.time.localeCompare(c.time))
                          .map((x) => {
                            const l = catalog.find((l) => l.id === x.listingId);
                            return l ? (
                              <div key={x.id}>
                                <span>
                                  Day {x.day} · {x.time}
                                </span>
                                <strong>{l.name}</strong>
                                <small>{l.location}</small>
                              </div>
                            ) : null;
                          })}
                        <DemoNote>
                          All reservations are simulated. Contact real providers separately before
                          traveling.
                        </DemoNote>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Route}
            title={
              tab === 'Upcoming'
                ? 'Your next adventure is waiting.'
                : `No ${tab.toLowerCase()} trips just yet.`
            }
            description={
              tab === 'Upcoming'
                ? 'Bring together a stay, a ride, and a few great experiences. Your confirmed demo trips will appear here.'
                : 'Every trip has its own story. You can manage demo booking statuses from the Upcoming tab.'
            }
            href="/planner"
            label="Plan my trip"
          />
        )}
        {state.trip.saved && (
          <div className="saved-trip-banner">
            <div className="empty-icon">
              <Route size={23} />
            </div>
            <div>
              <span className="eyebrow">SAVED ITINERARY</span>
              <h3>{state.trip.config.name}</h3>
              <p>
                {state.trip.items.length} stops · {dateLabel(state.trip.config.start)}
              </p>
            </div>
            <Button href="/planner" variant="secondary">
              Open planner
              <ArrowRight size={15} />
            </Button>
          </div>
        )}
      </div>
      <Modal open={!!cancel} onClose={() => setCancel(null)} title="Cancel this demo booking?">
        <p className="section-body-copy">
          All the reservations in this trip will move to Cancelled. No payment was collected, so no
          refund is needed.
        </p>
        <div className="inline-actions">
          <Button variant="secondary" onClick={() => setCancel(null)}>
            Keep my trip
          </Button>
          <Button
            onClick={() => {
              if (cancel) updateBooking(cancel, 'Cancelled');
              setCancel(null);
              setTab('Cancelled');
            }}
          >
            Cancel demo booking
          </Button>
        </div>
      </Modal>
    </div>
  );
}
function PlusIcon() {
  return (
    <span className="plus-icon" aria-hidden="true">
      +
    </span>
  );
}

export function Notifications() {
  const { state, markRead } = useStore();
  const [unread, setUnread] = useState(false);
  const notices = [
    ...state.bookings.map((b) => ({
      id: b.id,
      icon: CheckCircle2,
      title: 'Your highland escape is confirmed',
      text: `${b.trip.config.name} is ready in My Trips. Reference ${b.id}.`,
      time: 'Your latest booking',
      href: '/trips',
    })),
    {
      id: 'welcome',
      icon: Heart,
      title: 'A warm welcome to the highlands',
      text: 'Find your kind of adventure. Save a place, explore a trail, or start sketching your next weekend.',
      time: 'Welcome to HIPANAW',
      href: '/explore',
    },
    {
      id: 'reminder',
      icon: Clock,
      title: 'A little preparation goes a long way',
      text: 'Before a highland trip, check the weather, confirm access, and leave room for the scenic route.',
      time: 'Sample trip reminder',
      href: '/planner',
    },
    {
      id: 'provider',
      icon: MessageCircle,
      title: 'A note from Pinehaven Stays',
      text: '“We’re happy to share a few local favorites for your itinerary.” Preview a sample provider message.',
      time: 'Sample provider reply',
      href: '/listing/pinehaven-cabin',
    },
    {
      id: 'price',
      icon: Tag,
      title: 'A stay for your next long weekend',
      text: 'Discover Pinehaven Mountain Cabin from ₱3,200 per night. This is an illustrative price update.',
      time: 'Sample price update',
      href: '/stays',
    },
    {
      id: 'review',
      icon: Star,
      title: 'Good memories are worth sharing',
      text: 'Preview a review for a stay or experience and help tell the story of your demo journey.',
      time: 'Sample review reminder',
      href: '/listing/pinehaven-cabin#reviews',
    },
    {
      id: 'vehicle',
      icon: CarIcon,
      title: 'Your ride is ready for the road',
      text: 'Preview the vehicle reservation experience with a local rental partner.',
      time: 'Sample reservation notice',
      href: '/vehicles',
    },
  ];
  const visible = notices.filter((n) => !unread || !state.readNotifications.includes(n.id));
  return (
    <div className="container account-page notifications-page">
      <PageIntro
        eyebrow="A LITTLE NOTE FOR YOUR JOURNEY"
        title="You’re all caught up with the highlands."
        description="Booking updates, helpful reminders, and messages along the way."
      >
        <Button variant="secondary" onClick={() => notices.forEach((n) => markRead(n.id))}>
          <Check size={15} />
          Mark all as read
        </Button>
      </PageIntro>
      <div className="section-tabs">
        <button className={!unread ? 'active' : ''} onClick={() => setUnread(false)}>
          All notifications
        </button>
        <button className={unread ? 'active' : ''} onClick={() => setUnread(true)}>
          Unread{' '}
          <span className="tab-count">
            {notices.filter((n) => !state.readNotifications.includes(n.id)).length}
          </span>
        </button>
      </div>
      <div className="notifications-list">
        {visible.map((n) => (
          <Link
            href={n.href}
            className={`notification-row ${state.readNotifications.includes(n.id) ? 'read' : ''}`}
            key={n.id}
            onClick={() => markRead(n.id)}
          >
            <span className="notice-icon">
              <n.icon size={21} />
            </span>
            <span>
              <strong>{n.title}</strong>
              <p>{n.text}</p>
              <small>{n.time}</small>
            </span>
            {!state.readNotifications.includes(n.id) && <span className="unread-dot" />}
            <ArrowRight size={16} />
          </Link>
        ))}
      </div>
      {!visible.length && (
        <EmptyState
          icon={Bell}
          title="A quiet moment. Enjoy it."
          description="You’ve read every notification. Your next chapter is waiting outside."
          href="/explore"
        />
      )}
      <DemoNote>
        Reminders and provider messages are sample content. No live notifications are sent.
      </DemoNote>
    </div>
  );
}
function CarIcon({ size = 20 }: { size?: number }) {
  return <Route size={size} />;
}

export function Profile() {
  const { state, updateProfile, reset, ready } = useStore();
  const [section, setSection] = useState('Personal information');
  const [draft, setDraft] = useState(state.profile);
  const [resetOpen, setResetOpen] = useState(false);
  useEffect(() => {
    if (ready) setDraft(state.profile);
  }, [ready, state.profile]);
  if (!ready)
    return (
      <div className="container empty-state" role="status">
        Loading your profile…
      </div>
    );
  const tabs = [
    { name: 'Personal information', icon: UserRound },
    { name: 'My Trips', icon: Route, href: '/trips' },
    { name: 'Bookings', icon: CalendarDays, href: '/trips' },
    { name: 'Saved places', icon: Heart, href: '/saved' },
    { name: 'Payment methods', icon: CreditCard },
    { name: 'Notifications', icon: Bell },
    { name: 'Security', icon: ShieldCheck },
    { name: 'Preferences', icon: SlidersHorizontal },
  ];
  return (
    <div className="page-surface">
      <div className="container account-page">
        <PageIntro
          eyebrow="MAKE YOURSELF AT HOME"
          title="Your little corner of HIPANAW."
          description="A few personal details. A few thoughtful preferences. Your journey, your way."
        />
        <div className="settings-layout">
          <aside className="settings-sidebar panel">
            <div className="profile-summary">
              <span className="large-avatar">
                {state.profile.name
                  .split(' ')
                  .map((x) => x[0])
                  .slice(0, 2)
                  .join('')}
              </span>
              <h3>{state.profile.name}</h3>
              <span>Highland explorer · Demo account</span>
            </div>
            <nav aria-label="Profile settings">
              {tabs.map((x) =>
                x.href ? (
                  <Link href={x.href} key={x.name}>
                    <x.icon size={17} />
                    {x.name}
                    <ArrowRight size={13} />
                  </Link>
                ) : (
                  <button
                    key={x.name}
                    className={section === x.name ? 'active' : ''}
                    onClick={() => setSection(x.name)}
                  >
                    <x.icon size={17} />
                    {x.name}
                  </button>
                )
              )}
            </nav>
            <Link href="/partner" className="partner-profile-link">
              Switch to partner dashboard
              <ArrowRight size={14} />
            </Link>
          </aside>
          <section className="panel settings-content">
            <div className="panel-heading">
              <div>
                <h2>{section}</h2>
                <p>
                  {section === 'Personal information'
                    ? 'The details that make your trips a little more you.'
                    : 'Your preferences are saved only in this browser.'}
                </p>
              </div>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateProfile(draft);
              }}
            >
              {section === 'Personal information' && (
                <>
                  <div className="form-grid">
                    <Field label="Full name">
                      <input
                        required
                        minLength={2}
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                      />
                    </Field>
                    <Field label="Email address">
                      <input
                        type="email"
                        required
                        value={draft.email}
                        onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                      />
                    </Field>
                    <Field label="Phone number">
                      <input
                        type="tel"
                        value={draft.phone}
                        onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                        placeholder="Optional"
                      />
                    </Field>
                    <Field label="Home city">
                      <input
                        value={draft.location}
                        onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                      />
                    </Field>
                    <div className="span-2">
                      <Field label="A little about you">
                        <textarea
                          value={draft.bio}
                          onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                          maxLength={300}
                        />
                      </Field>
                    </div>
                  </div>
                  <Button type="submit" className="settings-save">
                    Save changes
                    <Check size={15} />
                  </Button>
                </>
              )}
              {section === 'Notifications' && (
                <>
                  <div className="setting-toggle">
                    <span>
                      <strong>Trip reminders</strong>
                      <p>A little nudge before your next adventure.</p>
                    </span>
                    <input
                      type="checkbox"
                      role="switch"
                      aria-label="Trip reminders"
                      checked={draft.tripReminders}
                      onChange={(e) => setDraft({ ...draft, tripReminders: e.target.checked })}
                    />
                  </div>
                  <div className="setting-toggle">
                    <span>
                      <strong>Email updates</strong>
                      <p>New destinations, local stories, and platform news.</p>
                    </span>
                    <input
                      type="checkbox"
                      role="switch"
                      aria-label="Email updates"
                      checked={draft.emailNotifications}
                      onChange={(e) => setDraft({ ...draft, emailNotifications: e.target.checked })}
                    />
                  </div>
                  <DemoNote>
                    Preference controls are a preview. No emails or push notifications are sent.
                  </DemoNote>
                  <Button type="submit" className="settings-save">
                    Save preferences
                  </Button>
                </>
              )}
              {section === 'Payment methods' && (
                <>
                  <div className="payment-preview">
                    <CreditCard size={35} />
                    <h3>Easy ways to make it a trip.</h3>
                    <p>GCash, Maya, and credit or debit cards appear in the simulated checkout.</p>
                    <div className="payment-chips">
                      <span>GCash</span>
                      <span>Maya</span>
                      <span>Visa / Mastercard</span>
                    </div>
                  </div>
                  <DemoNote>
                    No financial details are collected or stored. Select a demo payment method when
                    you check out.
                  </DemoNote>
                  <Button href="/planner" className="settings-save">
                    Go to my trip
                    <ArrowRight size={15} />
                  </Button>
                </>
              )}
              {section === 'Security' && (
                <>
                  <div className="security-feature">
                    <ShieldCheck size={29} />
                    <div>
                      <h3>A clear picture of this prototype.</h3>
                      <p>
                        This demo has no sign-in server, password, or identity verification. Your
                        information stays in this browser’s local storage. Use fictional details and
                        avoid sensitive information.
                      </p>
                    </div>
                  </div>
                  <div className="divider" />
                  <h3>Start with a fresh page</h3>
                  <p className="section-body-copy">
                    Reset your demo profile, favorites, trips, reviews, and partner changes on this
                    device.
                  </p>
                  <Button variant="secondary" onClick={() => setResetOpen(true)}>
                    Reset demo data
                  </Button>
                </>
              )}
              {section === 'Preferences' && (
                <>
                  <Field label="Display currency">
                    <select
                      value={draft.currency}
                      onChange={(e) => setDraft({ ...draft, currency: e.target.value })}
                    >
                      <option value="PHP">Philippine Peso (PHP)</option>
                    </select>
                  </Field>
                  <Field label="Language">
                    <select
                      value={draft.language}
                      onChange={(e) => setDraft({ ...draft, language: e.target.value })}
                    >
                      <option>English</option>
                    </select>
                  </Field>
                  <p className="section-body-copy preferences-note">
                    The prototype currently supports English and Philippine Peso. Your browser’s
                    reduced-motion setting is respected automatically.
                  </p>
                  <Button type="submit">Save preferences</Button>
                </>
              )}
            </form>
          </section>
        </div>
      </div>
      <Modal open={resetOpen} onClose={() => setResetOpen(false)} title="Start a fresh demo?">
        <p className="section-body-copy">
          This clears your local trips, bookings, saved places, reviews, profile edits, and partner
          changes. It cannot be undone.
        </p>
        <div className="inline-actions">
          <Button variant="secondary" onClick={() => setResetOpen(false)}>
            Keep my data
          </Button>
          <Button
            onClick={() => {
              reset();
              setResetOpen(false);
            }}
          >
            Reset local demo
          </Button>
        </div>
      </Modal>
    </div>
  );
}
