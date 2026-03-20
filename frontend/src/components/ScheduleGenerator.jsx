import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

const PHASE_COLORS = [
  '#00d4ff', '#7c3aed', '#f59e0b', '#10b981',
  '#3b82f6', '#ec4899', '#06b6d4', '#8b5cf6',
];

export default function ScheduleGenerator({ project }) {
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`${API_BASE}/api/generate-schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(project),
      });
      if (!resp.ok) throw new Error(`API error: ${resp.status}`);
      const data = await resp.json();
      setSchedule(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const chartData = schedule?.phases.map((p, i) => ({
    name: p.phase,
    start: p.start_day,
    duration: p.duration_days,
    color: PHASE_COLORS[i % PHASE_COLORS.length],
  })) || [];

  return (
    <div>
      <div className="page-header">
        <h2>📅 Schedule Generator</h2>
        <p>Compute estimated construction timeline with phase breakdown</p>
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <div className="card-header">
          <div className="card-title">Current Project</div>
          <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
            <span className="badge badge-info">{project.building_type.replace('_', ' ')}</span>
            <span className="badge badge-info">{project.area_sqm} m²</span>
            <span className="badge badge-info">{project.floors} floors</span>
            <span className="badge badge-info">{project.material}</span>
          </div>
        </div>
        <button id="generate-schedule-btn" className="btn btn-primary" onClick={generate} disabled={loading}>
          {loading ? <><span className="spinner" /> Generating...</> : 'Generate Schedule'}
        </button>
      </div>

      {error && (
        <div className="glass-card" style={{ borderColor: 'rgba(239,68,68,0.3)', marginBottom: 'var(--space-lg)' }}>
          <p style={{ color: '#ef4444' }}>⚠️ {error}</p>
        </div>
      )}

      {schedule && (
        <>
          {/* Summary Stats */}
          <div className="stats-grid" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="stat-card">
              <div className="stat-value" style={{ color: 'var(--accent-primary)' }}>{schedule.total_days}</div>
              <div className="stat-label">Total Days</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: '#7c3aed' }}>{schedule.estimated_completion_months}</div>
              <div className="stat-label">Months</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: '#f59e0b' }}>{schedule.phases.length}</div>
              <div className="stat-label">Phases</div>
            </div>
          </div>

          {/* Gantt-style Timeline */}
          <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
            <div className="card-header">
              <div className="card-title">Construction Timeline</div>
            </div>
            <div className="schedule-timeline">
              {schedule.phases.map((phase, i) => {
                const widthPct = (phase.duration_days / schedule.total_days) * 100;
                const offsetPct = ((phase.start_day - 1) / schedule.total_days) * 100;
                return (
                  <div key={i} className="schedule-phase">
                    <div className="phase-name">{phase.phase}</div>
                    <div className="phase-bar-container">
                      <div
                        className="phase-bar"
                        style={{
                          width: `${widthPct}%`,
                          marginLeft: `${offsetPct}%`,
                          background: PHASE_COLORS[i % PHASE_COLORS.length],
                        }}
                      >
                        {phase.duration_days}d
                      </div>
                    </div>
                    <div className="phase-days">Day {phase.start_day}–{phase.end_day}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bar chart view */}
          <div className="glass-card">
            <div className="card-header">
              <div className="card-title">Phase Duration Comparison</div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData} margin={{ left: 10, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-30} textAnchor="end" height={80} interval={0} tick={{ fontSize: 11 }} />
                <YAxis label={{ value: 'Days', angle: -90, position: 'insideLeft' }} />
                <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8 }} />
                <Bar dataKey="duration" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
}
