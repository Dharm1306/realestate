import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FindLogo } from './FindLogo';
import { PillButton } from './PillButton';
import { NavChevronIcon } from './Icons';
import { useAuth } from '../context/AuthContext';

const DROPDOWNS = {
  Join: [
    { label: 'New York City', to: '/join/new-york-city' },
    { label: 'Miami', to: '/join/miami' },
    { label: 'East Hampton', to: '/join/east-hampton' },
    { label: 'Philadelphia', to: '/join/philadelphia' },
    { label: 'Boston (coming soon)', disabled: true },
    { label: 'Hoboken', to: '/join/hoboken' },
    { label: 'Saratoga', to: '/join/saratoga' },
    { label: 'Staten Island', to: '/join/staten-island' },
  ],
  Paperwork: [
    { label: 'Browse Rentals', to: '/rentals' },
    { label: 'Submit an Application', to: '/rent' },
    { label: 'Make a Payment', to: '/make-a-payment' },
    { label: 'Online Forms', to: '/online-forms' },
  ],
  Resources: [
    { label: 'Helpful Partnerships', to: '/helpful-partnerships' },
    { label: 'Commercial', to: '/services' },
    { label: 'Operating Procedure', to: '/operating-procedure' },
    { label: 'Rent Vs Buy Calculator', to: '/rent-vs-buy-calculator' },
  ],
  About: [
    { label: 'About Us', to: '/about' },
    { label: 'Blog', to: '/blog' },
    { label: 'Press', to: '/press-and-media' },
  ],
};

export function Header() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const isHome = pathname === '/' || pathname.startsWith('/join');
  const [scrollState, setScrollState] = useState({ fixed: false, hidden: false });
  const [openMenu, setOpenMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState(null);
  const lastScrollY = useRef(0);
  const closeTimeout = useRef(null);
  const navRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const isDown = y > lastScrollY.current && y > 80;
      const isFixed = y > 40;
      setScrollState({
        fixed: isFixed,
        hidden: isDown && !openMenu && !mobileOpen,
      });
      lastScrollY.current = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [openMenu, mobileOpen]);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleMouseEnter = (key) => {
    if (closeTimeout.current) clearTimeout(closeTimeout.current);
    setOpenMenu(key);
  };

  const handleMouseLeave = () => {
    closeTimeout.current = setTimeout(() => {
      setOpenMenu(null);
    }, 150);
  };

  const headerClasses = [
    'header-wrapper',
    isHome ? 'header--transparent' : '',
    scrollState.fixed ? 'header--fixed' : '',
    scrollState.hidden ? 'header--hidden' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <header className={headerClasses}>
      <div className="container">
        <div className="header-content" ref={navRef}>
          <div className="header-logo">
            <Link to="/" aria-label="FIND Home">
              <FindLogo />
            </Link>
          </div>

          <nav className="header-nav" aria-label="Main Navigation">
            <Link to="/search" className="header-nav-item">
              <span data-text="Search">Search</span>
            </Link>
            <Link to="/neighborhoods" className="header-nav-item">
              <span data-text="Neighborhoods">Neighborhoods</span>
            </Link>
            <Link to="/agents" className="header-nav-item">
              <span data-text="Agents">Agents</span>
            </Link>

            {Object.keys(DROPDOWNS).map((key) => {
              const isOpen = openMenu === key;
              return (
                <div
                  key={key}
                  className="header-dropdown-wrap"
                  onMouseEnter={() => handleMouseEnter(key)}
                  onMouseLeave={handleMouseLeave}
                >
                  <button
                    type="button"
                    className="header-nav-item"
                    aria-expanded={isOpen}
                    onClick={() => setOpenMenu(isOpen ? null : key)}
                  >
                    <span data-text={key}>{key}</span>
                    <div
                      className={`header-nav-arrow ${
                        isOpen ? 'header-nav-arrow--rotated' : ''
                      }`}
                    >
                      <NavChevronIcon />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="drop-menu" role="menu">
                      {DROPDOWNS[key].map((item) =>
                        item.disabled ? (
                          <div
                            key={item.label}
                            className="drop-menu-item drop-menu-item--disabled"
                          >
                            {item.label}
                          </div>
                        ) : (
                          <Link
                            key={item.label}
                            to={item.to}
                            className="drop-menu-item"
                            onClick={() => setOpenMenu(null)}
                          >
                            {item.label}
                          </Link>
                        )
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          <div className="header-actions">
            <PillButton to="/login" variant="solid">
              {user ? user.name.split(' ')[0] : 'Sign In'}
            </PillButton>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
            className={`burger-btn ${mobileOpen ? 'burger-btn--active' : ''}`}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          style={{
            position: 'fixed',
            inset: '8.4rem 0 0 0',
            backgroundColor: '#ffffff',
            color: '#151717',
            padding: '4rem 2.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '2.4rem',
            zIndex: 49,
            overflowY: 'auto',
          }}
        >
          <Link to="/search" style={{ fontSize: '3.2rem', fontWeight: 500 }}>
            Search
          </Link>
          <Link to="/neighborhoods" style={{ fontSize: '3.2rem', fontWeight: 500 }}>
            Neighborhoods
          </Link>
          <Link to="/agents" style={{ fontSize: '3.2rem', fontWeight: 500 }}>
            Agents
          </Link>

          {Object.keys(DROPDOWNS).map((key) => (
            <div key={key}>
              <button
                type="button"
                onClick={() => setMobileAccordion(mobileAccordion === key ? null : key)}
                style={{
                  fontSize: '3.2rem',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: 'inherit',
                }}
              >
                {key}
                <span style={{ fontSize: '2rem' }}>
                  {mobileAccordion === key ? '−' : '+'}
                </span>
              </button>
              {mobileAccordion === key && (
                <div
                  style={{
                    paddingTop: '1.6rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.2rem',
                  }}
                >
                  {DROPDOWNS[key].map((item) =>
                    item.disabled ? (
                      <span key={item.label} style={{ fontSize: '2rem', opacity: 0.5 }}>
                        {item.label}
                      </span>
                    ) : (
                      <Link
                        key={item.label}
                        to={item.to}
                        style={{ fontSize: '2rem', fontWeight: 500 }}
                      >
                        {item.label}
                      </Link>
                    )
                  )}
                </div>
              )}
            </div>
          ))}

          <div style={{ marginTop: '2rem' }}>
            <PillButton to="/login" variant="solid" className="find-modal-actions-btn">
              {user ? `${user.name.split(' ')[0]} · Portal` : 'Sign In'}
            </PillButton>
          </div>
        </div>
      )}
    </header>
  );
}
