/**
 * pages/Auth.jsx
 * Login / Register page with tabbed form
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Auth() {
  const [tab, setTab]         = useState('login'); // 'login' | 'register'
  const [loading, setLoading] = useState(false);
  const [form, setForm]       = useState({ name: '', email: '', password: '' });
  const [errors, setErrors]   = useState({});
  const { login, register, isAuth } = useAuth();
  const navigate = useNavigate();

  // Redirect if already logged in
  if (isAuth) { navigate('/'); return null; }

  const validate = () => {
    const e = {};
    if (tab === 'register' && !form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim())   e.email    = 'Email is required';
    if (!form.password)       e.password = 'Password is required';
    if (form.password && form.password.length < 6) e.password = 'Min 6 characters';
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
    try {
      if (tab === 'login') {
        await login({ email: form.email, password: form.password });
        toast.success('Welcome back!');
      } else {
        await register({ name: form.name, email: form.email, password: form.password });
        toast.success('Account created! Welcome aboard 🌱');
      }
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* Logo */}
        <div className="auth-logo">
          <span style={{ fontSize: '2.5rem' }}>🌱</span>
          <h1 className="auth-brand">EcoRecommend</h1>
          <p className="auth-tagline">Your AI-powered renewable energy advisor</p>
        </div>

        {/* Card */}
        <div className="card auth-card">
          {/* Tabs */}
          <div className="auth-tabs">
            <button
              className={`auth-tab ${tab === 'login' ? 'auth-tab-active' : ''}`}
              onClick={() => { setTab('login'); setErrors({}); }}
            >
              Sign In
            </button>
            <button
              className={`auth-tab ${tab === 'register' ? 'auth-tab-active' : ''}`}
              onClick={() => { setTab('register'); setErrors({}); }}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {tab === 'register' && (
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label" htmlFor="name">Full Name</label>
                <input
                  id="name" name="name" className={`form-input ${errors.name ? 'error' : ''}`}
                  placeholder="Your name" value={form.name} onChange={handleChange}
                />
                {errors.name && <span className="form-error">{errors.name}</span>}
              </div>
            )}

            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label" htmlFor="email">Email Address</label>
              <input
                id="email" name="email" type="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="you@example.com" value={form.email} onChange={handleChange}
              />
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" htmlFor="password">Password</label>
              <input
                id="password" name="password" type="password"
                className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="••••••••" value={form.password} onChange={handleChange}
              />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
              {loading ? (
                <><span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> Please wait...</>
              ) : (
                tab === 'login' ? 'Sign In →' : 'Create Account →'
              )}
            </button>
          </form>

          <p className="auth-footer-text">
            {tab === 'login'
              ? "Don't have an account? "
              : 'Already have an account? '}
            <button
              className="auth-switch-btn"
              onClick={() => { setTab(tab === 'login' ? 'register' : 'login'); setErrors({}); }}
            >
              {tab === 'login' ? 'Register' : 'Sign In'}
            </button>
          </p>

          <p className="auth-skip">
            Or{' '}
            <a href="/" style={{ color: 'var(--clr-primary)' }}>
              continue without an account
            </a>
            {' '}(history won't be saved)
          </p>
        </div>
      </div>

      <style>{`
        .auth-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 6rem 1.5rem 3rem;
        }
        .auth-container {
          width: 100%;
          max-width: 440px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
        }
        .auth-logo { text-align: center; }
        .auth-brand {
          font-family: 'Outfit', sans-serif;
          font-size: 1.75rem;
          font-weight: 900;
          margin: 0.5rem 0 0.25rem;
          background: var(--grad-primary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .auth-tagline { font-size: 0.875rem; color: #94a3b8; margin: 0; }
        .auth-card { width: 100%; }
        .auth-tabs {
          display: flex;
          background: rgba(255,255,255,0.04);
          border-radius: 0.6rem;
          padding: 0.25rem;
          margin-bottom: 1.5rem;
          gap: 0.25rem;
        }
        .auth-tab {
          flex: 1;
          padding: 0.6rem;
          border: none;
          background: transparent;
          color: #94a3b8;
          font-family: 'Inter', sans-serif;
          font-size: 0.875rem;
          font-weight: 500;
          border-radius: 0.4rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .auth-tab-active {
          background: rgba(52,211,153,0.15);
          color: #34d399;
        }
        .auth-footer-text {
          text-align: center;
          font-size: 0.875rem;
          color: #94a3b8;
          margin-top: 1.25rem;
        }
        .auth-switch-btn {
          background: none;
          border: none;
          color: #34d399;
          cursor: pointer;
          font-size: 0.875rem;
          font-family: 'Inter', sans-serif;
          font-weight: 600;
          padding: 0;
          text-decoration: underline;
        }
        .auth-skip {
          text-align: center;
          font-size: 0.75rem;
          color: #475569;
          margin-top: 0.75rem;
        }
      `}</style>
    </div>
  );
}
