import { useEffect } from 'react';

const DEFAULT_TITLE =
  'FIND Real Estate | Purchase, Rent or Sell Commercial and Residential Real Estate';
const DEFAULT_DESC =
  'FIND Real Estate helps you buy, sell, and rent residential and commercial properties across NYC, Miami, East Hampton, Philadelphia, Hoboken, Saratoga, and Staten Island.';

const ROUTE_SEO = [
  {
    match: (p) => p === '/',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESC,
  },
  {
    match: (p) => p === '/search',
    title: 'Search Properties | FIND Real Estate',
    description:
      'Browse residential and commercial properties for sale and rent with interactive map and neighborhood filters.',
  },
  {
    match: (p) => p.startsWith('/properties/'),
    title: 'Property Details | FIND Real Estate',
    description: 'View full property specifications, photos, neighborhood info, and schedule a tour.',
  },
  {
    match: (p) => p === '/rentals',
    title: 'Rentals | FIND Real Estate',
    description: 'Discover curated apartments and rental homes across top urban markets.',
  },
  {
    match: (p) => p === '/neighborhoods',
    title: 'Neighborhoods | FIND Real Estate',
    description: 'Explore median prices, lifestyle highlights, and local market guides.',
  },
  {
    match: (p) => p === '/agents',
    title: 'Certified Agents | FIND Real Estate',
    description: 'Connect with experienced FIND Real Estate licensed agents across all markets.',
  },
  {
    match: (p) => p.startsWith('/join'),
    title: 'Join FIND Real Estate | Careers for Agents',
    description: 'Grow your real estate career with FIND technology, marketing, and support.',
  },
  {
    match: (p) => p === '/services',
    title: 'Commercial Real Estate | FIND Real Estate',
    description: 'Commercial leasing, investment sales, and advisory services.',
  },
  {
    match: (p) => p === '/rent-vs-buy-calculator',
    title: 'Rent vs Buy Calculator | FIND Real Estate',
    description: 'Compare the financial impact of renting versus buying a home over time.',
  },
  {
    match: (p) => p === '/about',
    title: 'About Us | FIND Real Estate',
    description: 'Learn about FIND Real Estate, our mission, and our 40,000+ closed transactions.',
  },
  {
    match: (p) => p.startsWith('/blog'),
    title: 'Market Insights & Blog | FIND Real Estate',
    description: 'Read real estate market trends, buyer guides, and neighborhood spotlights.',
  },
  {
    match: (p) => p === '/press-and-media',
    title: 'Press & Media | FIND Real Estate',
    description: 'Latest press coverage, media resources, and company announcements.',
  },
  {
    match: (p) => p === '/login' || p === '/signup',
    title: 'Client & Agent Portal | FIND Real Estate',
    description: 'Sign in or create an account to save favorite listings and track inquiries.',
  },
];

export function useSeo(pathname) {
  useEffect(() => {
    const entry = ROUTE_SEO.find((r) => r.match(pathname));
    document.title = entry ? entry.title : DEFAULT_TITLE;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', entry ? entry.description : DEFAULT_DESC);
    }
  }, [pathname]);
}
