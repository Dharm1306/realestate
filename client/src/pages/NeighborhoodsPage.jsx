import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, MapPin } from 'lucide-react';

const STATS = [
  { value: '16,800', label: 'Homes rented or sold recently' },
  { value: '421', label: 'FIND agents' },
  { value: '12', label: 'Markets' },
  { value: '63', label: 'Neighborhood guides' },
];

const BENTO_PHOTOS = [
  { src: '/assets/arrows/1.jpg', alt: 'New York City skyline residences', span: 'tall' },
  { src: '/assets/services/buy.jpg', alt: 'SoHo cast-iron architecture', span: 'normal' },
  { src: '/assets/arrows/2.jpg', alt: 'Miami waterfront living', span: 'normal' },
  { src: '/assets/services/rent.jpg', alt: 'Upper East Side townhouses', span: 'tall' },
  { src: '/assets/arrows/3.jpg', alt: 'East Hampton coastal homes', span: 'normal' },
  { src: '/assets/arrows/4.jpg', alt: 'Philadelphia historic brownstones', span: 'normal' },
];

const STATE_DIRECTORY = [
  {
    state: 'New York',
    markets: [
      { name: 'Manhattan', query: 'Manhattan', guides: 18, note: 'SoHo, Tribeca, Upper East Side, Chelsea & West Village' },
      { name: 'Brooklyn', query: 'Brooklyn', guides: 14, note: 'Williamsburg, DUMBO, Brooklyn Heights & Park Slope' },
      { name: 'Queens', query: 'Queens', guides: 8, note: 'Astoria, Long Island City & Forest Hills' },
      { name: 'Staten Island', query: 'Staten Island', guides: 5, note: 'St. George, Todt Hill & South Shore' },
      { name: 'East Hampton', query: 'East Hampton', guides: 6, note: 'Amagansett, Sag Harbor & Montauk' },
      { name: 'Saratoga', query: 'Saratoga', guides: 4, note: 'Saratoga Springs & Capital Region' },
      { name: 'Bronx', query: 'Bronx', guides: 4, note: 'Riverdale & Mott Haven' },
      { name: 'Westchester', query: 'Westchester', guides: 4, note: 'Scarsdale, Rye & Bronxville' },
    ],
  },
  {
    state: 'New Jersey',
    markets: [
      { name: 'Hoboken', query: 'Hoboken', guides: 5, note: 'Waterfront brownstones & PATH-corridor condos' },
      { name: 'Jersey City', query: 'Jersey City', guides: 4, note: 'Paulus Hook, Downtown & Journal Square' },
    ],
  },
  {
    state: 'Pennsylvania',
    markets: [
      { name: 'Philadelphia', query: 'Philadelphia', guides: 6, note: 'Rittenhouse Square, Society Hill & Fishtown' },
    ],
  },
  {
    state: 'Connecticut',
    markets: [
      { name: 'Fairfield County', query: 'Connecticut', guides: 4, note: 'Greenwich, Westport & Stamford' },
    ],
  },
  {
    state: 'Florida',
    markets: [
      { name: 'Miami', query: 'Miami', guides: 7, note: 'Brickell, Coconut Grove, Coral Gables & Miami Beach' },
    ],
  },
];

const FALLBACK_BUSIEST = [
  { name: 'Manhattan', deals: '4,820', medianPrice: '$1.85M', image: '/assets/arrows/1.jpg', state: 'New York' },
  { name: 'Brooklyn', deals: '3,410', medianPrice: '$1.28M', image: '/assets/services/buy.jpg', state: 'New York' },
  { name: 'Miami', deals: '2,650', medianPrice: '$1.42M', image: '/assets/arrows/2.jpg', state: 'Florida' },
  { name: 'Hoboken', deals: '1,940', medianPrice: '$920K', image: '/assets/services/rent.jpg', state: 'New Jersey' },
  { name: 'Philadelphia', deals: '1,780', medianPrice: '$540K', image: '/assets/arrows/4.jpg', state: 'Pennsylvania' },
  { name: 'East Hampton', deals: '1,120', medianPrice: '$3.15M', image: '/assets/arrows/3.jpg', state: 'New York' },
];

