'use client';

import { useState } from 'react';
import { ArrowUpRight, Check, Tags, ChartNoAxesCombined, Sprout, Sparkles } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import { useStore } from '@/components/store';
import { PARTNER_PLUS_PRICE, partnerPlanNames } from '@/lib/partner-plans';
import { money } from '@/lib/travel';
import type { PartnerPlan } from '@/lib/types';

const freeBenefits = [
  'Business profile and listings',
  'Receive inquiries and manage HIPANAW bookings',
  'Update prices and available dates',
  'Read and respond to guest reviews',
];
const plusBenefits = [
  {
    title: 'Booking and sales reports',
    description: 'See monthly bookings, cancellations, and booking revenue. Revenue is not profit.',
  },
  {
    title: 'See your most-booked offers',
    description: 'Compare bookings for your rooms, rental vehicles, or activities.',
  },
  {
    title: 'Discounts for selected dates',
    description: 'Set a discounted price for quieter dates and choose when the offer ends.',
  },
  {
    title: 'Download booking records',
    description: 'Save a spreadsheet of booking dates, amounts, and statuses for bookkeeping.',
  },
];
const comparison = [
  ['Business profile and listings', 'Included', 'Included'],
  ['Inquiries, bookings, availability & reviews', 'Included', 'Included'],
  ...plusBenefits.map(({ title }) => [title, '—', 'Planned for Plus']),
];

