import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const USD_TO_INR = 83; // Exchange rate

const BUILDING_TYPES = ['residential', 'commercial', 'industrial', 'hospital', 'school', 'warehouse', 'mixed_use'];
const MATERIALS = ['concrete', 'steel', 'wood', 'composite', 'masonry'];
const REGIONS = ['coastal', 'inland', 'mountainous', 'urban', 'suburban', 'desert', 'tropical', 'arctic'];

export default function WhatIfComparison({ project }) {
  const [modified, setModified] = useState({ ...project });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleModifiedChange = (field, value) => {
    const parsed = ['area_sqm', 'budget'].includes(field) ? parseFloat(value) || 0
      : field === 'floors' || field === 'safety_features' ? parseInt(value) || 0
      : value;
    setModified(prev => ({ ...prev, [field]: parsed }));
  };

  const simulate = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`${API_BASE}/api/simulate-scenario`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base: project, modified }),
      });
      if (!resp.ok) throw new Error(`API error: ${resp.status}`);
      const data = await resp.json();
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const fmt = (val) => `₹${(val * USD_TO_INR || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  const pct = (val) => `${(val * 100).toFixed(1)}%`;

  const deltaArrow = (val, invertColor = false) => {
    if (Math.abs(val) < 0.001) return <span className="delta-indicator neutral">—</span>;
    const isUp = val > 0;
    const color = invertColor ? (isUp ? '#10b981' : '#ef4444') : (isUp ? '#ef4444' : '#10b981');
    return (
      <span className="delta-indicator" style={{ color }}>
        {isUp ? '▲' : '▼'} {typeof val === 'number' && Math.abs(val) > 1 ? fmt(Math.abs(val)) : pct(Math.abs(val))}
      </span>
    );
  };

  const comparisonChartData = result ? [
    { metric: 'Cost ($K)', base: result.base.cost / 1000, modified: result.modified.cost / 1000 },
    { metric: 'Schedule (days)', base: result.base.schedule_days, modified: result.modified.schedule_days },
    { metric: 'Failure Risk (%)', base: result.base.failure_risk * 100, modified: result.modified.failure_risk * 100 },
    { metric: 'Resilience', base: result.base.resilience_score, modified: result.modified.resilience_score },
  ] : [];

  return (
    <div>
      <div className="page-header">
        <h2>🔄 What-If Comparison</h2>
        <p>Adjust parameters and compare scenarios side-by-side</p>
      </div>

      {/* Modified parameters form */}
      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <div className="card-header">
          <div className="card-title">Alternative Scenario Parameters</div>
          <span className="badge badge-warning">Modified</span>
        </div>
        <div className="form-grid">
          <div className="form-group">
            <label>Building Type</label>
            <select value={modified.building_type} onChange={e => handleModifiedChange('building_type', e.target.value)}>
              {BUILDING_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Area (m²)</label>
            <input type="number" value={modified.area_sqm} onChange={e => handleModifiedChange('area_sqm', e.target.value)} min="50" />
          </div>
          <div className="form-group">
            <label>Floors</label>
            <input type="number" value={modified.floors} onChange={e => handleModifiedChange('floors', e.target.value)} min="1" max="100" />
          </div>
          <div className="form-group">
            <label>Material</label>
            <select value={modified.material} onChange={e => handleModifiedChange('material', e.target.value)}>
              {MATERIALS.map(m => <option key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Region</label>
            <select value={modified.region} onChange={e => handleModifiedChange('region', e.target.value)}>
              {REGIONS.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Budget (USD)</label>
            <input type="number" value={modified.budget} onChange={e => handleModifiedChange('budget', e.target.value)} min="1000" />
          </div>
          <div className="form-group">
            <label>Safety Level (0–5)</label>
            <input type="number" value={modified.safety_features} onChange={e => handleModifiedChange('safety_features', e.target.value)} min="0" max="5" />
          </div>
        </div>
        <div style={{ marginTop: 'var(--space-lg)' }}>
          <button id="simulate-scenario-btn" className="btn btn-primary" onClick={simulate} disabled={loading}>
            {loading ? <><span className="spinner" /> Simulating...</> : 'Compare Scenarios'}
          </button>
        </div>
      </div>

      {error && (
        <div className="glass-card" style={{ borderColor: 'rgba(239,68,68,0.3)', marginBottom: 'var(--space-lg)' }}>
          <p style={{ color: '#ef4444' }}>⚠️ {error}</p>
        </div>
      )}

      {result && (
        <>
          {/* Side-by-side comparison */}
          <div className="comparison-grid" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="comparison-panel base">
              <h4 style={{ color: '#3b82f6' }}>📌 Base Scenario</h4>
              <table className="breakdown-table">
                <tbody>
                  <tr><td>Estimated Cost</td><td>{fmt(result.base.cost)}</td></tr>
                  <tr><td>Schedule</td><td>{result.base.schedule_days} days</td></tr>
                  <tr><td>Failure Risk</td><td>{pct(result.base.failure_risk)}</td></tr>
                  <tr><td>Resilience Score</td><td>{result.base.resilience_score.toFixed(1)}</td></tr>
                </tbody>
              </table>
            </div>
            <div className="comparison-panel modified">
              <h4 style={{ color: '#7c3aed' }}>🔀 Modified Scenario</h4>
              <table className="breakdown-table">
                <tbody>
                  <tr><td>Estimated Cost</td><td>{fmt(result.modified.cost)}</td></tr>
                  <tr><td>Schedule</td><td>{result.modified.schedule_days} days</td></tr>
                  <tr><td>Failure Risk</td><td>{pct(result.modified.failure_risk)}</td></tr>
                  <tr><td>Resilience Score</td><td>{result.modified.resilience_score.toFixed(1)}</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Delta summary */}
          <div className="stats-grid" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="stat-card">
              <div style={{ marginBottom: 'var(--space-xs)' }}>
                {deltaArrow(result.cost_delta)}
              </div>
              <div className="stat-label">Cost Change</div>
            </div>
            <div className="stat-card">
              <div style={{ marginBottom: 'var(--space-xs)' }}>
                {deltaArrow(result.schedule_delta)}
              </div>
              <div className="stat-label">Schedule Change</div>
            </div>
            <div className="stat-card">
              <div style={{ marginBottom: 'var(--space-xs)' }}>
                {deltaArrow(result.failure_delta)}
              </div>
              <div className="stat-label">Risk Change</div>
            </div>
            <div className="stat-card">
              <div style={{ marginBottom: 'var(--space-xs)' }}>
                {deltaArrow(result.resilience_delta, true)}
              </div>
              <div className="stat-label">Resilience Change</div>
            </div>
          </div>

          {/* Comparison chart */}
          <div className="glass-card">
            <div className="card-header">
              <div className="card-title">Visual Comparison</div>
            </div>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={comparisonChartData} margin={{ left: 10, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="metric" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8 }} />
                <Legend />
                <Bar dataKey="base" name="Base" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="modified" name="Modified" fill="#7c3aed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
