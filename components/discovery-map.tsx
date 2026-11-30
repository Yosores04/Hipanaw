'use client';
import { useState } from 'react';
import Link from 'next/link';
import { MapPin, Mountain, Plus, Minus, ArrowUpRight, Compass } from 'lucide-react';
import type { Listing } from '@/lib/types';
import { Photo } from './ui';
import { money } from '@/lib/travel';
export function DiscoveryMap({
  listings,
  compact = false,
}: {
  listings: Listing[];
  compact?: boolean;
}) {
  const [selected, setSelected] = useState<Listing | undefined>(listings[0]);
  const [zoom, setZoom] = useState(1);
  return (
    <div className={`discovery-map ${compact ? 'compact-map' : ''}`}>
      <div className="map-canvas" style={{ transform: `scale(${zoom})` }}>
        <svg viewBox="0 0 700 600" preserveAspectRatio="none" aria-hidden="true">
          <rect width="700" height="600" fill="#e9eddf" />
          <path
            d="M320-20 200 90 240 200 170 260 280 410 160 620M560-20 440 130 510 290 390 420 440 620"
            stroke="#d4dfc9"
            strokeWidth="115"
            fill="none"
          />
          <path
            d="M180-20 250 130 400 300 345 410 440 620"
            stroke="#fff"
            strokeWidth="8"
            fill="none"
          />
          <path
            d="M180-20 250 130 400 300 345 410 440 620"
            stroke="#ddc69b"
            strokeWidth="3"
            fill="none"
          />
          <path
            d="M-20 250 200 270 400 300 700 220M-20 490 170 380 345 410 700 480"
            stroke="#fff"
            strokeWidth="5"
            fill="none"
          />
          <path
            d="M610-20 Q380 100 600 280 T570 620"
            stroke="#b8d8df"
            strokeWidth="6"
            fill="none"
          />
          {[1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={`M${40 + i * 15} 50 Q${210 + i * 9} 160 ${60 + i * 10} 360`}
              stroke="#d2dbc5"
              fill="none"
            />
          ))}
        </svg>
        <span className="map-region">BUKIDNON</span>
        <span className="map-town town-1">Manolo Fortich</span>
        <span className="map-town town-2">Malaybalay</span>
        <span className="map-town town-3">Valencia</span>
        <Mountain className="map-mountain" size={36} />
        {listings.map((x) => (
          <button
            key={x.id}
            style={{ left: `${x.map[0]}%`, top: `${x.map[1]}%` }}
            className={`map-pin ${selected?.id === x.id ? 'selected' : ''}`}
            aria-label={`Show ${x.name} on map`}
            onClick={() => setSelected(x)}
          >
            <MapPin size={15} />
            {x.kind === 'stay' ? money(x.price) : ''}
          </button>
        ))}
      </div>
      <div className="map-label">
        <Compass size={15} />
        Explore the highlands
      </div>
      <div className="map-controls">
        <button
          className="icon-button"
          aria-label="Zoom in"
          disabled={zoom >= 1.5}
          onClick={() => setZoom(Math.min(1.5, zoom + 0.1))}
        >
          <Plus size={18} />
        </button>
        <button
          className="icon-button"
          aria-label="Zoom out"
          disabled={zoom <= 1}
          onClick={() => setZoom(Math.max(1, zoom - 0.1))}
        >
          <Minus size={18} />
        </button>
      </div>
      {selected && listings.some((x) => x.id === selected.id) && (
        <Link href={`/listing/${selected.id}`} className="map-popup">
          <Photo src={selected.image} alt="" />
          <span>
            <strong>{selected.name}</strong>
            <small>{selected.location}</small>
          </span>
          <ArrowUpRight size={17} />
        </Link>
      )}
      <small className="map-disclaimer">
        Illustrative map · Pins are approximate, not for navigation
      </small>
    </div>
  );
}
