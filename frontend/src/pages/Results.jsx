/**
 * pages/Results.jsx
 * Full recommendation dashboard — the star of the app
 */

import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import ResultCard from '../components/ResultCard';
import { ComparisonChart, PaybackChart, ScoreBar } from '../components/EnergyChart';
import MapView from '../components/MapView';

const TYPE_CONFIG = {
  Solar:  { color: '#fbbf24', emoji: '☀️', gradient: 'var(--grad-solar)',  badge: 'badge-solar'  },
  Wind:   { color: '#38bdf8', emoji: '💨', gradient: 'var(--grad-wind)',   badge: 'badge-wind'   },
  Hybrid: { color: '#a78bfa', emoji: '⚡', gradient: 'var(--grad-hybrid)', badge: 'badge-hybrid' },
};

const fmtINR = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

export default function Results() {
  const { state }  = useLocation();
  const navigate   = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  // If no data, redirect home
  useEffect(() => {
    if (!state?.result) navigate('/', { replace: true });
  }, [state, navigate]);

  if (!state?.result) return null;

  const {
    location,
    environmentalData,
    recommendation,
    primary,
    comparison,
    projection,
  } = state.result;

  const cfg = TYPE_CONFIG[recommendation.type] || TYPE_CONFIG.Solar;

  const tabs = [
    { id: 'overview',    label: '📊 Overview'    },
    { id: 'comparison',  label: '⚖️ Comparison'  },
    { id: 'payback',     label: '📈 Payback'      },
    { id: 'location',    label: '🗺️ Location'     },
  ];

  return (
    <div className="results-page">
      <div className="container" style={{ paddingTop: '6rem', paddingBottom: '4rem' }}>

        {/* ── Back Button ── */}
        <Link to="/" className="back-btn">
          ← Back to Form
        </Link>

        {/* ── Hero Recommendation Banner ── */}
        <div
          className="rec-banner card"
          style={{ borderColor: cfg.color + '50', background: `linear-gradient(135deg, rgba(4,13,18,0.9), rgba(4,13,18,0.7))` }}
        >
          <div className="rec-banner-left">
            <span className={`badge ${cfg.badge}`} style={{ marginBottom: '1rem', display: 'inline-flex' }}>
              Best Match · {recommendation.confidence}% Confidence
            </span>
            <div className="rec-type-label">
              <span className="rec-emoji">{cfg.emoji}</span>
              <h1 className="rec-title" style={{ color: cfg.color }}>
                {recommendation.type} Energy
              </h1>
            </div>
            <p className="rec-reason">{recommendation.reason}</p>
            {environmentalData.isMockData && (
              <div className="mock-warning">
                ⚠️ Using estimated data — add your API keys for live results
              </div>
            )}
          </div>
          <div className="rec-banner-right">
            <div className="rec-big-stat">
              <div className="rec-big-val" style={{ color: cfg.color }}>
                {fmtINR(primary.installationCost)}
              </div>
              <div className="rec-big-label">Est. Installation Cost</div>
            </div>
            <div className="rec-big-stat">
              <div className="rec-big-val" style={{ color: '#34d399' }}>
                {fmtINR(primary.monthlySavings)}/mo
              </div>
              <div className="rec-big-label">Monthly Savings</div>
            </div>
            <div className="rec-big-stat">
              <div className="rec-big-val" style={{ color: '#22d3ee' }}>
                {primary.paybackPeriod} yrs
              </div>
              <div className="rec-big-label">Payback Period</div>
            </div>
          </div>
        </div>

        {/* ── Env Data Scores ── */}
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <h3 style={{ marginBottom: '1.25rem' }}>🛰️ Environmental Data — {location.city}</h3>
          <div className="grid-2">
            <div>
              <ScoreBar
                label={`☀️ Solar Irradiance: ${environmentalData.solarIrradiance} kWh/m²/day`}
                value={environmentalData.solarScore}
                color="#fbbf24"
              />
              <ScoreBar
                label={`💨 Wind Speed: ${environmentalData.windSpeed} m/s`}
                value={environmentalData.windScore}
                color="#38bdf8"
              />
            </div>
            <div className="env-thresholds">
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.75rem' }}>Threshold Reference</p>
              <div className="threshold-row"><span>🔴 Weak Solar</span><span>&lt; 3.5 kWh/m²/day</span></div>
              <div className="threshold-row"><span>🟡 Good Solar</span><span>3.5–5.0 kWh/m²/day</span></div>
              <div className="threshold-row"><span>🟢 Excellent Solar</span><span>&gt; 5.0 kWh/m²/day</span></div>
              <div className="threshold-row"><span>🔴 Weak Wind</span><span>&lt; 3.0 m/s</span></div>
              <div className="threshold-row"><span>🟡 Good Wind</span><span>3.0–5.0 m/s</span></div>
              <div className="threshold-row"><span>🟢 Excellent Wind</span><span>&gt; 5.0 m/s</span></div>
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="tabs-wrapper">
          <div className="tabs">
            {tabs.map((t) => (
              <button
                key={t.id}
                className={`tab-btn ${activeTab === t.id ? 'tab-active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Tab: Overview ── */}
        {activeTab === 'overview' && (
          <div>
            <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
              <ResultCard
                icon={cfg.emoji}
                label="Recommended Type"
                value={recommendation.type}
                color={cfg.color}
                highlight
              />
              <ResultCard
                icon="🔌"
                label="Required Capacity"
                value={`${primary.requiredKW} kW`}
                color="#34d399"
              />
              <ResultCard
                icon="💸"
                label="Current Monthly Bill"
                value={fmtINR(primary.monthlyBill)}
                color="#f87171"
              />
              <ResultCard
                icon="💰"
                label="Monthly Savings"
                value={fmtINR(primary.monthlySavings)}
                sub={`${primary.savingsPercent}% of bill`}
                color="#34d399"
                highlight
              />
              <ResultCard
                icon="📅"
                label="Yearly Savings"
                value={fmtINR(primary.yearlySavings)}
                color="#22d3ee"
              />
              <ResultCard
                icon="🏗️"
                label="Installation Cost"
                value={fmtINR(primary.installationCost)}
                color={cfg.color}
              />
              <ResultCard
                icon="⏳"
                label="Payback Period"
                value={`${primary.paybackPeriod} years`}
                color="#a78bfa"
              />
              <ResultCard
                icon="🎯"
                label="Confidence Score"
                value={`${recommendation.confidence}%`}
                color="#34d399"
              />
            </div>

            {/* Summary comparison table */}
            <div className="card">
              <h3 style={{ marginBottom: '1.25rem' }}>💡 Quick Comparison</h3>
              <div className="comparison-table-wrapper">
                <table className="comparison-table">
                  <thead>
                    <tr>
                      <th>Metric</th>
                      <th style={{ color: '#fbbf24' }}>☀️ Solar</th>
                      <th style={{ color: '#38bdf8' }}>💨 Wind</th>
                      <th style={{ color: '#a78bfa' }}>⚡ Hybrid</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Required kW</td>
                      <td>{comparison.solar.requiredKW}</td>
                      <td>{comparison.wind.requiredKW}</td>
                      <td>{comparison.hybrid.requiredKW}</td>
                    </tr>
                    <tr>
                      <td>Installation Cost</td>
                      <td>{fmtINR(comparison.solar.installationCost)}</td>
                      <td>{fmtINR(comparison.wind.installationCost)}</td>
                      <td>{fmtINR(comparison.hybrid.installationCost)}</td>
                    </tr>
                    <tr>
                      <td>Monthly Savings</td>
                      <td>{fmtINR(comparison.solar.monthlySavings)}</td>
                      <td>{fmtINR(comparison.wind.monthlySavings)}</td>
                      <td>{fmtINR(comparison.hybrid.monthlySavings)}</td>
                    </tr>
                    <tr>
                      <td>Payback Period</td>
                      <td>{comparison.solar.paybackPeriod} yrs</td>
                      <td>{comparison.wind.paybackPeriod} yrs</td>
                      <td>{comparison.hybrid.paybackPeriod} yrs</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── Tab: Comparison Chart ── */}
        {activeTab === 'comparison' && (
          <div className="card">
            <h3 style={{ marginBottom: '0.5rem' }}>⚖️ Solar vs Wind vs Hybrid — Cost & Savings</h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '1.5rem' }}>
              All values in Indian Rupees (₹)
            </p>
            <ComparisonChart {...comparison} />
          </div>
        )}

        {/* ── Tab: Payback Chart ── */}
        {activeTab === 'payback' && (
          <div className="card">
            <h3 style={{ marginBottom: '0.5rem' }}>📈 10-Year Payback Projection</h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '1.5rem' }}>
              Net remaining cost over time — the line hitting ₹0 is your break-even point
            </p>
            <PaybackChart projection={projection} {...comparison} />
          </div>
        )}

        {/* ── Tab: Location Map ── */}
        {activeTab === 'location' && (
          <div className="card">
            <MapView lat={location.lat} lon={location.lon} city={location.city} />
          </div>
        )}

      </div>

      <style>{`
        .results-page { min-height: 100vh; }
        .back-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: #94a3b8;
          font-size: 0.875rem;
          margin-bottom: 1.5rem;
          transition: color 0.2s;
          text-decoration: none;
        }
        .back-btn:hover { color: #34d399; }

        /* Banner */
        .rec-banner {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 2rem;
          flex-wrap: wrap;
        }
        .rec-banner-left { flex: 1; min-width: 280px; }
        .rec-banner-right {
          display: flex;
          gap: 2rem;
          flex-wrap: wrap;
          justify-content: flex-end;
        }
        .rec-type-label {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }
        .rec-emoji { font-size: 3rem; }
        .rec-title {
          font-size: clamp(2rem, 5vw, 3rem);
          font-weight: 900;
          margin: 0;
          letter-spacing: -0.03em;
        }
        .rec-reason {
          font-size: 0.95rem;
          color: #94a3b8;
          line-height: 1.6;
          max-width: 520px;
        }
        .rec-big-stat { text-align: center; }
        .rec-big-val {
          font-family: 'Outfit', sans-serif;
          font-size: 1.6rem;
          font-weight: 800;
          line-height: 1.1;
        }
        .rec-big-label { font-size: 0.75rem; color: #64748b; margin-top: 0.25rem; }
        .mock-warning {
          margin-top: 1rem;
          padding: 0.5rem 0.875rem;
          background: rgba(251,191,36,0.1);
          border: 1px solid rgba(251,191,36,0.25);
          border-radius: 0.5rem;
          font-size: 0.78rem;
          color: #fbbf24;
          display: inline-block;
        }

        /* Env thresholds */
        .env-thresholds { padding: 0.5rem 0; }
        .threshold-row {
          display: flex;
          justify-content: space-between;
          font-size: 0.78rem;
          color: #64748b;
          padding: 0.3rem 0;
          border-bottom: 1px solid rgba(255,255,255,0.04);
        }

        /* Tabs */
        .tabs-wrapper { margin: 1.5rem 0; overflow-x: auto; }
        .tabs {
          display: flex;
          gap: 0.5rem;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 0.875rem;
          padding: 0.375rem;
          width: fit-content;
        }
        .tab-btn {
          padding: 0.6rem 1.25rem;
          border-radius: 0.6rem;
          border: none;
          background: transparent;
          color: #94a3b8;
          font-family: 'Inter', sans-serif;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .tab-btn:hover { color: #f0fdf4; background: rgba(255,255,255,0.06); }
        .tab-active { background: rgba(52,211,153,0.15) !important; color: #34d399 !important; }

        /* Comparison table */
        .comparison-table-wrapper { overflow-x: auto; }
        .comparison-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.875rem;
        }
        .comparison-table th, .comparison-table td {
          padding: 0.75rem 1rem;
          text-align: left;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }
        .comparison-table th {
          color: #94a3b8;
          font-weight: 600;
          font-size: 0.8rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .comparison-table td { color: #f0fdf4; }
        .comparison-table td:first-child { color: #94a3b8; }
        .comparison-table tr:hover td { background: rgba(255,255,255,0.02); }
        .comparison-table tr:last-child td { border-bottom: none; }

        @media (max-width: 768px) {
          .rec-banner { flex-direction: column; }
          .rec-banner-right { justify-content: flex-start; }
        }
      `}</style>
    </div>
  );
}
