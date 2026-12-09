import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Building2, Check, ChevronDown, ShieldCheck, Sparkles, X } from 'lucide-react';
import { FindLogo } from '../components/FindLogo';

const CITY_META = {
  'new-york-city': {
    name: 'New York City',
    subtitle: 'Manhattan, Brooklyn, Queens & Bronx Flagship Brokerage',
    officeAddress: '112 Mercer Street, Suite 400, New York, NY 10012',
  },
  miami: {
    name: 'Miami',
    subtitle: 'Brickell, Coconut Grove, Coral Gables & Miami Beach',
    officeAddress: '1221 Brickell Avenue, Suite 900, Miami, FL 33131',
  },
  'east-hampton': {
    name: 'East Hampton',
    subtitle: 'East Hampton, Amagansett, Sag Harbor & Montauk',
    officeAddress: '64 Main Street, East Hampton, NY 11937',
  },
  philadelphia: {
    name: 'Philadelphia',
    subtitle: 'Rittenhouse Square, Society Hill & Main Line',
    officeAddress: '1700 Market Street, Suite 1200, Philadelphia, PA 19103',
  },
  hoboken: {
    name: 'Hoboken',
    subtitle: 'Hoboken Waterfront & Jersey City Gold Coast',
    officeAddress: '330 Sinatra Drive, Hoboken, NJ 07030',
  },
  saratoga: {
    name: 'Saratoga',
    subtitle: 'Saratoga Springs & Capital District',
    officeAddress: '428 Broadway, Saratoga Springs, NY 12866',
  },
  'staten-island': {
    name: 'Staten Island',
    subtitle: 'St. George, Todt Hill & South Shore',
    officeAddress: '155 Bay Street, Staten Island, NY 10301',
  },
};

const MEMBERSHIP_PLANS = [
  {
    name: 'FIND Zero',
    price: '$0 / mo',
    split: '70 / 30 Split',
    badge: 'No Monthly Fee',
    summary: 'Zero fixed overhead with full platform, legal review, and MLS access.',
    features: ['No desk or tech fees', 'Full transaction coordinator access', 'Branded listing presentations'],
  },
  {
    name: 'Flex 90',
    price: '$119 / mo',
    split: '90 / 10 Split',
    badge: 'Most Flexible',
    summary: 'Built for growing producers ready to keep 90% of every commission check.',
    features: ['90% commission from day one', 'Custom IDX agent website', 'On-demand marketing studio'],
  },
  {
    name: 'Core 100',
    price: '$549 / mo',
    split: '100% Commission',
    badge: 'Top Producer',
    summary: 'Keep 100% of your commission with a flat per-deal compliance fee.',
    features: ['100% split on all sales & rentals', 'Priority conference & lounge access', 'Equity ownership eligibility'],
  },
  {
    name: 'FIND Pro',
    price: '$0 / mo',
    split: '50–80% Tiered',
    badge: 'Lead-Backed',
    summary: 'Company-generated buyer and renter leads paired with structured coaching.',
    features: ['Qualified brokerage leads', '1-on-1 deal mentorship', 'Automated CRM follow-up'],
  },
  {
    name: 'Jumpstart 50',
    price: '$0 / mo',
    split: '50 / 50 Split',
    badge: 'New Agents',
    summary: 'Hands-on onboarding, shadowing, and bootcamp training for newly licensed agents.',
    features: ['Weekly live deal clinics', 'Paired senior mentor', 'Zero upfront costs'],
  },
  {
    name: 'Enterprise Plan',
    price: 'Custom',
    split: 'Custom Team Split',
    badge: 'Teams & Leaders',
    summary: 'Dedicated operations, team billing, and custom revenue-share for high-volume teams.',
    features: ['Sub-agent management dashboard', 'Co-branded marketing budget', 'Dedicated compliance liaison'],
  },
];

