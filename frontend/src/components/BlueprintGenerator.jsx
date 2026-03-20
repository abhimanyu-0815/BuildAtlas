import React, { useState } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export default function BlueprintGenerator({ project }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`${API_BASE}/api/generate-blueprint`, {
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

  return (
    <div>
      <div className="page-header">
        <h2>📐 Blueprint Generator</h2>
        <p>Generate conceptual floor plans based on project parameters</p>
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <div className="card-header">
          <div className="card-title">Configuration</div>
          <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
            <span className="badge badge-info">{project.building_type.replace('_', ' ')}</span>
            <span className="badge badge-info">{project.area_sqm} m²</span>
            <span className="badge badge-info">{project.floors} floors</span>
            <span className="badge badge-info">{project.material}</span>
          </div>
        </div>
        <button id="generate-blueprint-btn" className="btn btn-primary" onClick={generate} disabled={loading}>
          {loading ? <><span className="spinner" /> Generating...</> : 'Generate Blueprint'}
        </button>
      </div>

      {error && (
        <div className="glass-card" style={{ borderColor: 'rgba(239,68,68,0.3)', marginBottom: 'var(--space-lg)' }}>
          <p style={{ color: '#ef4444' }}>⚠️ {error}</p>
        </div>
      )}

      {result && (
        <>
          <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="card-header">
              <div className="card-title">Conceptual Floor Plan</div>
              <span className="badge badge-success">Generated</span>
            </div>
            <div className="blueprint-container" dangerouslySetInnerHTML={{ __html: result.svg }} />
          </div>

          <div className="glass-card">
            <div className="card-header">
              <div className="card-title">Blueprint Details</div>
            </div>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-value" style={{ color: 'var(--accent-primary)', fontSize: '1.2rem' }}>
                  {result.building_type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </div>
                <div className="stat-label">Building Type</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: '#7c3aed' }}>{result.floors}</div>
                <div className="stat-label">Floors</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: '#f59e0b' }}>
                  {(result.area_sqm / result.floors).toFixed(0)}
                </div>
                <div className="stat-label">m² per floor</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: '#10b981' }}>{result.area_sqm}</div>
                <div className="stat-label">Total m²</div>
              </div>
            </div>
            <p style={{ marginTop: 'var(--space-md)', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {result.description}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
