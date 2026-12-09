import React, { useEffect, useState } from 'react';
import { Check, CreditCard, FileText, Lock, X } from 'lucide-react';

export function SubmitApplicationPage() {
  const [mode, setMode] = useState('full');
  const [agents, setAgents] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    propertyAddress: '',
    moveInDate: '',
    agentName: '',
    income: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/agents')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data) && data.length) {
          setAgents(data);
          setForm((prev) => ({ ...prev, agentName: data[0].name }));
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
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
          type: 'contact',
          message: `[Rental ${mode === 'full' ? 'Full Application' : 'Credit Check Only'}] Property: ${form.propertyAddress} | Move-in: ${form.moveInDate} | Agent: ${form.agentName} | Annual Income: ${form.income}`,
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
    <div style={{ backgroundColor: '#ffffff', color: '#151717', paddingTop: '6.5rem', paddingBottom: '5rem' }}>
      <section className="container" style={{ maxWidth: '48rem', paddingTop: '2.5rem' }}>
        <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.6rem' }}>PAPERWORK · RENTALS</p>
        <h1 className="h1" style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.6rem)', lineHeight: 1.05, marginBottom: '1rem' }}>
          Submit an <span className="em">Application</span>
        </h1>
        <p className="t-16" style={{ color: '#4b5563', marginBottom: '2rem', lineHeight: 1.6 }}>
          Complete your rental application or stand-alone credit screening securely online.
        </p>

        <div style={{ display: 'inline-flex', padding: '0.3rem', borderRadius: '999px', backgroundColor: '#f1f1f1', marginBottom: '2rem' }}>
          {[
            { id: 'full', label: 'Full Application' },
            { id: 'credit', label: 'Credit Check Only' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              style={{
                padding: '0.55rem 1.25rem',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: mode === tab.id ? '#151717' : 'transparent',
                color: mode === tab.id ? '#ffffff' : '#151717',
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {sent ? (
          <div style={{ padding: '1.75rem', borderRadius: '1rem', backgroundColor: '#f7f7f7', border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500, marginBottom: '0.5rem' }}>
              <Check size={18} /> Application Submitted
            </div>
            <p className="t-15" style={{ color: '#4b5563' }}>
              Your {mode === 'full' ? 'rental application' : 'credit check request'} for {form.propertyAddress || 'your selected unit'} has been routed to {form.agentName || 'our leasing desk'}.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '2rem', borderRadius: '1.1rem', border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
              <input
                type="text"
                required
                placeholder="Applicant full name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                style={{ padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
              />
              <input
                type="email"
                required
                placeholder="Email address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                style={{ padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
              <input
                type="tel"
                required
                placeholder="Phone number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                style={{ padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
              />
              <select
                value={form.agentName}
                onChange={(e) => setForm({ ...form, agentName: e.target.value })}
                style={{ padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db', backgroundColor: '#ffffff' }}
              >
                <option value="">Select FIND Agent (optional)</option>
                {agents.map((a) => (
                  <option key={a._id || a.name} value={a.name}>{a.name} — {a.location}</option>
                ))}
              </select>
            </div>

            <input
              type="text"
              required
              placeholder="Property street address & unit #"
              value={form.propertyAddress}
              onChange={(e) => setForm({ ...form, propertyAddress: e.target.value })}
              style={{ padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
            />

            {mode === 'full' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
                <input
                  type="date"
                  value={form.moveInDate}
                  onChange={(e) => setForm({ ...form, moveInDate: e.target.value })}
                  style={{ padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
                <input
                  type="text"
                  placeholder="Estimated annual income ($)"
                  value={form.income}
                  onChange={(e) => setForm({ ...form, income: e.target.value })}
                  style={{ padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
              </div>
            )}

            {error && <p className="t-14" style={{ color: '#b91c1c' }}>{error}</p>}

            <button type="submit" disabled={submitting} className="button-round" style={{ justifyContent: 'center', cursor: 'pointer', marginTop: '0.5rem' }}>
              {submitting ? 'Submitting...' : mode === 'full' ? 'Submit Full Application' : 'Request Credit Check'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}

export function MakePaymentPage() {
  const [amount, setAmount] = useState('2500');
  const [method, setMethod] = useState('card');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [reference, setReference] = useState('');
  const [authorized, setAuthorized] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState('');

  const numericAmount = Math.max(0, Number(amount) || 0);
  const fee = method === 'card' ? numericAmount * 0.04 : 0;
  const total = numericAmount + fee;

  const handlePay = async (e) => {
    e.preventDefault();
    if (!authorized) {
      setError('Please authorize the payment terms before submitting.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          type: 'contact',
          message: `[Payment Authorization] Method: ${method.toUpperCase()} | Base: $${numericAmount.toFixed(2)} | Fee: $${fee.toFixed(2)} | Total: $${total.toFixed(2)} | Ref: ${reference}`,
        }),
      });
      if (!res.ok) throw new Error('Unable to record payment authorization');
      setPaid(true);
    } catch (err) {
      setError(err.message || 'Payment failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#ffffff', color: '#151717', paddingTop: '6.5rem', paddingBottom: '5rem' }}>
      <section className="container" style={{ maxWidth: '48rem', paddingTop: '2.5rem' }}>
        <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.6rem' }}>PAPERWORK · BILLING</p>
        <h1 className="h1" style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.6rem)', lineHeight: 1.05, marginBottom: '1rem' }}>
          Make a <span className="em">Payment</span>
        </h1>
        <p className="t-16" style={{ color: '#4b5563', marginBottom: '2rem', lineHeight: 1.6 }}>
          Submit deposits, application fees, or commission payments. Credit and debit card payments include a standard 4% processing fee; ACH bank transfers carry zero fee.
        </p>

        {paid ? (
          <div style={{ padding: '1.75rem', borderRadius: '1rem', backgroundColor: '#f7f7f7', border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500, marginBottom: '0.5rem' }}>
              <Check size={18} /> Payment Authorization Logged
            </div>
            <p className="t-15" style={{ color: '#4b5563' }}>
              Total authorized: <strong>${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>. A receipt confirmation has been sent to {email}.
            </p>
          </div>
        ) : (
          <form onSubmit={handlePay} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', padding: '2rem', borderRadius: '1.1rem', border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {[
                { id: 'card', label: 'Credit / Debit Card (+4% fee)' },
                { id: 'ach', label: 'ACH Bank Transfer ($0 fee)' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    borderRadius: '0.75rem',
                    border: method === m.id ? '1.5px solid #151717' : '1px solid #d1d5db',
                    backgroundColor: method === m.id ? '#f7f7f7' : '#ffffff',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    fontWeight: method === m.id ? 500 : 400,
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
              <input
                type="text"
                required
                placeholder="Payer full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{ width: '100%', minWidth: 0, boxSizing: 'border-box', padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
              />
              <input
                type="email"
                required
                placeholder="Receipt email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ width: '100%', minWidth: 0, boxSizing: 'border-box', padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem' }}>
              <input
                type="number"
                min="1"
                step="0.01"
                required
                placeholder="Payment amount ($)"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={{ width: '100%', minWidth: 0, boxSizing: 'border-box', padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
              />
              <input
                type="text"
                required
                placeholder="Property / Invoice reference"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                style={{ width: '100%', minWidth: 0, boxSizing: 'border-box', padding: '0.8rem 0.95rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
              />
            </div>

            <div style={{ padding: '1.15rem', borderRadius: '0.85rem', backgroundColor: '#151717', color: '#ffffff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#d1d5db', marginBottom: '0.35rem' }}>
                <span>Payment Subtotal</span>
                <span>${numericAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#d1d5db', marginBottom: '0.6rem' }}>
                <span>Processing Fee ({method === 'card' ? '4.0%' : '0.0%'})</span>
                <span>${fee.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 500, borderTop: '1px solid rgba(255,255,255,0.16)', paddingTop: '0.6rem' }}>
                <span>Total Due</span>
                <span>${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.9rem', color: '#4b5563', cursor: 'pointer' }}>
              <input type="checkbox" checked={authorized} onChange={(e) => setAuthorized(e.target.checked)} />
              <span>I authorize FIND Real Estate to process this payment including the applicable processing fee.</span>
            </label>

            {error && <p className="t-14" style={{ color: '#b91c1c' }}>{error}</p>}

            <button type="submit" disabled={submitting} className="button-round" style={{ justifyContent: 'center', cursor: 'pointer' }}>
              <CreditCard size={16} style={{ marginRight: '0.45rem' }} />
              {submitting ? 'Processing...' : `Authorize $${total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}

const DISCLOSURE_FORMS = [
  {
    id: 'ny-agency',
    title: 'New York State Agency Disclosure',
    code: 'DOS-1736-f',
    desc: 'Mandatory agency relationship disclosure for residential sales and rentals in New York State.',
  },
  {
    id: 'fair-housing',
    title: 'Fair Housing & Anti-Discrimination Notice',
    code: 'NYS-FH-2024',
    desc: 'Equal housing opportunity notice outlining protected classes under federal, state, and NYC law.',
  },
  {
    id: 'lead-paint',
    title: 'Lead-Based Paint Hazard Disclosure',
    code: 'EPA-HUD-1018',
    desc: 'Required federal disclosure for residential properties constructed prior to 1978.',
  },
  {
    id: 'dual-agency',
    title: 'Informed Consent to Dual Agency',
    code: 'FIND-DA-04',
    desc: 'Written acknowledgment when a brokerage represents both buyer/tenant and seller/landlord.',
  },
];

export function OnlineFormsPage() {
  const [selectedForm, setSelectedForm] = useState(null);
  const [signerName, setSignerName] = useState('');
  const [signerEmail, setSignerEmail] = useState('');
  const [signed, setSigned] = useState(false);

  const handleSign = async (e) => {
    e.preventDefault();
    await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: signerName,
        email: signerEmail,
        type: 'contact',
        message: `[E-Sign Disclosure] ${selectedForm.title} (${selectedForm.code}) signed electronically.`,
      }),
    }).catch(() => {});
    setSigned(true);
  };

  return (
    <div style={{ backgroundColor: '#ffffff', color: '#151717', paddingTop: '6.5rem', paddingBottom: '5rem' }}>
      <section className="container" style={{ paddingTop: '2.5rem' }}>
        <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.6rem' }}>PAPERWORK · DISCLOSURES</p>
        <h1 className="h1" style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.6rem)', lineHeight: 1.05, marginBottom: '1rem' }}>
          Online <span className="em">Forms</span>
        </h1>
        <p className="t-16" style={{ color: '#4b5563', maxWidth: '38rem', marginBottom: '2.5rem', lineHeight: 1.6 }}>
          Review and electronically sign required state and brokerage disclosures before tours or offers.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
          {DISCLOSURE_FORMS.map((f) => (
            <div
              key={f.id}
              style={{
                padding: '1.5rem',
                borderRadius: '1rem',
                border: '1px solid #e5e7eb',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.25rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <FileText size={20} />
                  <span className="t-13" style={{ color: '#6b7280' }}>{f.code}</span>
                </div>
                <h2 className="t-20" style={{ fontWeight: 500, marginBottom: '0.5rem' }}>{f.title}</h2>
                <p className="t-14" style={{ color: '#4b5563', lineHeight: 1.55 }}>{f.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedForm(f);
                  setSigned(false);
                }}
                className="button-round"
                style={{ justifyContent: 'center', cursor: 'pointer', fontSize: '0.875rem' }}
              >
                <Lock size={14} style={{ marginRight: '0.4rem' }} /> Review & E-Sign
              </button>
            </div>
          ))}
        </div>
      </section>

      {selectedForm && (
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
          <div style={{ backgroundColor: '#ffffff', borderRadius: '1.25rem', maxWidth: '480px', width: '100%', padding: '2rem', position: 'relative' }}>
            <button
              type="button"
              onClick={() => setSelectedForm(null)}
              aria-label="Close modal"
              style={{ position: 'absolute', top: '1.1rem', right: '1.1rem', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>

            <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.35rem' }}>{selectedForm.code}</p>
            <h3 className="h3" style={{ fontSize: '1.45rem', marginBottom: '0.75rem' }}>{selectedForm.title}</h3>
            <p className="t-14" style={{ color: '#4b5563', lineHeight: 1.55, marginBottom: '1.25rem' }}>{selectedForm.desc}</p>

            {signed ? (
              <div style={{ padding: '1rem', borderRadius: '0.85rem', backgroundColor: '#f1f1f1' }}>
                <Check size={17} style={{ marginRight: '0.35rem', verticalAlign: 'middle' }} />
                Signed electronically by <strong>{signerName}</strong>.
              </div>
            ) : (
              <form onSubmit={handleSign} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <input
                  type="text"
                  required
                  placeholder="Type full legal name as signature"
                  value={signerName}
                  onChange={(e) => setSignerName(e.target.value)}
                  style={{ padding: '0.75rem 0.9rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
                <input
                  type="email"
                  required
                  placeholder="Email for signed PDF copy"
                  value={signerEmail}
                  onChange={(e) => setSignerEmail(e.target.value)}
                  style={{ padding: '0.75rem 0.9rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
                <button type="submit" className="button-round" style={{ justifyContent: 'center', cursor: 'pointer' }}>
                  Confirm Electronic Signature
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
