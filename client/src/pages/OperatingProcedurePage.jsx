import React from 'react';
import { ShieldCheck } from 'lucide-react';

const SECTIONS = [
  {
    num: '01',
    title: 'Prospective Client Identification',
    body: 'FIND Real Estate does not require prospective homebuyers or renters to provide government-issued identification prior to viewing a property or entering into an initial consultation, except where explicitly required by a building’s security desk or landlord.',
  },
  {
    num: '02',
    title: 'Exclusive Buyer & Tenant Representation Agreements',
    body: 'An exclusive brokerage agreement is not required to attend an open house or schedule an introductory showing. Written agency disclosures are provided at first substantive contact in accordance with New York Real Property Law § 443 and applicable state statutes.',
  },
  {
    num: '03',
    title: 'Pre-Approval & Financial Qualification',
    body: 'Proof of funds or mortgage pre-approval is not required to tour public open houses. Sellers or listing landlords may request pre-approval or financial verification prior to submitting a formal offer or lease application.',
  },
  {
    num: '04',
    title: 'Fair Housing Commitment',
    body: 'FIND Real Estate adheres strictly to federal, state, and local Fair Housing laws and maintains equal-opportunity standards across every neighborhood, listing, and client interaction.',
  },
];

export default function OperatingProcedurePage() {
  return (
    <div style={{ backgroundColor: '#ffffff', color: '#151717', paddingTop: '6.5rem', paddingBottom: '5rem' }}>
      <section className="container" style={{ maxWidth: '56rem', paddingTop: '2.5rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: '#6b7280', marginBottom: '0.75rem' }}>
          <ShieldCheck size={17} />
          <span className="eyebrow">STANDARDIZED OPERATING PROCEDURE</span>
        </div>
        <h1 className="h1" style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.6rem)', lineHeight: 1.06, marginBottom: '1.25rem' }}>
          Brokerage <span className="em">Operating Procedure</span>
        </h1>
        <p className="t-16" style={{ color: '#4b5563', lineHeight: 1.65, marginBottom: '3rem' }}>
          Published in compliance with New York State Department of State Real Property Law § 442-h and equivalent regional brokerage transparency standards.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {SECTIONS.map((s) => (
            <div key={s.num} style={{ padding: '1.75rem', borderRadius: '1rem', border: '1px solid #e5e7eb', backgroundColor: '#f9fafb' }}>
              <div className="t-13" style={{ color: '#6b7280', marginBottom: '0.35rem' }}>Section {s.num}</div>
              <h2 className="t-20" style={{ fontWeight: 500, marginBottom: '0.6rem' }}>{s.title}</h2>
              <p className="t-15" style={{ color: '#4b5563', lineHeight: 1.65 }}>{s.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