export default function NeighborhoodsPage() {
  const [details, setDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeState, setActiveState] = useState('All');

  useEffect(() => {
    let active = true;
    fetch('/api/neighborhoods/details')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (active && Array.isArray(data)) {
          setDetails(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const busiestCards = details.length
    ? details.slice(0, 6).map((item, idx) => ({
        name: item.name,
        deals: item.recentDeals || FALLBACK_BUSIEST[idx % FALLBACK_BUSIEST.length].deals,
        medianPrice: item.medianPrice || '$1.25M',
        image: item.image || FALLBACK_BUSIEST[idx % FALLBACK_BUSIEST.length].image,
        state: item.state || item.city || 'New York',
      }))
    : FALLBACK_BUSIEST;

  const visibleStates =
    activeState === 'All'
      ? STATE_DIRECTORY
      : STATE_DIRECTORY.filter((group) => group.state === activeState);

  const scrollToDirectory = () => {
    const el = document.getElementById('neighborhood-directory');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div style={{ backgroundColor: '#ffffff', color: '#151717', paddingTop: '6.5rem' }}>
      {/* Split Hero + 6-photo Bento Mosaic */}
      <section className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '3rem',
            alignItems: 'center',
          }}
        >
          <div>
            <p className="eyebrow" style={{ marginBottom: '1rem', color: '#6b7280' }}>
              NEIGHBORHOODS
            </p>
            <h1 className="h1" style={{ fontSize: 'clamp(2.5rem, 5vw, 4.25rem)', lineHeight: 1.04, marginBottom: '1.25rem' }}>
              Places we love to <span className="em">call home.</span>
            </h1>
            <p className="t-18" style={{ color: '#4b5563', maxWidth: '30rem', lineHeight: 1.6, marginBottom: '2rem' }}>
              From Manhattan penthouses and Brooklyn brownstones to Miami waterfront towers and East Hampton retreats, explore every market our agents know block by block.
            </p>
            <button
              type="button"
              onClick={scrollToDirectory}
              className="button-round"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
            >
              <span>Explore the neighborhoods</span>
              <ArrowDownRight size={16} />
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gridAutoRows: '110px',
              gap: '0.75rem',
            }}
          >
            {BENTO_PHOTOS.map((photo, idx) => (
              <div
                key={idx}
                style={{
                  gridRow: photo.span === 'tall' ? 'span 2' : 'span 1',
                  borderRadius: '0.9rem',
                  overflow: 'hidden',
                  backgroundColor: '#f1f1f1',
                }}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark 4-col Stats Bar */}
      <section style={{ backgroundColor: '#151717', color: '#ffffff', padding: '3.25rem 0' }}>
        <div
          className="container"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '2rem',
          }}
        >
          {STATS.map((stat) => (
            <div key={stat.label} style={{ borderLeft: '1px solid rgba(255,255,255,0.16)', paddingLeft: '1.25rem' }}>
              <div style={{ fontSize: 'clamp(2rem, 3.5vw, 3rem)', fontWeight: 500, letterSpacing: '-0.03em' }}>
                {stat.value}
              </div>
              <div className="t-14" style={{ color: '#b3b3b3', marginTop: '0.35rem' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Where our agents are busiest */}
      <section className="container" style={{ paddingTop: '4.5rem', paddingBottom: '4rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '1.5rem',
            flexWrap: 'wrap',
            marginBottom: '2rem',
          }}
        >
          <div>
            <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.5rem' }}>
              ACTIVE MARKETS
            </p>
            <h2 className="h2" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}>
              Where our agents are <span className="em">busiest</span>
            </h2>
          </div>
          <Link to="/search" className="t-14" style={{ color: '#151717', textDecoration: 'underline' }}>
            Browse all active listings →
          </Link>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1.25rem',
          }}
        >
          {busiestCards.map((card) => (
            <Link
              key={card.name}
              to={`/search?neighborhood=${encodeURIComponent(card.name)}`}
              style={{
                display: 'block',
                borderRadius: '1rem',
                overflow: 'hidden',
                border: '1px solid #e5e7eb',
                backgroundColor: '#ffffff',
                textDecoration: 'none',
                color: 'inherit',
                transition: 'transform 0.25s ease, box-shadow 0.25s ease',
              }}
            >
              <div style={{ height: '190px', overflow: 'hidden', backgroundColor: '#f1f1f1' }}>
                <img
                  src={card.image}
                  alt={card.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
              <div style={{ padding: '1.15rem 1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 className="t-20" style={{ fontWeight: 500 }}>{card.name}</h3>
                  <ArrowUpRight size={17} color="#6b7280" />
                </div>
                <div className="t-14" style={{ color: '#6b7280', marginTop: '0.25rem' }}>
                  {card.state}
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: '0.9rem',
                    paddingTop: '0.75rem',
                    borderTop: '1px solid #f1f1f1',
                    fontSize: '0.875rem',
                  }}
                >
                  <span><strong>{card.deals}</strong> recent deals</span>
                  <span style={{ color: '#4b5563' }}>Median {card.medianPrice}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* State-grouped Market Directory */}
      <section
        id="neighborhood-directory"
        style={{ backgroundColor: '#f7f7f7', paddingTop: '4.5rem', paddingBottom: '5.5rem', borderTop: '1px solid #e5e7eb' }}
      >
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              marginBottom: '2.5rem',
            }}
          >
            <div>
              <p className="eyebrow" style={{ color: '#6b7280', marginBottom: '0.4rem' }}>
                MARKET DIRECTORY
              </p>
              <h2 className="h2" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}>
                Explore by <span className="em">state & region</span>
              </h2>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {['All', ...STATE_DIRECTORY.map((s) => s.state)].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setActiveState(st)}
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '999px',
                    border: '1px solid #151717',
                    backgroundColor: activeState === st ? '#151717' : '#ffffff',
                    color: activeState === st ? '#ffffff' : '#151717',
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                  }}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="t-16" style={{ color: '#6b7280' }}>Loading market guides...</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
              {visibleStates.map((group) => (
                <div key={group.state}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      borderBottom: '1px solid #d1d5db',
                      paddingBottom: '0.75rem',
                      marginBottom: '1.25rem',
                    }}
                  >
                    <h3 className="h3" style={{ fontSize: '1.5rem', fontWeight: 500 }}>{group.state}</h3>
                    <span className="t-14" style={{ color: '#6b7280' }}>
                      {group.markets.length} {group.markets.length === 1 ? 'market' : 'markets'}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                      gap: '1rem',
                    }}
                  >
                    {group.markets.map((m) => (
                      <Link
                        key={m.name}
                        to={`/search?neighborhood=${encodeURIComponent(m.query)}`}
                        style={{
                          padding: '1.25rem',
                          borderRadius: '0.85rem',
                          backgroundColor: '#ffffff',
                          border: '1px solid #e5e7eb',
                          textDecoration: 'none',
                          color: 'inherit',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span className="t-18" style={{ fontWeight: 500 }}>{m.name}</span>
                            <MapPin size={15} color="#6b7280" />
                          </div>
                          <p className="t-14" style={{ color: '#6b7280', marginTop: '0.45rem', lineHeight: 1.5 }}>
                            {m.note}
                          </p>
                        </div>
                        <div className="t-13" style={{ color: '#151717', fontWeight: 500 }}>
                          {m.guides} neighborhood guides · View listings →
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
