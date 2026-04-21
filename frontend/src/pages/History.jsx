/**
 * pages/History.jsx
 * Shows past queries — all (public) or user's own (if logged in)
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getHistory, getMyHistory, deleteQuery } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const TYPE_COLORS = { Solar: '#fbbf24', Wind: '#38bdf8', Hybrid: '#a78bfa' };
const TYPE_EMOJI  = { Solar: '☀️', Wind: '💨', Hybrid: '⚡' };
const fmtINR = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

const HistoryCard = ({ query, onDelete, showDelete }) => {
  const color = TYPE_COLORS[query.recommendation] || '#34d399';
  const emoji = TYPE_EMOJI[query.recommendation]  || '⚡';
  const date  = new Date(query.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <div className="hist-card card" style={{ borderColor: color + '30' }}>
      <div className="hist-card-header">
        <div className="flex items-center gap-2">
          <span style={{ fontSize: '1.5rem' }}>{emoji}</span>
          <div>
            <h3 className="hist-city">{query.city}</h3>
            <span className="hist-date">{date}</span>
          </div>
        </div>
        <span className={`badge badge-${query.recommendation?.toLowerCase()}`}>
          {query.recommendation}
        </span>
      </div>

      <div className="hist-stats">
        <div className="hist-stat">
          <span className="hist-stat-label">Consumption</span>
          <span className="hist-stat-val">{query.monthlyConsumption} kWh</span>
        </div>
        <div className="hist-stat">
          <span className="hist-stat-label">Installation</span>
          <span className="hist-stat-val">{fmtINR(query.installationCost)}</span>
        </div>
        <div className="hist-stat">
          <span className="hist-stat-label">Monthly Savings</span>
          <span className="hist-stat-val" style={{ color: '#34d399' }}>{fmtINR(query.monthlySavings)}</span>
        </div>
        <div className="hist-stat">
          <span className="hist-stat-label">Payback</span>
          <span className="hist-stat-val">{query.paybackPeriod} yrs</span>
        </div>
      </div>

      <div className="hist-env">
        <span>☀️ {query.solarIrradiance} kWh/m²/day</span>
        <span>💨 {query.windSpeed} m/s</span>
        <span>🏠 {query.propertyType}</span>
      </div>

      {showDelete && (
        <button
          className="hist-delete-btn"
          onClick={() => onDelete(query._id)}
          aria-label="Delete record"
        >
          🗑️ Delete
        </button>
      )}
    </div>
  );
};

export default function History() {
  const { isAuth } = useAuth();
  const [queries, setQueries]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [viewMine, setViewMine] = useState(false);
  const [page, setPage]         = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (viewMine && isAuth) {
        const data = await getMyHistory();
        setQueries(data.queries);
        setTotalPages(1);
      } else {
        const data = await getHistory(page, 9);
        setQueries(data.queries);
        setTotalPages(data.pages);
      }
    } catch (err) {
      toast.error('Failed to load history');
      setQueries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [page, viewMine]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await deleteQuery(id);
      toast.success('Record deleted');
      setQueries((q) => q.filter((item) => item._id !== id));
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  return (
    <div style={{ paddingTop: '6rem', paddingBottom: '4rem' }}>
      <div className="container">
        {/* Header */}
        <div className="flex justify-between items-center" style={{ marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, marginBottom: '0.25rem' }}>
              📋 Query <span className="gradient-text">History</span>
            </h1>
            <p>Browse all past energy recommendations</p>
          </div>
          <div className="flex gap-2">
            {isAuth && (
              <button
                className={`btn ${viewMine ? 'btn-primary' : 'btn-ghost'} btn-sm`}
                onClick={() => { setViewMine((v) => !v); setPage(1); }}
              >
                {viewMine ? 'Show All' : 'My Queries'}
              </button>
            )}
            <Link to="/" className="btn btn-outline btn-sm">+ New Query</Link>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="loading-overlay">
            <div className="spinner" />
            <p>Loading history...</p>
          </div>
        ) : queries.length === 0 ? (
          <div className="empty-state card text-center">
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📭</div>
            <h3>No queries yet</h3>
            <p style={{ marginBottom: '1.5rem' }}>Start by getting your first recommendation!</p>
            <Link to="/" className="btn btn-primary">Get Recommendation</Link>
          </div>
        ) : (
          <>
            <div className="hist-grid">
              {queries.map((q) => (
                <HistoryCard
                  key={q._id}
                  query={q}
                  onDelete={handleDelete}
                  showDelete={isAuth && viewMine}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="btn btn-ghost btn-sm"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  ← Prev
                </button>
                <span className="page-info">Page {page} of {totalPages}</span>
                <button
                  className="btn btn-ghost btn-sm"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        .hist-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 1.25rem;
          margin-bottom: 2rem;
        }
        .hist-card { display: flex; flex-direction: column; gap: 1rem; }
        .hist-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }
        .hist-city { font-size: 1.1rem; font-weight: 700; margin: 0; }
        .hist-date { font-size: 0.75rem; color: #64748b; }
        .hist-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.5rem;
        }
        .hist-stat {
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
          background: rgba(255,255,255,0.03);
          border-radius: 0.5rem;
          padding: 0.5rem 0.75rem;
        }
        .hist-stat-label { font-size: 0.7rem; color: #64748b; }
        .hist-stat-val   { font-size: 0.9rem; font-weight: 600; color: #f0fdf4; }
        .hist-env {
          display: flex;
          gap: 0.75rem;
          font-size: 0.78rem;
          color: #94a3b8;
          flex-wrap: wrap;
        }
        .hist-delete-btn {
          background: rgba(248,113,113,0.1);
          border: 1px solid rgba(248,113,113,0.25);
          color: #f87171;
          border-radius: 0.5rem;
          padding: 0.4rem 0.75rem;
          font-size: 0.78rem;
          cursor: pointer;
          transition: all 0.2s;
          align-self: flex-start;
          font-family: 'Inter', sans-serif;
        }
        .hist-delete-btn:hover { background: rgba(248,113,113,0.2); }
        .empty-state { max-width: 400px; margin: 0 auto; padding: 3rem; }
        .pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          margin-top: 1rem;
        }
        .page-info { font-size: 0.875rem; color: #94a3b8; }
        @media (max-width: 600px) {
          .hist-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
