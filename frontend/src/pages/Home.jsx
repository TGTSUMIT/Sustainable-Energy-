/**
 * pages/Home.jsx
 * Landing page with hero section + input form
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getRecommendation } from '../services/api';
import toast from 'react-hot-toast';

const POPULAR_CITIES = ['Mumbai', 'Delhi', 'Chennai', 'Bangalore', 'Hyderabad', 'Pune', 'Jaipur', 'Ahmedabad'];

const FeatureCard = ({ icon, title, desc }) => (
  <div className="feature-card card">
    <div className="feature-icon">{icon}</div>
    <h3>{title}</h3>
    <p>{desc}</p>
  </div>
);

export default function Home() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    city: '',
    monthlyConsumption: '',
    budget: '',
    propertyType: 'residential',
  });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.city.trim())                          e.city = 'City is required';
    if (!form.monthlyConsumption || form.monthlyConsumption <= 0) e.monthlyConsumption = 'Enter a valid consumption';
    if (!form.budget || form.budget <= 0)           e.budget = 'Enter a valid budget';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const toastId = toast.loading('Fetching environmental data & calculating recommendation...');
    try {
      const result = await getRecommendation({
        city: form.city.trim(),
        monthlyConsumption: Number(form.monthlyConsumption),
        budget: Number(form.budget),
        propertyType: form.propertyType,
      });
      toast.success('Recommendation ready!', { id: toastId });
      // Pass data via navigation state
      navigate('/results', { state: { result } });
    } catch (err) {
      toast.error(err.message || 'Failed to get recommendation', { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="home-page">
      {/* ── Hero ── */}
      <section className="hero section">
        <div className="container-sm">
          <div className="hero-badge badge badge-green">
            🌱 AI-Powered Energy Advisor
          </div>
          <h1 className="hero-title">
            Find Your Perfect<br />
            <span className="gradient-text">Renewable Energy</span><br />
            Solution
          </h1>
          <p className="hero-subtitle">
            Get personalized Solar, Wind, or Hybrid energy recommendations based on real-time
            weather data, your location, and budget — powered by NASA & OpenWeatherMap APIs.
          </p>

          {/* ── Input Form ── */}
          <form className="input-form card" onSubmit={handleSubmit} noValidate>
            <h2 className="form-title">Get Your Free Recommendation</h2>

            <div className="grid-2">
              {/* City */}
              <div className="form-group">
                <label className="form-label" htmlFor="city">
                  📍 City <span>*</span>
                </label>
                <input
                  id="city"
                  name="city"
                  className={`form-input ${errors.city ? 'error' : ''}`}
                  placeholder="e.g. Mumbai, Delhi, Chennai"
                  value={form.city}
                  onChange={handleChange}
                  list="city-suggestions"
                />
                <datalist id="city-suggestions">
                  {POPULAR_CITIES.map((c) => <option key={c} value={c} />)}
                </datalist>
                {errors.city && <span className="form-error">{errors.city}</span>}
              </div>

              {/* Property Type */}
              <div className="form-group">
                <label className="form-label" htmlFor="propertyType">🏠 Property Type</label>
                <select
                  id="propertyType"
                  name="propertyType"
                  className="form-select"
                  value={form.propertyType}
                  onChange={handleChange}
                >
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                </select>
              </div>

              {/* Monthly Consumption */}
              <div className="form-group">
                <label className="form-label" htmlFor="monthlyConsumption">
                  ⚡ Monthly Consumption <span>*</span>
                </label>
                <div className="input-with-unit">
                  <input
                    id="monthlyConsumption"
                    name="monthlyConsumption"
                    type="number"
                    min="1"
                    className={`form-input ${errors.monthlyConsumption ? 'error' : ''}`}
                    placeholder="e.g. 300"
                    value={form.monthlyConsumption}
                    onChange={handleChange}
                  />
                  <span className="input-unit">kWh</span>
                </div>
                {errors.monthlyConsumption && <span className="form-error">{errors.monthlyConsumption}</span>}
                <span className="form-hint">Check your electricity bill for this number</span>
              </div>

              {/* Budget */}
              <div className="form-group">
                <label className="form-label" htmlFor="budget">
                  💰 Budget <span>*</span>
                </label>
                <div className="input-with-unit">
                  <span className="input-prefix">₹</span>
                  <input
                    id="budget"
                    name="budget"
                    type="number"
                    min="1"
                    className={`form-input ${errors.budget ? 'error' : ''}`}
                    placeholder="e.g. 150000"
                    value={form.budget}
                    onChange={handleChange}
                    style={{ paddingLeft: '2.5rem' }}
                  />
                </div>
                {errors.budget && <span className="form-error">{errors.budget}</span>}
                <span className="form-hint">Minimum ~₹50,000 for 1 kW solar</span>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                  Analyzing...
                </>
              ) : (
                '🚀 Get Recommendation'
              )}
            </button>
          </form>

          {/* Stats row */}
          <div className="hero-stats">
            {[
              { val: '3+',      label: 'Energy Types Analyzed' },
              { val: 'NASA',    label: 'Solar Data Source' },
              { val: 'Live',    label: 'Weather Data' },
              { val: '₹50K+',  label: 'Potential Savings' },
            ].map(({ val, label }) => (
              <div key={label} className="hero-stat">
                <span className="hero-stat-val gradient-text">{val}</span>
                <span className="hero-stat-label">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="section features-section">
        <div className="container">
          <div className="text-center" style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: 'var(--text-3xl)', marginBottom: '0.75rem' }}>
              How It <span className="gradient-text">Works</span>
            </h2>
            <p>Three simple steps to your renewable energy future</p>
          </div>
          <div className="grid-3">
            <FeatureCard icon="📍" title="Enter Your Details" desc="Tell us your city, monthly electricity usage, and budget. Takes less than 30 seconds." />
            <FeatureCard icon="🛰️" title="Live Data Fetched" desc="We pull real-time solar irradiance from NASA POWER and wind speed from OpenWeatherMap for your exact location." />
            <FeatureCard icon="📊" title="Smart Recommendation" desc="Our AI engine weighs environmental data against your budget to recommend the optimal Solar, Wind, or Hybrid system." />
          </div>
        </div>
      </section>

      {/* ── Energy Types ── */}
      <section className="section">
        <div className="container">
          <div className="text-center" style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: 'var(--text-3xl)', marginBottom: '0.75rem' }}>
              Energy <span className="gradient-text">Options</span>
            </h2>
          </div>
          <div className="grid-3">
            <div className="card energy-type-card solar-card">
              <div className="energy-emoji">☀️</div>
              <h3 className="gradient-text-solar">Solar Energy</h3>
              <p>Best for locations with high solar irradiance (&gt;5 kWh/m²/day). Cost-effective and low maintenance.</p>
              <div className="energy-cost">₹50,000 / kW</div>
            </div>
            <div className="card energy-type-card wind-card">
              <div className="energy-emoji">💨</div>
              <h3 className="gradient-text-wind">Wind Energy</h3>
              <p>Ideal for coastal or open areas with wind speeds above 5 m/s. Works day and night.</p>
              <div className="energy-cost">₹70,000 / kW</div>
            </div>
            <div className="card energy-type-card hybrid-card">
              <div className="energy-emoji">⚡</div>
              <h3 className="gradient-text-hybrid">Hybrid System</h3>
              <p>Combines solar and wind for maximum reliability. Best ROI when both resources are available.</p>
              <div className="energy-cost">₹58,000 / kW</div>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .home-page { padding-top: 80px; }

        /* Hero */
        .hero { text-align: center; }
        .hero-badge { margin: 0 auto var(--space-6); width: fit-content; }
        .hero-title {
          font-size: clamp(2.5rem, 6vw, 4rem);
          font-weight: 900;
          line-height: 1.1;
          margin-bottom: var(--space-6);
          letter-spacing: -0.03em;
        }
        .hero-subtitle {
          font-size: var(--text-lg);
          color: var(--clr-text-secondary);
          max-width: 600px;
          margin: 0 auto var(--space-10);
          line-height: 1.7;
        }

        /* Form */
        .input-form {
          text-align: left;
          margin-bottom: var(--space-10);
          background: rgba(10, 30, 48, 0.9);
          border-color: rgba(52, 211, 153, 0.2);
        }
        .form-title {
          font-size: var(--text-xl);
          margin-bottom: var(--space-6);
          text-align: center;
        }
        .input-with-unit {
          position: relative;
          display: flex;
          align-items: center;
        }
        .input-unit {
          position: absolute;
          right: 1rem;
          color: var(--clr-text-muted);
          font-size: var(--text-sm);
          pointer-events: none;
        }
        .input-prefix {
          position: absolute;
          left: 1rem;
          color: var(--clr-text-secondary);
          font-size: var(--text-base);
          pointer-events: none;
          z-index: 1;
        }

        /* Stats row */
        .hero-stats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-4);
          margin-top: var(--space-6);
        }
        .hero-stat {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
          padding: var(--space-4);
          background: var(--clr-bg-glass);
          border: 1px solid var(--clr-border);
          border-radius: var(--radius-lg);
        }
        .hero-stat-val {
          font-family: var(--font-display);
          font-size: var(--text-2xl);
          font-weight: 800;
        }
        .hero-stat-label { font-size: var(--text-xs); color: var(--clr-text-muted); }

        /* Features */
        .feature-card { text-align: center; transition: transform 0.3s ease; }
        .feature-card:hover { transform: translateY(-4px); }
        .feature-icon { font-size: 3rem; margin-bottom: var(--space-4); }
        .feature-card h3 { margin-bottom: var(--space-2); font-size: var(--text-xl); }
        .feature-card p { color: var(--clr-text-secondary); font-size: var(--text-sm); }

        /* Energy cards */
        .energy-type-card { text-align: center; transition: transform 0.3s; }
        .energy-type-card:hover { transform: translateY(-6px); }
        .energy-emoji { font-size: 3.5rem; margin-bottom: var(--space-4); }
        .energy-type-card h3 { font-size: var(--text-xl); margin-bottom: var(--space-3); }
        .energy-type-card p { font-size: var(--text-sm); color: var(--clr-text-secondary); margin-bottom: var(--space-4); }
        .energy-cost {
          display: inline-block;
          padding: 0.4rem 1rem;
          background: rgba(255,255,255,0.05);
          border: 1px solid var(--clr-border);
          border-radius: var(--radius-full);
          font-size: var(--text-sm);
          font-weight: 600;
          color: var(--clr-text-primary);
        }
        .solar-card  { border-color: rgba(251,191,36,0.2); }
        .solar-card:hover  { border-color: rgba(251,191,36,0.4); box-shadow: 0 0 30px rgba(251,191,36,0.15); }
        .wind-card   { border-color: rgba(56,189,248,0.2); }
        .wind-card:hover   { border-color: rgba(56,189,248,0.4); box-shadow: 0 0 30px rgba(56,189,248,0.15); }
        .hybrid-card { border-color: rgba(167,139,250,0.2); }
        .hybrid-card:hover { border-color: rgba(167,139,250,0.4); box-shadow: 0 0 30px rgba(167,139,250,0.15); }

        @media (max-width: 768px) {
          .hero-stats { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 480px) {
          .hero-stats { grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </div>
  );
}