const GCI_ROWS = [
  { plan: 'FIND Zero (70%)', gci50: '$35,000', gci100: '$70,000', gci250: '$175,000' },
  { plan: 'Flex 90 ($119/mo)', gci50: '$43,572', gci100: '$88,572', gci250: '$223,572' },
  { plan: 'Core 100 ($549/mo)', gci50: '$43,412', gci100: '$93,412', gci250: '$243,412' },
  { plan: 'Traditional 70/30 + 6% Franchise', gci50: '$32,000', gci100: '$64,000', gci250: '$160,000' },
];

const AMENITIES = [
  '24/7 Broker Compliance Support',
  'Automated Digital Paperwork & E-Sign',
  'In-House Listing Photography Credits',
  'Custom Neighborhood Market Reports',
  'IDX-Synced Personal Agent Website',
  'Same-Day Commission Payouts',
  'Multi-State License Portability',
  'Co-Working & Private Client Lounges',
  'Lead Routing & Open House Capture',
  'Agent Equity & Ownership Program',
  'Social & Print Design Templates',
  'Full MLS & StreetEasy Syndication',
  'Dedicated Transaction Coordinators',
  'Rental Application & Screening Portal',
  'Weekly Mastermind & Legal Updates',
  'Commercial & New Development Desk',
  'Data Privacy Pledge (Your Clients Stay Yours)',
];

const FAQS = [
  {
    q: 'How long does it take to transfer my license to FIND?',
    a: 'Most state license transfers process online in under 15 minutes once you submit the 5-minute onboarding form.',
  },
  {
    q: 'Do I keep my own client database if I ever leave?',
    a: 'Yes. Under the FIND Data Pledge, your contacts, sphere, and marketing assets remain 100% yours.',
  },
  {
    q: 'Can I switch membership plans as my production grows?',
    a: 'Yes, you can adjust between FIND Zero, Flex 90, and Core 100 at your annual renewal or qualifying milestone.',
  },
  {
    q: 'Are there hidden franchise, desk, or E&O fees?',
    a: 'No franchise fees or surprise desk charges. All plan pricing is transparent before you sign.',
  },
];

const JOIN_STEPS = [
  { step: '01', title: '5-Minute Intro Form', desc: 'Share your license state, current volume, and preferred market.' },
  { step: '02', title: 'Confidential Strategy Call', desc: 'Meet directly with your regional managing broker—no high-pressure pitch.' },
  { step: '03', title: 'Choose Your Membership', desc: 'Pick FIND Zero, Flex 90, Core 100, or a custom team structure.' },
  { step: '04', title: 'Seamless License Transfer', desc: 'Our onboarding desk handles MLS, board, and state filings.' },
  { step: '05', title: 'Launch Day', desc: 'Go live with your listings, CRM, and marketing suite in 24 hours.' },
];

