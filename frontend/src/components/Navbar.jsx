/**
 * components/Navbar.jsx
 * Responsive navigation with auth state
 */

import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LeafIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/>
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
  </svg>
);

const navLinks = [
  { path: '/',        label: 'Home' },
  { path: '/history', label: 'History' },
];

export default function Navbar() {
  const { user, logout, isAuth } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled]     = useState(false);
  const [menuOpen, setMenuOpen]     = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
        <div className="navbar-inner container">
          {/* Logo */}
          <Link to="/" className="navbar-brand">
            <span className="navbar-logo-icon">
              <LeafIcon />
            </span>
            <span className="navbar-brand-text">
              Eco<span>Recommend</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="navbar-links">
            {navLinks.map(({ path, label }) => (
              <Link
                key={path}
                to={path}
                className={`nav-link ${location.pathname === path ? 'nav-link-active' : ''}`}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Auth */}
          <div className="navbar-auth">
            {isAuth ? (
              <div className="flex items-center gap-4">
                <span className="nav-user-name">👤 {user.name}</span>
                <button className="btn btn-ghost btn-sm" onClick={handleLogout}>Logout</button>
              </div>
            ) : (
              <Link to="/auth" className="btn btn-primary btn-sm">Sign In</Link>
            )}
          </div>

          {/* Hamburger */}
          <button
            className={`hamburger ${menuOpen ? 'hamburger-open' : ''}`}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <span /><span /><span />
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      <div className={`mobile-menu ${menuOpen ? 'mobile-menu-open' : ''}`}>
        {navLinks.map(({ path, label }) => (
          <Link key={path} to={path} className="mobile-nav-link">{label}</Link>
        ))}
        {isAuth ? (
          <button className="btn btn-ghost btn-sm" onClick={handleLogout} style={{ marginTop: '0.5rem' }}>Logout</button>
        ) : (
          <Link to="/auth" className="btn btn-primary btn-sm" style={{ marginTop: '0.5rem' }}>Sign In</Link>
        )}
      </div>

      <style>{`
        .navbar {
          position: fixed;
          top: 0; left: 0; right: 0;
          z-index: 100;
          padding: 1rem 0;
          transition: all 0.3s ease;
        }
        .navbar-scrolled {
          background: rgba(4, 13, 18, 0.9);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.06);
          padding: 0.65rem 0;
        }
        .navbar-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .navbar-brand {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          text-decoration: none;
        }
        .navbar-logo-icon {
          color: #34d399;
          display: flex;
          align-items: center;
        }
        .navbar-brand-text {
          font-family: 'Outfit', sans-serif;
          font-size: 1.35rem;
          font-weight: 800;
          color: #f0fdf4;
          letter-spacing: -0.02em;
        }
        .navbar-brand-text span { color: #34d399; }
        .navbar-links {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }
        .nav-link {
          padding: 0.5rem 1rem;
          border-radius: 9999px;
          font-size: 0.9rem;
          font-weight: 500;
          color: #94a3b8;
          transition: all 0.2s ease;
          text-decoration: none;
        }
        .nav-link:hover { color: #f0fdf4; background: rgba(255,255,255,0.06); }
        .nav-link-active { color: #34d399 !important; background: rgba(52,211,153,0.1) !important; }
        .navbar-auth { display: flex; align-items: center; }
        .nav-user-name { font-size: 0.875rem; color: #94a3b8; }

        /* Hamburger */
        .hamburger {
          display: none;
          flex-direction: column;
          gap: 5px;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.5rem;
        }
        .hamburger span {
          display: block;
          width: 24px;
          height: 2px;
          background: #94a3b8;
          border-radius: 2px;
          transition: all 0.3s ease;
          transform-origin: center;
        }
        .hamburger-open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
        .hamburger-open span:nth-child(2) { opacity: 0; }
        .hamburger-open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

        /* Mobile menu */
        .mobile-menu {
          display: none;
          position: fixed;
          top: 64px; left: 0; right: 0;
          background: rgba(4, 13, 18, 0.97);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.06);
          padding: 1.5rem;
          flex-direction: column;
          gap: 0.5rem;
          z-index: 99;
          transform: translateY(-100%);
          opacity: 0;
          transition: all 0.3s ease;
        }
        .mobile-menu-open {
          transform: translateY(0);
          opacity: 1;
        }
        .mobile-nav-link {
          padding: 0.75rem 1rem;
          color: #94a3b8;
          font-size: 1rem;
          font-weight: 500;
          border-radius: 0.5rem;
          text-decoration: none;
          transition: all 0.2s;
        }
        .mobile-nav-link:hover { background: rgba(255,255,255,0.05); color: #f0fdf4; }

        @media (max-width: 768px) {
          .navbar-links, .navbar-auth { display: none; }
          .hamburger { display: flex; }
          .mobile-menu { display: flex; }
        }
      `}</style>
    </>
  );
}
