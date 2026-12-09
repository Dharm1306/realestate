import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section
      aria-labelledby="not-found-heading"
      style={{
        minHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12rem 2rem 6rem',
        textAlign: 'center',
      }}
    >
      <p style={{ fontSize: '1.4rem', letterSpacing: '0.12em', color: '#595959', marginBottom: '1rem' }}>
        404 — PAGE NOT FOUND
      </p>
      <h1 id="not-found-heading" style={{ fontSize: '4.2rem', fontWeight: 600, marginBottom: '1.6rem' }}>
        We couldn&apos;t find that page.
      </h1>
      <p style={{ fontSize: '1.7rem', color: '#595959', maxWidth: '50rem', marginBottom: '3rem' }}>
        The listing or page you&apos;re looking for may have moved or been removed.
      </p>
      <div style={{ display: 'flex', gap: '1.2rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link
          to="/"
          style={{
            padding: '1.2rem 2.4rem',
            fontSize: '1.5rem',
            fontWeight: 600,
            backgroundColor: '#151717',
            color: '#ffffff',
            borderRadius: '999px',
          }}
        >
          Back to Home
        </Link>
        <Link
          to="/search"
          style={{
            padding: '1.2rem 2.4rem',
            fontSize: '1.5rem',
            fontWeight: 600,
            border: '1px solid #151717',
            color: '#151717',
            borderRadius: '999px',
          }}
        >
          Browse Properties
        </Link>
      </div>
    </section>
  );
}
