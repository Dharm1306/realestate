import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Send, CameraOff, Heart } from 'lucide-react';

export function PropertyCard({
  listing,
  onSchedule,
  onShare,
  isSaved = false,
  onToggleSave,
  onHover,
}) {
  const [imgIndex, setImgIndex] = useState(0);
  const images = listing.images || [];

  const handleMouseMove = (e) => {
    if (images.length <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const idx = Math.min(
      images.length - 1,
      Math.max(0, Math.floor((x / rect.width) * images.length))
    );
    setImgIndex(idx);
  };

  const formattedPrice =
    listing.status === 'For Rent'
      ? `$${listing.price.toLocaleString()}/mo`
      : `$${listing.price.toLocaleString()}`;

  return (
    <article
      onMouseEnter={() => onHover?.(listing._id)}
      onMouseLeave={() => onHover?.(null)}
      style={{
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* 16:10 / 3:2 Hover Gallery */}
      <Link
        to={`/properties/${listing._id}`}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setImgIndex(0)}
        style={{
          display: 'block',
          position: 'relative',
          aspectRatio: '3 / 2',
          backgroundColor: '#e8f2fc',
          overflow: 'hidden',
          marginBottom: '1.4rem',
          cursor: 'pointer',
        }}
      >
        {images.length > 0 ? (
          <img
            src={images[imgIndex]}
            alt={`${listing.title} - ${listing.neighborhood || listing.city || 'Property'}`}
            loading="lazy"
            decoding="async"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.03)')}
            onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#5d6363',
            }}
          >
            <CameraOff size={28} />
          </div>
        )}

        {/* Image indicator dots */}
        {images.length > 1 && (
          <div
            style={{
              position: 'absolute',
              bottom: '1rem',
              left: '1.2rem',
              display: 'flex',
              gap: '0.4rem',
            }}
          >
            {images.map((_, i) => (
              <span
                key={i}
                style={{
                  width: '0.6rem',
                  height: '0.6rem',
                  borderRadius: '50%',
                  backgroundColor:
                    i === imgIndex ? '#ffffff' : 'rgba(255, 255, 255, 0.45)',
                }}
              />
            ))}
          </div>
        )}

        {/* MLS Watermark Badge */}
        <div
          style={{
            position: 'absolute',
            bottom: '1rem',
            right: '1rem',
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            color: '#151717',
            fontSize: '1.1rem',
            fontWeight: 600,
            padding: '0.25rem 0.7rem',
            borderRadius: '0.3rem',
          }}
        >
          {listing.mlsSource || 'OneKey MLS'}
        </div>
      </Link>

      {/* Price */}
      <Link to={`/properties/${listing._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <h2
          style={{
            fontSize: '2.4rem',
            fontWeight: 700,
            letterSpacing: '-0.02em',
            marginBottom: '0.4rem',
          }}
        >
          {formattedPrice}
        </h2>

        {/* Metadata Line */}
        <div
          style={{
            fontSize: '1.5rem',
            color: '#5d6363',
            marginBottom: '0.4rem',
          }}
        >
          {listing.status} · {listing.beds} bds · {listing.baths} ba ·{' '}
          {listing.sqft.toLocaleString()} sqft
        </div>

        {/* Address */}
        <div
          style={{
            fontSize: '1.5rem',
            color: '#151717',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            marginBottom: '1.4rem',
          }}
        >
          {listing.address}
        </div>
      </Link>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '0.8rem' }}>
        <button
          type="button"
          onClick={() => onSchedule?.(listing)}
          title="Schedule Tour"
          style={{
            width: '3.6rem',
            height: '3.6rem',
            borderRadius: '50%',
            border: '1px solid rgba(21, 23, 23, 0.2)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Calendar size={16} />
        </button>
        <button
          type="button"
          onClick={() => onShare?.(listing)}
          title="Share Listing"
          style={{
            width: '3.6rem',
            height: '3.6rem',
            borderRadius: '50%',
            border: '1px solid rgba(21, 23, 23, 0.2)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Send size={16} />
        </button>
        {onToggleSave && (
          <button
            type="button"
            onClick={() => onToggleSave(listing)}
            title={isSaved ? 'Remove from Saved' : 'Save Property'}
            style={{
              width: '3.6rem',
              height: '3.6rem',
              borderRadius: '50%',
              border: `1px solid ${isSaved ? '#d92424' : 'rgba(21, 23, 23, 0.2)'}`,
              backgroundColor: isSaved ? '#d92424' : 'transparent',
              color: isSaved ? '#ffffff' : '#151717',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Heart size={16} fill={isSaved ? '#ffffff' : 'none'} />
          </button>
        )}
      </div>
    </article>
  );
}
