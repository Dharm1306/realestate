import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PillButton } from '../components/PillButton';
import { ServicesArrowIcon } from '../components/Icons';
import { HeroOutlineSvg, HERO_MASK_DATA_URI } from '../components/HeroLogoSvg';
import { FindPropertiesModal } from '../components/FindPropertiesModal';

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_TESTIMONIALS = [
  {
    id: 1,
    quote:
      'Nailin just helped us with buying a new apartment in NYC, and we were very pleased with the experience. She was very professional and always responded to our requests in minutes. She was also very proactive and found us a cheaper deal that saved us $70k on a very similar apartment. Overall, she is an amazing realtor that we would highly recommend to anyone looking to buy a home in NYC.',
    author: 'Ning',
  },
  {
    id: 2,
    quote:
      'My husband and I had the privilege of having Alex Bendon as our real estate agent while selling our house. He was professional, transparent and kept us in the loop every step of the way. We managed to sell our house 40K over asking with the help of Alex. We would highly recommend working with Alex to anyone looking to buy, sell or invest in real estate. He is top notch!',
    author: 'Anna N.',
  },
  {
    id: 3,
    quote:
      "Geraldine was a dream to work with! From start to finish. I literally found my dream apartment within 2 days and the process was overall easy because of her! I couldn't do it without her and the amazing team. Thank you!!!!",
    author: 'Melissa',
  },
  {
    id: 4,
    quote:
      'Vanessa Moore is so professional, well-organized and delightful, we cannot say enough nice things about working with her. She was on top of everything that needed to be done and helped make our experience as first-time buyers as seamless as possible. Highly recommended!',
    author: 'Lauren K.',
  },
  {
    id: 5,
    quote:
      'Lionel played a pivotal role in purchasing my apartment. He was patient, extremely helpful, accessible at all times, had great communication skills with the seller, and guided me through every step of the home-buying process. I would highly recommend Lionel for your home-buying or renting needs.',
    author: 'Andrew',
  },
];

const DEFAULT_POSTS = [
  {
    id: '1',
    date: '2026-09-02',
    slug: 'harry-styles-neighborhood-cost',
    title:
      'FIND Real Estate Featured in Redfin: What It Really Costs to Live in Harry Styles’ Neighborhood',
    excerpt:
      'A look at the housing prices, everyday expenses, and lifestyle costs in Harry Styles’ neighborhood.',
    image: '/assets/blog/post-1.png',
  },
  {
    id: '2',
    date: '2026-04-01',
    slug: 'philly-real-estate-winter-opportunity',
    title: 'Philly Real Estate: A Winter Chill or a Spring Opportunity?',
    excerpt:
      'Record-low listings and steady price growth define a unique February for the Philadelphia Metro.',
    image: '/assets/blog/post-2.jpg',
  },
  {
    id: '3',
    date: '2025-12-25',
    slug: 'new-years-key-january-buying',
    title: "The New Year's Key: Why January is a Smart Time to Buy",
    excerpt:
      'Forget the spring market. The holidays clear the way for serious buyers. Discover the unique advantages of house hunting in January.',
    image: '/assets/blog/post-3.avif',
  },
];

const DEFAULT_NEIGHBORHOODS = {
  'New York': ['Williamsburg', 'Astoria', 'Chelsea', 'Upper West Side'],
  'New Jersey': ['Hoboken', 'Downtown Jersey City', 'Weehawken'],
  Connecticut: ['West Hartford', "Hartford's West End", 'Glastonbury'],
};

const ARROW_IMAGES = [
  '/assets/arrows/1.jpg',
  '/assets/arrows/2.jpg',
  '/assets/arrows/3.jpg',
  '/assets/arrows/4.jpg',
];

const SERVICES_ITEMS = [
  {
    id: 1,
    title: 'Buy',
    to: '/search?status=For%20Sale',
    desc: 'Buy smarter with expert agents backed by mortgage, legal, and appraisal pros—dialed in to get you the best deal, fast. We’ve done this more than 40,000 times since 2016, and we know what wins.',
    image: '/assets/services/buy.jpg',
  },
  {
    id: 2,
    title: 'Sell',
    to: '/agents',
    desc: 'Sell fast, sell high. Your listing gets pro staging, strategic pricing, constant open houses, and agents who never stop working until the right buyer signs.',
    image: '/assets/services/sell.jpg',
  },
  {
    id: 3,
    title: 'Rent',
    to: '/rentals',
    desc: 'Access hidden rentals before they hit the market through agents who know every landlord in town. With decades of NYC experience, we unlock the best deals you won’t find online.',
    image: '/assets/services/rent.jpg',
  },
];

