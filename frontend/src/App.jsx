/**
 * App.jsx — Root component with routing
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

import Navbar   from './components/Navbar';
import Home     from './pages/Home';
import Results  from './pages/Results';
import History  from './pages/History';
import Auth     from './pages/Auth';

// Animated background orbs (persistent across pages)
const BgOrbs = () => (
  <div className="bg-orbs">
    <div className="orb orb-1" />
    <div className="orb orb-2" />
    <div className="orb orb-3" />
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <BgOrbs />
        <Navbar />
        <Routes>
          <Route path="/"         element={<Home />} />
          <Route path="/results"  element={<Results />} />
          <Route path="/history"  element={<History />} />
          <Route path="/auth"     element={<Auth />} />
          <Route path="*"         element={<Navigate to="/" replace />} />
        </Routes>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#071a26',
              color: '#f0fdf4',
              border: '1px solid rgba(52, 211, 153, 0.2)',
              borderRadius: '0.75rem',
              fontFamily: 'Inter, sans-serif',
            },
            success: { iconTheme: { primary: '#34d399', secondary: '#040d12' } },
            error:   { iconTheme: { primary: '#f87171', secondary: '#040d12' } },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
}
