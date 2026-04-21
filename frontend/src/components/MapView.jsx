/**
 * components/MapView.jsx
 * Embeds a Google Maps iframe centered on the recommendation location.
 * Falls back to OpenStreetMap embed if no Google Maps API key is set.
 */

import React from 'react';

export default function MapView({ lat, lon, city }) {
  const googleKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const hasGoogleKey = googleKey && googleKey !== 'your_google_maps_api_key_here';

  const mapUrl = hasGoogleKey
    ? `https://www.google.com/maps/embed/v1/place?key=${googleKey}&q=${encodeURIComponent(city)}&zoom=10`
    : `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.5}%2C${lat - 0.5}%2C${lon + 0.5}%2C${lat + 0.5}&layer=mapnik&marker=${lat}%2C${lon}`;

  return (
    <div className="map-container">
      <div className="map-header">
        <span className="map-pin">📍</span>
        <div>
          <h4 className="map-title">{city}</h4>
          <p className="map-coords">
            {lat?.toFixed(4)}°N, {lon?.toFixed(4)}°E
            {!hasGoogleKey && (
              <span className="map-provider"> · OpenStreetMap</span>
            )}
          </p>
        </div>
      </div>
      <div className="map-frame-wrapper">
        <iframe
          title={`Map of ${city}`}
          src={mapUrl}
          width="100%"
          height="100%"
          style={{ border: 'none', borderRadius: '0.75rem' }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <style>{`
        .map-container {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .map-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .map-pin { font-size: 1.5rem; }
        .map-title {
          font-size: 1rem;
          font-weight: 600;
          color: #f0fdf4;
          margin: 0;
        }
        .map-coords {
          font-size: 0.75rem;
          color: #94a3b8;
          margin: 0;
        }
        .map-provider { color: #64748b; }
        .map-frame-wrapper {
          height: 300px;
          border-radius: 0.75rem;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.08);
        }
      `}</style>
    </div>
  );
}