const FEATURES_CARDS = [
  {
    title: 'Mortgage Services',
    text: '',
    image: '/assets/features/mortgage-services.jpg',
  },
  {
    title: 'Property Management',
    text: 'Let us handle the details so you can enjoy the rewards.',
    image: '/assets/features/property-management.jpg',
  },
  {
    title: 'Construction and Real Estate Development',
    text: '',
    image: '/assets/features/development.jpg',
  },
];

function CurtainLine({ children, bg = 'rgba(255, 255, 255, 0.8)', center = false }) {
  return (
    <div className={`curtain-line ${center ? 'curtain-line--center' : ''}`}>
      {children}
      <div className="curtain-overlay js-curtain" style={{ background: bg }} />
    </div>
  );
}

export function HomePage() {
  const pageRef = useRef(null);
  const heroRef = useRef(null);
  const heroLogoSvgRef = useRef(null);
  const whyPreviewRef = useRef(null);
  const outroBgImgRef = useRef(null);

  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [testimonials, setTestimonials] = useState(DEFAULT_TESTIMONIALS);
  const [posts, setPosts] = useState(DEFAULT_POSTS);
  const [neighborhoods, setNeighborhoods] = useState(DEFAULT_NEIGHBORHOODS);
  const [aiModalOpen, setAiModalOpen] = useState(false);

  useEffect(() => {
    fetch('/api/testimonials')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setTestimonials(data);
      })
      .catch(() => {});
    fetch('/api/posts')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setPosts(data);
      })
      .catch(() => {});
    fetch('/api/neighborhoods')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Object.keys(data).length > 0) setNeighborhoods(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 0. Hero Initial Entrance Animation
      const words = gsap.utils.toArray('.hero-word-inner');
      gsap.fromTo(
        words,
        { yPercent: 115 },
        { yPercent: 0, duration: 0.95, stagger: 0.08, ease: 'power3.out', delay: 0.08 }
      );
      gsap.fromTo(
        '.hero-text, .hero-actions',
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', delay: 0.3 }
      );

      // 1. Hero Scroll-Scrubbed Choreography across hero-root (500vh)
      if (heroRef.current) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.4,
          },
        });

        // Content fades out early (0% -> 18% of scroll)
        tl.to(
          '.hero-content',
          { opacity: 0, yPercent: -5, scale: 0.94, ease: 'power1.out', duration: 0.18 },
          0
        );

        // Building rises & scales smoothly with power2.out curve matching live site
        tl.fromTo(
          '.hero-house-sync',
          { yPercent: 0, scale: 1 },
          { yPercent: -40, scale: 1.3, ease: 'power2.out', duration: 0.72 },
          0
        );

        // Clouds drift outward
        tl.fromTo(
          '.hero-cloud--left',
          { xPercent: 0 },
          { xPercent: -15, ease: 'power2.out', duration: 0.72 },
          0
        );
        tl.fromTo(
          '.hero-cloud--right',
          { xPercent: 0 },
          { xPercent: 15, ease: 'power2.out', duration: 0.72 },
          0
        );

        // Smoke rises from translate3d(0, 70%, 0) -> 0%
        tl.fromTo(
          '.hero-smoke--main',
          { yPercent: 70 },
          { yPercent: 0, ease: 'power2.out', duration: 0.72 },
          0
        );

        // Outline SVG fades in & strokes draw (peaks ~22%-34%, fades out as composite enters)
        if (heroLogoSvgRef.current) {
          const paths = heroLogoSvgRef.current.querySelectorAll('path');
          paths.forEach((p) => {
            const len = p.getTotalLength();
            gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
          });

          tl.to('.hero-logo', { opacity: 1, duration: 0.1, ease: 'power1.out' }, 0.12);
          tl.to(
            paths,
            { strokeDashoffset: 0, duration: 0.28, stagger: 0.005, ease: 'none' },
            0.12
          );
          tl.to('.hero-logo', { opacity: 0, duration: 0.1, ease: 'power1.in' }, 0.38);
        }

        // Composite masked building fades in while unmasked house fades out
        tl.to('.hero-composite', { opacity: 1, duration: 0.14, ease: 'power1.inOut' }, 0.30);
        tl.to('.hero-house--main', { opacity: 0, duration: 0.12, ease: 'power1.inOut' }, 0.34);
      }

      // 2. Curtain Line Reveals across sections
      gsap.utils.toArray('.js-curtain-group').forEach((group) => {
        const curtains = group.querySelectorAll('.js-curtain');
        if (!curtains.length) return;
        gsap.fromTo(
          curtains,
          { scaleX: 1 },
          {
            scaleX: 0,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: group,
              start: 'top 92%',
              once: true,
            },
          }
        );
      });

      // 3. Why FIND video horizontal clip-path reveal
      if (whyPreviewRef.current) {
        gsap.fromTo(
          whyPreviewRef.current,
          { clipPath: 'inset(0px 0px 0px 100%)' },
          {
            clipPath: 'inset(0px 0px 0px 0%)',
            duration: 1.15,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: whyPreviewRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );
      }

      // 4. Arrows Section chevrons 2–4 horizontal wipe-in
      const extraArrows = gsap.utils.toArray('.arrows-item--animated');
      if (extraArrows.length) {
        gsap.fromTo(
          extraArrows,
          { xPercent: -24, opacity: 0 },
          {
            xPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.14,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.arrows-list',
              start: 'top 82%',
              once: true,
            },
          }
        );
      }

      // 5. Rewired steps stagger in
      const stepItems = gsap.utils.toArray('.rewired-list-item');
      if (stepItems.length) {
        gsap.fromTo(
          stepItems,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.14,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.rewired-list',
              start: 'top 85%',
              once: true,
            },
          }
        );
      }

      // 6. Outro subtle parallax
      if (outroBgImgRef.current) {
        gsap.fromTo(
          outroBgImgRef.current,
          { yPercent: -8, scale: 1.12 },
          {
            yPercent: 8,
            scale: 1.12,
            ease: 'none',
            scrollTrigger: {
              trigger: '.outro-root',
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef}>
      {/* =========================================
          0. HERO (500vh sticky scroll-scrubbed stage)
         ========================================= */}
      <section ref={heroRef} className="hero-root">
        <div className="hero-top">
          <div className="hero-bg">
            {/* Sky Background */}
            <div className="hero-back">
              <img src="/assets/hero/back.jpg" alt="" />
            </div>

            {/* Unmasked Rising Building */}
            <div className="hero-house hero-house-sync hero-house--main">
              <img src="/assets/hero/house.png" alt="" loading="eager" />
            </div>

            {/* Masked FIND Real Estate Cutout Building */}
            <div
              className="hero-composite"
              style={{
                WebkitMaskImage: HERO_MASK_DATA_URI,
                maskImage: HERO_MASK_DATA_URI,
              }}
            >
              <div className="hero-house hero-house-sync">
                <img src="/assets/hero/house.png" alt="" loading="eager" />
              </div>
            </div>

            {/* Drifting Foreground Clouds (z-index: 2, partially veiling edge letters) */}
            <div className="hero-clouds">
              <div className="hero-cloud hero-cloud--left">
                <img src="/assets/hero/cloud.png" alt="" />
              </div>
              <div className="hero-cloud hero-cloud--right">
                <img src="/assets/hero/cloud.png" alt="" />
              </div>
            </div>

            {/* White-Stroked Outline SVG ("FIND Real Estate") */}
            <div className="hero-logo">
              <HeroOutlineSvg svgRef={heroLogoSvgRef} />
            </div>

            {/* Rising Bottom Smoke & White Fade Overlay */}
            <div className="hero-smoke hero-smoke--main">
              <img src="/assets/hero/smoke.png" alt="" />
            </div>
            <div className="hero-overlay" />
          </div>

          {/* Stage 1 Hero Content */}
          <div className="hero-content">
            <div className="container">
              <div className="hero-title" aria-label="Find What Moves You">
                <h1>
                  {['Find', 'What', 'Moves', 'You'].map((word, idx) => (
                    <React.Fragment key={word}>
                      {idx > 0 && ' '}
                      <div aria-hidden="true" className="hero-word-mask">
                        <div className="hero-word-inner">{word}</div>
                      </div>
                    </React.Fragment>
                  ))}
                </h1>
              </div>

              <div className="hero-text">
                <p>
                  Expert agents. Real guidance.{' '}
                  <span className="em">A clear path to find what’s next.</span>
                </p>
              </div>

              <div className="hero-actions">
                <PillButton variant="solid" showArrow onClick={() => setAiModalOpen(true)}>
                  Find Properties
                </PillButton>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Seam Overlap Smoke */}
        <div className="hero-overlap">
          <div className="hero-smoke">
            <img src="/assets/hero/smoke.png" alt="" />
          </div>
          <div className="hero-overlay" />
        </div>
      </section>

      {/* =========================================
          1. WHY FIND
         ========================================= */}
      <section className="why-us-root">
        <div className="container">
          <div className="why-us-grid">
            <div className="why-us-grid-col">
              <div className="why-us-title">
                <h2>Why FIND</h2>
              </div>
            </div>
            <div className="why-us-grid-col">
              <div
                className="why-us-text js-curtain-group"
                aria-label="Your life’s changing. Don’t just find a place — find what’s next. We help you move forward with clarity, confidence, and the right agent by your side."
              >
                <CurtainLine>Your life’s changing. Don’t just find a </CurtainLine>
                <CurtainLine>
                  place — find what’s next. <span className="em">We help you </span>
                </CurtainLine>
                <CurtainLine>
                  <span className="em">move forward with clarity, confidence, </span>
                </CurtainLine>
                <CurtainLine>
                  <span className="em">and the right agent by your side.</span>
                </CurtainLine>
              </div>
            </div>
          </div>

          <div ref={whyPreviewRef} className="why-us-preview">
            <video src="/videos/why-us.mp4" autoPlay playsInline loop muted />
          </div>
        </div>
      </section>

      {/* =========================================
          2. ARROWS SECTION (CHEVRONS)
         ========================================= */}
      <section className="arrows-root">
        <div className="container">
          <div className="arrows-title js-curtain-group" aria-label="This isn’t just about real estate.">
            <CurtainLine center>
              <h2>
                This isn’t just <span className="em">about real estate.</span>
              </h2>
            </CurtainLine>
          </div>

          <div className="arrows-list">
            {ARROW_IMAGES.map((src, idx) => (
              <div
                key={src}
                className={`arrows-item ${idx > 0 ? 'arrows-item--animated' : ''}`}
              >
                <img src={src} alt="" loading="lazy" />
              </div>
            ))}
          </div>

          <div className="arrows-text">
            <p>
              It’s about identity. Progress. Getting unstuck. You’re not just looking for a place.{' '}
              <span className="em">
                You’re looking for alignment. That’s what we help you find.
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* =========================================
          3. REAL ESTATE, REWIRED.
         ========================================= */}
      <section className="rewired-wrapper">
        <div className="container">
          <div className="asymmetric-row">
            <div className="asymmetric-col">
              <div className="rewired-left-col">
                <div className="js-curtain-group" aria-label="Real Estate, Rewired.">
                  <CurtainLine>
                    <h2 className="rewired-title">
                      <div>Real Estate,</div>
                      <div className="em">Rewired.</div>
                    </h2>
                  </CurtainLine>
                </div>
                <PillButton variant="solid" showArrow onClick={() => setAiModalOpen(true)}>
                  Start Your Search
                </PillButton>
              </div>
            </div>

            <div className="asymmetric-col">
              <div>
                <div className="rewired-label">Steps:</div>
                <div className="rewired-list">
                  <div className="rewired-list-item" data-index="01">
                    <span>
                      Talk to a Real Human.{' '}
                      <span className="em">We match you with an expert who actually listens.</span>
                    </span>
                  </div>
                  <div className="rewired-list-item" data-index="02">
                    <span>
                      Get Clarity.{' '}
                      <span className="em">
                        We define what you really need, not just what’s available.
                      </span>
                    </span>
                  </div>
                  <div className="rewired-list-item" data-index="03">
                    <span>
                      Move Forward.{' '}
                      <span className="em">We find what fits — and make it happen.</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          4. FOR AGENTS
         ========================================= */}
      <section className="for-agents-wrapper">
        <div className="container">
          <div className="asymmetric-row">
            <div className="asymmetric-col asymmetric-col--hide-mobile">
              <div className="asymmetric-split-label">For Agents</div>
              <div className="asymmetric-split-small-img">
                <img src="/assets/agents/1.jpg" alt="" loading="lazy" />
              </div>
            </div>

            <div className="asymmetric-col">
              <div className="asymmetric-split-right-col">
                <div className="for-agents-above-text js-curtain-group">
                  <CurtainLine>
                    <h2>
                      Don’t Rent Your Career. <span className="em">Own It.</span>
                    </h2>
                  </CurtainLine>
                </div>

                <div className="asymmetric-split-image">
                  <img src="/assets/agents/2.jpg" alt="" loading="lazy" />
                </div>

                <div>
                  <div className="for-agents-below-text">
                    At FIND, our agents don’t just work for the brand—they own a part of it.{' '}
                    <span className="em">
                      We give top performers real equity, so they’re invested in more than just your
                      transaction—they&apos;re invested in your outcome. Agents are certified,
                      supported, and equipped to deliver five-star service—because their success is
                      tied to yours. You’re not just here to close deals — you’re building a
                      career, a life, a legacy. We help agents find the company that gives them the
                      support, tools, and leadership to thrive.
                    </span>
                  </div>

                  <div className="for-agents-controls">
                    <PillButton to="/agents" variant="solid" showArrow>
                      Join The Movement
                    </PillButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          5. TESTIMONIALS
         ========================================= */}
      <section className="testimonials-root">
        <div className="container">
          <div className="testimonials-title js-curtain-group">
            <CurtainLine bg="rgba(241, 241, 241, 0.8)">
              <h2>
                Don’t Take <span className="em">Our Word for It.</span>
              </h2>
            </CurtainLine>
          </div>

          <div className="testimonials-grid">
            <div className="testimonials-grid-col">
              <div className="testimonials-preview">
                <img src="/assets/testimonials/1.jpg" alt="" loading="lazy" />
              </div>
            </div>

            <div className="testimonials-grid-col">
              <div className="testimonials-divider" />
              <div className="testimonials-carousel">
                <div className="testimonials-pagination" role="tablist" aria-label="Testimonials">
                  {testimonials.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTestimonial === idx}
                      className={`testimonials-bullet ${
                        activeTestimonial === idx ? 'testimonials-bullet--active' : ''
                      }`}
                      onClick={() => setActiveTestimonial(idx)}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>

                <div className="testimonials-viewport">
                  <div
                    className="testimonials-track"
                    style={{
                      transform: `translate3d(-${activeTestimonial * 100}%, 0, 0)`,
                    }}
                  >
                    {testimonials.map((t) => (
                      <div key={t.id} className="testimonials-slide">
                        <blockquote className="testimonials-quote">“{t.quote}”</blockquote>
                        <div className="testimonials-info">
                          <span className="testimonials-author">{t.author}</span>
                          <span className="testimonials-separator">/</span>
                          <span className="testimonials-rating" aria-label="5 out of 5 stars" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          6. SERVICES (DARK THEME)
         ========================================= */}
      <section id="services" className="services-root">
        <div className="container">
          <div className="services-hgrid">
            <div className="services-caption">Services</div>
            <div className="services-title js-curtain-group" aria-label="How FIND Can Help You">
              <CurtainLine bg="rgba(21, 23, 23, 0.8)">
                <h2>
                  How FIND <span className="em">Can Help You</span>
                </h2>
              </CurtainLine>
            </div>
          </div>
        </div>

        <div className="services-items">
          {SERVICES_ITEMS.map((svc) => (
            <Link
              key={svc.id}
              to={svc.to}
              className="services-item"
              style={{ textDecoration: 'none' }}
            >
              <div className="services-item-bg">
                <img src={svc.image} alt="" loading="lazy" />
              </div>
              <div className="container">
                <div className="services-item-num" />
                <div className="services-item-text">
                  <h3>{svc.desc}</h3>
                </div>
                <div className="services-item-more">
                  <span>{svc.title}</span>
                  <ServicesArrowIcon />
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="container">
          <div className="services-brief js-curtain-group">
            <CurtainLine bg="rgba(21, 23, 23, 0.8)">
              Our certified agents guide you through{' '}
            </CurtainLine>
            <CurtainLine bg="rgba(21, 23, 23, 0.8)">
              every stage of real estate <span className="em">with expert </span>
            </CurtainLine>
            <CurtainLine bg="rgba(21, 23, 23, 0.8)">
              <span className="em">knowledge and reliable support.</span>
            </CurtainLine>
          </div>
          <div className="services-action">
            <PillButton variant="inversed-outline" showArrow onClick={() => setAiModalOpen(true)}>
              Get Started with FIND
            </PillButton>
          </div>
        </div>
      </section>

      {/* =========================================
          7. FEATURES / SUPPORT BEYOND
         ========================================= */}
      <section className="features-root">
        <div className="container">
          <div className="features-grid">
            <div className="features-title js-curtain-group">
              <CurtainLine bg="rgba(21, 23, 23, 0.8)">
                <h2>
                  Support Beyond <span className="em">Buying and Selling</span>
                </h2>
              </CurtainLine>
            </div>
            <div>
              <div className="features-text">
                <p>
                  The real estate market never stands still — and neither do we.{' '}
                  <span className="em">
                    Our experts offer continued support beyond the sale, helping you maximize your
                    investment.
                  </span>
                </p>
              </div>
              <div className="features-actions">
                <PillButton to="/search" variant="inversed" showArrow>
                  Discover Our Services
                </PillButton>
              </div>
            </div>
          </div>

          <div className="features-items">
            {FEATURES_CARDS.map((card) => (
              <div key={card.title} className="features-item">
                <div className="features-item-bg">
                  <img src={card.image} alt={card.title} loading="lazy" />
                </div>
                <div>
                  <h3 className="features-item-title">{card.title}</h3>
                  {card.text && <p className="features-item-text">{card.text}</p>}
                </div>
                <div className="features-item-more">
                  <PillButton
                    variant="inversed-outline"
                    showArrow
                    onClick={() => setAiModalOpen(true)}
                  >
                    Learn More
                  </PillButton>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================
          8. BLOG & RESOURCES
         ========================================= */}
      <section id="blog" className="latest-posts-root">
        <div className="container">
          <div className="latest-posts-grid">
            <div className="latest-posts-title js-curtain-group">
              <CurtainLine bg="rgba(241, 241, 241, 0.8)">
                <h2>
                  Blog <span className="em">&amp; Resources</span>
                </h2>
              </CurtainLine>
            </div>
            <div>
              <div className="latest-posts-text">
                <p>
                  See how we’ve helped clients achieve their real estate dreams, one successful move
                  at a time.
                </p>
              </div>
              <div className="latest-posts-actions">
                <PillButton to="/blog" variant="solid" showArrow>
                  Visit Our Blog
                </PillButton>
              </div>
            </div>
          </div>

          <div className="latest-posts-items">
            {posts.map((post) => {
              const rawSlug = post.postSlug || (post.slug && post.slug !== '/about' ? post.slug : '');
              const postTo = rawSlug ? `/blog/${rawSlug.replace(/^\/+/, '')}` : '/blog';
              return (
              <article key={post.id || post._id} className="latest-posts-item">
                <div className="post-entry-grid">
                  <div className="post-entry-col">
                    <Link to={postTo} className="post-entry-thumbnail">
                      <img src={post.image} alt={post.title} loading="lazy" />
                    </Link>
                  </div>
                  <div className="post-entry-col">
                    <div>
                      <div className="post-entry-date">{post.date}</div>
                      <Link to={postTo} className="post-entry-title">
                        {post.title}
                      </Link>
                      <p className="post-entry-text">{post.excerpt}</p>
                    </div>
                    <div className="post-entry-action">
                      <PillButton to={postTo} variant="outline" showArrow>
                        Read More
                      </PillButton>
                    </div>
                  </div>
                </div>
              </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================
          9. OUTRO CTA
         ========================================= */}
      <section className="outro-root">
        <div className="outro-bg">
          <img ref={outroBgImgRef} src="/assets/outro/bg.jpg" alt="" loading="lazy" />
        </div>
        <div className="container">
          <div className="outro-title">
            <h2>
              Find You. <span className="em">We’ll Help You Get There.</span>
            </h2>
          </div>
          <div className="outro-actions">
            <PillButton variant="inversed" showArrow onClick={() => setAiModalOpen(true)}>
              Let’s Get Started
            </PillButton>
          </div>
        </div>
      </section>

      {/* =========================================
          10. FEATURED NEIGHBORHOODS
         ========================================= */}
      <section className="listing-discovery-home">
        <div className="container">
          <div className="listing-discovery-heading">
            <h2 id="featured-neighborhoods-heading">
              Featured neighborhoods across the tri-state area
            </h2>
            <Link to="/neighborhoods">Explore all neighborhoods →</Link>
          </div>

          <div className="listing-discovery-groups">
            {Object.entries(neighborhoods).map(([region, list]) => (
              <div key={region}>
                <h3>{region}</h3>
                <ul>
                  {list.map((name) => (
                    <li key={name}>
                      <Link to={`/search?neighborhood=${encodeURIComponent(name)}`}>{name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FindPropertiesModal open={aiModalOpen} onClose={() => setAiModalOpen(false)} />
    </div>
  );
}
