import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, ChevronDown, X } from 'lucide-react';
import { PropertyCard } from '../components/PropertyCard';
import { ListingsMap } from '../components/ListingsMap';
import { useAuth } from '../context/AuthContext';

const NEIGHBORHOOD_OPTIONS = [
  'All',
  'SoHo',
  'Tribeca',
  'Chelsea',
  'Upper West Side',
  'Williamsburg',
  'Astoria',
  'Brooklyn Heights',
  'Long Island',
  'Hoboken',
  'Downtown Jersey City',
  'Jersey City',
  'Weehawken',
  'Greenwich',
  'West Hartford',
  "Hartford's West End",
  'Glastonbury',
];

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isSaved, toggleSaveListing } = useAuth();
  const [hoveredListingId, setHoveredListingId] = useState(null);
  const [query, setQuery] = useState('');
  const [neighborhood, setNeighborhood] = useState(
    searchParams.get('neighborhood') || 'All'
  );
  const [status, setStatus] = useState('For Sale');
  const [propertyType, setPropertyType] = useState('Residential');
  const [minPrice, setMinPrice] = useState(750);
  const [maxPrice, setMaxPrice] = useState(50000000);
  const [beds, setBeds] = useState('Any');
  const [baths, setBaths] = useState('Any');
  const [sort, setSort] = useState('newest');
  const [viewMode, setViewMode] = useState('map'); // 'map' | 'list'
  const [openPopover, setOpenPopover] = useState(null);
  const [showAiCard, setShowAiCard] = useState(true);

  const [listings, setListings] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const [modalListing, setModalListing] = useState(null);
  const [inquiryForm, setInquiryForm] = useState({ name: '', email: '', message: '' });
  const [inquiryStatus, setInquiryStatus] = useState('');

  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          query,
          neighborhood: neighborhood === 'All' ? '' : neighborhood,
          status,
          propertyType,
          minPrice: String(minPrice),
          maxPrice: String(maxPrice),
          beds,
          baths,
          sort,
          page: String(page),
          limit: '12',
        });
        const res = await fetch(`/api/listings?${params.toString()}`);
        const data = await res.json();
        setListings(data.results || []);
        setTotal(data.total || 0);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, [query, neighborhood, status, propertyType, minPrice, maxPrice, beds, baths, sort, page]);

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingId: modalListing?._id,
          ...inquiryForm,
          type: 'schedule',
        }),
      });
      const data = await res.json();
      setInquiryStatus(data.message || 'Tour request sent!');
      setInquiryForm({ name: '', email: '', message: '' });
    } catch {
      setInquiryStatus('Failed to send request.');
    }
  };

  const sortLabels = {
    newest: 'Newest',
    oldest: 'Oldest',
    price_asc: 'Price Low to High',
    price_desc: 'Price High to Low',
  };

  return (
    <div style={{ paddingTop: '9.8rem', minHeight: '100vh', backgroundColor: '#ffffff' }}>
      {/* Top Filter Bar */}
      <div
        style={{
          borderTop: '1px solid rgba(21,23,23,0.08)',
          borderBottom: '1px solid rgba(21,23,23,0.08)',
          padding: '1.6rem 0',
          position: 'relative',
          zIndex: 50,
          backgroundColor: '#ffffff',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '1.2rem',
            justifyContent: 'space-between',
          }}
        >
          {/* Underlined Search Input */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.8rem',
              borderBottom: '1px solid rgba(21,23,23,0.2)',
              paddingBottom: '0.6rem',
              minWidth: '28rem',
              flex: '1 1 28rem',
              maxWidth: '38rem',
            }}
          >
            <input
              type="text"
              placeholder="Property address or agent name/email"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                fontSize: '1.5rem',
                fontFamily: 'inherit',
                background: 'transparent',
              }}
            />
            <Search size={18} color="#5d6363" />
          </div>

          {/* 5 Sharp Outlined Filter Buttons */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem', position: 'relative' }}>
            {/* 1. Neighborhoods */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="filter-rect-btn"
                onClick={() =>
                  setOpenPopover(openPopover === 'neighborhood' ? null : 'neighborhood')
                }
              >
                {neighborhood === 'All' ? 'Neighborhoods' : neighborhood}
                <ChevronDown size={14} />
              </button>
              {openPopover === 'neighborhood' && (
                <div className="filter-popover">
                  {NEIGHBORHOOD_OPTIONS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className="nav-dropdown-item"
                      style={{
                        backgroundColor: neighborhood === n ? '#ededed' : 'transparent',
                      }}
                      onClick={() => {
                        setNeighborhood(n);
                        setOpenPopover(null);
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 2. For Sale / For Rent */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="filter-rect-btn"
                onClick={() => setOpenPopover(openPopover === 'status' ? null : 'status')}
              >
                {status} <ChevronDown size={14} />
              </button>
              {openPopover === 'status' && (
                <div className="filter-popover">
                  {['For Sale', 'For Rent'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      className="nav-dropdown-item"
                      style={{ backgroundColor: status === s ? '#ededed' : 'transparent' }}
                      onClick={() => {
                        setStatus(s);
                        setOpenPopover(null);
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Price */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="filter-rect-btn"
                onClick={() => setOpenPopover(openPopover === 'price' ? null : 'price')}
              >
                Price <ChevronDown size={14} />
              </button>
              {openPopover === 'price' && (
                <div className="filter-popover" style={{ width: '32rem', padding: '2rem' }}>
                  <div style={{ fontWeight: 600, marginBottom: '1.2rem' }}>Price Range</div>
                  <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.6rem' }}>
                    <input
                      type="number"
                      value={minPrice}
                      onChange={(e) => setMinPrice(Number(e.target.value) || 0)}
                      placeholder="Min"
                      className="price-input"
                    />
                    <input
                      type="number"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value) || 50000000)}
                      placeholder="Max"
                      className="price-input"
                    />
                  </div>
                  <input
                    type="range"
                    min={750}
                    max={10000000}
                    step={25000}
                    value={Math.min(maxPrice, 10000000)}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    style={{ width: '100%', marginBottom: '1.8rem' }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <button
                      type="button"
                      className="pill-btn pill-btn--outline"
                      style={{ padding: '0.8rem 1.8rem', fontSize: '1.4rem' }}
                      onClick={() => {
                        setMinPrice(750);
                        setMaxPrice(50000000);
                      }}
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      className="pill-btn"
                      style={{ padding: '0.8rem 2rem', fontSize: '1.4rem' }}
                      onClick={() => setOpenPopover(null)}
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 4. Residential / Commercial */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="filter-rect-btn"
                onClick={() => setOpenPopover(openPopover === 'type' ? null : 'type')}
              >
                {propertyType} <ChevronDown size={14} />
              </button>
              {openPopover === 'type' && (
                <div className="filter-popover">
                  {['Residential', 'Commercial'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      className="nav-dropdown-item"
                      style={{
                        backgroundColor: propertyType === t ? '#ededed' : 'transparent',
                      }}
                      onClick={() => {
                        setPropertyType(t);
                        setOpenPopover(null);
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 5. Beds & Baths */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="filter-rect-btn"
                onClick={() => setOpenPopover(openPopover === 'beds' ? null : 'beds')}
              >
                Beds &amp; Baths <ChevronDown size={14} />
              </button>
              {openPopover === 'beds' && (
                <div className="filter-popover" style={{ width: '32rem', padding: '2rem' }}>
                  <div style={{ fontWeight: 600, marginBottom: '0.8rem' }}>Beds</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1.6rem' }}>
                    {['Any', '1+', '2+', '3+', '4+', '5+'].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBeds(b)}
                        style={{
                          padding: '0.6rem 1.2rem',
                          border: '1px solid rgba(21,23,23,0.15)',
                          backgroundColor: beds === b ? '#151717' : '#ffffff',
                          color: beds === b ? '#ffffff' : '#151717',
                          fontSize: '1.4rem',
                        }}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                  <div style={{ fontWeight: 600, marginBottom: '0.8rem' }}>Baths</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1.8rem' }}>
                    {['Any', '1+', '2+', '3+', '4+', '5+'].map((ba) => (
                      <button
                        key={ba}
                        type="button"
                        onClick={() => setBaths(ba)}
                        style={{
                          padding: '0.6rem 1.2rem',
                          border: '1px solid rgba(21,23,23,0.15)',
                          backgroundColor: baths === ba ? '#151717' : '#ffffff',
                          color: baths === ba ? '#ffffff' : '#151717',
                          fontSize: '1.4rem',
                        }}
                      >
                        {ba}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <button
                      type="button"
                      className="pill-btn pill-btn--outline"
                      style={{ padding: '0.8rem 1.8rem', fontSize: '1.4rem' }}
                      onClick={() => {
                        setBeds('Any');
                        setBaths('Any');
                      }}
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      className="pill-btn"
                      style={{ padding: '0.8rem 2rem', fontSize: '1.4rem' }}
                      onClick={() => setOpenPopover(null)}
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Map | List Toggle */}
          <div
            style={{
              display: 'inline-flex',
              border: '1px solid rgba(21,23,23,0.15)',
            }}
          >
            {['map', 'list'].map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                style={{
                  padding: '0.9rem 1.8rem',
                  fontSize: '1.4rem',
                  fontWeight: 500,
                  textTransform: 'capitalize',
                  backgroundColor: viewMode === mode ? '#151717' : '#ffffff',
                  color: viewMode === mode ? '#ffffff' : '#151717',
                }}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Sub-header */}
      <div
        className="container"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingTop: '2.4rem',
          paddingBottom: '2rem',
        }}
      >
        <div style={{ fontSize: '1.6rem', fontWeight: 500 }}>
          {loading ? 'Searching...' : `${total} Results`}
        </div>
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setOpenPopover(openPopover === 'sort' ? null : 'sort')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              fontSize: '1.5rem',
            }}
          >
            <span style={{ color: '#5d6363' }}>Sort:</span>
            <span style={{ color: '#0496ff', fontWeight: 500 }}>{sortLabels[sort]}</span>
            <ChevronDown size={14} color="#0496ff" />
          </button>
          {openPopover === 'sort' && (
            <div className="filter-popover" style={{ right: 0, left: 'auto' }}>
              {Object.entries(sortLabels).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className="nav-dropdown-item"
                  style={{ backgroundColor: sort === key ? '#ededed' : 'transparent' }}
                  onClick={() => {
                    setSort(key);
                    setOpenPopover(null);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content: Map Split or 3-Col List */}
      <div className="container" style={{ paddingBottom: '8rem' }}>
        {viewMode === 'map' ? (
          <div className="search-map-split">
            {/* Sticky Interactive Leaflet Map */}
            <div
              style={{
                position: 'sticky',
                top: '11rem',
                height: 'calc(100vh - 13rem)',
                backgroundColor: '#e8eff5',
                border: '1px solid rgba(21,23,23,0.1)',
                overflow: 'hidden',
              }}
            >
              <ListingsMap
                listings={listings}
                activeId={hoveredListingId}
                onSelectListing={(l) => {
                  setModalListing(l);
                  setInquiryStatus('');
                }}
              />

              {/* Floating Dark "Try AI search" Card */}
              {showAiCard && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '2.4rem',
                    left: '2.4rem',
                    zIndex: 500,
                    backgroundColor: '#151717',
                    color: '#ffffff',
                    padding: '2rem 2.4rem',
                    maxWidth: '32rem',
                    boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '0.8rem',
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: '1.6rem' }}>
                      Try AI search
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAiCard(false)}
                      style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1.3rem', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      Hide
                    </button>
                  </div>
                  <p style={{ fontSize: '1.4rem', color: 'rgba(255,255,255,0.75)' }}>
                    Describe your ideal home in plain language—light, layout, commute, or vibe.
                  </p>
                </div>
              )}
            </div>

            {/* 2-Col Property Cards */}
            <div className="search-cards-2col">
              {listings.map((item) => (
                <PropertyCard
                  key={item._id}
                  listing={item}
                  isSaved={isSaved(item._id)}
                  onHover={setHoveredListingId}
                  onToggleSave={async (l) => {
                    const res = await toggleSaveListing(l._id);
                    if (res?.requiresAuth) navigate('/login');
                  }}
                  onSchedule={(l) => {
                    setModalListing(l);
                    setInquiryStatus('');
                  }}
                  onShare={(l) => {
                    navigator.clipboard?.writeText(window.location.href);
                    alert(`Copied link for ${l.address}`);
                  }}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="search-cards-3col">
            {listings.map((item) => (
              <PropertyCard
                key={item._id}
                listing={item}
                isSaved={isSaved(item._id)}
                onToggleSave={async (l) => {
                  const res = await toggleSaveListing(l._id);
                  if (res?.requiresAuth) navigate('/login');
                }}
                onSchedule={(l) => {
                  setModalListing(l);
                  setInquiryStatus('');
                }}
                onShare={(l) => {
                  navigator.clipboard?.writeText(window.location.href);
                  alert(`Copied link for ${l.address}`);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Schedule Tour Modal */}
      {modalListing && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(21,23,23,0.6)',
            zIndex: 300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2.4rem',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              padding: '3.6rem',
              maxWidth: '48rem',
              width: '100%',
              position: 'relative',
            }}
          >
            <button
              type="button"
              onClick={() => setModalListing(null)}
              style={{ position: 'absolute', top: '2rem', right: '2rem' }}
            >
              <X size={20} />
            </button>
            <h3 style={{ fontSize: '2.4rem', fontWeight: 600, marginBottom: '0.6rem' }}>
              Schedule a Tour
            </h3>
            <p style={{ color: '#5d6363', marginBottom: '2.4rem', fontSize: '1.5rem' }}>
              {modalListing.address}
            </p>
            <form onSubmit={handleInquirySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>
              <input
                type="text"
                placeholder="Your Name"
                required
                value={inquiryForm.name}
                onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                className="price-input"
              />
              <input
                type="email"
                placeholder="Email Address"
                required
                value={inquiryForm.email}
                onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                className="price-input"
              />
              <textarea
                placeholder="Preferred date/time or questions"
                rows={3}
                value={inquiryForm.message}
                onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                className="price-input"
              />
              <button type="submit" className="pill-btn" style={{ width: '100%' }}>
                Request Private Tour
              </button>
              {inquiryStatus && (
                <p style={{ fontSize: '1.4rem', color: '#0496ff' }}>{inquiryStatus}</p>
              )}
            </form>
          </div>
        </div>
      )}

      <style>{`
        .filter-rect-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.8rem;
          padding: 0.9rem 1.4rem;
          border: 1px solid rgba(21, 23, 23, 0.12);
          font-size: 1.4rem;
          font-weight: 500;
          background-color: #ffffff;
        }
        .filter-popover {
          position: absolute;
          top: calc(100% + 0.6rem);
          left: 0;
          min-width: 22rem;
          background-color: #ffffff;
          border: 1px solid rgba(21, 23, 23, 0.1);
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.08);
          z-index: 60;
          padding: 0.8rem 0;
        }
        .price-input {
          width: 100%;
          padding: 1rem 1.2rem;
          border: 1px solid rgba(21, 23, 23, 0.15);
          font-size: 1.5rem;
          font-family: inherit;
          outline: none;
        }
        .search-map-split {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 3rem;
          align-items: start;
        }
        .search-cards-2col {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 2.8rem;
          min-width: 0;
        }
        .search-cards-3col {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 2.8rem;
        }
        @media (min-width: 1024px) {
          .search-map-split {
            grid-template-columns: minmax(0, 42fr) minmax(0, 58fr);
          }
          .search-cards-2col {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .search-cards-3col {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
      `}</style>
    </div>
  );
}
