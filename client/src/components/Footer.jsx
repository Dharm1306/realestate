import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FindLogo } from './FindLogo';
import { ArrowRightIcon } from './Icons';
import { apiFetch, parseJsonSafe } from '../utils/api';

gsap.registerPlugin(ScrollTrigger);

export function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const footerRef = useRef(null);
  const logoSvgRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (!logoSvgRef.current) return;
      const letters = logoSvgRef.current.querySelectorAll('path[data-letter]');
      gsap.fromTo(
        letters,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: logoSvgRef.current,
            start: 'top 95%',
            end: 'bottom 92%',
            scrub: 0.5,
          },
        }
      );
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setStatus({ type: 'err', message: 'Please enter a valid email address.' });
      return;
    }
    try {
      const res = await apiFetch('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      const data = await parseJsonSafe(res);
      if (res.ok) {
        setStatus({ type: 'ok', message: data.message });
        setEmail('');
      } else {
        setStatus({ type: 'err', message: data.error || 'Subscription failed' });
      }
    } catch {
      setStatus({ type: 'err', message: 'Network error. Please try again.' });
    }
  };

  return (
    <footer id="footer" ref={footerRef} className="footer-wrapper">
      <div className="container">
        <div className="footer-content">
          {/* Newsletter & Contacts */}
          <div className="footer-newsletter-container">
            <div>
              <div className="footer-newsletter-title">Subscribe to our Newsletter!</div>
              <div className="footer-newsletter-form">
                <form onSubmit={handleSubscribe} noValidate>
                  <div className="footer-input-container">
                    <div
                      className={`text-input-wrapper text-input-wrapper--dark ${
                        status.type === 'err' ? 'text-input-wrapper--error' : ''
                      }`}
                    >
                      <input
                        type="email"
                        className="text-input-field"
                        placeholder="Enter address"
                        aria-label="Email address for newsletter"
                        autoComplete="email"
                        name="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (status.type === 'err') setStatus({ type: '', message: '' });
                        }}
                      />
                    </div>
                    <button
                      id="btn_newsletter_signup_footer"
                      type="submit"
                      className="footer-newsletter-submit-btn"
                      aria-label="Subscribe"
                    >
                      <ArrowRightIcon />
                    </button>
                  </div>
                  {status.message && (
                    <p
                      role="status"
                      aria-live="polite"
                      style={{
                        marginTop: '1.2rem',
                        fontSize: '1.5rem',
                        color: status.type === 'err' ? '#ff6b6b' : '#4db8ff',
                      }}
                    >
                      {status.message}
                    </p>
                  )}
                </form>
              </div>
            </div>

            <div className="footer-contacts">
              <div>
                <div className="footer-contact-label">Head Office</div>
                <div className="footer-contact-value">
                  5 West 37th Street, 12th Floor
                  <br />
                  New York, NY 10018
                </div>
              </div>
              <div>
                <div className="footer-contact-label">Email Us</div>
                <a href="mailto:hello@findrealestate.com" className="footer-contact-value">
                  hello@findrealestate.com
                </a>
              </div>
              <div>
                <div className="footer-contact-label">Call Us</div>
                <a href="tel:+12129949965" className="footer-contact-value">
                  +1 212 994 9965
                </a>
              </div>
            </div>
          </div>

          {/* Nav Links & Socials */}
          <div className="footer-links">
            <div className="footer-nav">
              {[
                { label: 'Search', to: '/search' },
                { label: 'Agents', to: '/agents' },
                { label: 'Join', to: '/join' },
                { label: 'About Us', to: '/about' },
                { label: 'Agent Portal', to: '/login' },
              ].map((item) => (
                <Link key={item.label} to={item.to} className="footer-nav-link">
                  <span data-text={item.label}>{item.label}</span>
                </Link>
              ))}
            </div>

            <div className="footer-socials">
              {[
                { label: 'Facebook', href: 'https://facebook.com/findrealestate.hq' },
                { label: 'Instagram', href: 'https://www.instagram.com/findrealestate.hq' },
                { label: 'Youtube', href: 'https://www.youtube.com/@findrealestate_hq' },
                { label: 'Linkedin', href: 'https://www.linkedin.com/company/findrealestate-hq' },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-social-link"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>

          {/* Oversized FIND Logo */}
          <div className="footer-logo">
            <FindLogo svgRef={logoSvgRef} />
          </div>

          {/* Copyright & Sublinks */}
          <div className="footer-copyright-container">
            <div className="footer-sublinks">
              <Link to="/about">Terms</Link>
              <Link to="/about">Privacy policy</Link>
              <a
                href="https://dos.ny.gov/system/files/documents/2025/03/nys-housing-and-anti-discrimination-notice_02.2025.pdf"
                target="_blank"
                rel="noopener noreferrer"
              >
                Fair Housing Notice
              </a>
              <Link to="/about">Reasonable Accommodation Notice</Link>
              <Link to="/operating-procedure">Operating Procedure</Link>
              <Link to="/press-and-media">Press</Link>
              <Link to="/rent-vs-buy-calculator">Rent Vs Buy</Link>
              <span>Housing Choice Vouchers Welcome</span>
              <span>Se Aceptan Vales de Elección de Vivienda</span>
            </div>
            <div>FIND Real Estate</div>
            <div>Copyright © 2026</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
