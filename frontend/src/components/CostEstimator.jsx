import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { FiChevronDown } from 'react-icons/fi';

const BUILDING_TYPES = ['residential', 'commercial', 'industrial', 'hospital', 'school', 'warehouse', 'mixed_use'];
const MATERIALS = ['concrete', 'steel', 'wood', 'composite', 'masonry'];
const REGIONS = ['coastal', 'inland', 'mountainous', 'urban', 'suburban', 'desert', 'tropical', 'arctic'];

// Professional Civil Engineering Parameters
const CONCRETE_GRADES = ['M25', 'M30', 'M35', 'M40', 'M45', 'M50', 'M60'];
const STEEL_TYPES = ['MILD STEEL (Fe250)', 'TMT Fe415', 'TMT Fe500', 'TMT Fe550', 'HIGH TENSILE'];
const BRICK_QUALITY = ['FIRST CLASS', 'SECOND CLASS', 'THIRD CLASS', 'CONCRETE BLOCKS'];
const FOUNDATION_TYPES = ['SHALLOW FOUNDATION', 'DEEP FOUNDATION (PILES)', 'FLOATING SLAB', 'RAFT FOUNDATION'];
const STRUCTURAL_SYSTEMS = ['RCC FRAME', 'STEEL FRAME', 'LOAD BEARING MASONRY', 'HYBRID'];
const MEP_SCOPE = ['BASIC (Lights + Power)', 'STANDARD (HVAC + Lights + Power)', 'ADVANCED (Fire Safety + BMS + Full HVAC)', 'PREMIUM (All systems + Automation)'];
const FINISHING_QUALITY = ['BASIC', 'STANDARD', 'PREMIUM', 'LUXURY'];
const SITE_COMPLEXITY = ['EASY (Plain terrain, good access)', 'MODERATE (Slopes, average access)', 'DIFFICULT (Mountain/water body nearby, poor access)', 'VERY DIFFICULT (Narrow lanes, congested area)'];
const LABOR_CATEGORIES = ['10-20 workers', '20-50 workers', '50-100 workers', '100-200 workers', '200+ workers'];

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const USD_TO_INR = 83; // Exchange rate

const COST_METHODOLOGY = {
  materials: {
    title: 'Materials Cost',
    description: 'Raw materials and building supplies based on project area, building type, and material selection. Includes concrete, steel, wood, fasteners, insulation, and other structural components.',
    factor: 'Varies by material type and regional pricing'
  },
  labor: {
    title: 'Labor Cost',
    description: 'Skilled and unskilled worker wages including supervision, safety personnel, and project management. Calculated based on project complexity, number of floors, and estimated man-hours required.',
    factor: 'Higher for specialized buildings (hospitals) and additional safety levels'
  },
  equipment: {
    title: 'Equipment Cost',
    description: 'Heavy machinery rental/operation: cranes, excavators, concrete pumps, scaffolding, and temporary site infrastructure. Includes fuel and operator costs.',
    factor: 'Scales with project area and floor count'
  },
  permits: {
    title: 'Permits & Fees',
    description: 'Government permits, building approvals, environmental clearance, insurance, and administrative fees. Varies by region and local regulations.',
    factor: 'Regional-dependent; typically 2-5% of total project cost'
  },
  contingency: {
    title: 'Contingency Reserve',
    description: 'Buffer for unexpected expenses, design changes, material price fluctuations, and weather delays. Calculated as a percentage of direct costs.',
    factor: 'Typically 10-15% of materials + labor + equipment'
  },
  overhead: {
    title: 'Overhead & Profit',
    description: 'Contractor margin, office overhead, utilities, site management, quality control, and general business costs.',
    factor: 'Typically 5-10% of direct project costs'
  }
};

