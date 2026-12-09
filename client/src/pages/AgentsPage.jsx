import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Mail, MapPin, Phone, Search, Star, X } from 'lucide-react';

const WHY_ITEMS = [
  {
    title: 'Local Mastery Across Every Block',
    body: 'FIND agents live in the neighborhoods they serve—bringing hyper-local pricing intelligence, off-market whisper listings, and building-by-building insight.',
  },
  {
    title: 'Transparent, Tech-Enabled Guidance',
    body: 'Real-time market data, instant tour scheduling, and streamlined digital paperwork mean fewer surprises and faster closings.',
  },
  {
    title: 'Agent-Owned Accountability',
    body: 'Because our agents are partners in the brokerage, your advisor is deeply invested in long-term relationships rather than one-off transactions.',
  },
];

export default function AgentsPage() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('All Locations');
  const [specialtyFilter, setSpecialtyFilter] = useState('All Specialties');
  const [openWhy, setOpenWhy] = useState(0);

  const [selectedAgent, setSelectedAgent] = useState(null);
  const [formState, setFormState] = useState({ name: '', email: '', phone: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/agents')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) setAgents(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const locations = useMemo(() => {
    const set = new Set(['All Locations']);
    agents.forEach((a) => {
      if (a.location) set.add(a.location);
    });
    return Array.from(set);
  }, [agents]);

  const specialties = useMemo(() => {
    const set = new Set(['All Specialties']);
    agents.forEach((a) => {
      (a.specialties || []).forEach((s) => set.add(s));
    });
    return Array.from(set);
  }, [agents]);

  const filteredAgents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return agents.filter((agent) => {
      const matchesSearch =
        !q ||
        agent.name?.toLowerCase().includes(q) ||
        agent.location?.toLowerCase().includes(q) ||
        agent.role?.toLowerCase().includes(q) ||
        (agent.specialties || []).some((s) => s.toLowerCase().includes(q));
      const matchesLocation =
        locationFilter === 'All Locations' || agent.location === locationFilter;
      const matchesSpecialty =
        specialtyFilter === 'All Specialties' ||
        (agent.specialties || []).includes(specialtyFilter);
      return matchesSearch && matchesLocation && matchesSpecialty;
    });
  }, [agents, searchQuery, locationFilter, specialtyFilter]);

  const certifiedAgents = filteredAgents.filter((_, idx) => idx < 2);
  const moreAgents = filteredAgents.filter((_, idx) => idx >= 2);

  const openContactModal = (agent) => {
    setSelectedAgent(agent);
    setSubmitStatus('');
    setFormState({
      name: '',
      email: '',
      phone: '',
      message: `Hi ${agent.name}, I would love to discuss buying or selling with you.`,
    });
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitStatus('');
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formState.name,
          email: formState.email,
          phone: formState.phone,
          message: `[Agent: ${selectedAgent?.name}] ${formState.message}`,
          type: 'contact',
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Could not send message');
      }
      setSubmitStatus('sent');
    } catch (err) {
      setSubmitStatus(err.message || 'Unable to send message');
    } finally {
      setSubmitting(false);
    }
  };

  const renderAgentCard = (agent, badge) => (
    <div
      key={agent._id || agent.id || agent.name}
      style={{
        border: '1px solid #e5e7eb',
        borderRadius: '1rem',
        overflow: 'hidden',
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ position: 'relative', height: '270px', backgroundColor: '#f1f1f1' }}>
        <img
          src={agent.image || '/assets/agents/1.jpg'}
          alt={agent.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        {badge && (
          <span
            style={{
              position: 'absolute',
              top: '0.85rem',
              left: '0.85rem',
              backgroundColor: '#151717',
              color: '#ffffff',
              fontSize: '0.75rem',
              padding: '0.3rem 0.7rem',
              borderRadius: '999px',
              letterSpacing: '0.02em',
            }}
          >
            {badge}
          </span>
        )}
      </div>

      <div style={{ padding: '1.35rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
            <div>
              <h3 className="t-20" style={{ fontWeight: 500 }}>{agent.name}</h3>
              <p className="t-14" style={{ color: '#6b7280', marginTop: '0.2rem' }}>{agent.role || 'Licensed Real Estate Agent'}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem' }}>
              <Star size={14} fill="#151717" color="#151717" />
              <span>{agent.rating || '4.9'}</span>
              <span style={{ color: '#6b7280' }}>({agent.reviewCount || 48})</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#4b5563', fontSize: '0.875rem', marginTop: '0.75rem' }}>
            <MapPin size={14} />
            <span>{agent.location || 'New York, NY'}</span>
          </div>

          {agent.license && (
            <div className="t-13" style={{ color: '#6b7280', marginTop: '0.25rem' }}>
              License #{agent.license}
            </div>
          )}

          {agent.specialties && agent.specialties.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.9rem' }}>
              {agent.specialties.map((spec) => (
                <span
                  key={spec}
                  style={{
                    fontSize: '0.75rem',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '999px',
                    backgroundColor: '#f1f1f1',
                    color: '#151717',
                  }}
                >
                  {spec}
                </span>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', paddingTop: '0.75rem', borderTop: '1px solid #f1f1f1' }}>
          <button
            type="button"
            onClick={() => openContactModal(agent)}
            className="button-round"
            style={{ flex: 1, justifyContent: 'center', cursor: 'pointer', padding: '0.65rem 1rem', fontSize: '0.875rem' }}
          >
            <Mail size={14} style={{ marginRight: '0.4rem' }} />
            Contact Agent
          </button>
          {agent.phone && (
            <a
              href={`tel:${agent.phone}`}
              aria-label={`Call ${agent.name}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px',
                borderRadius: '999px',
                border: '1px solid #d1d5db',
                color: '#151717',
              }}
            >
              <Phone size={15} />
            </a>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ backgroundColor: '#ffffff', color: '#151717', paddingTop: '6.5rem', paddingBottom: '5rem' }}>
      {/* Centered Hero + Search */}
      <section className="container" style={{ textAlign: 'center', paddingTop: '2.5rem', paddingBottom: '3rem' }}>
        <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.85rem' }}>
          OUR ADVISORS
        </p>
        <h1 className="h1" style={{ fontSize: 'clamp(2.5rem, 5vw, 4.25rem)', lineHeight: 1.05, marginBottom: '1rem' }}>
          Meet Our <span className="em">Agents</span>
        </h1>
        <p className="t-18" style={{ color: '#4b5563', maxWidth: '38rem', margin: '0 auto 2.5rem' }}>
          1000+ Agents Dedicated to Moving You Forward
        </p>

        {/* Full-width underline search input */}
        <div
          style={{
            maxWidth: '46rem',
            margin: '0 auto',
            borderBottom: '1.5px solid #151717',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            paddingBottom: '0.65rem',
          }}
        >
          <Search size={19} color="#6b7280" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by agent name, neighborhood, or specialty..."
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              fontSize: '1.05rem',
              backgroundColor: 'transparent',
              color: '#151717',
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280' }}
            >
              <X size={17} />
            </button>
          )}
        </div>
      </section>

      {/* Banner + Why Work with a FIND Agent */}
      <section className="container" style={{ marginBottom: '4rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '2.5rem',
            alignItems: 'center',
            backgroundColor: '#f7f7f7',
            borderRadius: '1.25rem',
            padding: '2rem',
          }}
        >
          <div style={{ borderRadius: '0.9rem', overflow: 'hidden', height: '320px' }}>
            <img
              src="/assets/agents/2.jpg"
              alt="FIND Real Estate advisors collaborating"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </div>
          <div>
            <h2 className="h2" style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.25rem)', marginBottom: '1.25rem' }}>
              Why Work with a <span className="em">FIND Agent?</span>
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {WHY_ITEMS.map((item, idx) => {
                const isOpen = openWhy === idx;
                return (
                  <div
                    key={item.title}
                    style={{
                      borderBottom: '1px solid #e5e7eb',
                      padding: '0.85rem 0',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenWhy(isOpen ? -1 : idx)}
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
                      <span>{item.title}</span>
                      <ChevronDown
                        size={18}
                        style={{
                          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s ease',
                        }}
                      />
                    </button>
                    {isOpen && (
                      <p className="t-14" style={{ color: '#4b5563', marginTop: '0.6rem', lineHeight: 1.6 }}>
                        {item.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Filters + Certified / More Agents */}
      <section className="container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '2rem',
            paddingBottom: '1.25rem',
            borderBottom: '1px solid #e5e7eb',
          }}
        >
          <div className="t-15" style={{ color: '#4b5563' }}>
            Showing <strong>{filteredAgents.length}</strong> {filteredAgents.length === 1 ? 'agent' : 'agents'}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: '999px',
                border: '1px solid #d1d5db',
                backgroundColor: '#ffffff',
                fontSize: '0.9rem',
                color: '#151717',
              }}
            >
              {locations.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>

            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: '999px',
                border: '1px solid #d1d5db',
                backgroundColor: '#ffffff',
                fontSize: '0.9rem',
                color: '#151717',
              }}
            >
              {specialties.map((spec) => (
                <option key={spec} value={spec}>{spec}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p className="t-16" style={{ color: '#6b7280' }}>Loading agents...</p>
        ) : filteredAgents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', backgroundColor: '#f7f7f7', borderRadius: '1rem' }}>
            <p className="t-18" style={{ marginBottom: '0.75rem' }}>No agents match your current filter.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setLocationFilter('All Locations');
                setSpecialtyFilter('All Specialties');
              }}
              className="button-round"
              style={{ cursor: 'pointer' }}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            {certifiedAgents.length > 0 && (
              <div style={{ marginBottom: '3.5rem' }}>
                <h2 className="h3" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
                  Certified <span className="em">Agents</span>
                </h2>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
                    gap: '1.5rem',
                  }}
                >
                  {certifiedAgents.map((agent) => renderAgentCard(agent, 'Certified FIND Agent'))}
                </div>
              </div>
            )}

            {moreAgents.length > 0 && (
              <div>
                <h2 className="h3" style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>
                  More <span className="em">Agents</span>
                </h2>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
                    gap: '1.5rem',
                  }}
                >
                  {moreAgents.map((agent) => renderAgentCard(agent, null))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Contact Agent Modal */}
      {selectedAgent && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 1200,
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              color: '#151717',
              borderRadius: '1.25rem',
              maxWidth: '480px',
              width: '100%',
              padding: '2rem',
              position: 'relative',
            }}
          >
            <button
              type="button"
              onClick={() => setSelectedAgent(null)}
              aria-label="Close modal"
              style={{
                position: 'absolute',
                top: '1.1rem',
                right: '1.1rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <X size={20} />
            </button>

            <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.35rem' }}>
              CONNECT WITH ADVISOR
            </p>
            <h3 className="h3" style={{ fontSize: '1.5rem', marginBottom: '1.25rem' }}>
              Message {selectedAgent.name}
            </h3>

            {submitStatus === 'sent' ? (
              <div style={{ padding: '1.25rem', backgroundColor: '#f1f1f1', borderRadius: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 500, marginBottom: '0.4rem' }}>
                  <Check size={18} /> Inquiry sent
                </div>
                <p className="t-14" style={{ color: '#4b5563' }}>
                  {selectedAgent.name} has received your message and will follow up shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <input
                  type="text"
                  required
                  placeholder="Your full name"
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  style={{ padding: '0.75rem 0.9rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  style={{ padding: '0.75rem 0.9rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
                <input
                  type="tel"
                  placeholder="Phone (optional)"
                  value={formState.phone}
                  onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                  style={{ padding: '0.75rem 0.9rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
                <textarea
                  rows={4}
                  required
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  style={{ padding: '0.75rem 0.9rem', borderRadius: '0.6rem', border: '1px solid #d1d5db', resize: 'vertical' }}
                />
                {submitStatus && submitStatus !== 'sent' && (
                  <p className="t-14" style={{ color: '#b91c1c' }}>{submitStatus}</p>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="button-round"
                  style={{ justifyContent: 'center', cursor: 'pointer', marginTop: '0.25rem' }}
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