export default function JoinPage() {
  const { city } = useParams();
  const activeCity = city && CITY_META[city] ? CITY_META[city] : null;
  const displayCity = activeCity ? activeCity.name : 'National';

  const [openFaq, setOpenFaq] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    market: displayCity === 'National' ? 'New York City' : displayCity,
    plan: 'Flex 90',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleJoinSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          type: 'join',
          message: `Market: ${form.market} | Plan: ${form.plan}${form.message ? ` | Note: ${form.message}` : ''}`,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Could not submit application');
      }
      setSent(true);
    } catch (err) {
      setError(err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#ffffff', color: '#151717' }}>
      {/* Hero Video Section */}
      <section
        style={{
          position: 'relative',
          minHeight: '82vh',
          display: 'flex',
          alignItems: 'center',
          color: '#ffffff',
          overflow: 'hidden',
          backgroundColor: '#151717',
          paddingTop: '6rem',
          paddingBottom: '4rem',
        }}
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.42,
          }}
          src="/videos/why-us.mp4"
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(21,23,23,0.6) 0%, rgba(21,23,23,0.85) 100%)',
          }}
        />

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ width: '96px' }}>
              <FindLogo color="#ffffff" />
            </div>
            {activeCity && (
              <span
                style={{
                  border: '1px solid rgba(255,255,255,0.35)',
                  borderRadius: '999px',
                  padding: '0.35rem 0.9rem',
                  fontSize: '0.85rem',
                  letterSpacing: '0.03em',
                }}
              >
                {activeCity.name}
              </span>
            )}
          </div>

          <h1
            className="h1"
            style={{
              fontSize: 'clamp(2.5rem, 5.2vw, 4.5rem)',
              lineHeight: 1.04,
              maxWidth: '52rem',
              marginBottom: '1.25rem',
            }}
          >
            Move Your Career Forward with an <span className="em">Agent-Owned Brokerage</span>
          </h1>
          <p className="t-18" style={{ color: '#d1d5db', maxWidth: '38rem', lineHeight: 1.6, marginBottom: '2rem' }}>
            {activeCity
              ? `${activeCity.subtitle} — ${activeCity.officeAddress}`
              : 'Higher commission splits, real equity ownership, zero franchise tax, and modern tools built for working producers.'}
          </p>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setError('');
                setModalOpen(true);
              }}
              className="button-round"
              style={{
                backgroundColor: '#ffffff',
                color: '#151717',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <span>Join Now</span>
              <ArrowRight size={16} />
            </button>
            <a href="#memberships" className="t-15" style={{ color: '#ffffff', textDecoration: 'underline' }}>
              Compare commission plans
            </a>
          </div>
        </div>
      </section>

      {/* Empowering Agents */}
      <section className="container" style={{ paddingTop: '4.5rem', paddingBottom: '3.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2.5rem', alignItems: 'center' }}>
          <div>
            <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.6rem' }}>WHY BROKERS SWITCH</p>
            <h2 className="h2" style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.75rem)', marginBottom: '1rem' }}>
              Empowering Agents to <span className="em">Succeed</span>
            </h2>
            <p className="t-16" style={{ color: '#4b5563', lineHeight: 1.65 }}>
              Legacy brokerages take up to 30–50% of your hard-earned commission to pay for corporate layers. FIND flips the model: lean technology, transparent splits, same-day payouts, and direct equity participation.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
            {[
              { stat: '100%', label: 'Max commission plan' },
              { stat: '24hr', label: 'Onboarding launch' },
              { stat: '0%', label: 'Franchise royalty fees' },
              { stat: '7', label: 'Regional flagship offices' },
            ].map((item) => (
              <div key={item.label} style={{ padding: '1.35rem', borderRadius: '0.9rem', backgroundColor: '#f7f7f7', border: '1px solid #e5e7eb' }}>
                <div style={{ fontSize: '2rem', fontWeight: 500 }}>{item.stat}</div>
                <div className="t-14" style={{ color: '#4b5563', marginTop: '0.3rem' }}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Membership Plans */}
      <section id="memberships" style={{ backgroundColor: '#f7f7f7', padding: '4.5rem 0', borderTop: '1px solid #e5e7eb', borderBottom: '1px solid #e5e7eb' }}>
        <div className="container">
          <div style={{ marginBottom: '2.5rem' }}>
            <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.5rem' }}>TRANSPARENT ECONOMICS</p>
            <h2 className="h2" style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.65rem)' }}>
              Memberships designed <span className="em">for you</span>
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '1.25rem' }}>
            {MEMBERSHIP_PLANS.map((plan) => (
              <div
                key={plan.name}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '1rem',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1.25rem',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <h3 className="t-20" style={{ fontWeight: 500 }}>{plan.name}</h3>
                    <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.65rem', borderRadius: '999px', backgroundColor: '#151717', color: '#ffffff' }}>
                      {plan.badge}
                    </span>
                  </div>
                  <div style={{ fontSize: '1.65rem', fontWeight: 500 }}>{plan.split}</div>
                  <div className="t-14" style={{ color: '#6b7280', marginBottom: '0.85rem' }}>{plan.price}</div>
                  <p className="t-14" style={{ color: '#4b5563', lineHeight: 1.55, marginBottom: '1rem' }}>{plan.summary}</p>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    {plan.features.map((f) => (
                      <li key={f} className="t-14" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#151717' }}>
                        <Check size={14} /> {f}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setForm((prev) => ({ ...prev, plan: plan.name }));
                    setSent(false);
                    setModalOpen(true);
                  }}
                  className="button-round"
                  style={{ width: '100%', justifyContent: 'center', cursor: 'pointer', fontSize: '0.875rem' }}
                >
                  Select {plan.name}
                </button>
              </div>
            ))}
          </div>

          {/* What you actually keep GCI Table */}
          <div style={{ marginTop: '3.5rem', backgroundColor: '#ffffff', borderRadius: '1rem', padding: '1.75rem', border: '1px solid #e5e7eb', overflowX: 'auto' }}>
            <h3 className="h3" style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>
              What you <span className="em">actually keep</span> (Annual Net Take-Home)
            </h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '540px' }}>
              <thead>
                <tr style={{ borderBottom: '1.5px solid #151717', fontSize: '0.85rem', color: '#6b7280' }}>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Plan</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>$50k GCI</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>$100k GCI</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>$250k GCI</th>
                </tr>
              </thead>
              <tbody>
                {GCI_ROWS.map((row, idx) => (
                  <tr
                    key={row.plan}
                    style={{
                      borderBottom: '1px solid #e5e7eb',
                      backgroundColor: idx === 2 ? '#f7f7f7' : 'transparent',
                      fontWeight: idx === 2 ? 500 : 400,
                    }}
                  >
                    <td style={{ padding: '0.85rem 0.5rem' }}>{row.plan}</td>
                    <td style={{ padding: '0.85rem 0.5rem' }}>{row.gci50}</td>
                    <td style={{ padding: '0.85rem 0.5rem' }}>{row.gci100}</td>
                    <td style={{ padding: '0.85rem 0.5rem' }}>{row.gci250}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Agent Ownership & Data Pledge */}
      <section className="container" style={{ paddingTop: '4.5rem', paddingBottom: '3.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          <div style={{ padding: '2rem', borderRadius: '1rem', backgroundColor: '#151717', color: '#ffffff' }}>
            <Sparkles size={22} style={{ marginBottom: '0.85rem' }} />
            <h3 className="h3" style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>Agent Ownership</h3>
            <p className="t-15" style={{ color: '#d1d5db', lineHeight: 1.6 }}>
              Qualifying producers earn direct equity grants in FIND Real Estate, aligning long-term brokerage value with the agents who actually build it.
            </p>
          </div>
          <div style={{ padding: '2rem', borderRadius: '1rem', backgroundColor: '#f7f7f7', border: '1px solid #e5e7eb' }}>
            <ShieldCheck size={22} style={{ marginBottom: '0.85rem' }} />
            <h3 className="h3" style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>FIND Data Pledge</h3>
            <p className="t-15" style={{ color: '#4b5563', lineHeight: 1.6 }}>
              Your client list is never scraped, resold, or reassigned. Export your contacts and transaction history at any time with zero lock-in.
            </p>
          </div>
        </div>
      </section>

      {/* 17-item Agent Amenities */}
      <section className="container" style={{ paddingBottom: '4rem' }}>
        <h2 className="h2" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)', marginBottom: '1.75rem' }}>
          Agent <span className="em">Amenities</span>
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.75rem' }}>
          {AMENITIES.map((item) => (
            <div
              key={item}
              style={{
                padding: '0.9rem 1rem',
                borderRadius: '0.75rem',
                border: '1px solid #e5e7eb',
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                fontSize: '0.925rem',
              }}
            >
              <Check size={15} />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 7 Regional Offices */}
      <section style={{ backgroundColor: '#f7f7f7', padding: '4rem 0', borderTop: '1px solid #e5e7eb' }}>
        <div className="container">
          <h2 className="h2" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)', marginBottom: '1.75rem' }}>
            Our <span className="em">Offices</span>
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
            {Object.entries(CITY_META).map(([slug, meta]) => (
              <Link
                key={slug}
                to={`/join/${slug}`}
                style={{
                  padding: '1.25rem',
                  borderRadius: '0.9rem',
                  backgroundColor: '#ffffff',
                  border: city === slug ? '1.5px solid #151717' : '1px solid #e5e7eb',
                  textDecoration: 'none',
                  color: 'inherit',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 500, marginBottom: '0.4rem' }}>
                  <Building2 size={16} />
                  <span>{meta.name}</span>
                </div>
                <p className="t-13" style={{ color: '#6b7280', lineHeight: 1.5 }}>{meta.officeAddress}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5-Step Onboarding + FAQ */}
      <section className="container" style={{ paddingTop: '4.5rem', paddingBottom: '5rem' }}>
        <h2 className="h2" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)', marginBottom: '1.75rem' }}>
          How to <span className="em">Join FIND</span>
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '4rem' }}>
          {JOIN_STEPS.map((s) => (
            <div key={s.step} style={{ padding: '1.25rem', borderRadius: '0.9rem', border: '1px solid #e5e7eb' }}>
              <div className="t-13" style={{ color: '#6b7280', marginBottom: '0.5rem' }}>{s.step}</div>
              <div className="t-18" style={{ fontWeight: 500, marginBottom: '0.4rem' }}>{s.title}</div>
              <p className="t-14" style={{ color: '#4b5563', lineHeight: 1.5 }}>{s.desc}</p>
            </div>
          ))}
        </div>

        <h2 className="h2" style={{ fontSize: 'clamp(1.65rem, 2.8vw, 2.2rem)', marginBottom: '1.25rem' }}>
          Frequently Asked <span className="em">Questions</span>
        </h2>
        <div style={{ maxWidth: '48rem' }}>
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} style={{ borderBottom: '1px solid #e5e7eb', padding: '1rem 0' }}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: '1.05rem',
                    fontWeight: 500,
                    color: '#151717',
                  }}
                >
                  <span>{faq.q}</span>
                  <ChevronDown size={18} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
                </button>
                {isOpen && <p className="t-15" style={{ color: '#4b5563', marginTop: '0.65rem', lineHeight: 1.6 }}>{faq.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5-Minute Application Modal */}
      {modalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 1200,
          }}
        >
          <div style={{ backgroundColor: '#ffffff', color: '#151717', borderRadius: '1.25rem', maxWidth: '500px', width: '100%', padding: '2rem', position: 'relative' }}>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close modal"
              style={{ position: 'absolute', top: '1.1rem', right: '1.1rem', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>

            <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.35rem' }}>AGENT ONBOARDING</p>
            <h3 className="h3" style={{ fontSize: '1.55rem', marginBottom: '1.25rem' }}>
              Your career is worth <span className="em">five minutes.</span>
            </h3>

            {sent ? (
              <div style={{ padding: '1.25rem', backgroundColor: '#f1f1f1', borderRadius: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500, marginBottom: '0.4rem' }}>
                  <Check size={18} /> Application received
                </div>
                <p className="t-14" style={{ color: '#4b5563' }}>
                  Our managing broker for {form.market} will reach out within one business day.
                </p>
              </div>
            ) : (
              <form onSubmit={handleJoinSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  style={{ padding: '0.75rem 0.9rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  style={{ padding: '0.75rem 0.9rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
                <input
                  type="tel"
                  placeholder="Phone number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  style={{ padding: '0.75rem 0.9rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <select
                    value={form.market}
                    onChange={(e) => setForm({ ...form, market: e.target.value })}
                    style={{ padding: '0.75rem 0.75rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                  >
                    {Object.values(CITY_META).map((c) => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                  <select
                    value={form.plan}
                    onChange={(e) => setForm({ ...form, plan: e.target.value })}
                    style={{ padding: '0.75rem 0.75rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                  >
                    {MEMBERSHIP_PLANS.map((p) => (
                      <option key={p.name} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={3}
                  placeholder="Tell us about your license status or goals (optional)"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  style={{ padding: '0.75rem 0.9rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
                {error && <p className="t-14" style={{ color: '#b91c1c' }}>{error}</p>}
                <button type="submit" disabled={submitting} className="button-round" style={{ justifyContent: 'center', cursor: 'pointer' }}>
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
