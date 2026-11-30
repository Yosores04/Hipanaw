'use client';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Heart,
  Route,
  MapPin,
  Mountain,
  UsersRound,
  Mail,
  MessageCircle,
  ChevronDown,
  Eye,
  Receipt,
  LockKeyhole,
} from 'lucide-react';
import { Button, PageIntro, Photo, Field, DemoNote, TrailArt } from '@/components/ui';
import { photos } from '@/data/catalog';
import { useStore } from '@/components/store';
const articles: Record<
  string,
  {
    eyebrow: string;
    title: string;
    description: string;
    sections: { title: string; body: string }[];
  }
> = {
  safety: {
    eyebrow: 'GOOD JOURNEYS START WITH CLARITY',
    title: 'Explore with a little more confidence.',
    description:
      'Clear information, thoughtful choices, and honest expectations. Here’s how we’re designing a better way to travel together.',
    sections: [
      {
        title: 'Know who you’re booking with',
        body: 'HIPANAW’s concept brings local provider profiles, listing details, and traveler reviews into one place. The verified badges in this prototype demonstrate a future review process; they do not represent completed identity, license, or property checks.',
      },
      {
        title: 'See the price before you decide',
        body: 'Sample rates show their unit: per night, per day, or per person. Checkout shows the duration, guest count, and a separate 5% demo service fee. Destination entry estimates are paid locally and excluded from checkout.',
      },
      {
        title: 'Make an informed plan',
        body: 'Itineraries, travel times, map pins, opening details, and activity requirements are illustrative. Before a real trip, check weather, road access, provider availability, transport requirements, and local guidance directly.',
      },
      {
        title: 'Keep sensitive information private',
        body: 'This prototype does not collect payment credentials or connect to bank accounts. Use fictional traveler details. Demo data is stored in this browser and can be cleared from Profile → Security.',
      },
      {
        title: 'A shared responsibility',
        body: 'Respect local communities, follow the instructions of qualified guides, leave natural spaces as you found them, and choose activities suited to your group. For urgent assistance, contact the appropriate local emergency service directly.',
      },
    ],
  },
  cancellation: {
    eyebrow: 'A LITTLE FLEXIBILITY FOR THE ROAD AHEAD',
    title: 'When plans take a different turn.',
    description: 'Understand the sample cancellation experience before you book.',
    sections: [
      {
        title: 'Cancelling a demo trip',
        body: 'Open My Trips, select an Upcoming booking, and choose Cancel booking. Confirm your choice and the entire trip moves to Cancelled, including its stay, vehicle, and activity reservations. This action affects only the local demo.',
      },
      {
        title: 'No payment, no refund needed',
        body: 'HIPANAW does not charge any money in this prototype. Selecting GCash, Maya, or a card only previews a payment method. No real reservation is made and no financial refund is processed.',
      },
      {
        title: 'How real policies would work',
        body: 'A production listing would display provider-specific cancellation deadlines, eligible refunds, fees, no-show rules, and rescheduling terms before checkout. Those terms would vary by provider and offering; this prototype does not promise a universal refund policy.',
      },
      {
        title: 'Changes and weather',
        body: 'For a real reservation, speak directly with the provider about date changes, transport delays, weather, or activity access. The demo partner message interface does not send messages to anyone.',
      },
    ],
  },
  terms: {
    eyebrow: 'THE DETAILS, IN PLAIN LANGUAGE',
    title: 'Prototype terms of use.',
    description: 'A demonstration of what easier Bukidnon travel could look like.',
    sections: [
      {
        title: 'Purpose of this prototype',
        body: 'HIPANAW is an interactive product demonstration. It is not an operating booking marketplace. Listings, providers, prices, reviews, analytics, verification indicators, and availability are fictional or illustrative unless explicitly stated otherwise.',
      },
      {
        title: 'No real transactions',
        body: 'Using checkout creates a local demo record only. No payment is collected, no reservation contract is formed, and no provider is contacted. Do not treat a demo confirmation as permission to access a property, vehicle, or activity.',
      },
      {
        title: 'Content and imagery',
        body: 'Destination names provide context for the product concept. Generated landscapes and stock photographs are illustrative placeholders and do not reliably depict the named locations, vehicles, or properties. Replace all demo content with reviewed, authorized materials before commercial launch.',
      },
      {
        title: 'Your use of the demo',
        body: 'Use fictional personal information and do not upload sensitive images or financial credentials. Content you enter stays in your browser. You can reset local demo data from Profile → Security.',
      },
      {
        title: 'Before a commercial launch',
        body: 'A production service would need reviewed provider agreements, applicable consumer terms, a complete privacy policy, security and payment controls, and operational support. This page is product demonstration copy, not a final commercial legal agreement.',
      },
    ],
  },
  privacy: {
    eyebrow: 'YOUR INFORMATION, EXPLAINED SIMPLY',
    title: 'A clear view of your data.',
    description: 'Here’s what this local prototype stores and what it doesn’t.',
    sections: [
      {
        title: 'What stays in your browser',
        body: 'Saved places, trip preferences, itineraries, demo bookings, traveler names and email addresses, profile edits, reviews, optional uploaded images, and partner dashboard changes are saved using localStorage on this device. They are not sent to a HIPANAW account database.',
      },
      {
        title: 'No real payment information',
        body: 'The prototype never asks for card numbers, wallet PINs, or bank credentials. Payment method selection is a simulation and stores only the selected method name.',
      },
      {
        title: 'Local persistence has limits',
        body: 'Anyone with access to this browser profile may be able to view its saved demo data. Private browsing, browser cleanup, or clearing site data may remove it. The prototype does not synchronize records across devices.',
      },
      {
        title: 'Images and services',
        body: 'Fonts and bundled placeholder images are served with this local app. There are no paid map APIs, advertising trackers, or live payment services. If you deploy or modify the project, review the data behavior of any added hosting, assets, analytics, or integrations.',
      },
      {
        title: 'Clear your data',
        body: 'Use Profile → Security → Reset demo data to clear the main demo records. You can also clear this site’s local storage through your browser settings. For this prototype, use made-up details instead of real personal or sensitive information.',
      },
    ],
  },
};
const faqs = [
  {
    q: 'What can I do with this prototype?',
    a: 'Explore destinations, filter stays and vehicles, save favorites, build an itinerary, complete simulated checkout, view your trip, and try the partner dashboard. It is a complete product preview with browser-local demo data.',
  },
  {
    q: 'Does a booking reserve a real stay or vehicle?',
    a: 'No. All bookings and payments are simulated. A confirmation is saved only in your browser and is not sent to a provider. Contact actual tourism businesses separately before traveling.',
  },
  {
    q: 'How does the trip planner work?',
    a: 'Set your dates, group size, budget, interests, and activities. The planner selects sample stops from the local catalog. You can add listings, change stop times, move stops up or down, remove items, and save your plan.',
  },
  {
    q: 'Will my saved trip still be here tomorrow?',
    a: 'Your data is stored in this browser. It stays after a refresh, but it does not sync between devices. Clearing browser data or using private browsing can remove it.',
  },
  {
    q: 'How do I cancel a demo reservation?',
    a: 'Open My Trips, find the Upcoming booking, and choose Cancel booking. The booking moves to Cancelled. No real charge or refund is involved.',
  },
  {
    q: 'How do I try the partner dashboard?',
    a: 'Choose Become a Partner from the homepage or footer. Switch between accommodation, vehicle rental, and experience roles, then create or edit a listing, toggle calendar availability, or preview a guest message.',
  },
  {
    q: 'Are the photos and map exact?',
    a: 'No. Photographs are replaceable illustrative assets. The map is schematic and its pins are approximate. It is not a navigation service. Confirm locations, access, and current information with local providers.',
  },
];
export function Information({ slug }: { slug: string }) {
  const { notify } = useStore();
  const [sent, setSent] = useState(false);
  if (slug === 'about')
    return (
      <>
        <section className="container about-hero">
          <div>
            <div className="eyebrow">ROOTED IN THE HIGHLANDS</div>
            <h1>
              Some places deserve
              <br />a little more
              <br />
              <span>of your time.</span>
            </h1>
            <p>HIPANAW — Explore Bukidnon.</p>
            <p>
              HIPANAW brings the pieces of a great trip together, so you can spend less time
              planning and more time being there.
            </p>
            <Button href="/explore">
              Find your Bukidnon
              <ArrowUpRight size={17} />
            </Button>
          </div>
          <div className="about-image">
            <Photo
              src={photos.hills}
              alt="Original illustrative Bukidnon-inspired highland landscape"
              priority
            />
            <span>
              <MapPin size={14} />
              Made for exploring Bukidnon.
            </span>
          </div>
        </section>
        <section className="about-story">
          <div className="container">
            <span className="eyebrow">ONE PLATFORM. SO MANY POSSIBILITIES.</span>
            <h2>
              A place to stay. A way to get there.
              <br />A story waiting to happen.
            </h2>
            <div>
              <p>
                Planning a trip shouldn’t mean jumping between websites, scattered messages, and a
                dozen open tabs. The best part of travel is what happens when you arrive.
              </p>
              <p>
                HIPANAW connects discovery, accommodation, transport, local experiences, and trip
                planning in one thoughtful space. Built around Bukidnon, and the people who make it
                worth exploring.
              </p>
            </div>
          </div>
        </section>
        <section className="container section about-values">
          {[
            {
              icon: Mountain,
              title: 'A little closer to nature.',
              text: 'The rolling hills, quiet trails, and wide-open skies are more than a backdrop. They’re the reason we started.',
            },
            {
              icon: UsersRound,
              title: 'Good things grow locally.',
              text: 'Create room for local hosts, rental owners, guides, and small businesses to share what they do best.',
            },
            {
              icon: Route,
              title: 'Your way is the best way.',
              text: 'A slow weekend or a full adventure. Make a trip that fits your curiosity, your people, and your pace.',
            },
          ].map((x) => (
            <article key={x.title}>
              <x.icon size={29} />
              <h3>{x.title}</h3>
              <p>{x.text}</p>
            </article>
          ))}
        </section>
        <section className="container partner-banner">
          <div>
            <div className="eyebrow">LET’S GO A LITTLE FURTHER, TOGETHER</div>
            <h2>
              Your corner of Bukidnon.
              <br />A whole world of possibilities.
            </h2>
            <p>Share your stay, your service, your local story.</p>
          </div>
          <Button href="/partner" variant="light">
            Explore the partner space
            <ArrowUpRight size={16} />
          </Button>
          <TrailArt />
        </section>
      </>
    );
  if (slug === 'help')
    return (
      <div className="container information-page">
        <PageIntro
          eyebrow="A LITTLE GUIDANCE FOR YOUR JOURNEY"
          title="How can we help you explore?"
          description="Good questions deserve clear answers. Here are a few to get you started."
        />
        <div className="help-layout">
          <section className="faq-list">
            {faqs.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>
                  {f.q}
                  <ChevronDown size={17} />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </section>
          <aside className="panel help-aside">
            <MessageCircle size={29} />
            <h2>A little more help?</h2>
            <p>Explore the contact preview or learn more about the platform concept.</p>
            <Button href="/contact">
              Get in touch
              <ArrowRight size={15} />
            </Button>
            <Link href="/safety" className="text-link">
              Trust & safety
              <ArrowRight size={14} />
            </Link>
          </aside>
        </div>
      </div>
    );
  if (slug === 'contact')
    return (
      <div className="container information-page">
        <PageIntro
          eyebrow="GOOD THINGS START WITH A CONVERSATION"
          title="Let’s talk about the highlands."
          description="A question, a local story, or an idea for working together. We’re glad you’re here."
        />
        <div className="contact-layout">
          <section className="contact-story">
            <div className="contact-icon">
              <Mail size={29} />
            </div>
            <h2>A place for local connections.</h2>
            <p>
              Whether you’re planning your next escape or sharing your own corner of Bukidnon,
              HIPANAW is built around people.
            </p>
            <div className="contact-detail">
              <MapPin size={18} />
              <span>
                <strong>Our inspiration</strong>
                <p>Bukidnon, Philippines</p>
              </span>
            </div>
            <div className="contact-detail">
              <UsersRound size={18} />
              <span>
                <strong>For local businesses</strong>
                <Link href="/partner" className="text-link">
                  Explore the partner dashboard
                  <ArrowRight size={13} />
                </Link>
              </span>
            </div>
            <DemoNote>
              This is a contact form preview. Messages are not sent or monitored. For actual
              reservations or urgent concerns, contact the real provider directly.
            </DemoNote>
          </section>
          <section className="panel">
            {sent ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <CheckCircle2 size={32} />
                </div>
                <h3>Your message preview is ready.</h3>
                <p>
                  This demonstrates the contact form’s success state. No message was sent or stored
                  externally.
                </p>
                <Button variant="secondary" onClick={() => setSent(false)}>
                  Write another demo message
                </Button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
              >
                <h2>A little hello.</h2>
                <div className="form-grid contact-fields">
                  <Field label="Your name">
                    <input required minLength={2} placeholder="Alex Santos" />
                  </Field>
                  <Field label="Email address">
                    <input required type="email" placeholder="alex@example.com" />
                  </Field>
                  <div className="span-2">
                    <Field label="What’s on your mind?">
                      <select>
                        <option>Planning a trip</option>
                        <option>Becoming a partner</option>
                        <option>Sharing feedback</option>
                        <option>A general question</option>
                      </select>
                    </Field>
                  </div>
                  <div className="span-2">
                    <Field label="Your message">
                      <textarea
                        required
                        minLength={10}
                        maxLength={1500}
                        placeholder="Tell us a little more…"
                      />
                    </Field>
                  </div>
                </div>
                <Button type="submit" className="full-width settings-save">
                  Preview message submission
                  <ArrowRight size={16} />
                </Button>
                <span className="subtle-note centered">
                  Demo only. Use fictional contact details.
                </span>
              </form>
            )}
          </section>
        </div>
      </div>
    );
  const article = articles[slug];
  if (!article) return null;
  return (
    <div className="container information-page">
      <PageIntro
        eyebrow={article.eyebrow}
        title={article.title}
        description={article.description}
      />
      {slug === 'safety' && (
        <div className="trust-pillars">
          {[
            { icon: ShieldCheck, label: 'Transparent provider profiles' },
            { icon: Receipt, label: 'Clear price breakdowns' },
            { icon: Eye, label: 'Honest prototype labels' },
          ].map((x) => (
            <div key={x.label}>
              <x.icon size={23} />
              <strong>{x.label}</strong>
            </div>
          ))}
        </div>
      )}
      <div className="article-layout">
        <nav aria-label="Page sections">
          {article.sections.map((s, i) => (
            <a key={s.title} href={`#section-${i}`}>
              {s.title}
              <ArrowRight size={13} />
            </a>
          ))}
          <Link href="/help" className="text-link">
            More questions?
            <ArrowRight size={14} />
          </Link>
        </nav>
        <article className="information-article">
          {article.sections.map((s, i) => (
            <section id={`section-${i}`} key={s.title}>
              <span>0{i + 1}</span>
              <div>
                <h2>{s.title}</h2>
                <p>{s.body}</p>
              </div>
            </section>
          ))}
          <DemoNote>
            HIPANAW is an interactive prototype. These pages describe demo behavior and do not make
            guarantees about a live service.
          </DemoNote>
        </article>
      </div>
    </div>
  );
}
