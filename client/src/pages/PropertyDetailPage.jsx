import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  Calendar,
  Check,
  Heart,
  MapPin,
  Maximize2,
  Share2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ListingsMap } from '../components/ListingsMap';
import { PropertyCard } from '../components/PropertyCard';

export default function PropertyDetailPage() {
  const { id } = useParams();
  const { isSaved, toggleSavedListing, user } = useAuth();

  const [listing, setListing] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(-1);
  const [shareCopied, setShareCopied] = useState(false);

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setSent(false);

    fetch(`/api/listings/${encodeURIComponent(id)}`)
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || 'Property not found');
        }
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setListing(data);
        setForm((prev) => ({
          ...prev,
          name: prev.name || user?.name || '',
          email: prev.email || user?.email || '',
          message: `Hi ${data.agentName || 'FIND Team'}, I would like to schedule a tour of ${data.address}.`,
        }));
        return fetch(`/api/listings?status=${encodeURIComponent(data.status)}&limit=4`)
          .then((r) => (r.ok ? r.json() : { results: [] }))
          .then((sim) => {
            const items = sim.results || sim.listings || [];
            if (active && Array.isArray(items)) {
              setSimilar(items.filter((item) => item._id !== data._id).slice(0, 3));
            }
          });
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load property');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, user?.email, user?.name]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 2000);
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError('');
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingId: listing._id,
          name: form.name,
          email: form.email,
          phone: form.phone,
          message: form.message,
          type: 'schedule',
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Could not schedule tour');
      }
      setSent(true);
    } catch (err) {
      setFormError(err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '9rem', paddingBottom: '6rem' }}>
        <p className="t-18" style={{ color: '#6b7280' }}>Loading property details...</p>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="container" style={{ paddingTop: '9rem', paddingBottom: '6rem' }}>
        <h1 className="h2" style={{ marginBottom: '1rem' }}>Property Unavailable</h1>
        <p className="t-16" style={{ color: '#6b7280', marginBottom: '2rem' }}>{error || 'This listing could not be found.'}</p>
        <Link to="/search" className="button-round" style={{ textDecoration: 'none' }}>
          Back to Search
        </Link>
      </div>
    );
  }

  const images = listing.images?.length ? listing.images : ['/assets/services/buy.jpg'];
  const formattedPrice =
    listing.status === 'For Rent'
      ? `$${listing.price.toLocaleString()}/mo`
      : `$${listing.price.toLocaleString()}`;
  const saved = isSaved(listing._id);

  return (
    <div style={{ backgroundColor: '#ffffff', color: '#151717', paddingTop: '6.5rem', paddingBottom: '5rem' }}>
      <div className="container" style={{ paddingTop: '1.5rem' }}>
        {/* Breadcrumb + Actions */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.9rem', color: '#6b7280', flexWrap: 'wrap' }}>
            <Link to="/search" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: '#151717', textDecoration: 'none', fontWeight: 500 }}>
              <ArrowLeft size={15} /> Back to Search
            </Link>
            <span>/</span>
            <Link to={`/search?status=${encodeURIComponent(listing.status)}`} style={{ color: '#6b7280', textDecoration: 'none' }}>
              {listing.status}
            </Link>
            <span>/</span>
            <Link to={`/search?neighborhood=${encodeURIComponent(listing.neighborhood)}`} style={{ color: '#6b7280', textDecoration: 'none' }}>
              {listing.neighborhood}
            </Link>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button
              type="button"
              onClick={() => toggleSavedListing(listing._id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.55rem 1rem',
                borderRadius: '999px',
                border: '1px solid #d1d5db',
                backgroundColor: saved ? '#151717' : '#ffffff',
                color: saved ? '#ffffff' : '#151717',
                fontSize: '0.875rem',
                cursor: 'pointer',
              }}
            >
              <Heart size={15} fill={saved ? '#ffffff' : 'none'} />
              {saved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={handleShare}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.55rem 1rem',
                borderRadius: '999px',
                border: '1px solid #d1d5db',
                backgroundColor: '#ffffff',
                color: '#151717',
                fontSize: '0.875rem',
                cursor: 'pointer',
              }}
            >
              <Share2 size={15} />
              {shareCopied ? 'Link Copied' : 'Share'}
            </button>
          </div>
        </div>

        {/* Multi-photo Gallery */}
        <div
          className={images.length > 1 ? 'responsive-grid-detail' : undefined}
          style={{
            display: 'grid',
            gridTemplateColumns: images.length > 1 ? undefined : '1fr',
            gap: '0.75rem',
            marginBottom: '2.5rem',
          }}
        >
          <div
            onClick={() => setLightboxIndex(0)}
            style={{
              height: '440px',
              borderRadius: '1rem',
              overflow: 'hidden',
              backgroundColor: '#f1f1f1',
              cursor: 'pointer',
              position: 'relative',
            }}
          >
            <img src={images[0]} alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            <span
              style={{
                position: 'absolute',
                bottom: '1rem',
                left: '1rem',
                backgroundColor: 'rgba(21,23,23,0.85)',
                color: '#ffffff',
                padding: '0.35rem 0.75rem',
                borderRadius: '999px',
                fontSize: '0.8rem',
              }}
            >
              {images.length} {images.length === 1 ? 'Photo' : 'Photos'}
            </span>
          </div>

          {images.length > 1 && (
            <div style={{ display: 'grid', gridTemplateRows: 'repeat(2, 214px)', gap: '0.75rem' }}>
              {images.slice(1, 3).map((src, i) => (
                <div
                  key={src + i}
                  onClick={() => setLightboxIndex(i + 1)}
                  style={{ borderRadius: '1rem', overflow: 'hidden', backgroundColor: '#f1f1f1', cursor: 'pointer' }}
                >
                  <img src={src} alt={`${listing.title} view ${i + 2}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Main 2-column Detail + Sticky Inquiry Sidebar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '3rem',
            alignItems: 'start',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
              <span style={{ padding: '0.3rem 0.75rem', borderRadius: '999px', backgroundColor: '#151717', color: '#ffffff', fontSize: '0.8rem' }}>
                {listing.status}
              </span>
              <span style={{ padding: '0.3rem 0.75rem', borderRadius: '999px', backgroundColor: '#f1f1f1', color: '#151717', fontSize: '0.8rem' }}>
                {listing.propertyType}
              </span>
              {listing.mlsSource && (
                <span className="t-13" style={{ color: '#6b7280' }}>
                  Source: {listing.mlsSource}
                </span>
              )}
            </div>

            <div style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)', fontWeight: 500, letterSpacing: '-0.02em', marginBottom: '0.35rem' }}>
              {formattedPrice}
            </div>
            <h1 className="h2" style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.1rem)', fontWeight: 500, marginBottom: '0.4rem' }}>
              {listing.address}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#4b5563', fontSize: '0.95rem', marginBottom: '1.75rem' }}>
              <MapPin size={15} />
              <span>{listing.neighborhood} · {listing.city}, {listing.state} {listing.zip}</span>
            </div>

            {/* Key Stats Strip */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                gap: '1rem',
                padding: '1.25rem',
                borderRadius: '1rem',
                backgroundColor: '#f7f7f7',
                border: '1px solid #e5e7eb',
                marginBottom: '2rem',
              }}
            >
              <div>
                <div className="t-13" style={{ color: '#6b7280', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <BedDouble size={14} /> Beds
                </div>
                <div className="t-20" style={{ fontWeight: 500, marginTop: '0.2rem' }}>{listing.beds}</div>
              </div>
              <div>
                <div className="t-13" style={{ color: '#6b7280', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Bath size={14} /> Baths
                </div>
                <div className="t-20" style={{ fontWeight: 500, marginTop: '0.2rem' }}>{listing.baths}</div>
              </div>
              <div>
                <div className="t-13" style={{ color: '#6b7280', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Maximize2 size={14} /> Sq Ft
                </div>
                <div className="t-20" style={{ fontWeight: 500, marginTop: '0.2rem' }}>{listing.sqft?.toLocaleString() || '—'}</div>
              </div>
              {listing.yearBuilt && (
                <div>
                  <div className="t-13" style={{ color: '#6b7280', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Building2 size={14} /> Year Built
                  </div>
                  <div className="t-20" style={{ fontWeight: 500, marginTop: '0.2rem' }}>{listing.yearBuilt}</div>
                </div>
              )}
            </div>

            {/* Description */}
            <div style={{ marginBottom: '2.25rem' }}>
              <h2 className="t-20" style={{ fontWeight: 500, marginBottom: '0.75rem' }}>About This Residence</h2>
              <p className="t-16" style={{ color: '#374151', lineHeight: 1.7 }}>
                {listing.description || `${listing.title} located in ${listing.neighborhood}, ${listing.city}.`}
              </p>
              {(listing.propertyTax || listing.lotSize) && (
                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginTop: '1rem', fontSize: '0.9rem', color: '#4b5563' }}>
                  {listing.propertyTax && <span>Est. Annual Taxes: <strong>${listing.propertyTax.toLocaleString()}</strong></span>}
                  {listing.lotSize && <span>Lot Size: <strong>{listing.lotSize}</strong></span>}
                </div>
              )}
            </div>

            {/* Amenities */}
            {listing.amenities && listing.amenities.length > 0 && (
              <div style={{ marginBottom: '2.5rem' }}>
                <h2 className="t-20" style={{ fontWeight: 500, marginBottom: '0.9rem' }}>Highlights & Amenities</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
                  {listing.amenities.map((item) => (
                    <span
                      key={item}
                      style={{
                        padding: '0.45rem 0.85rem',
                        borderRadius: '999px',
                        border: '1px solid #e5e7eb',
                        backgroundColor: '#ffffff',
                        fontSize: '0.875rem',
                      }}
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Location Map */}
            <div>
              <h2 className="t-20" style={{ fontWeight: 500, marginBottom: '0.9rem' }}>Neighborhood Map</h2>
              <div style={{ height: '320px', borderRadius: '1rem', overflow: 'hidden', border: '1px solid #e5e7eb' }}>
                <ListingsMap listings={[listing]} activeId={listing._id} />
              </div>
            </div>
          </div>

          {/* Sticky Inquiry Card */}
          <aside
            style={{
              position: 'sticky',
              top: '6.5rem',
              padding: '1.75rem',
              borderRadius: '1.15rem',
              border: '1px solid #e5e7eb',
              backgroundColor: '#ffffff',
              boxShadow: '0 10px 30px rgba(0,0,0,0.04)',
            }}
          >
            <div style={{ paddingBottom: '1rem', marginBottom: '1.15rem', borderBottom: '1px solid #f1f1f1' }}>
              <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.3rem' }}>LISTING ADVISOR</p>
              <div className="t-18" style={{ fontWeight: 500 }}>{listing.agentName || 'FIND Certified Agent'}</div>
              <div className="t-14" style={{ color: '#6b7280' }}>{listing.agentEmail || 'hello@findrealestate.com'}</div>
            </div>

            {sent ? (
              <div style={{ padding: '1.15rem', borderRadius: '0.85rem', backgroundColor: '#f7f7f7' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 500, marginBottom: '0.4rem' }}>
                  <Check size={17} /> Tour Request Sent
                </div>
                <p className="t-14" style={{ color: '#4b5563' }}>
                  {listing.agentName || 'Our advisor'} will reach out to confirm your showing at {listing.address}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSchedule} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                <div className="t-16" style={{ fontWeight: 500, marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Calendar size={16} /> Schedule a Private Tour
                </div>
                <input
                  type="text"
                  required
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '0.75rem 0.9rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
                <input
                  type="email"
                  required
                  placeholder="Email address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '0.75rem 0.9rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
                <input
                  type="tel"
                  placeholder="Phone number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '0.75rem 0.9rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
                <textarea
                  rows={3}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '0.75rem 0.9rem', borderRadius: '0.6rem', border: '1px solid #d1d5db' }}
                />
                {formError && <p className="t-14" style={{ color: '#b91c1c' }}>{formError}</p>}
                <button type="submit" disabled={submitting} className="button-round" style={{ justifyContent: 'center', cursor: 'pointer' }}>
                  {submitting ? 'Sending...' : 'Request Tour'}
                </button>
              </form>
            )}
          </aside>
        </div>

        {/* Similar Listings */}
        {similar.length > 0 && (
          <section style={{ marginTop: '4.5rem', paddingTop: '3rem', borderTop: '1px solid #e5e7eb' }}>
            <h2 className="h3" style={{ fontSize: '1.6rem', marginBottom: '1.75rem' }}>
              Similar <span className="em">{listing.status}</span> Properties
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '1.75rem' }}>
              {similar.map((item) => (
                <PropertyCard
                  key={item._id}
                  listing={item}
                  isSaved={isSaved(item._id)}
                  onToggleSave={() => toggleSavedListing(item._id)}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxIndex >= 0 && (
        <div
          onClick={() => setLightboxIndex(-1)}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            zIndex: 1300,
          }}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(-1)}
            aria-label="Close gallery"
            style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer' }}
          >
            <X size={28} />
          </button>
          <img
            src={images[lightboxIndex]}
            alt={listing.title}
            style={{ maxWidth: '92vw', maxHeight: '85vh', objectFit: 'contain', borderRadius: '0.75rem' }}
          />
        </div>
      )}
    </div>
  );
}
