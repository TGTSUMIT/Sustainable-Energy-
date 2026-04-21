/**
 * components/EnergyChart.jsx
 * Recharts-based visualizations:
 * - Comparison bar chart (Solar vs Wind vs Hybrid)
 * - 10-year cost savings line chart
 */

import React, { useState } from 'react';
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, Cell, ReferenceLine,
} from 'recharts';

const COLORS = {
  Solar:  '#fbbf24',
  Wind:   '#38bdf8',
  Hybrid: '#a78bfa',
};

// Custom tooltip box
const CustomTooltip = ({ active, payload, label, prefix = '₹', suffix = '' }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(4,13,18,0.95)',
      border: '1px solid rgba(52,211,153,0.2)',
      borderRadius: '0.75rem',
      padding: '0.75rem 1rem',
      fontFamily: 'Inter, sans-serif',
    }}>
      <p style={{ color: '#94a3b8', fontSize: '0.75rem', marginBottom: '0.5rem' }}>{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} style={{ color: entry.color, fontSize: '0.875rem', fontWeight: 600 }}>
          {entry.name}: {prefix}{entry.value?.toLocaleString('en-IN')}{suffix}
        </p>
      ))}
    </div>
  );
};

// ── Comparison Bar Chart ──────────────────────────────────────────
export const ComparisonChart = ({ solar, wind, hybrid }) => {
  const data = [
    {
      name: 'Installation Cost',
      Solar:  solar.installationCost,
      Wind:   wind.installationCost,
      Hybrid: hybrid.installationCost,
    },
    {
      name: 'Monthly Savings',
      Solar:  solar.monthlySavings,
      Wind:   wind.monthlySavings,
      Hybrid: hybrid.monthlySavings,
    },
    {
      name: 'Yearly Savings',
      Solar:  solar.yearlySavings,
      Wind:   wind.yearlySavings,
      Hybrid: hybrid.yearlySavings,
    },
  ];

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
        <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ paddingTop: '1rem', fontSize: '0.8rem' }}
          formatter={(val) => <span style={{ color: COLORS[val] }}>{val}</span>}
        />
        <Bar dataKey="Solar"  fill={COLORS.Solar}  radius={[4, 4, 0, 0]} />
        <Bar dataKey="Wind"   fill={COLORS.Wind}   radius={[4, 4, 0, 0]} />
        <Bar dataKey="Hybrid" fill={COLORS.Hybrid} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
};

// ── Payback Line Chart ────────────────────────────────────────────
export const PaybackChart = ({ projection, solar, wind, hybrid }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={projection} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
        <XAxis
          dataKey="year"
          tick={{ fill: '#94a3b8', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          label={{ value: 'Year', position: 'insideBottom', offset: -2, fill: '#94a3b8', fontSize: 11 }}
        />
        <YAxis
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`}
        />
        <Tooltip content={<CustomTooltip label="Net Cost Remaining" />} />
        <Legend
          wrapperStyle={{ paddingTop: '1rem', fontSize: '0.8rem' }}
          formatter={(val) => <span style={{ color: COLORS[val.replace('NetCost', '')] }}>{val.replace('NetCost', ' Payback')}</span>}
        />
        <ReferenceLine y={0} stroke="rgba(52,211,153,0.4)" strokeDasharray="4 4" label={{ value: 'Break-even', fill: '#34d399', fontSize: 10 }} />
        <Line type="monotone" dataKey="solarNetCost"  stroke={COLORS.Solar}  strokeWidth={2.5} dot={false} name="solarNetCost" />
        <Line type="monotone" dataKey="windNetCost"   stroke={COLORS.Wind}   strokeWidth={2.5} dot={false} name="windNetCost" />
        <Line type="monotone" dataKey="hybridNetCost" stroke={COLORS.Hybrid} strokeWidth={2.5} dot={false} name="hybridNetCost" />
      </LineChart>
    </ResponsiveContainer>
  );
};

// ── Radial Score Bar ──────────────────────────────────────────────
export const ScoreBar = ({ label, value, color, max = 100 }) => (
  <div style={{ marginBottom: '1rem' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
      <span style={{ fontSize: '0.875rem', color: '#94a3b8' }}>{label}</span>
      <span style={{ fontSize: '0.875rem', fontWeight: 700, color }}>{value}%</span>
    </div>
    <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '9999px', height: '8px', overflow: 'hidden' }}>
      <div style={{
        width: `${(value / max) * 100}%`,
        height: '100%',
        background: color,
        borderRadius: '9999px',
        transition: 'width 1.2s cubic-bezier(0.4,0,0.2,1)',
        boxShadow: `0 0 8px ${color}60`,
      }} />
    </div>
  </div>
);
