import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const PARTNERS = [
  {
    num: '01',
    title: 'Mortgage & Private Lending',
    body: 'Vetted local loan officers specializing in NYC co-ops, jumbo condos, new-development rate locks, and fast 21-day purchase closings.',
  },
  {
    num: '02',
    title: 'Real Estate Attorneys',
    body: 'Responsive residential and commercial closing counsel experienced in board packages, 1031 exchanges, and title review.',
  },
  {
    num: '03',
    title: 'Licensed Home Inspectors',
    body: 'Thorough structural, mechanical, and environmental inspections for single-family homes, townhouses, and brownstones.',
  },
  {
    num: '04',
    title: 'Title & Escrow Services',
    body: 'Streamlined title searches, lien clearance, and escrow coordination to prevent last-minute closing delays.',
  },
  {
    num: '05',
    title: 'Homeowners & Flood Insurance',
    body: 'Tailored coverage for co-op/condo walls-in policies, historic townhouses, and coastal properties in Miami and East Hampton.',
  },
  {
    num: '06',
    title: 'White-Glove Moving & Storage',
    body: 'Preferred client rates with insured, building-COI-compliant moving teams across the Northeast and South Florida.',
  },
  {
    num: '07',
    title: 'Staging, Architecture & Renovation',
    body: 'Trusted interior stagers, contractors, and architects ready to maximize pre-listing presentation or post-closing potential.',
  },
];

export default function PartnershipsPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div style={{ backgroundColor: '#ffffff', color: '#151717', paddingTop: '6.5rem', paddingBottom: '5rem' }}>
      <section className="container" style={{ maxWidth: '54rem', paddingTop: '2.5rem' }}>
        <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.6rem' }}>RESOURCES · PARTNER NETWORK</p>
        <h1 className="h1" style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.8rem)', lineHeight: 1.05, marginBottom: '1rem' }}>
          Helpful <span className="em">Partnerships</span>
        </h1>
        <p className="t-16" style={{ color: '#4b5563', lineHeight: 1.65, marginBottom: '2.5rem' }}>
          Every smooth transaction relies on reliable specialists. Explore the seven vetted service categories our advisors work with every day.
        </p>

        <div>
          {PARTNERS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.num} style={{ borderBottom: '1px solid #d1d5db', padding: '1.25rem 0' }}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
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
      </section>
    </div>
  );
}
