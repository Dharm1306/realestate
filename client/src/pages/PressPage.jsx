import React from 'react';
import { ArrowUpRight, Mail } from 'lucide-react';

const PRESS_ITEMS = [
  {
    outlet: 'The Real Deal',
    date: 'Q1 2025',
    title: 'How Agent-Owned Brokerages Are Reshaping New York and South Florida Splits',
    summary: 'FIND Real Estate expands across Manhattan, Brooklyn, and Miami with zero franchise fees and direct agent equity.',
  },
  {
    outlet: 'Inman',
    date: 'Winter 2024',
    title: 'FIND Launches Transparent Neighborhood Guides & Live Rent-vs-Buy Modeling',
    summary: 'New consumer tools pair hyper-local advisor insights with clear financial break-even projections.',
  },
  {
    outlet: 'Architectural Digest',
    date: 'Autumn 2024',
    title: 'Inside the Quiet Revival of Cast-Iron SoHo Lofts and Historic Brownstones',
    summary: 'FIND advisors share what discerning buyers are prioritizing in pre-war and boutique new-development residences.',
  },
  {
    outlet: 'Brick Underground',
    date: 'Summer 2024',
    title: 'Navigating NYC Co-op Boards and Digital Rental Applications Without Friction',
    summary: 'How streamlined digital paperwork cuts application review timelines in half for renters and buyers.',
  },
];

export default function PressPage() {
  return (
    <div style={{ backgroundColor: '#ffffff', color: '#151717', paddingTop: '6.5rem', paddingBottom: '5rem' }}>
      <section className="container" style={{ paddingTop: '2.5rem', paddingBottom: '3.5rem' }}>
        <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.75rem' }}>PRESS & MEDIA</p>
        <h1 className="h1" style={{ fontSize: 'clamp(2.5rem, 5vw, 4.1rem)', lineHeight: 1.05, marginBottom: '1.25rem' }}>
          FIND in the <span className="em">News</span>
        </h1>
        <p className="t-18" style={{ color: '#4b5563', maxWidth: '40rem', lineHeight: 1.6 }}>
          Coverage, commentary, and press inquiries regarding FIND Real Estate markets, leadership, and brokerage growth.
        </p>
      </section>

      <section className="container" style={{ marginBottom: '4rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {PRESS_ITEMS.map((item) => (
            <div
              key={item.title}
              style={{
                padding: '1.75rem',
                borderRadius: '1rem',
                border: '1px solid #e5e7eb',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '1.5rem',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ maxWidth: '48rem' }}>
                <div className="t-13" style={{ color: '#6b7280', marginBottom: '0.4rem' }}>
                  {item.outlet} · {item.date}
                </div>
                <h2 className="t-22" style={{ fontWeight: 500, marginBottom: '0.5rem' }}>{item.title}</h2>
                <p className="t-15" style={{ color: '#4b5563', lineHeight: 1.6 }}>{item.summary}</p>
              </div>
              <span className="t-14" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 500 }}>
                Read coverage <ArrowUpRight size={15} />
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="container">
        <div style={{ padding: '2rem', borderRadius: '1rem', backgroundColor: '#151717', color: '#ffffff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <h3 className="h3" style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>Media & Press Inquiries</h3>
            <p className="t-15" style={{ color: '#d1d5db' }}>Request executive interviews, market commentary, or high-resolution brand assets.</p>
          </div>
          <a
            href="mailto:press@findrealestate.com"
            className="button-round"
            style={{ backgroundColor: '#ffffff', color: '#151717', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}
          >
            <Mail size={16} /> press@findrealestate.com
          </a>
        </div>
      </section>
    </div>
  );
}
