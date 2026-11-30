'use client';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Search, SlidersHorizontal, Map, Grid2X2, X, ArrowRight, Check } from 'lucide-react';
import { catalog, interests, municipalities } from '@/data/catalog';
import { filterListings, money, type Filters } from '@/lib/travel';
import type { Kind } from '@/lib/types';
import {
  Button,
  ListingCard,
  PageIntro,
  EmptyState,
  Field,
  Modal,
  DemoNote,
} from '@/components/ui';
import { DiscoveryMap } from '@/components/discovery-map';
const copy = {
  destination: {
    eyebrow: 'FIND YOUR KIND OF SOMEWHERE',
    title: 'Explore Bukidnon.',
    description: 'Wide-open landscapes. Little local discoveries. Where will you go first?',
  },
  stay: {
    eyebrow: 'MAKE YOURSELF AT HOME',
    title: 'Stay a little closer to nature.',
    description: 'From cabins in the pines to welcoming local homes. Find your highland hideaway.',
  },
  vehicle: {
    eyebrow: 'THE JOURNEY IS PART OF THE ADVENTURE',
    title: 'Take the scenic route.',
    description: 'Find the right ride for your Bukidnon story. A quick escape or the whole crew.',
  },
  experience: {
    eyebrow: 'GO BEYOND THE ORDINARY',
    title: 'Make room for a little adventure.',
    description:
      'See Bukidnon through local eyes. Discover experiences you’ll bring home with you.',
  },
  all: {
    eyebrow: 'A WHOLE PROVINCE OF POSSIBILITIES',
    title: 'Find your next great story.',
    description: 'Search destinations, stays, vehicles, and experiences, all in one place.',
  },
};
export function Catalog({ kind = 'all', saved = false }: { kind?: Kind | 'all'; saved?: boolean }) {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [filters, setFilters] = useState<Filters>({ kind, maxPrice: 6000 });
  const [map, setMap] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [sort, setSort] = useState('recommended');
  const [page, setPage] = useState(1);
  const info = copy[kind];
  const categories =
    kind === 'destination'
      ? ['All', 'Nature', 'Adventure', 'Culture', 'Food', 'Relaxation', 'Family', 'Hidden Gems']
      : [
          'All',
          ...new Set(
            catalog
              .filter((x) => kind === 'all' || x.kind === kind)
              .map((x) => (kind === 'all' ? x.kind : x.category))
          ),
        ];
  const update = (value: Partial<Filters>) => {
    setFilters((f) => ({ ...f, ...value }));
    setPage(1);
  };
  let results = filterListings(catalog, { ...filters, query });
  if (sort === 'price') results = results.sort((a, b) => a.price - b.price);
  if (sort === 'rating') results = results.sort((a, b) => b.rating - a.rating);
  const visible = results.slice((page - 1) * 9, page * 9);
  const filterBody = (
    <>
      <Field label={kind === 'vehicle' ? 'Pickup location' : 'Location'}>
        <select
          value={filters.location || ''}
          onChange={(e) => update({ location: e.target.value })}
        >
          <option value="">Anywhere in Bukidnon</option>
          {municipalities.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </Field>
      <Field
        label={`Maximum price: ${money(filters.maxPrice || 6000)}`}
        hint={
          kind === 'stay' ? 'Per night' : kind === 'vehicle' ? 'Per day' : 'Per person / base unit'
        }
      >
        <input
          type="range"
          min="0"
          max="6000"
          step="100"
          value={filters.maxPrice}
          onChange={(e) => update({ maxPrice: Number(e.target.value) })}
        />
        <span className="range-labels">
          <span>₱0</span>
          <span>₱6,000</span>
        </span>
      </Field>
      {kind !== 'destination' && (
        <Field label={kind === 'vehicle' ? 'Seats' : 'Guest capacity'}>
          <select
            value={filters.capacity || 0}
            onChange={(e) => update({ capacity: Number(e.target.value) })}
          >
            <option value="0">Any group size</option>
            {[2, 4, 6, 8, 12].map((x) => (
              <option key={x} value={x}>
                {x}+ people
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field label="Guest rating">
        <select
          value={filters.rating || 0}
          onChange={(e) => update({ rating: Number(e.target.value) })}
        >
          <option value="0">All ratings</option>
          <option value="4.8">4.8 and above</option>
          <option value="4.9">4.9 and above</option>
        </select>
      </Field>
      {kind === 'stay' && (
        <Field label="Amenities">
          <select
            value={filters.amenity || ''}
            onChange={(e) => update({ amenity: e.target.value })}
          >
            <option value="">Any amenities</option>
            {['Wi-Fi', 'Free parking', 'Kitchen', 'Breakfast', 'Pool', 'Air conditioning'].map(
              (x) => (
                <option key={x}>{x}</option>
              )
            )}
          </select>
        </Field>
      )}
      {kind === 'vehicle' && (
        <Field label="Transmission">
          <select
            value={filters.transmission || ''}
            onChange={(e) => update({ transmission: e.target.value })}
          >
            <option value="">Any transmission</option>
            <option>Automatic</option>
            <option>Manual</option>
          </select>
        </Field>
      )}
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={!!filters.available}
          onChange={(e) => update({ available: e.target.checked })}
        />
        Available listings only
      </label>
      <Button
        variant="ghost"
        onClick={() => {
          setFilters({ kind, maxPrice: 6000 });
          setQuery('');
          setPage(1);
        }}
      >
        Reset all filters
      </Button>
      <DemoNote>Availability and prices are sample data. No live inventory is connected.</DemoNote>
    </>
  );
  return (
    <div className="container catalog-page">
      <PageIntro {...info} />
      <div className="catalog-search-bar">
        <Search size={20} />
        <input
          aria-label="Search listings"
          placeholder="Search a place, a feeling, an adventure…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
        />
        {query && (
          <button className="icon-button" aria-label="Clear search" onClick={() => setQuery('')}>
            <X size={17} />
          </button>
        )}
        <Button
          variant="secondary"
          className="filter-drawer-trigger"
          onClick={() => setDrawer(true)}
        >
          <SlidersHorizontal size={17} />
          Filters
        </Button>
        <Button variant={map ? 'primary' : 'secondary'} onClick={() => setMap(!map)}>
          {map ? <Grid2X2 size={17} /> : <Map size={17} />}
          <span>{map ? 'List view' : 'Map view'}</span>
        </Button>
      </div>
      <div className="filter-tabs catalog-tabs">
        {categories.map((x) => (
          <button
            key={x}
            className={
              (kind === 'all'
                ? (filters.kind || 'all') === x
                : (filters.category || 'All') === x) ||
              (x === 'All' && filters.kind === 'all' && kind === 'all')
                ? 'active'
                : ''
            }
            onClick={() =>
              kind === 'all' ? update({ kind: x === 'All' ? 'all' : x }) : update({ category: x })
            }
          >
            {kind === 'all' && x !== 'All' ? `${x[0].toUpperCase()}${x.slice(1)}s` : x}
          </button>
        ))}
      </div>
      <div className="catalog-layout">
        <aside className="filter-sidebar">
          <div className="filter-title">
            <h3>Find your fit</h3>
            <SlidersHorizontal size={17} />
          </div>
          {filterBody}
        </aside>
        <div className="catalog-results">
          <div className="results-heading">
            <span>
              <strong>{results.length}</strong> places to make memories
              {query && <> for “{query}”</>}
            </span>
            <label>
              Sort by{' '}
              <select
                aria-label="Sort results"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="recommended">Recommended</option>
                <option value="price">Price: low to high</option>
                <option value="rating">Top rated</option>
              </select>
            </label>
          </div>
          {results.length === 0 ? (
            <EmptyState
              title="A different path, perhaps?"
              description="No listings match all these filters. Try a nearby town or a wider price range."
            />
          ) : map ? (
            <DiscoveryMap listings={results} />
          ) : (
            <>
              <div className="card-grid catalog-grid">
                {visible.map((x) => (
                  <ListingCard key={x.id} listing={x} />
                ))}
              </div>
              {results.length > 9 && (
                <nav className="pagination" aria-label="Results pages">
                  {Array.from({ length: Math.ceil(results.length / 9) }, (_, i) => (
                    <button
                      key={i}
                      aria-current={page === i + 1 ? 'page' : undefined}
                      className={page === i + 1 ? 'active' : ''}
                      onClick={() => {
                        setPage(i + 1);
                        window.scrollTo({ top: 180, behavior: 'smooth' });
                      }}
                    >
                      {i + 1}
                    </button>
                  ))}
                </nav>
              )}
            </>
          )}
        </div>
      </div>
      <Modal open={drawer} onClose={() => setDrawer(false)} title="Find your fit">
        <div className="filter-form">
          {filterBody}
          <Button onClick={() => setDrawer(false)} className="full-width">
            Show {results.length} results
            <ArrowRight size={16} />
          </Button>
        </div>
      </Modal>
    </div>
  );
}
