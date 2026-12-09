import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { PropertyCard } from '../components/PropertyCard';
import { useAuth } from '../context/AuthContext';

export default function RentalsPage() {
  const { isSaved, toggleSavedListing } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ status: 'For Rent', limit: '24' });
    if (query.trim()) params.set('query', query.trim());

    fetch(`/api/listings?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : { listings: [] }))
      .then((data) => {
        const items = data.results || data.listings || [];
        if (active) setListings(Array.isArray(items) ? items : []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [query]);

  return (
    <div style={{ backgroundColor: '#ffffff', color: '#151717', paddingTop: '6.5rem', paddingBottom: '5rem' }}>
      <section className="container" style={{ paddingTop: '2.5rem', paddingBottom: '2.5rem' }}>
        <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.6rem' }}>RENTALS & LEASING</p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1.5rem', marginBottom: '2rem' }}>
          <div>
            <h1 className="h1" style={{ fontSize: 'clamp(2.35rem, 4.8vw, 4rem)', lineHeight: 1.05, marginBottom: '0.85rem' }}>
              Curated <span className="em">Rentals</span>
            </h1>
            <p className="t-18" style={{ color: '#4b5563', maxWidth: '38rem', lineHeight: 1.6 }}>
              Explore available apartments, lofts, and waterfront residences—or submit your rental application online.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/rent" className="button-round" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              Submit Rental Application <ArrowRight size={15} />
            </Link>
            <Link
              to="/search?status=For%20Rent"
              className="button-round"
              style={{
                backgroundColor: '#ffffff',
                color: '#151717',
                border: '1px solid #151717',
                textDecoration: 'none',
              }}
            >
              Open Map View
            </Link>
          </div>
        </div>

        <div
          style={{
            maxWidth: '36rem',
            borderBottom: '1.5px solid #151717',
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            paddingBottom: '0.55rem',
            marginBottom: '2.5rem',
          }}
        >
          <Search size={18} color="#6b7280" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter rentals by neighborhood, city, or street..."
            style={{ width: '100%', border: 'none', outline: 'none', fontSize: '1rem', backgroundColor: 'transparent' }}
          />
        </div>

        {loading ? (
          <p className="t-16" style={{ color: '#6b7280' }}>Loading rental listings...</p>
        ) : listings.length === 0 ? (
          <p className="t-16" style={{ color: '#6b7280' }}>No rentals match your filter.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
            {listings.map((item) => (
              <PropertyCard
                key={item._id}
                listing={item}
                isSaved={isSaved(item._id)}
                onToggleSave={() => toggleSavedListing(item._id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
