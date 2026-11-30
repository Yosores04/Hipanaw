'use client';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { catalog } from '@/data/catalog';
import { defaultConfig, moveItem, tripPrice, updateTripConfig } from '@/lib/travel';
import { validStoredState } from '@/lib/persistence';
import type {
  Booking,
  PartnerListing,
  PartnerPlan,
  Profile,
  Review,
  Trip,
  TripConfig,
  TripItem,
} from '@/lib/types';

type State = {
  favorites: string[];
  trip: Trip;
  bookings: Booking[];
  profile: Profile;
  reviews: Review[];
  partnerListings: PartnerListing[];
  partnerPlan: PartnerPlan;
  readNotifications: string[];
  partnerClosedDays: number[];
  messages: { id: string; text: string }[];
};
const initial = (): State => ({
  favorites: [],
  trip: { config: defaultConfig(), items: [], saved: false },
  bookings: [],
  profile: {
    name: 'Alex Santos',
    email: 'alex@example.com',
    phone: '',
    location: 'Cagayan de Oro',
    bio: 'Always taking the scenic route.',
    emailNotifications: true,
    tripReminders: true,
    currency: 'PHP',
    language: 'English',
  },
  reviews: [],
  partnerPlan: 'free',
  partnerListings: catalog
    .filter((x) => x.kind === 'stay')
    .slice(0, 3)
    .map((x) => ({
      ...x,
      amenities: x.tags.join(', '),
      transmission: 'Automatic',
      schedule: '09:00',
      requirements: '',
      image: x.image,
    })),
  readNotifications: [],
  partnerClosedDays: [],
  messages: [],
});
type Store = {
  state: State;
  ready: boolean;
  toast: string;
  notify: (text: string) => void;
  toggleFavorite: (id: string) => void;
  addItem: (listingId: string, day?: number) => void;
  removeItem: (id: string) => void;
  reorder: (id: string, direction: number) => void;
  updateItem: (id: string, patch: Partial<TripItem>) => void;
  setConfig: (config: TripConfig) => void;
  setTrip: (trip: Trip) => void;
  saveTrip: () => void;
  confirmBooking: (payment: string, traveler: string, email: string) => Booking;
  updateBooking: (id: string, status: Booking['status']) => void;
  updateProfile: (profile: Profile) => void;
  addReview: (review: Review) => void;
  saveListing: (listing: PartnerListing) => void;
  setPartnerPlan: (plan: PartnerPlan) => void;
  markRead: (id: string) => void;
  toggleClosedDay: (day: number) => void;
  sendMessage: (text: string) => void;
  reset: () => void;
};
const Context = createContext<Store | null>(null);
const KEY = 'hipanaw-demo-v1';
export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warned = useRef(false);
  function notify(text: string) {
    setToast(text);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(''), 4500);
  }
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (!validStoredState(saved)) throw Error('Invalid state');
        setState({ ...initial(), ...saved, profile: { ...initial().profile, ...saved.profile } });
      }
    } catch {
      notify('Saved demo data could not be loaded. A fresh session is ready.');
    }
    setReady(true);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      if (!warned.current) {
        notify('Browser storage is unavailable. Changes will last for this session.');
        warned.current = true;
      }
    }
  }, [state, ready]);
  const patch = (value: Partial<State>) => setState((s) => ({ ...s, ...value }));
  const value: Store = {
    state,
    ready,
    toast,
    notify,
    toggleFavorite: (id) => {
      setState((s) => ({
        ...s,
        favorites: s.favorites.includes(id)
          ? s.favorites.filter((x) => x !== id)
          : [...s.favorites, id],
      }));
    },
    addItem: (listingId, day = 1) => {
      const listing = catalog.find((x) => x.id === listingId);
      if (!listing) return;
      if (state.trip.items.some((x) => x.listingId === listingId)) {
        notify('Already in your trip. Adjust it in the planner.');
        return;
      }
      setState((s) => ({
        ...s,
        trip: {
          ...s.trip,
          saved: false,
          items: [
            ...s.trip.items,
            {
              id: crypto.randomUUID(),
              listingId,
              day,
              time: listing.kind === 'stay' ? '18:00' : '09:00',
            },
          ],
        },
      }));
      notify(`${listing.name} added to your trip.`);
    },
    removeItem: (id) =>
      setState((s) => ({
        ...s,
        trip: { ...s.trip, saved: false, items: s.trip.items.filter((x) => x.id !== id) },
      })),
    reorder: (id, direction) =>
      setState((s) => ({
        ...s,
        trip: { ...s.trip, saved: false, items: moveItem(s.trip.items, id, direction) },
      })),
    updateItem: (id, p) =>
      setState((s) => ({
        ...s,
        trip: {
          ...s.trip,
          saved: false,
          items: s.trip.items.map((x) => (x.id === id ? { ...x, ...p } : x)),
        },
      })),
    setConfig: (config) => setState((s) => ({ ...s, trip: updateTripConfig(s.trip, config) })),
    setTrip: (trip) => patch({ trip }),
    saveTrip: () => {
      setState((s) => ({ ...s, trip: { ...s.trip, saved: true } }));
      notify('Trip saved in this browser. Your next adventure is waiting.');
    },
    confirmBooking: (payment, traveler, email) => {
      const booking: Booking = {
        id: `HIP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        created: new Date().toISOString(),
        status: 'Upcoming',
        trip: structuredClone(state.trip),
        total: tripPrice(state.trip).total,
        payment,
        traveler,
        email,
      };
      setState((s) => ({
        ...s,
        bookings: [booking, ...s.bookings],
        trip: { ...s.trip, saved: true },
      }));
      return booking;
    },
    updateBooking: (id, status) => {
      setState((s) => ({
        ...s,
        bookings: s.bookings.map((x) => (x.id === id ? { ...x, status } : x)),
      }));
      notify(`Demo booking ${status.toLowerCase()}. No payment was charged.`);
    },
    updateProfile: (profile) => {
      patch({ profile });
      notify('Profile saved in this browser.');
    },
    addReview: (review) => {
      setState((s) => ({ ...s, reviews: [review, ...s.reviews] }));
      notify('Your demo review has been added.');
    },
    saveListing: (listing) => {
      setState((s) => ({
        ...s,
        partnerListings: s.partnerListings.some((x) => x.id === listing.id)
          ? s.partnerListings.map((x) => (x.id === listing.id ? listing : x))
          : [...s.partnerListings, listing],
      }));
      notify('Listing saved to your demo dashboard.');
    },
    setPartnerPlan: (partnerPlan) => {
      patch({ partnerPlan });
      notify(
        partnerPlan === 'plus'
          ? 'Partner Plus demo activated. No payment was taken.'
          : 'Switched to Free. Your demo records are still here.'
      );
    },
    markRead: (id) =>
      setState((s) => ({ ...s, readNotifications: [...new Set([...s.readNotifications, id])] })),
    toggleClosedDay: (day) =>
      setState((s) => ({
        ...s,
        partnerClosedDays: s.partnerClosedDays.includes(day)
          ? s.partnerClosedDays.filter((x) => x !== day)
          : [...s.partnerClosedDays, day],
      })),
    sendMessage: (text) => {
      setState((s) => ({ ...s, messages: [...s.messages, { id: crypto.randomUUID(), text }] }));
      notify('Demo reply saved. No message was sent externally.');
    },
    reset: () => {
      setState(initial());
      try {
        localStorage.removeItem('hipanaw-partner-settings');
      } catch {}
      notify('Demo data reset.');
    },
  };
  return (
    <Context.Provider value={value}>
      {children}
      {toast && (
        <div role="status" className="toast">
          <span className="toast-dot" />
          {toast}
        </div>
      )}
    </Context.Provider>
  );
}
export function useStore() {
  const value = useContext(Context);
  if (!value) throw new Error('StoreProvider missing');
  return value;
}
