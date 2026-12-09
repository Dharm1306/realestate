# Architecture, Performance & Accessibility

## Architecture Overview
- **Frontend (`client/`)**: React 18, React Router v6, Vite 5, GSAP, Lenis, Leaflet.
- **Backend (`server/`)**: Node.js + Express, Mongoose ODM, MongoDB Atlas.

## Performance & Core Web Vitals (LCP, INP, CLS)
- **Code Splitting**: Secondary routes are lazy-loaded with `React.lazy()` and `Suspense`, and vendor bundles are split into `react-vendor`, `gsap-vendor`, `leaflet-vendor`, and `lucide-vendor` via Vite `manualChunks`.
- **LCP Optimization**: Critical hero background image (`/assets/hero/back.jpg`) and Google Fonts are preloaded in `client/index.html`.
- **CLS Prevention**: Property cards use explicit `aspect-ratio: 3 / 2` containers; below-the-fold images use `loading="lazy"` and `decoding="async"`.
- **API & DB Performance**: Read-only Mongoose queries use `.lean()` and compound indexes (`status`, `propertyType`, `neighborhood`, `price`), plus `Cache-Control` headers on public catalog endpoints.
- **Connection Pooling & Graceful Shutdown**: MongoDB pool configured (`maxPoolSize: 10`, `minPoolSize: 2`) with `SIGINT`/`SIGTERM` handlers.

## SEO & Accessibility (WCAG 2.1 AA)
- **SEO**: Dynamic per-route `<title>` and `<meta name="description">` via `useSeo`, Open Graph & Twitter Card tags, JSON-LD `RealEstateAgent` structured data, `robots.txt`, and `sitemap.xml`.
- **Accessibility**:
  - Skip-to-main-content link (`#main-content`) and visible `:focus-visible` outlines.
  - `Escape` key closes navigation dropdowns and mobile drawer.
  - `prefers-reduced-motion: reduce` disables Lenis smooth scrolling and CSS transitions/animations.
  - Accessible `role="alert"` ErrorBoundary and `role="status"` live regions for form feedback.
