'use client';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  BedDouble,
  Star,
  MessageSquare,
  BarChart3,
  UserRound,
  Plus,
  ArrowUpRight,
  ArrowRight,
  Check,
  Search,
  Pencil,
  Eye,
  UsersRound,
  Wallet,
  TrendingUp,
  MoreHorizontal,
  ShieldCheck,
  Send,
  X,
  ChevronLeft,
  ChevronRight,
  CarFront,
  Compass,
  Building2,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { PartnerPlans } from './partner-plans';
import { PARTNER_PLUS_PRICE, partnerPlanNames } from '@/lib/partner-plans';
import { useStore } from '@/components/store';
import { photos } from '@/data/catalog';
import { money, dateLabel } from '@/lib/travel';
import type { Kind, PartnerListing } from '@/lib/types';
import { Button, Photo, Modal, Field, EmptyState, Badge, Rating, DemoNote } from '@/components/ui';
const sections = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Bookings', icon: CalendarDays },
  { name: 'Listings', icon: BedDouble },
  { name: 'Calendar', icon: CalendarDays },
  { name: 'Reviews', icon: Star },
  { name: 'Messages', icon: MessageSquare },
  { name: 'Analytics', icon: BarChart3 },
  { name: 'Plans', icon: Sparkles },
  { name: 'Profile', icon: UserRound },
];
const demoBookings = [
  {
    id: 'PART-2401',
    guest: 'Camille Reyes',
    initials: 'CR',
    listing: 'Pinehaven Mountain Cabin',
    date: '2026-11-06',
    amount: 6400,
    status: 'Confirmed',
  },
  {
    id: 'PART-2402',
    guest: 'Miguel Dela Cruz',
    initials: 'MC',
    listing: 'Apo Lakeside Retreat',
    date: '2026-11-08',
    amount: 9000,
    status: 'Pending',
  },
  {
    id: 'PART-2403',
    guest: 'Ria Mendoza',
    initials: 'RM',
    listing: 'Balay sa Highlands',
    date: '2026-11-10',
    amount: 3600,
    status: 'Confirmed',
  },
  {
    id: 'PART-2404',
    guest: 'Luca Santos',
    initials: 'LS',
    listing: 'Pinehaven Mountain Cabin',
    date: '2026-11-13',
    amount: 9600,
    status: 'Pending',
  },
];
const blankListing = (kind: Kind): PartnerListing => ({
  id: '',
  kind,
  name: '',
  location: 'Malaybalay',
  description: '',
  price: 1500,
  capacity: 2,
  available: true,
  amenities: 'Wi-Fi, Free parking',
  transmission: 'Automatic',
  schedule: '09:00',
  requirements: '',
  image: kind === 'vehicle' ? photos.suv : kind === 'experience' ? photos.hiking : photos.cabin,
});
export function Partner({
  initialSection = 'Overview',
}: {
  initialSection?: 'Overview' | 'Plans';
}) {
  const { state, saveListing, toggleClosedDay, sendMessage, notify } = useStore();
  const [section, setSection] = useState<string>(initialSection);
  const [role, setRole] = useState<Kind>('stay');
  const [editor, setEditor] = useState<PartnerListing | null>(null);
  const [query, setQuery] = useState('');
  const [bookingFilter, setBookingFilter] = useState('All');
  const [statuses, setStatuses] = useState<Record<string, string>>({});
  const [period, setPeriod] = useState('This month');
  const [message, setMessage] = useState('');
  const [partnerProfile, setPartnerProfile] = useState({
    name: 'Pinehaven Stays',
    contact: 'Mara Rivera',
    email: 'hello@example.com',
    phone: '0917 000 0000',
    location: 'Manolo Fortich',
    description: 'A warm welcome to the highlands.',
  });
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem('hipanaw-partner-settings');
      if (raw) {
        const data = JSON.parse(raw);
        if (data.profile) setPartnerProfile(data.profile);
        if (data.statuses) setStatuses(data.statuses);
      }
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(
        'hipanaw-partner-settings',
        JSON.stringify({ profile: partnerProfile, statuses })
      );
    } catch {}
  }, [partnerProfile, statuses, loaded]);
  const listings = state.partnerListings.filter(
    (x) => x.kind === role && `${x.name} ${x.location}`.toLowerCase().includes(query.toLowerCase())
  );
  const bookings = demoBookings
    .map((b) => ({ ...b, status: statuses[b.id] || b.status }))
    .filter((b) => bookingFilter === 'All' || b.status === bookingFilter);
  const values =
    period === 'This month'
      ? [34, 48, 39, 70, 58, 82, 73, 94, 66, 84, 76, 97]
      : [39, 66, 51, 83, 60, 94, 72];
  const today = new Date();
  const monthName = today.toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const startWeekday = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
  const table = (
    <div className="table-scroll">
      <table className="booking-table">
        <thead>
          <tr>
            <th>Guest</th>
            <th>Listing / arrival</th>
            <th>Amount</th>
            <th>Status</th>
            <th>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.id}>
              <td>
                <div className="table-guest">
                  <span className="avatar">{b.initials}</span>
                  <span>
                    <strong>{b.guest}</strong>
                    <small>{b.id}</small>
                  </span>
                </div>
              </td>
              <td>
                <strong>{b.listing}</strong>
                <small>{dateLabel(b.date)} · 2 guests</small>
              </td>
              <td>
                <strong>{money(b.amount)}</strong>
                <small>Sample revenue</small>
              </td>
              <td>
                <span className={`status ${b.status.toLowerCase()}`}>{b.status}</span>
              </td>
              <td>
                {b.status === 'Pending' ? (
                  <button
                    className="text-link"
                    onClick={() => {
                      setStatuses({ ...statuses, [b.id]: 'Confirmed' });
                      notify('Sample reservation accepted.');
                    }}
                  >
                    Accept
                    <Check size={13} />
                  </button>
                ) : b.status === 'Confirmed' ? (
                  <button
                    className="subtle-button"
                    onClick={() => {
                      setStatuses({ ...statuses, [b.id]: 'Cancelled' });
                      notify('Sample reservation cancelled.');
                    }}
                  >
                    Cancel
                  </button>
                ) : (
                  <span className="small-caption">Closed</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!bookings.length && (
        <EmptyState
          title="No bookings in this view."
          description="Change the status filter to see other sample reservations."
        />
      )}
    </div>
  );
  const chart = (
    <div className="chart-panel panel">
      <div className="panel-heading">
        <div>
          <h2>A little more room to grow.</h2>
          <p>Sample booking revenue · PHP</p>
        </div>
        <span className="chart-trend">
          <TrendingUp size={14} />
          18.6%
        </span>
      </div>
      <div
        className="revenue-chart"
        role="img"
        aria-label={`Illustrative ${period.toLowerCase()} revenue chart, trending upward. Figures are sample analytics.`}
      >
        <div className="chart-y">
          <span>₱20k</span>
          <span>₱15k</span>
          <span>₱10k</span>
          <span>₱5k</span>
        </div>
        <div className="chart-bars">
          {values.map((v, i) => (
            <div className="chart-bar-col" key={i}>
              <div className="chart-bar-track">
                <div
                  style={{ height: `${v}%` }}
                  className={i === values.length - 1 ? 'highlight' : ''}
                >
                  <span>{money(v * 180)}</span>
                </div>
              </div>
              <span>
                {period === 'This month'
                  ? String(i * 2 + 1).padStart(2, '0')
                  : ['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="chart-footer">
        <span>
          <span className="legend-dot" /> Booking revenue
        </span>
        <span>Illustrative performance data</span>
      </div>
    </div>
  );
  return (
    <div className="partner-surface">
      <div className="partner-shell">
        <aside className="partner-sidebar">
          <div className="partner-brand">
            <span className="partner-brand-icon">
              <MountainIcon />
            </span>
            <div>
              <strong>Partner space</strong>
              <small>Good things grow here.</small>
            </div>
          </div>
          <div className="partner-role">
            <label htmlFor="partner-role">YOUR BUSINESS</label>
            <select
              id="partner-role"
              value={role}
              onChange={(e) => setRole(e.target.value as Kind)}
            >
              <option value="stay">Accommodation partner</option>
              <option value="vehicle">Vehicle rental partner</option>
              <option value="experience">Experience provider</option>
            </select>
          </div>
          <nav aria-label="Partner dashboard">
            {sections.map((s) => (
              <button
                key={s.name}
                className={section === s.name ? 'active' : ''}
                onClick={() => {
                  setSection(s.name);
                  setQuery('');
                }}
              >
                <s.icon size={17} />
                {s.name}
                {s.name === 'Messages' && <span>2</span>}
              </button>
            ))}
          </nav>
          <div className="partner-sidebar-bottom">
            <ShieldCheck size={24} />
            <h3>
              Local roots.
              <br />
              Bigger possibilities.
            </h3>
            <p>Your next guest is planning their next great story.</p>
            <Button href="/help" variant="ghost">
              Partner help
              <ArrowUpRight size={13} />
            </Button>
          </div>
          <div className="partner-user">
            <span className="avatar">MR</span>
            <span>
              <strong>{partnerProfile.name}</strong>
              <small>{partnerPlanNames[state.partnerPlan]} · Demo account</small>
            </span>
            <button
              className="icon-button"
              aria-label="Edit partner profile"
              onClick={() => setSection('Profile')}
            >
              <Pencil size={14} />
            </button>
          </div>
        </aside>
        <div className="partner-main">
          <div className="partner-topline">
            <span>
              Partner dashboard <span>/</span> {section}
            </span>
            <Badge soft>
              <span className="status-dot" />
              Interactive demo
            </Badge>
          </div>
          <div className="partner-heading">
            <div>
              <div className="eyebrow">
                {section === 'Overview'
                  ? 'WELCOME BACK, MARA'
                  : 'YOUR BUSINESS, THOUGHTFULLY TOGETHER'}
              </div>
              <h1>
                {section === 'Plans'
                  ? 'Room for your next chapter.'
                  : section === 'Overview'
                    ? 'A good day to grow.'
                    : section === 'Listings'
                      ? 'Your corner of Bukidnon.'
                      : section === 'Bookings'
                        ? 'Every guest, a new story.'
                        : section === 'Calendar'
                          ? 'Make room for what’s next.'
                          : section === 'Reviews'
                            ? 'Good stays leave good words.'
                            : section === 'Messages'
                              ? 'A little local connection.'
                              : section === 'Analytics'
                                ? 'See how your story is growing.'
                                : 'The people behind the welcome.'}
              </h1>
              <p>
                {section === 'Plans'
                  ? 'Start free. Choose the tools that help your local business grow.'
                  : section === 'Overview'
                    ? 'Here’s what’s happening with your business in the highlands.'
                    : section === 'Listings'
                      ? 'Create, update, and manage the experiences you share.'
                      : 'A clear, simple view of the details that matter.'}
              </p>
            </div>
            <div className="inline-actions">
              {['Overview', 'Analytics'].includes(section) && (
                <select
                  aria-label="Analytics period"
                  className="period-select"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                >
                  <option>This month</option>
                  <option>This week</option>
                </select>
              )}
              {['Overview', 'Listings'].includes(section) && (
                <Button onClick={() => setEditor(blankListing(role))}>
                  <Plus size={15} />
                  Add listing
                </Button>
              )}
            </div>
          </div>
          {section === 'Plans' && <PartnerPlans />}
          {section === 'Overview' && (
            <>
              <div className="partner-plan-banner">
                <span className="plan-banner-icon">
                  <Sparkles size={23} />
                </span>
                <div>
                  <strong>
                    {state.partnerPlan === 'plus'
                      ? 'Your Partner Plus preview is active.'
                      : 'Your business has room to grow.'}
                  </strong>
                  <p>
                    {state.partnerPlan === 'plus'
                      ? 'Review your plan or switch back to Free anytime.'
                      : `Meet Partner Plus. Business tools from ${money(PARTNER_PLUS_PRICE)}/month, with a free plan to get started.`}
                  </p>
                </div>
                <Button variant="secondary" onClick={() => setSection('Plans')}>
                  View partner plans <ArrowUpRight size={16} />
                </Button>
              </div>
              <div className="partner-metrics">
                {[
                  {
                    label: 'Total bookings',
                    value: period === 'This month' ? '28' : '7',
                    change: '+12% from last period',
                    icon: CalendarDays,
                  },
                  {
                    label: 'Revenue',
                    value: period === 'This month' ? '₱184,600' : '₱42,800',
                    change: '+18.6% from last period',
                    icon: Wallet,
                  },
                  {
                    label: 'Listing views',
                    value: period === 'This month' ? '2,418' : '684',
                    change: '+24% more discovery',
                    icon: Eye,
                  },
                  {
                    label: 'Guest rating',
                    value: '4.9',
                    change: 'From 64 sample reviews',
                    icon: Star,
                  },
                ].map((m) => (
                  <div className="metric-card" key={m.label}>
                    <div>
                      <span>{m.label}</span>
                      <m.icon size={17} />
                    </div>
                    <strong>{m.value}</strong>
                    <small>{m.change}</small>
                  </div>
                ))}
              </div>
              <div className="partner-chart-grid">
                {chart}
                <div className="partner-insight panel">
                  <span className="insight-icon">
                    <UsersRound size={25} />
                  </span>
                  <div className="eyebrow">THE NEXT LITTLE OPPORTUNITY</div>
                  <h2>
                    Make a great
                    <br />
                    first impression.
                  </h2>
                  <p>
                    A thoughtful description and clear photos help travelers find their kind of
                    perfect.
                  </p>
                  <Button variant="secondary" onClick={() => setSection('Listings')}>
                    Review your listings
                    <ArrowRight size={14} />
                  </Button>
                  <span className="small-caption">A little detail makes a big difference.</span>
                </div>
              </div>
              <section className="panel recent-bookings">
                <div className="panel-heading">
                  <div>
                    <h2>Your next arrivals</h2>
                    <p>A few people with something to look forward to.</p>
                  </div>
                  <button className="text-link" onClick={() => setSection('Bookings')}>
                    All bookings
                    <ArrowRight size={15} />
                  </button>
                </div>
                {table}
              </section>
            </>
          )}
          {section === 'Bookings' && (
            <section className="panel">
              <div className="panel-heading">
                <h2>Reservations</h2>
                <select
                  aria-label="Booking status"
                  className="period-select"
                  value={bookingFilter}
                  onChange={(e) => setBookingFilter(e.target.value)}
                >
                  {['All', 'Confirmed', 'Pending', 'Cancelled'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </div>
              {table}
              <DemoNote>
                These partner reservations are illustrative fixtures. Traveler checkout bookings
                appear in My Trips and are not routed to real providers.
              </DemoNote>
            </section>
          )}
          {section === 'Listings' && (
            <>
              <div className="partner-listing-search">
                <Search size={17} />
                <input
                  aria-label="Search partner listings"
                  placeholder="Find one of your listings…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <span>{listings.length} listings</span>
              </div>
              {listings.length ? (
                <div className="partner-listing-grid">
                  {listings.map((l) => (
                    <article className="panel partner-listing-card" key={l.id}>
                      <div className="partner-listing-image">
                        <Photo src={l.image} alt={l.name} />
                        <span className={`status ${l.available ? '' : 'cancelled'}`}>
                          {l.available ? 'Available' : 'Paused'}
                        </span>
                      </div>
                      <div className="partner-listing-copy">
                        <h3>{l.name}</h3>
                        <p>
                          {l.location} · Up to {l.capacity} guests
                        </p>
                        <div>
                          <strong>
                            {money(l.price)}
                            <small>
                              {' '}
                              /{' '}
                              {l.kind === 'stay'
                                ? 'night'
                                : l.kind === 'vehicle'
                                  ? 'day'
                                  : 'person'}
                            </small>
                          </strong>
                          <Button variant="secondary" onClick={() => setEditor({ ...l })}>
                            <Pencil size={13} />
                            Edit listing
                          </Button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="panel">
                  <EmptyState
                    title={`Your first ${role} listing starts here.`}
                    description="Tell travelers what makes your offering special. Add a description, clear pricing, and a welcoming photo."
                  />
                  <Button className="full-width" onClick={() => setEditor(blankListing(role))}>
                    <Plus size={15} />
                    Create a listing
                  </Button>
                </div>
              )}
            </>
          )}
          {section === 'Calendar' && (
            <section className="panel partner-calendar">
              <div className="panel-heading">
                <div>
                  <h2>{monthName}</h2>
                  <p>Tap a date to toggle sample availability for this month.</p>
                </div>
                <span className="calendar-legend">
                  <span />
                  Available <span />
                  Blocked
                </span>
              </div>
              <div className="calendar-grid">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                  <strong key={d}>{d}</strong>
                ))}
                {Array.from({ length: startWeekday }, (_, i) => (
                  <span key={`empty${i}`} />
                ))}
                {Array.from({ length: daysInMonth }, (_, i) => {
                  const day = i + 1;
                  const closed = state.partnerClosedDays.includes(day);
                  return (
                    <button
                      key={day}
                      className={`${closed ? 'closed' : ''} ${today.getDate() === day ? 'today' : ''}`}
                      aria-label={`${monthName} ${day}, ${closed ? 'blocked' : 'available'}`}
                      aria-pressed={closed}
                      onClick={() => toggleClosedDay(day)}
                    >
                      <strong>{day}</strong>
                      <span>{closed ? 'Blocked' : 'Available'}</span>
                    </button>
                  );
                })}
              </div>
              <DemoNote>
                Calendar changes are local demo controls. They do not update real inventory or the
                public catalog.
              </DemoNote>
            </section>
          )}
          {section === 'Reviews' && (
            <section className="panel">
              <div className="partner-review-heading">
                <strong>
                  4.9<span>/ 5</span>
                </strong>
                <div>
                  <Rating value={4.9} />
                  <p>64 sample reviews · {state.reviews.length} local demo reviews</p>
                </div>
              </div>
              {[
                ...state.reviews,
                ...[
                  {
                    id: 'p1',
                    name: 'Camille Reyes',
                    rating: 5,
                    text: 'A lovely highland weekend. The little local recommendations were such a thoughtful touch.',
                    date: '2026-09-20',
                  },
                  {
                    id: 'p2',
                    name: 'Miguel Dela Cruz',
                    rating: 5,
                    text: 'Everything was easy to plan, and we felt welcome from the first hello. Beautiful surroundings.',
                    date: '2026-09-12',
                  },
                ],
              ].map((r) => (
                <article key={r.id} className="partner-review">
                  <div className="table-guest">
                    <span className="avatar">{r.name[0]}</span>
                    <span>
                      <strong>{r.name}</strong>
                      <small>{new Date(r.date).toLocaleDateString('en-PH')} · Demo review</small>
                    </span>
                    <Rating value={r.rating} />
                  </div>
                  <p>{r.text}</p>
                </article>
              ))}
            </section>
          )}
          {section === 'Messages' && (
            <div className="panel messages-panel">
              <aside>
                <h3>Conversations</h3>
                <div className="message-contact selected">
                  <span className="avatar">CR</span>
                  <span>
                    <strong>Camille Reyes</strong>
                    <small>A little question about our stay…</small>
                  </span>
                </div>
                <div className="message-help">
                  <MessageSquare size={20} />
                  <p>A sample conversation to explore the partner experience.</p>
                </div>
              </aside>
              <div className="message-thread">
                <div className="message-thread-heading">
                  <span className="avatar">CR</span>
                  <span>
                    <strong>Camille Reyes</strong>
                    <small>Pinehaven Mountain Cabin · Demo conversation</small>
                  </span>
                </div>
                <div className="message-bubbles">
                  <span className="message-date">Sample conversation</span>
                  <p className="message-bubble">
                    Hi! We’re looking forward to our highland weekend. Is there a good place nearby
                    to watch the sunrise?<small>10:32 AM</small>
                  </p>
                  <p className="message-bubble outgoing">
                    We’d love to share a few local favorites when you arrive. Bring a light jacket
                    for the morning air!<small>10:36 AM · Sample reply</small>
                  </p>
                  {state.messages.map((m) => (
                    <p key={m.id} className="message-bubble outgoing">
                      {m.text}
                      <small>Saved locally · Not sent</small>
                    </p>
                  ))}
                </div>
                <form
                  className="message-compose"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (message.trim()) {
                      sendMessage(message.trim());
                      setMessage('');
                    }
                  }}
                >
                  <input
                    required
                    aria-label="Your demo reply"
                    maxLength={1000}
                    placeholder="Write a little welcome…"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                  <button className="btn btn-primary" aria-label="Save demo reply" type="submit">
                    <Send size={17} />
                  </button>
                </form>
              </div>
            </div>
          )}
          {section === 'Analytics' && (
            <>
              {chart}
              <div className="analytics-bottom">
                <section className="panel">
                  <h2>How travelers find you</h2>
                  {[
                    ['HIPANAW discovery', 58],
                    ['Saved listings', 24],
                    ['Direct visits', 18],
                  ].map(([label, value]) => (
                    <div className="analytics-source" key={String(label)}>
                      <div>
                        <span>{label}</span>
                        <strong>{value}%</strong>
                      </div>
                      <div>
                        <span style={{ width: `${value}%` }} />
                      </div>
                    </div>
                  ))}
                </section>
                <section className="panel">
                  <h2>What travelers love</h2>
                  {[
                    ['Hospitality', '4.9'],
                    ['Location', '4.8'],
                    ['Value', '4.8'],
                    ['Communication', '5.0'],
                  ].map(([label, value]) => (
                    <div className="price-row" key={label}>
                      <span>{label}</span>
                      <Rating value={Number(value)} />
                    </div>
                  ))}
                  <p className="small-caption">Illustrative analytics for demonstration.</p>
                </section>
              </div>
            </>
          )}
          {section === 'Profile' && (
            <section className="panel partner-profile-form">
              <div className="panel-heading">
                <h2>Introduce your business.</h2>
                <Badge soft>Demo partner</Badge>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  notify('Partner profile saved in this browser.');
                }}
              >
                <div className="form-grid">
                  {[
                    { label: 'Business name', key: 'name' },
                    { label: 'Contact person', key: 'contact' },
                    { label: 'Business email', key: 'email' },
                    { label: 'Phone number', key: 'phone' },
                    { label: 'Location', key: 'location' },
                  ].map((f) => (
                    <Field key={f.key} label={f.label}>
                      <input
                        required
                        type={f.key === 'email' ? 'email' : 'text'}
                        value={partnerProfile[f.key as keyof typeof partnerProfile]}
                        onChange={(e) =>
                          setPartnerProfile({ ...partnerProfile, [f.key]: e.target.value })
                        }
                      />
                    </Field>
                  ))}
                  <div className="span-2">
                    <Field label="Your business story">
                      <textarea
                        value={partnerProfile.description}
                        onChange={(e) =>
                          setPartnerProfile({ ...partnerProfile, description: e.target.value })
                        }
                      />
                    </Field>
                  </div>
                </div>
                <Button type="submit" className="settings-save">
                  Save profile
                  <Check size={15} />
                </Button>
              </form>
            </section>
          )}
          <div className="partner-demo-foot">
            <ShieldCheck size={14} />
            Demo workspace · All figures, messages, and verification indicators are illustrative.
          </div>
        </div>
      </div>
      <Modal
        open={!!editor}
        onClose={() => setEditor(null)}
        title={editor?.id ? 'Make your listing shine.' : 'Share your corner of Bukidnon.'}
        wide
      >
        {editor && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveListing({ ...editor, id: editor.id || crypto.randomUUID() });
              setEditor(null);
              setSection('Listings');
            }}
          >
            <div className="form-grid">
              <Field label="Listing type">
                <select
                  value={editor.kind}
                  onChange={(e) => setEditor({ ...editor, kind: e.target.value as Kind })}
                >
                  <option value="stay">Accommodation</option>
                  <option value="vehicle">Vehicle rental</option>
                  <option value="experience">Experience</option>
                </select>
              </Field>
              <Field
                label={
                  editor.kind === 'vehicle'
                    ? 'Vehicle model'
                    : editor.kind === 'experience'
                      ? 'Activity name'
                      : 'Property name'
                }
              >
                <input
                  required
                  minLength={3}
                  maxLength={100}
                  value={editor.name}
                  onChange={(e) => setEditor({ ...editor, name: e.target.value })}
                />
              </Field>
              <Field label={editor.kind === 'vehicle' ? 'Pickup location' : 'Location'}>
                <input
                  required
                  value={editor.location}
                  onChange={(e) => setEditor({ ...editor, location: e.target.value })}
                />
              </Field>
              <Field
                label={`Price (PHP / ${editor.kind === 'stay' ? 'night' : editor.kind === 'vehicle' ? 'day' : 'person'})`}
              >
                <input
                  required
                  type="number"
                  min="1"
                  max="100000"
                  value={editor.price}
                  onChange={(e) => setEditor({ ...editor, price: Number(e.target.value) })}
                />
              </Field>
              <Field label={editor.kind === 'vehicle' ? 'Seat capacity' : 'Guest capacity'}>
                <input
                  required
                  type="number"
                  min="1"
                  max="50"
                  value={editor.capacity}
                  onChange={(e) => setEditor({ ...editor, capacity: Number(e.target.value) })}
                />
              </Field>
              {editor.kind === 'vehicle' ? (
                <Field label="Transmission">
                  <select
                    value={editor.transmission}
                    onChange={(e) => setEditor({ ...editor, transmission: e.target.value })}
                  >
                    <option>Automatic</option>
                    <option>Manual</option>
                  </select>
                </Field>
              ) : editor.kind === 'experience' ? (
                <Field label="Start time">
                  <input
                    type="time"
                    required
                    value={editor.schedule}
                    onChange={(e) => setEditor({ ...editor, schedule: e.target.value })}
                  />
                </Field>
              ) : (
                <Field label="Amenities (comma separated)">
                  <input
                    value={editor.amenities}
                    onChange={(e) => setEditor({ ...editor, amenities: e.target.value })}
                  />
                </Field>
              )}
              <div className="span-2">
                <Field label="Description">
                  <textarea
                    required
                    minLength={15}
                    maxLength={1500}
                    value={editor.description}
                    onChange={(e) => setEditor({ ...editor, description: e.target.value })}
                    placeholder="Tell travelers what makes this place or experience yours."
                  />
                </Field>
              </div>
              {editor.kind === 'experience' && (
                <div className="span-2">
                  <Field label="Requirements and what to bring">
                    <input
                      value={editor.requirements}
                      onChange={(e) => setEditor({ ...editor, requirements: e.target.value })}
                    />
                  </Field>
                </div>
              )}
              <div className="span-2">
                <Field label="Listing image (optional, up to 1 MB)">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 1048576) {
                        notify('Please choose an image smaller than 1 MB.');
                        e.target.value = '';
                        return;
                      }
                      const r = new FileReader();
                      r.onload = () => setEditor({ ...editor, image: String(r.result) });
                      r.readAsDataURL(file);
                    }}
                  />
                </Field>
                <div className="listing-image-preview">
                  <Photo src={editor.image} alt="Listing image preview" />
                  <span>Image preview · Stored in this browser</span>
                </div>
              </div>
            </div>
            <label className="checkbox-label listing-availability">
              <input
                type="checkbox"
                checked={editor.available}
                onChange={(e) => setEditor({ ...editor, available: e.target.checked })}
              />
              Available for demo bookings
            </label>
            <div className="setup-actions">
              <Button variant="secondary" onClick={() => setEditor(null)}>
                Cancel
              </Button>
              <Button type="submit">
                Save listing
                <Check size={15} />
              </Button>
            </div>
            <DemoNote>
              Changes stay in this partner demo. They are not published to the traveler catalog or
              any external service.
            </DemoNote>
          </form>
        )}
      </Modal>
    </div>
  );
}
function MountainIcon() {
  return <Building2 size={22} />;
}
