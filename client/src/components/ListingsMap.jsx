import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

function formatShortPrice(price, status) {
  if (status === 'For Rent' || price < 100000) {
    return `$${(price / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  if (price >= 1000000) {
    return `$${(price / 1000000).toFixed(2).replace(/\.?0+$/, '')}M`;
  }
  return `$${Math.round(price / 1000)}k`;
}

export function ListingsMap({ listings = [], activeId = null, onSelectListing }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [40.735, -73.96],
      zoom: 11,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layer;

    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const bounds = [];

    listings.forEach((item) => {
      if (typeof item.lat !== 'number' || typeof item.lng !== 'number') return;
      const isSelected = activeId === item._id;
      const label = formatShortPrice(item.price, item.status);

      const icon = L.divIcon({
        className: 'find-map-pin-wrap',
        html: `<div class="find-map-pin ${isSelected ? 'is-active' : ''}">${label}</div>`,
        iconSize: [72, 30],
        iconAnchor: [36, 15],
      });

      const marker = L.marker([item.lat, item.lng], { icon });
      marker.on('click', () => {
        onSelectListing?.(item);
      });

      const thumb = item.images?.[0] || '/assets/arrows/2.jpg';
      marker.bindTooltip(
        `<div style="min-width:180px;font-family:'Instrument Sans',sans-serif;">
          <img src="${thumb}" style="width:100%;height:90px;object-fit:cover;margin-bottom:6px;display:block;" />
          <div style="font-weight:700;font-size:14px;">$${Number(item.price).toLocaleString()}${
            item.status === 'For Rent' ? '/mo' : ''
          }</div>
          <div style="font-size:12px;color:#5d6363;">${item.address}</div>
        </div>`,
        { direction: 'top', offset: [0, -12], opacity: 0.98 }
      );

      marker.addTo(layer);
      bounds.push([item.lat, item.lng]);
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [48, 48], maxZoom: 13 });
    }
  }, [listings, activeId, onSelectListing]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      <style>{`
        .find-map-pin-wrap {
          background: transparent;
          border: none;
        }
        .find-map-pin {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 4px 10px;
          border-radius: 999px;
          background: #151717;
          color: #ffffff;
          font-family: 'Instrument Sans', sans-serif;
          font-size: 12px;
          font-weight: 600;
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
          border: 1.5px solid #ffffff;
          white-space: nowrap;
          transition: transform 0.2s ease, background-color 0.2s ease;
        }
        .find-map-pin:hover,
        .find-map-pin.is-active {
          background: #0496ff;
          transform: scale(1.1);
        }
      `}</style>
    </div>
  );
}
