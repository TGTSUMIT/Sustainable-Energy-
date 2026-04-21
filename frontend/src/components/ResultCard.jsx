/**
 * components/ResultCard.jsx
 * Single stat card used in the Results dashboard
 */

import React from 'react';

export default function ResultCard({ icon, label, value, sub, color = 'var(--clr-primary)', highlight = false }) {
  return (
    <div
      className="result-card card"
      style={highlight ? { borderColor: color, boxShadow: `0 0 20px ${color}25` } : {}}
    >
      <div className="rc-icon" style={{ color }}>{icon}</div>
      <div className="rc-value" style={{ color }}>{value}</div>
      <div className="rc-label">{label}</div>
      {sub && <div className="rc-sub">{sub}</div>}
      <style>{`
        .result-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 0.4rem;
          padding: 1.5rem 1rem;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        .result-card:hover { transform: translateY(-4px); }
        .rc-icon  { font-size: 1.75rem; }
        .rc-value {
          font-family: 'Outfit', sans-serif;
          font-size: 1.6rem;
          font-weight: 800;
          line-height: 1;
        }
        .rc-label { font-size: 0.8rem; color: #94a3b8; font-weight: 500; }
        .rc-sub   { font-size: 0.7rem; color: #475569; }
      `}</style>
    </div>
  );
}
