'use client';
import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';
import {
  ArrowRight,
  Heart,
  MapPin,
  Star,
  X,
  Mountain,
  ShieldCheck,
  Compass,
  Check,
  type LucideIcon,
} from 'lucide-react';
import { useStore } from './store';
import type { Listing } from '@/lib/types';
import { money } from '@/lib/travel';

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`logo ${light ? 'logo-light' : ''}`} aria-label="HIPANAW home">
      <svg viewBox="0 0 40 36" fill="none" aria-hidden="true">
        <path
          d="M3 29 16 7l8 13 5-8 9 17H3Z"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="m11 29 8-11 7 11M13 12l4 5 3-3"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
      <span>
        hipanaw<span className="logo-dot">.</span>
      </span>
    </Link>
  );
}
export function Button({
  children,
  href,
  onClick,
  variant = 'primary',
  className = '',
  disabled = false,
  type = 'button',
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'light';
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit';
}) {
  const classes = `btn btn-${variant} ${className}`;
  return href ? (
    <Link className={classes} href={href} onClick={onClick}>
      {children}
    </Link>
  ) : (
    <button type={type} className={classes} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}
export function Photo({
  src,
  alt,
  className = '',
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  const basePath = process.env.NEXT_PUBLIC_PAGES_BASE_PATH ?? '';
  const imageSrc = src.startsWith('/') && !src.startsWith('//') ? `${basePath}${src}` : src;
  const fallbackSrc = `${basePath}/images/bukidnon-hero.png`;

  return (
    <img
      className={`photo ${className}`}
      src={imageSrc}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      onError={(e) => {
        if (e.currentTarget.getAttribute('src') !== fallbackSrc) e.currentTarget.src = fallbackSrc;
      }}
    />
  );
}
export function Rating({ value, count }: { value: number; count?: number }) {
  return (
    <span className="rating">
      <Star size={13} fill="currentColor" />
      <strong>{value.toFixed(1)}</strong>
      {count !== undefined && <span>({count})</span>}
    </span>
  );
}
export function Badge({ children, soft = false }: { children: ReactNode; soft?: boolean }) {
  return <span className={`badge ${soft ? 'badge-soft' : ''}`}>{children}</span>;
}
export function Favorite({ id, className = '' }: { id: string; className?: string }) {
  const { state, toggleFavorite } = useStore();
  const saved = state.favorites.includes(id);
  return (
    <button
      className={`favorite ${saved ? 'is-saved' : ''} ${className}`}
      aria-label={saved ? 'Remove from saved' : 'Save to favorites'}
      aria-pressed={saved}
      onClick={() => toggleFavorite(id)}
    >
      <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
    </button>
  );
}
export function ListingCard({
  listing,
  editorial = false,
}: {
  listing: Listing;
  editorial?: boolean;
}) {
  return (
    <article className={`listing-card ${editorial ? 'editorial-card' : ''}`}>
      <div className="card-image-wrap">
        <Link href={`/listing/${listing.id}`} tabIndex={-1} aria-hidden="true">
          <Photo src={listing.image} alt={listing.name} />
        </Link>
        <Favorite id={listing.id} />
        {listing.featured && (
          <span className="image-tag">
            <ShieldCheck size={12} /> Traveler favorite
          </span>
        )}
        {listing.kind === 'destination' && <span className="category-tag">{listing.category}</span>}
      </div>
      <div className="card-content">
        <div className="card-location">
          <MapPin size={12} />
          {listing.location}
        </div>
        <div className="card-title-row">
          <h3>
            <Link href={`/listing/${listing.id}`}>{listing.name}</Link>
          </h3>
          <Rating value={listing.rating} />
        </div>
        {listing.kind === 'destination' ? (
          <>
            <p className="card-description">{listing.description.split('.')[0]}.</p>
            <span className="card-detail">
              {listing.duration} <span>·</span> {listing.category}
            </span>
          </>
        ) : (
          <>
            <p className="card-detail">
              {listing.kind === 'experience'
                ? `${listing.duration} · ${listing.difficulty}`
                : listing.tags.slice(0, 3).join(' · ')}
            </p>
            <div className="card-price">
              <strong>{money(listing.price)}</strong>
              <span>/ {listing.unit}</span>
              <span className="available-dot">Available</span>
            </div>
          </>
        )}
      </div>
    </article>
  );
}
export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel = 'View all',
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {href && (
        <Link className="text-link" href={href}>
          {linkLabel}
          <ArrowRight size={17} />
        </Link>
      )}
    </div>
  );
}
export function PageIntro({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-intro">
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <div className="page-title-row">
        <div>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
export function EmptyState({
  title,
  description,
  href,
  label = 'Explore Bukidnon',
  icon: Icon = Compass,
}: {
  title: string;
  description: string;
  href?: string;
  label?: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={32} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {href && (
        <Button href={href}>
          {label}
          <ArrowRight size={16} />
        </Button>
      )}
    </div>
  );
}
export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    else if (!open && dialog?.open) dialog.close();
    if (open) {
      const previous = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = previous;
      };
    }
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? 'modal-wide' : ''}`}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-label={title}
    >
      <div className="modal-header">
        <h2>{title}</h2>
        <button className="icon-button" aria-label="Close dialog" onClick={onClose}>
          <X size={20} />
        </button>
      </div>
      <div className="modal-body">{children}</div>
    </dialog>
  );
}
export function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}
export function DemoNote({ children }: { children?: ReactNode }) {
  return (
    <div className="demo-note">
      <ShieldCheck size={17} />
      <span>
        {children ||
          'Prototype preview · Listings, prices, reviews, and verification badges are illustrative.'}
      </span>
    </div>
  );
}
export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <Link href="/">Home</Link>
      {items.map((x, i) => (
        <span key={i}>
          <span aria-hidden="true">/</span>
          {x.href ? (
            <Link href={x.href}>{x.label}</Link>
          ) : (
            <span aria-current="page">{x.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
export function CheckLine({ children }: { children: ReactNode }) {
  return (
    <div className="check-line">
      <Check size={16} />
      {children}
    </div>
  );
}
export function TrailArt() {
  return (
    <svg className="trail-art" viewBox="0 0 500 400" fill="none" aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path
          key={i}
          d={`M-40 ${260 + i * 19} C100 ${-20 + i * 24},200 ${490 + i * 7},320 ${150 + i * 18} S570 ${140 + i * 19},560 20`}
          stroke="currentColor"
          strokeWidth="1"
        />
      ))}
    </svg>
  );
}
