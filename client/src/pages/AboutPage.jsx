import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

const APART_ITEMS = [
  {
    num: '01',
    title: 'Agent-Owned Alignment',
    body: 'Every decision at FIND starts with the people serving clients directly. Our agents hold equity and shape how our brokerage evolves across every market.',
  },
  {
    num: '02',
    title: 'Radical Price & Process Transparency',
    body: 'No opaque back-office markups, no surprise closing fees, and clear, real-time visibility from your first showing to keys in hand.',
  },
  {
    num: '03',
    title: 'Hyper-Local Market Mastery',
    body: 'Rather than spreading thin across generic templates, our teams go deep on neighborhood blocks, co-op boards, zoning shifts, and building history.',
  },
  {
    num: '04',
    title: 'Calm Technology That Serves People',
    body: 'Automated paperwork, instant scheduling, and live market analytics free your advisor to focus on negotiation and strategy.',
  },
];

const CORE_VALUES = [
  { title: 'Clarity First', desc: 'Speak plainly, share real comps, and never hide behind industry jargon.' },
  { title: 'Long-Term Trust', desc: 'Measure success in repeat clients and referrals five years after closing.' },
  { title: 'Shared Ownership', desc: 'When agents own the platform, clients get accountable partners.' },
  { title: 'Speed Without Rush', desc: 'Move decisively on competitive offers while protecting every detail.' },
  { title: 'Local Stewardship', desc: 'Invest time and expertise back into the neighborhoods we call home.' },
];

const TEAM_MEMBERS = [
  { name: 'Elena Vance', role: 'Managing Partner, Manhattan', image: '/assets/agents/1.jpg' },
  { name: 'Marcus Thorne', role: 'Head of Brokerage Growth', image: '/assets/agents/2.jpg' },
  { name: 'Clara Sterling', role: 'Director of New Development', image: '/assets/testimonials/1.jpg' },
  { name: 'Julian Mercer', role: 'Commercial & Capital Markets', image: '/assets/services/sell.jpg' },
];

export default function AboutPage() {
  const [openApart, setOpenApart] = useState(0);

  return (
    <div style={{ backgroundColor: '#ffffff', color: '#151717', paddingTop: '6.5rem', paddingBottom: '5rem' }}>
      {/* Hero */}
      <section className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
        <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.85rem' }}>ABOUT FIND</p>
        <h1 className="h1" style={{ fontSize: 'clamp(2.5rem, 5vw, 4.25rem)', lineHeight: 1.04, maxWidth: '52rem', marginBottom: '1.5rem' }}>
          Our Mission: Moving You <span className="em">Forward</span> in Real Estate
        </h1>
        <p className="t-18" style={{ color: '#4b5563', maxWidth: '42rem', lineHeight: 1.65 }}>
          FIND Real Estate was built on a straightforward idea: buying, selling, or renting a home should feel calm, informed, and deeply human—backed by advisors who own a stake in your outcome.
        </p>

        <div style={{ marginTop: '2.5rem', borderRadius: '1.25rem', overflow: 'hidden', height: '420px', backgroundColor: '#f1f1f1' }}>
          <img
            src="/assets/outro/bg.jpg"
            alt="FIND Real Estate architectural view"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
      </section>

      {/* Who We Are */}
      <section className="container" style={{ paddingBottom: '4.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '3rem' }}>
          <div>
            <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.5rem' }}>WHO WE ARE</p>
            <h2 className="h2" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}>
              Built by working <span className="em">agents & builders</span>
            </h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', color: '#4b5563', lineHeight: 1.7 }}>
            <p className="t-16">
              Traditional brokerages were designed around layers of management and franchise fees that rarely benefit the buyer, seller, or neighborhood advisor.
            </p>
            <p className="t-16">
              Today, FIND operates across New York City, Miami, East Hampton, Philadelphia, Hoboken, Saratoga, and Staten Island—uniting hundreds of advisors under one transparent platform.
            </p>
          </div>
        </div>
      </section>

      {/* What Sets FIND Apart 01-04 */}
      <section style={{ backgroundColor: '#f7f7f7', padding: '4.5rem 0', borderTop: '1px solid #e5e7eb', borderBottom: '1px solid #e5e7eb' }}>
        <div className="container">
          <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.5rem' }}>OUR DIFFERENCE</p>
          <h2 className="h2" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', marginBottom: '2rem' }}>
            What Sets FIND <span className="em">Apart</span>
          </h2>

          <div style={{ maxWidth: '54rem' }}>
            {APART_ITEMS.map((item, idx) => {
              const isOpen = openApart === idx;
              return (
                <div key={item.num} style={{ borderBottom: '1px solid #d1d5db', padding: '1.25rem 0' }}>
                  <button
                    type="button"
                    onClick={() => setOpenApart(isOpen ? -1 : idx)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      textAlign: 'left',
                      color: '#151717',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                      <span className="t-14" style={{ color: '#6b7280', fontWeight: 500 }}>{item.num}</span>
                      <span className="t-20" style={{ fontWeight: 500 }}>{item.title}</span>
                    </div>
                    <ChevronDown size={19} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
                  </button>
                  {isOpen && (
                    <p className="t-15" style={{ color: '#4b5563', marginTop: '0.85rem', paddingLeft: '2.4rem', lineHeight: 1.65 }}>
                      {item.body}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Meet the FIND Team */}
      <section className="container" style={{ paddingTop: '4.5rem', paddingBottom: '4rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.4rem' }}>LEADERSHIP</p>
            <h2 className="h2" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)' }}>
              Meet the <span className="em">FIND Team</span>
            </h2>
          </div>
          <Link to="/agents" className="t-14" style={{ color: '#151717', textDecoration: 'underline' }}>
            View all agents →
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1.25rem' }}>
          {TEAM_MEMBERS.map((member) => (
            <div key={member.name} style={{ borderRadius: '1rem', overflow: 'hidden', border: '1px solid #e5e7eb' }}>
              <div style={{ height: '260px', backgroundColor: '#f1f1f1' }}>
                <img src={member.image} alt={member.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              </div>
              <div style={{ padding: '1rem 1.15rem' }}>
                <div className="t-18" style={{ fontWeight: 500 }}>{member.name}</div>
                <div className="t-14" style={{ color: '#6b7280', marginTop: '0.2rem' }}>{member.role}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Our Core Values */}
      <section className="container">
        <h2 className="h2" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.4rem)', marginBottom: '1.75rem' }}>
          Our Core <span className="em">Values</span>
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
          {CORE_VALUES.map((val) => (
            <div key={val.title} style={{ padding: '1.5rem', borderRadius: '1rem', backgroundColor: '#f7f7f7', border: '1px solid #e5e7eb' }}>
              <h3 className="t-18" style={{ fontWeight: 500, marginBottom: '0.5rem' }}>{val.title}</h3>
              <p className="t-14" style={{ color: '#4b5563', lineHeight: 1.55 }}>{val.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
