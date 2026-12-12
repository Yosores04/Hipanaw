'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import {
  Search,
  Heart,
  Bell,
  Menu,
  ArrowUpRight,
  ArrowRight,
  MapPin,
  X,
  Compass,
  House,
  Route,
  UserRound,
  Instagram,
  Facebook,
  Mountain,
  ShieldCheck,
} from 'lucide-react';
import { Logo, Button, Modal, Photo } from './ui';
import { useStore } from './store';
import { catalog, kindLabel } from '@/data/catalog';
import { filterListings } from '@/lib/travel';
const nav = [
  ['Explore', '/explore'],
  ['Stays', '/stays'],
  ['Vehicles', '/vehicles'],
  ['Experiences', '/experiences'],
  ['Trip Planner', '/planner'],
  ['About', '/about'],
];
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname().replace(/\/$/, '') || '/';
  const router = useRouter();
  const { state } = useStore();
  const [search, setSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [menu, setMenu] = useState(false);
  const results = filterListings(catalog, { query }).slice(0, 5);
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <header className="site-header">
        <div className="nav-container">
          <Logo />
          <nav className="desktop-nav" aria-label="Main navigation">
            {nav.map(([label, href]) => (
              <Link href={href} className={path === href ? 'active' : ''} key={href}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <button
              className="icon-button"
              aria-label="Search HIPANAW"
              onClick={() => setSearch(true)}
            >
              <Search size={19} />
            </button>
            <Link className="icon-button desktop-utility" href="/saved" aria-label="Saved places">
              <Heart size={19} />
              {state.favorites.length > 0 && (
                <span className="tiny-count">{state.favorites.length}</span>
              )}
            </Link>
            <Link
              className="icon-button desktop-utility"
              href="/notifications"
              aria-label="Notifications"
            >
              <Bell size={19} />
              {state.readNotifications.length < 3 && <span className="notification-dot" />}
            </Link>
            <Link className="avatar desktop-utility" href="/profile" aria-label="Your profile">
              {state.profile.name
                .split(' ')
                .map((x) => x[0])
                .slice(0, 2)
                .join('')}
            </Link>
            <Button href="/planner" className="header-cta">
              Plan My Trip
              <ArrowUpRight size={16} />
            </Button>
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMenu(true)}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>
      <main id="main-content">{children}</main>
      <footer className="site-footer">
        <div className="container footer-main">
          <div className="footer-brand">
            <Logo />
            <p>
              A little less planning.
              <br />A lot more exploring.
            </p>
            <div className="footer-location">
              <MapPin size={14} /> Bukidnon, Philippines
            </div>
            <div className="social-links">
              <Link href="/contact" aria-label="HIPANAW Instagram contact">
                <Instagram size={18} />
              </Link>
              <Link href="/contact" aria-label="HIPANAW Facebook contact">
                <Facebook size={18} />
              </Link>
            </div>
          </div>
          {[
            [
              'Explore',
              ['Explore Bukidnon', '/explore'],
              ['Places to stay', '/stays'],
              ['Vehicle rentals', '/vehicles'],
              ['Experiences', '/experiences'],
            ],
            [
              'Company',
              ['Our story', '/about'],
              ['Become a partner', '/partner'],
              ['Partner plans', '/partner/plans'],
              ['Contact us', '/contact'],
            ],
            [
              'Support',
              ['Help center', '/help'],
              ['Trust & safety', '/safety'],
              ['Cancellation policy', '/cancellation'],
            ],
          ].map((group, i) => (
            <div className="footer-column" key={i}>
              <h3>{group[0] as string}</h3>
              {(group.slice(1) as string[][]).map(([label, href]) => (
                <Link href={href} key={href}>
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} HIPANAW. Made for exploring Bukidnon.</span>
          <div>
            <span className="prototype-label">Interactive prototype</span>
            <Link href="/terms">Terms</Link>
            <Link href="/privacy">Privacy</Link>
            <span>PHP · English</span>
          </div>
        </div>
      </footer>
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {[
          [House, 'Home', '/'],
          [Compass, 'Explore', '/explore'],
          [Route, 'Trips', '/trips'],
          [Heart, 'Saved', '/saved'],
          [UserRound, 'Profile', '/profile'],
        ].map(([Icon, label, href]) => {
          const I = Icon as typeof House;
          return (
            <Link key={String(href)} href={String(href)} className={path === href ? 'active' : ''}>
              <I size={21} />
              <span>{String(label)}</span>
            </Link>
          );
        })}
      </nav>
      <Modal open={menu} onClose={() => setMenu(false)} title="Find your next adventure">
        <nav className="mobile-nav-list">
          {[
            ...nav,
            ['My Trips', '/trips'],
            ['Notifications', '/notifications'],
            ['Partner Dashboard', '/partner'],
          ].map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setMenu(false)}>
              {label}
              <ArrowRight size={17} />
            </Link>
          ))}
        </nav>
      </Modal>
      <Modal open={search} onClose={() => setSearch(false)} title="Where will curiosity take you?">
        <form
          className="search-dialog-form"
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(false);
            router.push(`/search?q=${encodeURIComponent(query)}`);
          }}
        >
          <Search size={20} />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search places, stays, vehicles, or experiences"
            placeholder="Search places, stays, vehicles, or experiences"
          />
          <button className="icon-button" type="submit" aria-label="See search results">
            <ArrowRight size={20} />
          </button>
        </form>
        <div className="eyebrow small">{query ? 'Suggestions' : 'A little inspiration'}</div>
        <div className="search-suggestions">
          {results.map((x) => (
            <Link key={x.id} href={`/listing/${x.id}`} onClick={() => setSearch(false)}>
              <Photo src={x.image} alt="" />
              <span>
                <strong>{x.name}</strong>
                <small>
                  {kindLabel[x.kind]} · {x.location}
                </small>
              </span>
              <ArrowUpRight size={18} />
            </Link>
          ))}
          {!results.length && <p>No suggestions yet. Try “cabin”, “Valencia”, or “adventure”.</p>}
        </div>
        <Button
          className="full-width"
          href={`/search?q=${encodeURIComponent(query)}`}
          onClick={() => setSearch(false)}
        >
          Search all of HIPANAW
          <ArrowRight size={16} />
        </Button>
      </Modal>
    </>
  );
}