export function PartnerPlans() {
  const { state, ready, setPartnerPlan } = useStore();
  const [selection, setSelection] = useState<PartnerPlan | null>(null);
  const plus = state.partnerPlan === 'plus';

  function confirm() {
    if (!selection || !ready) return;
    setPartnerPlan(selection);
    setSelection(null);
  }

  return (
    <div className="partner-plans">
      <section className="plan-current" aria-label="Your subscription">
        <span className="plan-current-icon">
          <Sprout size={22} />
        </span>
        <div>
          <span className="plan-overline">YOUR CURRENT PLAN</span>
          <h2 data-testid="current-partner-plan" aria-live="polite">
            {ready ? partnerPlanNames[state.partnerPlan] : 'Loading your plan…'}
            {ready && plus && <span className="plan-demo-tag">Demo</span>}
          </h2>
          <p>
            {plus
              ? 'Your Plus preview is active. No charges or automatic renewals.'
              : 'A place for your business to be discovered. Free to get started.'}
          </p>
        </div>
        <span className="plan-preview-label">Plan preview · No payments taken</span>
      </section>

      <div className="plan-cards">
        <article className="plan-card" aria-labelledby="free-plan-title">
          <span className="plan-overline">START WITH THE ESSENTIALS</span>
          <h2 id="free-plan-title">Free</h2>
          <p>Put your corner of Bukidnon on the map.</p>
          <div className="plan-price">
            {money(0)}
            <span>/ month</span>
          </div>
          <span className="plan-price-caption">For getting your business discovered</span>
          <Button
            variant="secondary"
            disabled={!ready || !plus}
            onClick={() => setSelection('free')}
          >
            {plus ? 'Switch to Free' : 'Current plan'}
          </Button>
          <ul>
            {freeBenefits.map((benefit) => (
              <li key={benefit}>
                <Check size={17} aria-hidden="true" />
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
          <p className="plan-card-foot">Stay on Free for as long as it suits you.</p>
        </article>

        <article className="plan-card plan-card-plus" aria-labelledby="plus-plan-title">
          <span className="plan-overline">
            <Sparkles size={14} /> MORE ROOM TO GROW
          </span>
          <h2 id="plus-plan-title">Partner Plus</h2>
          <p>Understand your bookings. Plan your next offer.</p>
          <div className="plan-price">
            {money(PARTNER_PLUS_PRICE)}
            <span>/ month</span>
          </div>
          <span className="plan-price-caption">Proposed monthly price · Per business account</span>
          <Button variant="light" disabled={!ready || plus} onClick={() => setSelection('plus')}>
            {plus ? 'Current plan' : 'Preview Partner Plus'}
            {!plus && <ArrowUpRight size={17} />}
          </Button>
          <ul>
            <li>
              <Check size={17} aria-hidden="true" />
              <span>Everything in Free</span>
            </li>
            {plusBenefits.map(({ title, description }) => (
              <li key={title}>
                <Check size={17} aria-hidden="true" />
                <span className="plan-benefit-detail">
                  <strong>{title}</strong>
                  <small>{description}</small>
                </span>
              </li>
            ))}
          </ul>
          <p className="plan-card-foot">Monthly flexibility. No annual commitment.</p>
        </article>
      </div>

      <p className="plan-demo-explainer">
        This is a subscription preview. Advanced Plus tools are planned; selecting a plan does not
        activate them. You can explore the existing demo dashboard on either plan.
      </p>

      <section className="plan-value-grid" aria-label="Designed for local businesses">
        {[
          {
            icon: ChartNoAxesCombined,
            title: 'Understand your monthly sales',
            text: 'Planned reports summarize HIPANAW bookings and revenue so you can compare months.',
          },
          {
            icon: Tags,
            title: 'Offer deals for quieter dates',
            text: 'Planned discounts let you choose the price and dates. They do not guarantee bookings.',
          },
          {
            icon: Sprout,
            title: 'Grow at your own pace',
            text: 'Start free and choose a monthly plan when the tools make sense for your business.',
          },
        ].map(({ icon: Icon, title, text }) => (
          <article key={title}>
            <Icon size={23} />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </section>

      <section className="panel plan-comparison">
        <div className="plan-section-heading">
          <span className="plan-overline">A CLEAR VIEW</span>
          <h2>Find your fit.</h2>
          <p>Proposed plan benefits for stays, vehicle rentals, and local experiences.</p>
        </div>
        <div
          className="plan-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Compare partner plan benefits"
        >
          <table>
            <caption className="sr-only">Proposed Free and Partner Plus benefits</caption>
            <thead>
              <tr>
                <th scope="col">What’s included</th>
                <th scope="col">Free</th>
                <th scope="col">Partner Plus</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map(([feature, free, paid]) => (
                <tr key={feature}>
                  <th scope="row">{feature}</th>
                  <td>{free}</td>
                  <td>{paid}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="plan-faq" aria-label="Plan questions">
        <h2>A few things to know.</h2>
        <details>
          <summary>What does Plus add beyond the Free plan?</summary>
          <p>
            Free covers listing your business, handling HIPANAW bookings, updating availability, and
            guest reviews. Plus is proposed to add monthly reports, comparisons of your most-booked
            offers, scheduled discounts, and downloadable booking records. Basic prices can still be
            edited on Free. Plus adds reporting and promotion tools to the same business account.
          </p>
        </details>
        <details>
          <summary>Will I be charged in this demo?</summary>
          <p>
            No. Plan selection is a preview saved in this browser. There is no payment collection,
            billing date, or automatic renewal.
          </p>
        </details>
        <details>
          <summary>Does Plus replace the booking service fee?</summary>
          <p>
            No. The proposed subscription covers business tools. The existing 5% traveler service
            fee is a separate charge shown at booking checkout.
          </p>
        </details>
        <details>
          <summary>Can I switch back to Free?</summary>
          <p>
            Yes. You can switch back from this page. Your demo listings and records are preserved,
            and no cancellation fee is charged.
          </p>
        </details>
        <details>
          <summary>Does Plus guarantee more bookings?</summary>
          <p>
            No. Plus is designed to help you manage your business. It does not promise bookings,
            paid search ranking, or automatic syncing with other booking platforms.
          </p>
        </details>
      </section>

      <Modal
        open={selection !== null}
        onClose={() => setSelection(null)}
        title={selection === 'free' ? 'Switch back to Free?' : 'Preview Partner Plus'}
      >
        <div className="plan-confirm">
          <p>
            {selection === 'free'
              ? 'Your demo plan will change to Free immediately. Your listings and booking records will stay available.'
              : 'Explore what a Partner Plus membership could look like for your business.'}
          </p>
          <dl>
            <div>
              <dt>Selected plan</dt>
              <dd>{selection === 'free' ? 'Free' : 'Partner Plus'}</dd>
            </div>
            <div>
              <dt>Proposed monthly price</dt>
              <dd>{money(selection === 'free' ? 0 : PARTNER_PLUS_PRICE)}</dd>
            </div>
            <div>
              <dt>No payment today</dt>
              <dd>{money(0)}</dd>
            </div>
          </dl>
          <p className="plan-confirm-note">
            Demo only. No payment details required and no automatic charges. Advanced Plus tools are
            planned.
          </p>
          <div className="plan-confirm-actions">
            <Button variant="secondary" onClick={() => setSelection(null)}>
              {selection === 'free' ? 'Keep Partner Plus' : 'Not now'}
            </Button>
            <Button onClick={confirm} disabled={!ready}>
              {selection === 'free' ? 'Confirm Free plan' : 'Activate Plus demo'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
