import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';

const SECTORS = [
  { title: 'Retail & Flagship Storefronts', desc: 'Ground-floor leasing and flagship positioning across high-foot-traffic corridors.' },
  { title: 'Boutique & Creative Office', desc: 'Full-floor lofts and turnkey workspaces for scaling startups, studios, and family offices.' },
  { title: 'Multifamily & Mixed-Use', desc: 'Acquisitions, dispositions, and underwriting for 5–100+ unit residential assets.' },
  { title: 'Development & Land Advisory', desc: 'Site assembly, zoning analysis, and sell-out strategy for new construction.' },
];

export default function CommercialPage() {
  const [form, setForm] = useState({ name: '', email: '', company: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name,
        email: form.email,
        type: 'contact',
        message: `[Commercial Advisory] Company: ${form.company} | ${form.message}`,
      }),
    }).catch(() => {});
    setSent(true);
  };

  return (
    <div style={{ backgroundColor: '#ffffff', color: '#151717', paddingTop: '6.5rem', paddingBottom: '5rem' }}>
      <section className="container" style={{ paddingTop: '2.5rem', paddingBottom: '3.5rem' }}>
        <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.6rem' }}>RESOURCES · COMMERCIAL</p>
        <h1 className="h1" style={{ fontSize: 'clamp(2.35rem, 4.8vw, 4rem)', lineHeight: 1.05, maxWidth: '48rem', marginBottom: '1.25rem' }}>
          FIND <span className="em">Commercial</span> Advisory
        </h1>
        <p className="t-18" style={{ color: '#4b5563', maxWidth: '42rem', lineHeight: 1.6, marginBottom: '2rem' }}>
          Tenant representation, investment sales, and mixed-use advisory backed by neighborhood-level data.
        </p>
        <Link to="/search?propertyType=Commercial" className="button-round" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none' }}>
          Browse Commercial Listings <ArrowRight size={16} />
        </Link>
      </section>

      <section className="container" style={{ marginBottom: '4rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.25rem' }}>
          {SECTORS.map((s) => (
            <div key={s.title} style={{ padding: '1.65rem', borderRadius: '1rem', backgroundColor: '#f7f7f7', border: '1px solid #e5e7eb' }}>
              <h2 className="t-20" style={{ fontWeight: 500, marginBottom: '0.55rem' }}>{s.title}</h2>
              <p className="t-14" style={{ color: '#4b5563', lineHeight: 1.6 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container" style={{ maxWidth: '44rem' }}>
        <div style={{ padding: '2rem', borderRadius: '1.15rem', border: '1px solid #e5e7eb' }}>
          <h3 className="h3" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Speak with our Commercial Desk</h3>
          {sent ? (
            <div style={{ padding: '1rem', borderRadius: '0.75rem', backgroundColor: '#f1f1f1' }}>
              <Check size={16} style={{ marginRight: '0.4rem', verticalAlign: 'middle' }} />
              Inquiry received. A commercial advisor will reach out shortly.
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <input
                type="text"
                required
                placeholder="Full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                style={{ padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
              />
              <input
                type="email"
                required
                placeholder="Work email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                style={{ padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
              />
              <input
                type="text"
                placeholder="Company / Firm"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                style={{ padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
              />
              <textarea
                rows={3}
                required
                placeholder="Target neighborhood, square footage, or asset class"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                style={{ padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
              />
              <button type="submit" className="button-round" style={{ justifyContent: 'center', cursor: 'pointer' }}>
                Request Commercial Consultation
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
