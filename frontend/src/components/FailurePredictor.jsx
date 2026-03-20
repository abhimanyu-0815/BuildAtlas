import React, { useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const RISK_COLORS = {
  Low: '#10b981',
  Moderate: '#f59e0b',
  High: '#ef5350',
  Critical: '#c41c3b',
};

const RISK_CATEGORIES = [
  { key: 'budget_overrun_probability', label: 'Budget Overrun', icon: '💰' },
  { key: 'schedule_delay_probability', label: 'Schedule Delay', icon: '⏰' },
  { key: 'resource_shortage_probability', label: 'Resource Shortage', icon: '🔧' },
];

function GaugeBar({ label, value, maxValue = 1 }) {
  const pct = Math.min(100, Math.max(0, (value / maxValue) * 100));
  const level = pct < 25 ? 'low' : pct < 50 ? 'medium' : pct < 75 ? 'high' : 'critical';
  const color = pct < 25 ? '#10b981' : pct < 50 ? '#3b82f6' : pct < 75 ? '#f59e0b' : '#ef4444';

  return (
    <div className="gauge-container" style={{ marginBottom: 'var(--space-md)' }}>
      <div className="gauge-label" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
        <span className="label-text" style={{ color: '#cbd5e1' }}>{label}</span>
        <span className="label-value" style={{ color, fontWeight: '600' }}>{(value * 100).toFixed(1)}%</span>
      </div>
      <div className="gauge-track" style={{ height: '8px', background: 'rgba(0,0,0,0.3)', borderRadius: '4px', overflow: 'hidden' }}>
        <div className={`gauge-fill ${level}`} style={{ width: `${pct}%`, height: '100%', background: color, transition: 'width 0.3s ease' }} />
      </div>
    </div>
  );
}

export default function FailurePredictor({ project }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const predict = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`${API_BASE}/api/predict-failure`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(project),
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

  const riskBadgeClass = (level) => {
    switch (level) {
      case 'Low': return 'badge-success';
      case 'Moderate': return 'badge-info';
      case 'High': return 'badge-warning';
      case 'Critical': return 'badge-danger';
      default: return 'badge-info';
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>⚠️ Failure Risk Predictor</h2>
        <p>ML-powered analysis of budget overrun, schedule delay, and resource shortage probabilities</p>
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <div className="card-header">
          <div className="card-title">Current Project</div>
          <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
            <span className="badge badge-info">{project.building_type.replace('_', ' ')}</span>
            <span className="badge badge-info">{project.floors} floors</span>
            <span className="badge badge-info">{project.region}</span>
            <span className="badge badge-info">Budget: ${(project.budget / 1000000).toFixed(1)}M</span>
          </div>
        </div>
        <button id="predict-failure-btn" className="btn btn-primary" onClick={predict} disabled={loading}>
          {loading ? <><span className="spinner" /> Analyzing...</> : 'Predict Failure Risks'}
        </button>
      </div>

      {error && (
        <div className="glass-card" style={{ borderColor: 'rgba(239,68,68,0.3)', marginBottom: 'var(--space-lg)' }}>
          <p style={{ color: '#ef4444' }}>⚠️ {error}</p>
        </div>
      )}

      {result && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-lg)' }}>
          {/* Gauge bars */}
          <div className="glass-card">
            <div className="card-header">
              <div className="card-title">Risk Probabilities</div>
              <span className={`badge ${riskBadgeClass(result.risk_level)}`}>{result.risk_level} Risk</span>
            </div>

            <GaugeBar label="Budget Overrun" value={result.budget_overrun_probability} />
            <GaugeBar label="Schedule Delay" value={result.schedule_delay_probability} />
            <GaugeBar label="Resource Shortage" value={result.resource_shortage_probability} />

            <div style={{ marginTop: 'var(--space-lg)', paddingTop: 'var(--space-md)', borderTop: '1px solid var(--glass-border)' }}>
              <GaugeBar label="Overall Failure Risk" value={result.overall_failure_risk} />
            </div>
          </div>

          {/* Risk factors */}
          <div className="glass-card">
            <div className="card-header">
              <div className="card-title">Risk Factors</div>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {result.risk_factors.map((factor, i) => (
                <li key={i} style={{ padding: 'var(--space-sm) 0', borderBottom: i < result.risk_factors.length - 1 ? '1px solid var(--glass-border)' : 'none', display: 'flex', gap: '8px' }}>
                  <span style={{ color: 'var(--accent-warning)', flexShrink: 0 }}>⚡</span>
                  <span style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>{factor}</span>
                </li>
              ))}
            </ul>

            {/* Overall risk summary */}
            <div style={{ marginTop: 'var(--space-lg)', textAlign: 'center', padding: 'var(--space-md)', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '2.5rem', fontFamily: 'mono', fontWeight: 800, color: result.overall_failure_risk < 0.3 ? '#10b981' : result.overall_failure_risk < 0.6 ? '#f59e0b' : '#ef4444' }}>
                {(result.overall_failure_risk * 100).toFixed(1)}%
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Overall Failure Risk
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