export default function CostEstimator({ project, onUpdate }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showMethodology, setShowMethodology] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    basic: true,
    materials: true,
    structural: false,
    equipment: false,
    labor: false,
    site: false,
    mep: false,
    finishing: false,
    schedule: false
  });

  const handleChange = (field, value) => {
    const parsed = ['area_sqm', 'budget'].includes(field) ? parseFloat(value) || 0
      : field === 'floors' || field === 'safety_features' ? parseInt(value) || 0
      : value;
    onUpdate({ [field]: parsed });
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const SectionHeader = ({ section, title, icon }) => (
    <div 
      className="card-header" 
      style={{ cursor: 'pointer', userSelect: 'none' }} 
      onClick={() => toggleSection(section)}
    >
      <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {icon} {title}
        <FiChevronDown style={{ transform: expandedSections[section] ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', marginLeft: 'auto' }} />
      </div>
    </div>
  );

  const estimate = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`${API_BASE}/api/estimate-cost`, {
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

  const chartData = result ? [
    { name: 'Materials', value: result.materials_cost, color: '#00d4ff' },
    { name: 'Labor', value: result.labor_cost, color: '#7c3aed' },
    { name: 'Equipment', value: result.equipment_cost, color: '#f59e0b' },
    { name: 'Permits', value: result.permits_and_fees, color: '#10b981' },
    { name: 'Contingency', value: result.contingency, color: '#3b82f6' },
    { name: 'Overhead', value: result.overhead, color: '#ec4899' },
  ] : [];

  const fmt = (val) => `₹${(val * USD_TO_INR || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
  const fmtK = (val) => `₹${((val * USD_TO_INR) / 1000).toFixed(0)}k`;

  return (
    <div>
      <div className="page-header">
        <h2>💰 Cost Estimator</h2>
        <p>Analyze project costs with AI-powered estimation and itemized breakdown</p>
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <div className="card-header" style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => setShowMethodology(!showMethodology)}>
          <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            ℹ️ How Cost Estimation Works
            <FiChevronDown style={{ transform: showMethodology ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
          </div>
        </div>
        {showMethodology && (
          <div style={{ paddingTop: 'var(--space-md)', borderTop: '1px solid rgba(0,212,255,0.1)' }}>
            <p style={{ marginBottom: 'var(--space-md)', color: 'rgba(255,255,255,0.8)', lineHeight: '1.6' }}>
              Our AI-powered cost estimator uses machine learning models trained on 10,000+ real construction projects to predict accurate cost breakdowns. 
              The estimation considers building type, location, materials, complexity (floors & safety features), and project scale to calculate six cost components:
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
              {Object.entries(COST_METHODOLOGY).map(([key, info]) => (
                <div key={key} style={{ 
                  padding: 'var(--space-md)', 
                  backgroundColor: 'rgba(0,212,255,0.05)', 
                  borderLeft: '3px solid rgba(0,212,255,0.3)',
                  borderRadius: '4px'
                }}>
                  <div style={{ fontWeight: '600', color: 'var(--accent-primary)', marginBottom: '4px' }}>{info.title}</div>
                  <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)', margin: '0 0 6px 0', lineHeight: '1.5' }}>
                    {info.description}
                  </p>
                  <div style={{ fontSize: '0.85rem', color: 'rgba(0,212,255,0.7)', fontStyle: 'italic' }}>
                    📊 {info.factor}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <SectionHeader section="basic" title="Basic Project Information" icon="📋" />
        {expandedSections.basic && (
          <div className="form-grid">
            <div className="form-group">
              <label>Building Type</label>
              <select value={project.building_type} onChange={e => handleChange('building_type', e.target.value)}>
                {BUILDING_TYPES.map(t => <option key={t} value={t}>{t.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Total Built-up Area (m²)</label>
              <input type="number" value={project.area_sqm} onChange={e => handleChange('area_sqm', e.target.value)} min="50" placeholder="e.g., 5000" />
            </div>
            <div className="form-group">
              <label>Number of Floors</label>
              <input type="number" value={project.floors} onChange={e => handleChange('floors', e.target.value)} min="1" max="100" />
            </div>
            <div className="form-group">
              <label>Location / Region</label>
              <select value={project.region} onChange={e => handleChange('region', e.target.value)}>
                {REGIONS.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Available Budget (INR)</label>
              <input type="number" value={project.budget} onChange={e => handleChange('budget', e.target.value)} min="50000" placeholder="e.g., 5000000" />
            </div>
            <div className="form-group">
              <label>Safety & Compliance Level (0–5)</label>
              <input type="number" value={project.safety_features} onChange={e => handleChange('safety_features', e.target.value)} min="0" max="5" title="0=Basic, 5=Maximum Safety/Seismic" />
            </div>
          </div>
        )}
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <SectionHeader section="materials" title="Materials Specifications" icon="🏗️" />
        {expandedSections.materials && (
          <div className="form-grid">
            <div className="form-group">
              <label>Primary Material</label>
              <select value={project.material} onChange={e => handleChange('material', e.target.value)}>
                {MATERIALS.map(m => <option key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Concrete Grade (if applicable)</label>
              <select value={project.concrete_grade || 'M30'} onChange={e => handleChange('concrete_grade', e.target.value)}>
                {CONCRETE_GRADES.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Steel Reinforcement Type</label>
              <select value={project.steel_type || 'TMT Fe500'} onChange={e => handleChange('steel_type', e.target.value)}>
                {STEEL_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Brick/Block Quality</label>
              <select value={project.brick_quality || 'FIRST CLASS'} onChange={e => handleChange('brick_quality', e.target.value)}>
                {BRICK_QUALITY.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <SectionHeader section="structural" title="Structural System & Foundation" icon="🏛️" />
        {expandedSections.structural && (
          <div className="form-grid">
            <div className="form-group">
              <label>Structural System</label>
              <select value={project.structural_system || 'RCC FRAME'} onChange={e => handleChange('structural_system', e.target.value)}>
                {STRUCTURAL_SYSTEMS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Foundation Type</label>
              <select value={project.foundation_type || 'SHALLOW FOUNDATION'} onChange={e => handleChange('foundation_type', e.target.value)}>
                {FOUNDATION_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Foundation Depth (m) - if known</label>
              <input type="number" value={project.foundation_depth || ''} onChange={e => handleChange('foundation_depth', e.target.value)} min="0" step="0.5" placeholder="e.g., 1.5" />
            </div>
          </div>
        )}
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <SectionHeader section="equipment" title="Equipment & Machinery" icon="⚙️" />
        {expandedSections.equipment && (
          <div className="form-grid">
            <div className="form-group">
              <label>Primary Equipment Needed</label>
              <select value={project.equipment_level || 'STANDARD'} onChange={e => handleChange('equipment_level', e.target.value)}>
                <option value="BASIC">Basic (Manual + Small Tools)</option>
                <option value="STANDARD">Standard (Cranes + Pumps + Excavator)</option>
                <option value="ADVANCED">Advanced (Heavy Machinery + Piling Rig)</option>
                <option value="PREMIUM">Premium (Specialized Equipment + Automation)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Equipment Rental vs Purchase</label>
              <select value={project.equipment_rental || 'RENTAL'} onChange={e => handleChange('equipment_rental', e.target.value)}>
                <option value="RENTAL">Rental (Daily/Monthly)</option>
                <option value="PURCHASE">Purchase</option>
                <option value="MIXED">Mixed Approach</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <SectionHeader section="labor" title="Labor Requirements" icon="👷" />
        {expandedSections.labor && (
          <div className="form-grid">
            <div className="form-group">
              <label>Estimated Workforce Size</label>
              <select value={project.labor_category || '20-50 workers'} onChange={e => handleChange('labor_category', e.target.value)}>
                {LABOR_CATEGORIES.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Skill Level Distribution</label>
              <select value={project.skill_distribution || 'MIXED'} onChange={e => handleChange('skill_distribution', e.target.value)}>
                <option value="MOSTLY_UNSKILLED">Mostly Unskilled (30% Skilled, 70% Unskilled)</option>
                <option value="MIXED">Mixed (50% Skilled, 50% Unskilled)</option>
                <option value="MOSTLY_SKILLED">Mostly Skilled (70% Skilled, 30% Unskilled)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <SectionHeader section="site" title="Site Conditions & Access" icon="🗺️" />
        {expandedSections.site && (
          <div className="form-grid">
            <div className="form-group">
              <label>Site Complexity & Access</label>
              <select value={project.site_complexity || 'MODERATE (Slopes, average access)'} onChange={e => handleChange('site_complexity', e.target.value)}>
                {SITE_COMPLEXITY.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Water Table Level</label>
              <select value={project.water_table || 'LOW'} onChange={e => handleChange('water_table', e.target.value)}>
                <option value="LOW">Low (5m+ depth)</option>
                <option value="MODERATE">Moderate (2-5m depth)</option>
                <option value="HIGH">High (Less than 2m)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Soil Condition</label>
              <select value={project.soil_condition || 'FAVORABLE'} onChange={e => handleChange('soil_condition', e.target.value)}>
                <option value="FAVORABLE">Favorable (Hard soil/rock)</option>
                <option value="AVERAGE">Average (Mixed soil)</option>
                <option value="POOR">Poor (Soft/Sandy soil)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <SectionHeader section="mep" title="MEP Systems (Electrical, HVAC, Plumbing)" icon="⚡" />
        {expandedSections.mep && (
          <div className="form-grid">
            <div className="form-group">
              <label>MEP Installation Scope</label>
              <select value={project.mep_scope || 'STANDARD (HVAC + Lights + Power)'} onChange={e => handleChange('mep_scope', e.target.value)}>
                {MEP_SCOPE.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Backup Power System</label>
              <select value={project.backup_power || 'NONE'} onChange={e => handleChange('backup_power', e.target.value)}>
                <option value="NONE">None</option>
                <option value="DG_SET">DG Set</option>
                <option value="SOLAR">Solar Panels</option>
                <option value="HYBRID">Hybrid (DG + Solar)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <SectionHeader section="finishing" title="Finishing & Interior" icon="🎨" />
        {expandedSections.finishing && (
          <div className="form-grid">
            <div className="form-group">
              <label>Finishing Quality Standard</label>
              <select value={project.finishing_quality || 'STANDARD'} onChange={e => handleChange('finishing_quality', e.target.value)}>
                {FINISHING_QUALITY.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Include Interior Design</label>
              <select value={project.interior_design || 'NO'} onChange={e => handleChange('interior_design', e.target.value)}>
                <option value="NO">No (Bare finish only)</option>
                <option value="BASIC">Basic Interior</option>
                <option value="COMPLETE">Complete Interior Design</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <SectionHeader section="schedule" title="Project Schedule" icon="📅" />
        {expandedSections.schedule && (
          <div className="form-grid">
            <div className="form-group">
              <label>Expected Duration (Months)</label>
              <input type="number" value={project.expected_duration || ''} onChange={e => handleChange('expected_duration', e.target.value)} min="1" max="120" placeholder="e.g., 12" />
            </div>
            <div className="form-group">
              <label>Seasonal Constraints</label>
              <select value={project.seasonal_impact || 'MODERATE'} onChange={e => handleChange('seasonal_impact', e.target.value)}>
                <option value="NONE">No Seasonal Impact</option>
                <option value="MODERATE">Moderate (Monsoon/Winter slowdown)</option>
                <option value="SEVERE">Severe (Extreme seasonal restrictions)</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div style={{ marginBottom: 'var(--space-lg)', display: 'flex', gap: 'var(--space-md)' }}>
        <button id="estimate-cost-btn" className="btn btn-primary" onClick={estimate} disabled={loading} style={{ flex: 1, padding: '12px 24px', fontSize: '1rem' }}>
          {loading ? <><span className="spinner" /> Calculating Cost Estimate...</> : '💰 Estimate Project Cost'}
        </button>
      </div>

      {error && (
        <div className="glass-card" style={{ borderColor: 'rgba(239,68,68,0.3)', marginBottom: 'var(--space-lg)' }}>
          <p style={{ color: '#ef4444' }}>⚠️ {error}</p>
        </div>
      )}

      {result && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
          <div className="glass-card">
            <div className="card-header">
              <div className="card-title">Cost Breakdown</div>
              <span className={`badge ${result.budget_status === 'Under Budget' ? 'badge-success' : 'badge-danger'}`}>
                {result.budget_status}
              </span>
            </div>
            <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)', marginBottom: 'var(--space-md)', lineHeight: '1.5' }}>
              <strong>Calculation Method:</strong> ML model trained on 10,000+ real projects predicts each cost component based on your project parameters 
              (building type, area, floors, material, region, safety level). Estimates factor in regional labor costs, material availability, and construction complexity.
            </p>
            <table className="breakdown-table">
              <tbody>
                <tr title="Raw materials, concrete, steel, fasteners, insulation based on area and material type">
                  <td><strong>Materials</strong></td>
                  <td>{fmt(result.materials_cost)}</td>
                </tr>
                <tr title="Skilled/unskilled labor wages based on project complexity and floors">
                  <td><strong>Labor</strong></td>
                  <td>{fmt(result.labor_cost)}</td>
                </tr>
                <tr title="Equipment rental (cranes, scaffolding, pumps) based on area and floors">
                  <td><strong>Equipment</strong></td>
                  <td>{fmt(result.equipment_cost)}</td>
                </tr>
                <tr title="Government permits, approvals, insurance - varies by region">
                  <td><strong>Permits & Fees</strong></td>
                  <td>{fmt(result.permits_and_fees)}</td>
                </tr>
                <tr title="Buffer for unexpected costs, delays, price changes (10-15% reserve)">
                  <td><strong>Contingency</strong></td>
                  <td>{fmt(result.contingency)}</td>
                </tr>
                <tr title="Contractor margin, office overhead, site management, QC (5-10% reserve)">
                  <td><strong>Overhead & Profit</strong></td>
                  <td>{fmt(result.overhead)}</td>
                </tr>
                <tr className="total-row">
                  <td><strong>Total Estimated</strong></td>
                  <td style={{ color: 'var(--accent-primary)' }}>{fmt(result.total_estimated_cost)}</td>
                </tr>
                <tr style={{ opacity: 0.7 }}>
                  <td>Your Budget</td>
                  <td>{fmt(result.budget)}</td>
                </tr>
                <tr style={{ background: 'rgba(0,212,255,0.1)', fontWeight: '600' }}>
                  <td>Surplus / Deficit</td>
                  <td style={{ color: result.budget_difference >= 0 ? '#10b981' : '#ef4444' }}>
                    {result.budget_difference >= 0 ? '✓ Surplus:' : '⚠ Deficit:'} {fmt(Math.abs(result.budget_difference))}
                  </td>
                </tr>
              </tbody>
            </table>
            <div style={{ marginTop: 'var(--space-md)', fontSize: '0.85rem', color: 'rgba(255,255,255,0.6)' }}>
              <strong>💡 Tip:</strong> Hover over cost items above to learn what each component includes. Higher safety levels increase labor and equipment costs due to specialized requirements.
            </div>
          </div>

          <div className="glass-card">
            <div className="card-header">
              <div className="card-title">Distribution</div>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tickFormatter={v => fmtK(v)} />
                <YAxis type="category" dataKey="name" width={80} />
                <Tooltip formatter={v => fmt(v)} contentStyle={{ background: '#0f172a', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8 }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
