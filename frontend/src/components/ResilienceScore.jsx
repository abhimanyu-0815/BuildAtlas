import React, { useState } from 'react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export default function ResilienceScore({ project }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const evaluate = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`${API_BASE}/api/resilience-score`, {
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

  const gradeColor = (grade) => {
    switch (grade) {
      case 'A': return '#10b981';
      case 'B': return '#3b82f6';
      case 'C': return '#f59e0b';
      case 'D': return '#f97316';
      case 'F': return '#ef4444';
      default: return '#94a3b8';
    }
  };

  const scoreColor = (score) => score >= 70 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';

  const radarData = result ? [
    { category: 'Flood', score: result.flood_score, fullMark: 100 },
    { category: 'Earthquake', score: result.earthquake_score, fullMark: 100 },
    { category: 'Fire', score: result.fire_score, fullMark: 100 },
    { category: 'Heat', score: result.heat_score, fullMark: 100 },
  ] : [];

  return (
    <div>
      <div className="page-header">
        <h2>🛡️ Resilience Score</h2>
        <p>Evaluate disaster preparedness across flood, earthquake, fire, and heat categories</p>
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <div className="card-header">
          <div className="card-title">Current Project</div>
          <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
            <span className="badge badge-info">{project.material}</span>
            <span className="badge badge-info">{project.region}</span>
            <span className="badge badge-info">Safety: {project.safety_features}/5</span>
          </div>
        </div>
        <button id="evaluate-resilience-btn" className="btn btn-primary" onClick={evaluate} disabled={loading}>
          {loading ? <><span className="spinner" /> Evaluating...</> : 'Evaluate Resilience'}
        </button>
      </div>

      {error && (
        <div className="glass-card" style={{ borderColor: 'rgba(239,68,68,0.3)', marginBottom: 'var(--space-lg)' }}>
          <p style={{ color: '#ef4444' }}>⚠️ {error}</p>
        </div>
      )}

      {result && (
        <>
          {/* Overall score + grade */}
          <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="overall-score">
              <div className="big-score">{result.overall_score.toFixed(1)}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 'var(--space-xs)' }}>out of 100</div>
              <div className="grade-badge" style={{
                background: `${gradeColor(result.grade)}20`,
                color: gradeColor(result.grade),
                border: `2px solid ${gradeColor(result.grade)}40`,
              }}>
                Grade {result.grade}
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
            {/* Category Scores */}
            <div className="glass-card">
              <div className="card-header">
                <div className="card-title">Category Scores</div>
              </div>
              <div className="resilience-grid">
                {[
                  { label: 'Flood', value: result.flood_score, emoji: '🌊' },
                  { label: 'Earthquake', value: result.earthquake_score, emoji: '🏔️' },
                  { label: 'Fire', value: result.fire_score, emoji: '🔥' },
                  { label: 'Heat', value: result.heat_score, emoji: '☀️' },
                ].map((item) => (
                  <div key={item.label} className="resilience-card">
                    <div style={{ fontSize: '1.5rem' }}>{item.emoji}</div>
                    <div className="score" style={{ color: scoreColor(item.value) }}>
                      {item.value.toFixed(1)}
                    </div>
                    <div className="category">{item.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Radar chart */}
            <div className="glass-card">
              <div className="card-header">
                <div className="card-title">Resilience Radar</div>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="75%">
                  <PolarGrid stroke="rgba(255,255,255,0.08)" />
                  <PolarAngleAxis dataKey="category" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8 }} />
                  <Radar name="Score" dataKey="score" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recommendations */}
          <div className="glass-card" style={{ marginTop: 'var(--space-lg)' }}>
            <div className="card-header">
              <div className="card-title">💡 Recommendations</div>
            </div>
            <ul className="recommendations">
              {result.recommendations.map((rec, i) => (
                <li key={i}>
                  <span style={{ color: 'var(--accent-success)', flexShrink: 0 }}>✓</span>
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
