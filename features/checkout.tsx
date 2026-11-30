'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ShieldCheck,
  CreditCard,
  CalendarDays,
  UsersRound,
  CheckCircle2,
  MapPin,
  Route,
  LockKeyhole,
} from 'lucide-react';
import { useStore } from '@/components/store';
import { tripPrice, money, dateLabel, validateTrip } from '@/lib/travel';
import { Button, Field, Photo, EmptyState, DemoNote, Badge } from '@/components/ui';
import { catalog, kindLabel } from '@/data/catalog';
const steps = ['Your options', 'Review trip', 'Traveler details', 'Payment', 'Confirmation'];
export function Checkout() {
  const { state, setConfig, confirmBooking, ready } = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(state.profile.name);
  const [email, setEmail] = useState(state.profile.email);
  const [phone, setPhone] = useState('');
  const [payment, setPayment] = useState('GCash');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const busy = useRef(false);
  const price = tripPrice(state.trip);
  const bookable = price.lines.filter((x) => x.listing.kind !== 'destination');
  const booking = state.bookings.find((x) => x.id === params.get('reference'));
  useEffect(() => {
    if (ready) {
      setName(state.profile.name);
      setEmail(state.profile.email);
    }
  }, [ready, state.profile.name, state.profile.email]);
  function next() {
    const err = validateTrip(state.trip.config);
    if (err) {
      setError(err);
      return;
    }
    const capacity = bookable.find((x) => x.listing.capacity < state.trip.config.travelers);
    if (capacity) {
      setError(
        `${capacity.listing.name} supports up to ${capacity.listing.capacity} travelers. Change your group size or choose another listing.`
      );
      return;
    }
    setError('');
    setStep(step + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function complete() {
    if (!agreed || busy.current) return;
    busy.current = true;
    setProcessing(true);
    const booking = confirmBooking(payment, name.trim(), email.trim());
    router.replace(`/checkout?reference=${booking.id}`);
  }
  if (!ready)
    return (
      <div className="container empty-state" role="status">
        Gathering your trip details…
      </div>
    );
  if (booking)
    return (
      <div className="page-surface">
        <div className="confirmation-page container">
          <div className="confirmation-check">
            <Check size={34} />
          </div>
          <div className="eyebrow">THIS IS WHERE THE GOOD PART BEGINS</div>
          <h1>Your highland escape is all set.</h1>
          <p>
            Your demo bookings are together, and your itinerary is ready.
            <br />
            All that’s left is a little anticipation.
          </p>
          <div className="confirmation-card panel">
            <div className="confirmation-card-head">
              <span>
                <small>BOOKING REFERENCE</small>
                <strong>{booking.id}</strong>
              </span>
              <Badge soft>
                <CheckCircle2 size={13} />
                Demo confirmed
              </Badge>
            </div>
            <h2>{booking.trip.config.name}</h2>
            <div className="confirmation-facts">
              <span>
                <CalendarDays size={17} />
                {dateLabel(booking.trip.config.start)} – {dateLabel(booking.trip.config.end)}
              </span>
              <span>
                <UsersRound size={17} />
                {booking.trip.config.travelers} travelers · {booking.traveler}
              </span>
            </div>
            <div className="divider" />
            {tripPrice(booking.trip)
              .lines.filter((x) => x.listing.kind !== 'destination')
              .map((x) => (
                <div className="confirmation-line" key={x.id}>
                  <Photo src={x.listing.image} alt="" />
                  <span>
                    <strong>{x.listing.name}</strong>
                    <small>{x.listing.provider}</small>
                  </span>
                  <CheckCircle2 size={17} />
                </div>
              ))}
            <div className="price-row total">
              <span>Simulated total</span>
              <strong>{money(booking.total)}</strong>
            </div>
            <div className="price-row">
              <span>Payment method</span>
              <span>{booking.payment} · Demo</span>
            </div>
            <DemoNote>
              No payment was collected. No reservation or email was sent to a real provider. This
              confirmation is saved in your browser.
            </DemoNote>
          </div>
          <div className="inline-actions confirmation-actions">
            <Button href="/trips">
              View my trip
              <ArrowRight size={16} />
            </Button>
            <Button href="/explore" variant="secondary">
              Keep exploring
            </Button>
          </div>
          <span className="subtle-note">Made for the moments you’ll remember.</span>
        </div>
      </div>
    );
  if (params.get('reference'))
    return (
      <EmptyState
        title="That confirmation isn’t in this browser."
        description="Demo bookings are stored on the device where they were created."
        href="/trips"
        label="View My Trips"
      />
    );
  if (!bookable.length)
    return (
      <div className="container section">
        <EmptyState
          title="A great trip starts with a good plan."
          description="Add a place to stay, a vehicle, or an experience before you check out. Destinations can be kept as itinerary stops."
          href="/planner"
          label="Build your trip"
        />
      </div>
    );
  return (
    <div className="page-surface">
      <div className="container checkout-page">
        <Link href="/planner" className="back-link">
          <ArrowLeft size={15} />
          Back to your trip
        </Link>
        <div className="checkout-heading">
          <div className="eyebrow">ALL YOUR PLANS. ONE SIMPLE CHECKOUT.</div>
          <h1>Let’s make it a trip.</h1>
          <p>A few details, then you’re on your way.</p>
        </div>
        <ol className="checkout-progress">
          {steps.map((s, i) => (
            <li key={s} className={i === step ? 'active' : i < step ? 'done' : ''}>
              <span>{i < step ? <Check size={13} /> : String(i + 1).padStart(2, '0')}</span>
              {s}
            </li>
          ))}
        </ol>
        <div className="checkout-layout">
          <section className="panel checkout-main">
            <div className="checkout-step-title">
              <span>STEP {step + 1} OF 4</span>
              <h2>
                {
                  [
                    'Make a little room for adventure.',
                    'Everything, just as you planned.',
                    'Who’s coming along?',
                    'One last step. Then the open road.',
                  ][step]
                }
              </h2>
              <p>
                {
                  [
                    'Confirm your dates and group size.',
                    'Here’s what you’re reserving in this demo.',
                    'Use sample details for this prototype.',
                    'Choose a payment method to preview the experience.',
                  ][step]
                }
              </p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                step === 3 ? complete() : next();
              }}
            >
              {step === 0 && (
                <>
                  <div className="form-grid">
                    <Field label="Arrival date">
                      <input
                        required
                        type="date"
                        value={state.trip.config.start}
                        onChange={(e) => setConfig({ ...state.trip.config, start: e.target.value })}
                      />
                    </Field>
                    <Field label="Departure date">
                      <input
                        required
                        type="date"
                        min={state.trip.config.start}
                        value={state.trip.config.end}
                        onChange={(e) => setConfig({ ...state.trip.config, end: e.target.value })}
                      />
                    </Field>
                    <Field label="Number of travelers">
                      <input
                        type="number"
                        required
                        min="1"
                        max="12"
                        value={state.trip.config.travelers}
                        onChange={(e) =>
                          setConfig({ ...state.trip.config, travelers: Number(e.target.value) })
                        }
                      />
                    </Field>
                    <Field label="Trip name">
                      <input
                        required
                        value={state.trip.config.name}
                        onChange={(e) => setConfig({ ...state.trip.config, name: e.target.value })}
                      />
                    </Field>
                  </div>
                  <div className="checkout-option-note">
                    <CalendarDays size={21} />
                    <span>
                      <strong>{price.nights} nights in the highlands</strong>
                      <p>
                        Stay and vehicle prices cover your selected duration. Activities are priced
                        per traveler.
                      </p>
                    </span>
                  </div>
                </>
              )}
              {step === 1 && (
                <>
                  <div className="checkout-review-list">
                    {bookable.map((x) => (
                      <article key={x.id}>
                        <Photo src={x.listing.image} alt="" />
                        <div>
                          <Badge soft>{kindLabel[x.listing.kind]}</Badge>
                          <h3>{x.listing.name}</h3>
                          <p>{x.listing.provider}</p>
                          <span>
                            {money(x.listing.price)} × {x.quantity}{' '}
                            {x.listing.kind === 'stay'
                              ? 'nights'
                              : x.listing.kind === 'vehicle'
                                ? 'days'
                                : 'travelers'}
                          </span>
                        </div>
                        <strong>{money(x.amount)}</strong>
                      </article>
                    ))}
                  </div>
                  <DemoNote>
                    Demo cancellation: cancel from My Trips at any time. Real provider-specific
                    policies must be agreed before an actual reservation.
                  </DemoNote>
                  {price.entryFees > 0 && (
                    <p className="small-caption entry-note">
                      Destination entry fees of about {money(price.entryFees)} are paid locally and
                      aren’t included in this checkout.
                    </p>
                  )}
                </>
              )}
              {step === 2 && (
                <>
                  <div className="form-grid">
                    <div className="span-2">
                      <Field label="Full name">
                        <input
                          required
                          minLength={2}
                          autoComplete="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                        />
                      </Field>
                    </div>
                    <Field label="Email address">
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                      />
                    </Field>
                    <Field label="Phone number">
                      <input
                        type="tel"
                        required
                        minLength={7}
                        maxLength={20}
                        pattern="[+0-9() -]{7,20}"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="09XX XXX XXXX"
                      />
                    </Field>
                    <div className="span-2">
                      <Field label="A note for your hosts (optional)">
                        <textarea
                          maxLength={400}
                          placeholder="Anything that would help make your stay a little better?"
                        />
                      </Field>
                    </div>
                  </div>
                  <DemoNote>
                    Sample information only. This prototype does not send email or contact
                    providers.
                  </DemoNote>
                </>
              )}
              {step === 3 && (
                <>
                  <div className="payment-options" role="radiogroup" aria-label="Payment method">
                    {['GCash', 'Maya', 'Credit / Debit Card'].map((method, i) => (
                      <label
                        className={`payment-option ${payment === method ? 'selected' : ''}`}
                        key={method}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={method}
                          checked={payment === method}
                          onChange={() => setPayment(method)}
                        />
                        <span className={`payment-logo payment-${i}`}>
                          {i === 0 ? 'G' : i === 1 ? 'maya' : <CreditCard size={24} />}
                        </span>
                        <span>
                          <strong>{method}</strong>
                          <small>
                            {i === 2
                              ? 'Visa · Mastercard · Demo card'
                              : 'Digital wallet · Demo only'}
                          </small>
                        </span>
                        <span className="radio-visual" />
                      </label>
                    ))}
                  </div>
                  <div className="simulation-note">
                    <ShieldCheck size={25} />
                    <div>
                      <strong>This is a payment simulation.</strong>
                      <p>
                        No account connection, card number, or wallet PIN is needed. No money will
                        be charged.
                      </p>
                    </div>
                  </div>
                  <label className="checkbox-label consent-label">
                    <input
                      type="checkbox"
                      required
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                    />
                    I understand this is a simulated booking and have reviewed the sample
                    cancellation policy.
                  </label>
                </>
              )}
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <div className="checkout-step-actions">
                {step > 0 ? (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setStep(step - 1);
                      setError('');
                    }}
                  >
                    <ArrowLeft size={15} />
                    Back
                  </Button>
                ) : (
                  <span />
                )}
                <Button type="submit" disabled={processing || (step === 3 && !agreed)}>
                  {step === 3 ? (processing ? 'Confirming…' : 'Confirm demo booking') : 'Continue'}
                  {!processing && <ArrowRight size={16} />}
                </Button>
              </div>
            </form>
          </section>
          <aside className="aside-sticky panel checkout-summary">
            <div className="checkout-summary-image">
              <Photo src={bookable[0].listing.image} alt="" />
              <span>
                <Route size={19} />
                Your Bukidnon escape
              </span>
            </div>
            <h2>{state.trip.config.name}</h2>
            <div className="summary-date">
              <CalendarDays size={14} />
              {dateLabel(state.trip.config.start)} – {dateLabel(state.trip.config.end)}
            </div>
            <div className="summary-date">
              <UsersRound size={14} />
              {state.trip.config.travelers} travelers · {bookable.length} bookings
            </div>
            <div className="divider" />
            {bookable.map((x) => (
              <div className="price-row" key={x.id}>
                <span>{x.listing.name}</span>
                <span>{money(x.amount)}</span>
              </div>
            ))}
            <div className="price-row">
              <span>Service fee (5%)</span>
              <span>{money(price.fee)}</span>
            </div>
            <div className="price-row total">
              <span>Total (PHP)</span>
              <strong>{money(price.total)}</strong>
            </div>
            <div className="booking-assurance">
              <ShieldCheck size={16} />
              Every cost, clearly shown.
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
