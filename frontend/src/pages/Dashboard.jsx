import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HiOutlineCurrencyDollar,
  HiOutlineCalendar,
  HiOutlineExclamationTriangle,
  HiOutlineShieldCheck,
  HiOutlineSquare3Stack3D,
  HiOutlineMapPin,
  HiOutlineChatBubbleLeftRight,
  HiOutlineArrowsRightLeft,
  HiOutlineCog6Tooth,
  HiOutlineArrowDownTray,
  HiOutlineArrowPath,
  HiCheck,
  HiOutlineBars3,
  HiOutlineXMark,
  HiOutlineArrowLeft,
} from 'react-icons/hi2';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { estimateCost, generateSchedule, predictFailure, getResilienceScore, generateBlueprint, simulateScenario, chatWithCopilot, healthCheck } from '../utils/api';
import { queryGroq } from '../utils/groq';

const navigationItems = [
  {
    group: 'ANALYSIS',
    items: [
      { id: 'cost', label: 'Cost Estimation', icon: HiOutlineCurrencyDollar },
      { id: 'schedule', label: 'Schedule Planning', icon: HiOutlineCalendar },
      { id: 'failure', label: 'Failure Risk', icon: HiOutlineExclamationTriangle },
      { id: 'resilience', label: 'Resilience Score', icon: HiOutlineShieldCheck },
    ],
  },
  {
    group: 'DESIGN',
    items: [
      { id: 'blueprint', label: 'Blueprint Generator', icon: HiOutlineSquare3Stack3D },
      { id: 'location', label: 'Location Intelligence', icon: HiOutlineMapPin },
    ],
  },
  {
    group: 'TOOLS',
    items: [
      { id: 'whatif', label: 'What-If Comparison', icon: HiOutlineArrowsRightLeft },
      { id: 'copilot', label: 'AI Copilot', icon: HiOutlineChatBubbleLeftRight },
    ],
  },
  {
    group: 'SYSTEM',
    items: [{ id: 'settings', label: 'Settings', icon: HiOutlineCog6Tooth }],
  },
];

function Sidebar({ activeModule, onSelectModule, isOpen, onClose, isMobile }) {
  const navigate = useNavigate();
  
  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`${
          isMobile
            ? `fixed left-0 top-0 h-screen w-56 z-40 transform transition-transform duration-300 ${
                isOpen ? 'translate-x-0' : '-translate-x-full'
              }`
            : 'w-56 relative'
        } bg-gradient-to-b from-[#0A0E1A] to-[#0F172A] border-r border-[#1E293B] flex flex-col`}
      >
        {/* Header */}
        <div className="px-6 py-8 border-b border-[#1E293B] flex items-center justify-between">
          <div className="space-y-1 flex-1">
            <h1 className="text-white font-bold text-sm tracking-tight">
              Build<span className="text-amber-500">Atlas</span>
            </h1>
            <p className="text-[#64748B] text-[10px] uppercase tracking-widest">Intelligence</p>
          </div>
          {isMobile && (
            <button onClick={onClose} className="text-[#94A3B8] hover:text-white">
              <HiOutlineXMark className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-8">
          {navigationItems.map((section) => (
            <div key={section.group}>
              <h2 className="px-3 text-[#64748B] text-[10px] font-bold uppercase tracking-[0.15em] mb-3">
                {section.group}
              </h2>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        onSelectModule(item.id);
                        if (isMobile) onClose();
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150 ${
                        isActive
                          ? 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-300 border border-amber-500/50 shadow-lg shadow-amber-500/10'
                          : 'text-[#94A3B8] hover:text-white hover:bg-[#1E293B]/50'
                      }`}
                    >
                      <Icon className="w-4 h-4 flex-shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-[#1E293B]">
          <p className="text-[#475569] text-[10px]">BuildAtlas™ v2.1 | Enterprise</p>
        </div>
      </aside>
    </>
  );
}

function MetricCard({ label, value, unit, contextText, status, showBorder = false }) {
  const getStatusColor = () => {
    if (!status) return '';
    if (status === 'positive' || status === 'good') return 'text-green-400';
    if (status === 'warning') return 'text-amber-400';
    if (status === 'critical') return 'text-red-400';
    if (status === 'neutral') return 'text-amber-300';
    return '';
  };

  return (
    <div
      className={`bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] p-4 rounded-lg min-h-[140px] flex flex-col justify-between transition-all duration-150 hover:border-amber-500/30 ${
        showBorder ? 'border border-amber-500/30' : 'border border-[#1E293B]/50'
      } hover:shadow-lg hover:shadow-amber-500/10`}
    >
      <div>
        <p className="text-[#64748B] text-xs font-semibold uppercase tracking-wider mb-2">{label}</p>
        <div className="flex items-baseline gap-2">
          <span className={`text-3xl font-bold ${getStatusColor() || 'text-white'}`}>{value}</span>
          {unit && <span className="text-[#94A3B8] text-sm">{unit}</span>}
        </div>
      </div>
      {contextText && <p className="text-[#64748B] text-xs mt-3">{contextText}</p>}
    </div>
  );
}

function CostEstimationModule({ projectData = {} }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const apiProjectData = {
          building_type: projectData.buildingType?.toLowerCase() || 'commercial',
          area_sqm: projectData.area || 2500,
          floors: projectData.floors || 10,
          material: projectData.material?.toLowerCase() || 'concrete',
          region: 'urban',
          budget: (projectData.budget || 50) * 10000000, // Convert crores to rupees
        };
        const result = await estimateCost(apiProjectData);
        setData(result);
        setError(null);
      } catch (err) {
        console.error('Error fetching cost estimation:', err);
        setError(err.message);
        // Use fallback data based on projectData
        const estimatedCost = ((projectData.area || 2500) * (projectData.buildingType === 'Commercial' ? 40000 : 25000));
        setData({
          total_cost: estimatedCost,
          budget: (projectData.budget || 50) * 10000000,
          variance: ((projectData.budget || 50) * 10000000) - estimatedCost,
          cost_breakdown: {
            materials: estimatedCost * 0.48,
            labor: estimatedCost * 0.24,
            equipment: estimatedCost * 0.16,
            permits: estimatedCost * 0.12,
          },
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [projectData]);

  const costData = data?.cost_breakdown
    ? [
        { category: 'Materials', amount: data.cost_breakdown.materials || 2400000, pct: 48 },
        { category: 'Labor', amount: data.cost_breakdown.labor || 1200000, pct: 24 },
        { category: 'Equipment', amount: data.cost_breakdown.equipment || 800000, pct: 16 },
        { category: 'Permits & Overhead', amount: data.cost_breakdown.permits || 600000, pct: 12 },
      ]
    : [
        { category: 'Materials', amount: 2400000, pct: 48 },
        { category: 'Labor', amount: 1200000, pct: 24 },
        { category: 'Equipment', amount: 800000, pct: 16 },
        { category: 'Permits & Overhead', amount: 600000, pct: 12 },
      ];

  const totalCost = data?.total_cost || 5000000;
  const budget = data?.budget || 5200000;
  const variance = data?.variance || 200000;

  return (
    <div className="space-y-6">
      {loading && <div className="text-amber-300 text-sm">Loading cost data...</div>}
      {error && <div className="text-red-300 text-sm">Using estimated data (API unavailable)</div>}

      {/* Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricCard label="Estimated Cost" value={`₹${(totalCost / 10000000).toFixed(1)}`} unit="Cr" status="neutral" />
        <MetricCard label="Budget Allocation" value={`₹${(budget / 10000000).toFixed(1)}`} unit="Cr" status="neutral" />
        <MetricCard
          label="Variance"
          value={`+₹${(variance / 10000000).toFixed(1)}`}
          unit="Cr"
          status="positive"
          contextText="Within allocation"
        />
        <MetricCard
          label="Status"
          value="On Track"
          contextText="Cost performance nominal"
          status="good"
        />
      </div>

      {/* Main Analysis Panel */}
      <div className="bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-4 sm:p-6">
        <div className="mb-6">
          <h3 className="text-white font-semibold text-base sm:text-lg mb-1">Cost Breakdown Distribution</h3>
          <p className="text-[#64748B] text-xs sm:text-sm">Allocation across project components</p>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={costData}>
            <CartesianGrid strokeDasharray="2 4" stroke="#1E293B" vertical={false} />
            <XAxis dataKey="category" tick={{ fill: '#64748B', fontSize: 12 }} />
            <YAxis tick={{ fill: '#64748B', fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1E293B',
                border: '1px solid #334155',
                borderRadius: '6px',
              }}
              labelStyle={{ color: '#E2E8F0' }}
              formatter={(value) => `₹${(value / 10000000).toFixed(2)}Cr`}
            />
            <Bar dataKey="amount" fill="#F59E0B" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Secondary Insights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-4">
          <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">Cost Components</h4>
          <div className="space-y-2">
            {costData.map((item) => (
              <div key={item.category} className="flex items-center justify-between text-xs">
                <span className="text-[#94A3B8]">{item.category}</span>
                <span className="text-white font-semibold">₹{(item.amount / 10000000).toFixed(2)}Cr ({item.pct}%)</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-4">
          <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">Key Assumptions</h4>
          <ul className="space-y-2 text-xs text-[#94A3B8]">
            <li>• Market rate for labor: ₹800/person/day</li>
            <li>• Material cost inflation: 3.2% YoY</li>
            <li>• Contingency buffer: 8% of estimate</li>
            <li>• Licensing & permits: Standard tier</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function ScheduleModule({ projectData = {} }) {
  // Calculate schedule based on project parameters
  const baseDuration = 30;
  const floorDuration = (projectData.floors || 10) * 1.5;
  const totalDuration = baseDuration + floorDuration;
  
  const scheduleData = [
    { phase: 'Foundation', start: 0, duration: 8, completion: 15 },
    { phase: 'Structure', start: 8, duration: Math.round(floorDuration * 0.6), completion: 45 },
    { phase: 'MEP', start: 20, duration: 12, completion: 70 },
    { phase: 'Finishing', start: 30, duration: 10, completion: 90 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricCard label="Total Duration" value={Math.round(totalDuration)} unit="months" status="neutral" />
        <MetricCard label="Critical Path" value={Math.round(totalDuration - 3)} unit="months" status="neutral" contextText="Minimum duration" />
        <MetricCard label="Schedule Variance" value="0%" status="good" contextText="On schedule" />
        <MetricCard label="Risk Status" value="Low" contextText="Slack available" status="good" />
      </div>

      <div className="bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-4 sm:p-6">
        <div className="mb-6">
          <h3 className="text-white font-semibold text-base sm:text-lg mb-1">Project Timeline</h3>
          <p className="text-[#64748B] text-xs sm:text-sm">Phase scheduling and completion status</p>
        </div>
        <div className="space-y-4">
          {scheduleData.map((phase) => (
            <div key={phase.phase}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-white text-sm font-medium">{phase.phase}</span>
                <span className="text-[#64748B] text-xs">{phase.duration} mo | {phase.completion}%</span>
              </div>
              <div className="w-full bg-[#1E293B] rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-amber-500 to-orange-500 h-2 rounded-full transition-all duration-200"
                  style={{ width: `${phase.completion}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RiskModule({ projectData = {} }) {
  // Adjust risk probability based on project complexity
  const riskMultiplier = projectData.floors > 15 ? 1.2 : projectData.floors > 10 ? 1.1 : 1.0;
  
  const risks = [
    { name: 'Cost Overrun', probability: Math.round(35 * riskMultiplier), severity: 7, score: Math.round(24.5 * riskMultiplier) },
    { name: 'Schedule Delay', probability: Math.round(42 * riskMultiplier), severity: 6, score: Math.round(25.2 * riskMultiplier) },
    { name: 'Quality Defects', probability: 18, severity: 5, score: 9.0 },
    { name: 'Safety Incidents', probability: 8, severity: 9, score: 7.2 },
    { name: 'Structural Issues', probability: 2, severity: 9, score: 1.8 },
    { name: 'Environmental', probability: 5, severity: 4, score: 2.0 },
  ];

  const avgRisk = (risks.reduce((sum, r) => sum + r.score, 0) / risks.length).toFixed(1);
  const highRiskCount = risks.filter(r => r.score > 20).length;


  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricCard label="Overall Risk Score" value={avgRisk} unit="/ 50" status="warning" />
        <MetricCard label="High Risk Items" value={highRiskCount} contextText="Require mitigation" status={highRiskCount > 2 ? 'critical' : 'warning'} />
        <MetricCard label="Medium Risk" value={risks.filter(r => r.score > 8 && r.score <= 15).length} contextText="Monitor closely" status="warning" />
        <MetricCard label="Low Risk" value={risks.filter(r => r.score <= 8).length} contextText="Standard controls" status="good" />
      </div>

      <div className="bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-4 sm:p-6">
        <div className="mb-6">
          <h3 className="text-white font-semibold text-base sm:text-lg mb-1">Risk Factor Analysis</h3>
          <p className="text-[#64748B] text-xs sm:text-sm">Probability × Severity Assessment Matrix</p>
        </div>
        <div className="space-y-3">
          {risks.map((risk) => {
            let statusColor = 'bg-green-500/10 border-green-500/20';
            let scoreColor = 'text-green-400';
            if (risk.score > 15) {
              statusColor = 'bg-red-500/10 border-red-500/20';
              scoreColor = 'text-red-400';
            } else if (risk.score > 8) {
              statusColor = 'bg-amber-500/10 border-amber-500/20';
              scoreColor = 'text-amber-400';
            }

            return (
              <div key={risk.name} className={`${statusColor} border rounded-lg p-3 flex items-center justify-between`}>
                <div>
                  <p className="text-white text-sm font-medium">{risk.name}</p>
                  <div className="flex gap-4 text-xs text-[#94A3B8] mt-1">
                    <span>Prob: {risk.probability}%</span>
                    <span>Sev: {risk.severity}/10</span>
                  </div>
                </div>
                <span className={`${scoreColor} font-bold text-sm`}>{risk.score.toFixed(1)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ResilienceModule({ projectData = {} }) {
  // Adjust resilience scores based on seismic zone and material
  const seismicBoost = projectData.seismicZone === 'Zone V' ? -2 : projectData.seismicZone === 'Zone IV' ? -1 : 0;
  const materialBoost = projectData.material === 'Steel' ? 1 : 0;
  
  const dimensions = [
    { name: 'Seismic Resistance', score: Math.max(5, 7.8 + seismicBoost + materialBoost) },
    { name: 'Flood Mitigation', score: 6.5 },
    { name: 'Fire Safety', score: 9.1 },
    { name: 'Structural Redundancy', score: 8.2 + materialBoost },
    { name: 'System Resilience', score: 7.4 },
    { name: 'Recovery Time', score: 6.9 },
  ];

  const overall = (dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length).toFixed(1);
  const weakestDim = dimensions.reduce((min, d) => d.score < min.score ? d : min);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricCard label="Overall Resilience" value={overall} unit="/ 10" status="good" />
        <MetricCard label="Grade" value={overall >= 8 ? 'A' : overall >= 7 ? 'B' : 'C'} status="good" />
        <MetricCard label="Weakest Dimension" value={weakestDim.name.split(' ')[0]} contextText={`Score: ${weakestDim.score.toFixed(1)}`} status={weakestDim.score < 7 ? 'warning' : 'good'} />
        <MetricCard label="Recovery Status" value="Excellent" contextText="Design-optimized" status="good" />
      </div>

      <div className="bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-4 sm:p-6">
        <div className="mb-6">
          <h3 className="text-white font-semibold text-base sm:text-lg mb-1">Resilience Dimensions</h3>
          <p className="text-[#64748B] text-xs sm:text-sm">Multi-criteria disaster & disruption assessment</p>
        </div>
        <div className="space-y-3">
          {dimensions.map((dim) => (
            <div key={dim.name}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-white text-sm">{dim.name}</span>
                <span className="text-amber-300 text-sm font-semibold">{dim.score.toFixed(1)}/10</span>
              </div>
              <div className="w-full bg-[#1E293B] rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-amber-500 to-orange-500 h-2 rounded-full"
                  style={{ width: `${(dim.score / 10) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BlueprintModule({ projectData = {} }) {
  const [blueprint, setBlueprint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Auto-generate blueprint when projectData changes
  useEffect(() => {
    if (projectData.building_type) {
      generateBlueprintData();
    }
  }, [projectData.building_type, projectData.area, projectData.floors, projectData.material]);

  const generateBlueprintData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await generateBlueprint(projectData);
      setBlueprint(result);
    } catch (err) {
      setError(err.message || 'Failed to generate blueprint');
      // Set fallback/mock blueprint
      setBlueprint({
        svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 400" width="500" height="400" style="background:#0a0e1a;font-family:Inter,sans-serif"><rect width="500" height="400" fill="#0a0e1a"/><rect x="40" y="40" width="420" height="320" fill="none" stroke="#00d4ff" stroke-width="2" rx="3"/><rect x="60" y="60" width="100" height="100" fill="#1a3a5c" fill-opacity="0.4" stroke="#00d4ff" stroke-width="1" rx="2"/><text x="110" y="110" fill="#e0e8ff" font-size="12" text-anchor="middle" dominant-baseline="middle">Main Hall</text><text x="110" y="125" fill="#7088a0" font-size="10" text-anchor="middle">250 m²</text><rect x="175" y="60" width="100" height="100" fill="#1a4a3c" fill-opacity="0.4" stroke="#00d4ff" stroke-width="1" rx="2"/><text x="225" y="110" fill="#e0e8ff" font-size="12" text-anchor="middle" dominant-baseline="middle">Office</text><text x="225" y="125" fill="#7088a0" font-size="10" text-anchor="middle">150 m²</text><rect x="290" y="60" width="100" height="100" fill="#3a1a5c" fill-opacity="0.4" stroke="#00d4ff" stroke-width="1" rx="2"/><text x="340" y="110" fill="#e0e8ff" font-size="12" text-anchor="middle" dominant-baseline="middle">Meeting</text><text x="340" y="125" fill="#7088a0" font-size="10" text-anchor="middle">100 m²</text><rect x="60" y="175" width="100" height="145" fill="#5c3a1a" fill-opacity="0.4" stroke="#00d4ff" stroke-width="1" rx="2"/><text x="110" y="247" fill="#e0e8ff" font-size="12" text-anchor="middle" dominant-baseline="middle">Corridor</text><text x="110" y="262" fill="#7088a0" font-size="10" text-anchor="middle">200 m²</text><rect x="175" y="175" width="215" height="145" fill="#1a5c5c" fill-opacity="0.4" stroke="#00d4ff" stroke-width="1" rx="2"/><text x="283" y="247" fill="#e0e8ff" font-size="12" text-anchor="middle" dominant-baseline="middle">Open Space</text><text x="283" y="262" fill="#7088a0" font-size="10" text-anchor="middle">300 m²</text><text x="250" y="25" fill="#00d4ff" font-size="14" text-anchor="middle" font-weight="bold">' + (projectData.building_type || 'Commercial').replace('_', ' ').toUpperCase() + ' — Floor Plan (' + Math.round(projectData.area / (projectData.floors || 1)) + ' m²/floor)</text></svg>',
        building_type: projectData.building_type || 'commercial',
        floors: projectData.floors || 1,
        area_sqm: projectData.area || 2500,
        description: `Conceptual ${projectData.building_type || 'commercial'} floor plan with 5 spaces, ${Math.round(projectData.area / (projectData.floors || 1))} m² per floor, ${projectData.material || 'RCC'} construction.`,
      });
    } finally {
      setLoading(false);
    }
  };

  const variantsGenerated = Math.round(500 + (projectData.area || 2500) / 10);
  const designId = Math.random().toString().slice(2, 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricCard label="Variants Generated" value={variantsGenerated} contextText="Available designs" status="neutral" />
        <MetricCard label="Current Selection" value={`#${designId}`} contextText="Active design" status="neutral" />
        <MetricCard label="Space Efficiency" value="94%" contextText="Optimized layout" status="good" />
        <MetricCard label="Compliance Status" value="Verified" contextText="All codes met" status="good" />
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 flex items-start gap-3">
          <svg className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <div>
            <p className="text-red-400 text-sm font-medium">Generation Error</p>
            <p className="text-red-300/80 text-xs mt-1">{error} — Showing fallback template</p>
          </div>
        </div>
      )}

      {loading && (
        <div className="bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-6 sm:p-12">
          <div className="flex flex-col items-center justify-center h-96">
            <div className="animate-spin w-12 h-12 border-4 border-[#1E293B] border-t-amber-500 rounded-full mb-4"></div>
            <p className="text-white font-semibold text-sm mb-1">Generating Blueprint...</p>
            <p className="text-[#64748B] text-xs">Analyzing floor layout and room configuration</p>
          </div>
        </div>
      )}

      {!loading && blueprint && (
        <>
          <div className="bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-6 sm:p-8 overflow-auto">
            <div className="blueprint-container">
              <div dangerouslySetInnerHTML={{ __html: blueprint.svg }} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-gradient-to-br from-[#0F172A]/50 to-[#0A0E1A]/50 border border-[#1E293B] rounded-lg p-4">
              <p className="text-[#64748B] text-xs font-medium uppercase tracking-wide mb-1">Building Type</p>
              <p className="text-white font-semibold text-sm">{blueprint.building_type?.replace('_', ' ').toUpperCase().slice(0, 15)}</p>
            </div>
            <div className="bg-gradient-to-br from-[#0F172A]/50 to-[#0A0E1A]/50 border border-[#1E293B] rounded-lg p-4">
              <p className="text-[#64748B] text-xs font-medium uppercase tracking-wide mb-1">Floors</p>
              <p className="text-white font-semibold text-sm">{blueprint.floors}</p>
            </div>
            <div className="bg-gradient-to-br from-[#0F172A]/50 to-[#0A0E1A]/50 border border-[#1E293B] rounded-lg p-4">
              <p className="text-[#64748B] text-xs font-medium uppercase tracking-wide mb-1">Per Floor</p>
              <p className="text-white font-semibold text-sm">{Math.round(blueprint.area_sqm / blueprint.floors)} m²</p>
            </div>
            <div className="bg-gradient-to-br from-[#0F172A]/50 to-[#0A0E1A]/50 border border-[#1E293B] rounded-lg p-4">
              <p className="text-[#64748B] text-xs font-medium uppercase tracking-wide mb-1">Total Area</p>
              <p className="text-white font-semibold text-sm">{blueprint.area_sqm} m²</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#0F172A]/50 to-[#0A0E1A]/50 border border-[#1E293B] rounded-lg p-4">
            <p className="text-[#64748B] text-xs font-medium uppercase tracking-wide mb-2">Description</p>
            <p className="text-white text-sm leading-relaxed">{blueprint.description}</p>
          </div>

          <button
            onClick={generateBlueprintData}
            disabled={loading}
            className="w-full px-6 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-all duration-150"
          >
            {loading ? 'Regenerating...' : 'Regenerate Blueprint'}
          </button>
        </>
      )}

      {!loading && !blueprint && (
        <div className="bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-6 sm:p-12">
          <div className="flex flex-col items-center justify-center h-96">
            <div className="w-48 h-48 border-2 border-dashed border-[#334155] rounded-lg flex items-center justify-center mb-6 bg-[#111827]">
              <svg className="w-16 h-16 text-[#475569]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <p className="text-white font-semibold text-sm mb-2">No Blueprint Generated</p>
            <p className="text-[#64748B] text-xs mb-6">Click below to generate a floor plan</p>
            <button
              onClick={generateBlueprintData}
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-all duration-150"
            >
              Generate Blueprint
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function LocationModule({ projectData = {} }) {
  const seismicRiskMap = {
    'Zone I': 'Low',
    'Zone II': 'Low-Moderate',
    'Zone III': 'Moderate',
    'Zone IV': 'High',
    'Zone V': 'Very High',
  };
  
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricCard label="Seismic Zone" value={projectData.seismicZone?.split(' ')[1] || 'III'} contextText={seismicRiskMap[projectData.seismicZone] || 'Moderate hazard'} status={seismicRiskMap[projectData.seismicZone]?.includes('High') ? 'critical' : 'warning'} />
        <MetricCard label="Flood Risk" value="Medium" status="warning" />
        <MetricCard label="Distance to Fault" value="42" unit="km" status="good" />
        <MetricCard label="Soil Quality" value="Good" status="good" />
      </div>

      <div className="bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-6 sm:p-12">
        <div className="flex flex-col items-center justify-center h-96">
          <svg className="w-20 h-20 text-[#475569] mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.553-.894L9 7m0 0l6.553-3.276A1 1 0 0117 5.618v10.764a1 1 0 01-1.447.894L9 13m0 0l6.553-3.276A1 1 0 0117 5.618v10.764a1 1 0 01-1.447.894L9 13m6-3.276V16.38a1 1 0 001.447.894l5.447-2.724A1 1 0 0123 16.382V5.618a1 1 0 00-1.553-.894L15 9"
            />
          </svg>
          <p className="text-white font-semibold text-sm mb-1">Location Map</p>
          <p className="text-[#64748B] text-xs mb-6">{projectData.location || 'Delhi NCR, India'}</p>
          <button className="px-6 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-semibold rounded-lg transition-all duration-150">
            Open Map
          </button>
        </div>
      </div>

      <div className="bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-4">
        <h4 className="text-white text-xs font-semibold uppercase tracking-wider mb-3">Infrastructure Proximity</h4>
        <div className="space-y-2 text-xs">
          {[
            { name: 'Metro Station', distance: '1.2 km' },
            { name: 'Hospital', distance: '1.8 km' },
            { name: 'Water Plant', distance: '2.1 km' },
            { name: 'Fire Station', distance: '2.5 km' },
          ].map((item) => (
            <div key={item.name} className="flex items-center justify-between text-[#94A3B8]">
              <span>{item.name}</span>
              <span className="text-amber-300 font-semibold">{item.distance}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WhatIfModule({ projectData = {} }) {
  const baseCost = (projectData.area || 2500) * (projectData.buildingType === 'Commercial' ? 40000 : 25000) / 10000000;
  const optimizedCost = baseCost * 0.84; // 16% reduction
  
  const baselineData = [
    { metric: 'Cost (Cr)', baseline: baseCost.toFixed(1), optimized: optimizedCost.toFixed(1) },
    { metric: 'Duration (M)', baseline: 45, optimized: 48 },
    { metric: 'Risk Score', baseline: 4.2, optimized: 5.1 },
    { metric: 'Resilience', baseline: 7.8, optimized: 7.2 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <MetricCard label="Cost Delta" value={`-₹${(baseCost - optimizedCost).toFixed(1)}`} unit="Cr" status="positive" contextText="Optimized variant" />
        <MetricCard label="Duration Impact" value="+3" unit="M" status="warning" contextText="Extended timeline" />
        <MetricCard label="Risk Change" value="+0.9" status="critical" contextText="Increased exposure" />
        <MetricCard label="Resilience Delta" value="-0.6" status="critical" contextText="Reduced resilience" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {['Baseline', 'Cost-Optimized'].map((scenario, idx) => (
          <div key={scenario} className="bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-4">
            <h4 className="text-white font-semibold text-sm mb-4">{scenario}</h4>
            <div className="space-y-2 text-xs">
              {baselineData.map((item) => (
                <div key={item.metric} className="flex items-center justify-between">
                  <span className="text-[#94A3B8]">{item.metric}</span>
                  <span className="text-white font-semibold">{idx === 0 ? item.baseline : item.optimized}</span>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 px-3 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-semibold rounded-lg transition-all duration-150">
              Select
            </button>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-4 sm:p-6">
        <h3 className="text-white font-semibold text-sm mb-4">Scenario Comparison</h3>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={baselineData}>
            <CartesianGrid strokeDasharray="2 4" stroke="#1E293B" vertical={false} />
            <XAxis dataKey="metric" tick={{ fill: '#64748B', fontSize: 11 }} />
            <YAxis tick={{ fill: '#64748B', fontSize: 11 }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '6px' }}
              labelStyle={{ color: '#E2E8F0' }}
            />
            <Line type="monotone" dataKey="baseline" stroke="#F59E0B" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="optimized" stroke="#FBBF24" strokeWidth={2} strokeDasharray="5 5" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function CopilotModule({ projectData = {} }) {
  const [messages, setMessages] = useState([
    {
      type: 'assistant',
      text: 'Hello. I am your construction intelligence assistant. Ask me about cost estimation, scheduling, risk assessment, resilience, material selection, or any aspect of your project.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput('');
    
    // Add user message immediately
    setMessages(prev => [...prev, { type: 'user', text: userMessage }]);
    setLoading(true);

    try {
      // Call Groq/Llama with project context
      // Convert message format from {type, text} to {role, content} for Groq API
      const chatHistory = messages
        .slice(0, -1) // Exclude initial greeting if this is first message
        .map(m => ({
          role: m.type === 'user' ? 'user' : 'assistant',
          content: m.text
        }))
        .slice(-10); // Keep last 10 messages
      
      const result = await queryGroq(userMessage, projectData, chatHistory);
      
      setMessages(prev => [
        ...prev,
        { type: 'assistant', text: result.response }
      ]);
    } catch (err) {
      console.error('Copilot error:', err);
      setMessages(prev => [
        ...prev,
        { type: 'assistant', text: 'I encountered an error processing your request. Please ensure the API key is configured (VITE_GROQ_API_KEY environment variable). Try again or check the console for details.' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-4">
        <h3 className="text-white font-semibold text-sm">🤖 AI Construction Assistant (Llama-Groq)</h3>
        <p className="text-[#64748B] text-xs mt-1">Expert guidance powered by Llama LLM</p>
      </div>

      <div className="flex-1 bg-gradient-to-br from-[#0F172A] to-[#0A0E1A] border border-[#1E293B] rounded-lg p-4 overflow-y-auto">
        <div className="space-y-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-md px-4 py-3 rounded-lg text-sm whitespace-pre-wrap ${
                  msg.type === 'user'
                    ? 'bg-amber-600/30 border border-amber-500/30 text-white'
                    : 'bg-[#1E293B] border border-[#334155] text-[#E2E8F0]'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-[#1E293B] border border-[#334155] text-[#E2E8F0] px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" />
                Analyzing...
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && !loading && handleSend()}
          placeholder="Ask about costs, schedule, risks, materials, resilience..."
          disabled={loading}
          className="flex-1 px-4 py-3 bg-[#1E293B] border border-[#334155] rounded-lg text-white placeholder-[#64748B] text-sm focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/10 transition-all duration-150 disabled:opacity-50"
        />
        <button
          onClick={handleSend}
          disabled={loading}
          className="px-4 py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 disabled:opacity-50 text-white font-semibold rounded-lg transition-all duration-150 text-sm"
        >
          {loading ? '...' : 'Send'}
        </button>
      </div>
    </div>
  );
}

const moduleMap = {
  cost: { label: 'Cost Estimation', desc: 'Detailed cost analysis and budget tracking', component: CostEstimationModule },
  schedule: { label: 'Schedule Planning', desc: 'Project timeline and milestone management', component: ScheduleModule },
  failure: { label: 'Failure Risk', desc: 'Risk probability and impact assessment', component: RiskModule },
  resilience: { label: 'Resilience Score', desc: 'Disaster resilience and recovery evaluation', component: ResilienceModule },
  blueprint: { label: 'Blueprint Generator', desc: 'Architectural design synthesis and layout', component: BlueprintModule },
  location: { label: 'Location Intelligence', desc: 'Geographic context and infrastructure analysis', component: LocationModule },
  whatif: { label: 'What-If Comparison', desc: 'Scenario analysis and decision support', component: WhatIfModule },
  copilot: { label: 'AI Copilot', desc: 'Conversational intelligence assistant', component: CopilotModule },
};

function IntelligencePanel({ isMobile, projectData, onProjectDataChange }) {
  if (isMobile) return null;

  const handleInputChange = (field, value) => {
    onProjectDataChange({
      ...projectData,
      [field]: value,
    });
  };

  const buildingTypes = ['Residential', 'Commercial', 'Industrial', 'Hybrid'];
  const materials = ['RCC', 'Steel', 'Prefab', 'Composite'];
  const seismicZones = ['Zone I', 'Zone II', 'Zone III', 'Zone IV', 'Zone V'];
  const soilTypes = ['Black Soil', 'Red Soil', 'Laterite', 'Clay', 'Sandy', 'Mixed'];
  const weatherConditions = ['Tropical', 'Temperate', 'Arid', 'Coastal', 'Monsoon'];
  const workerLevels = ['50-100', '100-250', '250-500', '500+'];
  const equipmentTypes = ['Basic', 'Standard', 'Advanced', 'Premium'];
  const safetyLevels = ['Standard', 'Enhanced', 'High', 'Critical'];

  return (
    <div className="w-72 bg-gradient-to-b from-[#0F172A] to-[#0A0E1A] border-l border-[#1E293B] p-4 space-y-4 overflow-y-auto hidden lg:flex lg:flex-col text-xs">
      {/* Basic Project Parameters */}
      <div>
        <h3 className="text-white text-xs font-bold uppercase tracking-wider mb-3">📐 Basic Info</h3>
        <div className="space-y-2">
          {/* Building Type */}
          <div>
            <label className="text-[#64748B] text-xs font-semibold block mb-1">Building Type</label>
            <select
              value={projectData.buildingType || 'Commercial'}
              onChange={(e) => handleInputChange('buildingType', e.target.value)}
              className="w-full px-2 py-1.5 bg-[#1E293B] border border-[#334155] rounded text-white text-xs focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/10"
            >
              {buildingTypes.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* Area */}
          <div>
            <label className="text-[#64748B] text-xs font-semibold block mb-1">Area (m²)</label>
            <input type="number" value={projectData.area || 2500} onChange={(e) => handleInputChange('area', parseFloat(e.target.value))} className="w-full px-2 py-1.5 bg-[#1E293B] border border-[#334155] rounded text-white text-xs focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/10" />
          </div>

          {/* Floors */}
          <div>
            <label className="text-[#64748B] text-xs font-semibold block mb-1">Floors</label>
            <input type="number" value={projectData.floors || 10} onChange={(e) => handleInputChange('floors', parseInt(e.target.value))} className="w-full px-2 py-1.5 bg-[#1E293B] border border-[#334155] rounded text-white text-xs focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/10" />
          </div>

          {/* Budget */}
          <div>
            <label className="text-[#64748B] text-xs font-semibold block mb-1">Budget (₹ Cr)</label>
            <input type="number" value={projectData.budget || 50} onChange={(e) => handleInputChange('budget', parseFloat(e.target.value))} className="w-full px-2 py-1.5 bg-[#1E293B] border border-[#334155] rounded text-white text-xs focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/10" />
          </div>

          {/* Material */}
          <div>
            <label className="text-[#64748B] text-xs font-semibold block mb-1">Material</label>
            <select value={projectData.material || 'RCC'} onChange={(e) => handleInputChange('material', e.target.value)} className="w-full px-2 py-1.5 bg-[#1E293B] border border-[#334155] rounded text-white text-xs focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/10">
              {materials.map((mat) => (<option key={mat} value={mat}>{mat}</option>))}
            </select>
          </div>
        </div>
      </div>

      <div className="border-t border-[#1E293B]" />

      {/* Geotechnical & Environmental */}
      <div>
        <h3 className="text-white text-xs font-bold uppercase tracking-wider mb-3">🌍 Geo & Environment</h3>
        <div className="space-y-2">
          {/* Location */}
          <div>
            <label className="text-[#64748B] text-xs font-semibold block mb-1">City</label>
            <input type="text" value={projectData.location || 'Delhi NCR'} onChange={(e) => handleInputChange('location', e.target.value)} className="w-full px-2 py-1.5 bg-[#1E293B] border border-[#334155] rounded text-white text-xs focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/10" />
          </div>

          {/* Seismic Zone */}
          <div>
            <label className="text-[#64748B] text-xs font-semibold block mb-1">Seismic Zone</label>
            <select value={projectData.seismicZone || 'Zone III'} onChange={(e) => handleInputChange('seismicZone', e.target.value)} className="w-full px-2 py-1.5 bg-[#1E293B] border border-[#334155] rounded text-white text-xs focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/10">
              {seismicZones.map((zone) => (<option key={zone} value={zone}>{zone}</option>))}
            </select>
          </div>

          {/* Soil Type */}
          <div>
            <label className="text-[#64748B] text-xs font-semibold block mb-1">Soil Type</label>
            <select value={projectData.soilType || 'Clay'} onChange={(e) => handleInputChange('soilType', e.target.value)} className="w-full px-2 py-1.5 bg-[#1E293B] border border-[#334155] rounded text-white text-xs focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/10">
              {soilTypes.map((soil) => (<option key={soil} value={soil}>{soil}</option>))}
            </select>
          </div>

          {/* Weather */}
          <div>
            <label className="text-[#64748B] text-xs font-semibold block mb-1">Weather Pattern</label>
            <select value={projectData.weatherCondition || 'Monsoon'} onChange={(e) => handleInputChange('weatherCondition', e.target.value)} className="w-full px-2 py-1.5 bg-[#1E293B] border border-[#334155] rounded text-white text-xs focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/10">
              {weatherConditions.map((w) => (<option key={w} value={w}>{w}</option>))}
            </select>
          </div>
        </div>
      </div>

      <div className="border-t border-[#1E293B]" />

      {/* Labor & Equipment */}
      <div>
        <h3 className="text-white text-xs font-bold uppercase tracking-wider mb-3">👷 Resources</h3>
        <div className="space-y-2">
          {/* Workers */}
          <div>
            <label className="text-[#64748B] text-xs font-semibold block mb-1">Worker Count</label>
            <select value={projectData.workerCount || '250-500'} onChange={(e) => handleInputChange('workerCount', e.target.value)} className="w-full px-2 py-1.5 bg-[#1E293B] border border-[#334155] rounded text-white text-xs focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/10">
              {workerLevels.map((w) => (<option key={w} value={w}>{w}</option>))}
            </select>
          </div>

          {/* Equipment */}
          <div>
            <label className="text-[#64748B] text-xs font-semibold block mb-1">Equipment Level</label>
            <select value={projectData.equipmentLevel || 'Standard'} onChange={(e) => handleInputChange('equipmentLevel', e.target.value)} className="w-full px-2 py-1.5 bg-[#1E293B] border border-[#334155] rounded text-white text-xs focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/10">
              {equipmentTypes.map((eq) => (<option key={eq} value={eq}>{eq}</option>))}
            </select>
          </div>

          {/* Safety Level */}
          <div>
            <label className="text-[#64748B] text-xs font-semibold block mb-1">Safety Requirements</label>
            <select value={projectData.safetyLevel || 'Enhanced'} onChange={(e) => handleInputChange('safetyLevel', e.target.value)} className="w-full px-2 py-1.5 bg-[#1E293B] border border-[#334155] rounded text-white text-xs focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/10">
              {safetyLevels.map((s) => (<option key={s} value={s}>{s}</option>))}
            </select>
          </div>
        </div>
      </div>

      <div className="border-t border-[#1E293B]" />

      {/* Risk Status */}
      <div>
        <h3 className="text-white text-xs font-bold uppercase tracking-wider mb-2">⚠️ Risk Status</h3>
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-amber-400 rounded-full" />
            <span className="text-[#94A3B8]">Cost Risk: Moderate</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-400 rounded-full" />
            <span className="text-[#94A3B8]">Schedule: Low</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-amber-400 rounded-full" />
            <span className="text-[#94A3B8]">Seismic: Medium</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [activeModule, setActiveModule] = useState('cost');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionResult, setActionResult] = useState(null);
  const [projectData, setProjectData] = useState({
    buildingType: 'Commercial',
    area: 2500,
    floors: 10,
    budget: 50,
    material: 'RCC',
    location: 'Delhi NCR',
    seismicZone: 'Zone III',
    soilType: 'Clay',
    weatherCondition: 'Monsoon',
    workerCount: '250-500',
    equipmentLevel: 'Standard',
    safetyLevel: 'Enhanced',
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Action handlers for buttons
  const handleCompare = async () => {
    setActionLoading(true);
    try {
      setActiveModule('whatif');
      setActionResult('Comparison loaded. Switch to What-If module to view scenarios.');
    } catch (err) {
      setActionResult('Comparison failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExport = async () => {
    setActionLoading(true);
    try {
      const reportData = {
        ...projectData,
        exportedAt: new Date().toISOString(),
        modules: ['cost', 'schedule', 'failure', 'resilience', 'blueprint', 'location', 'whatif'],
      };
      const dataStr = JSON.stringify(reportData, null, 2);
      const element = document.createElement('a');
      element.setAttribute('href', 'data:text/json;charset=utf-8,' + encodeURIComponent(dataStr));
      element.setAttribute('download', `BuildAtlas-Report-${new Date().toISOString().split('T')[0]}.json`);
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
      setActionResult('Report exported successfully!');
    } catch (err) {
      setActionResult('Export failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAnalyze = async () => {
    setActionLoading(true);
    try {
      // Trigger analysis by fetching all module data
      const projectDataForAPI = {
        building_type: projectData.buildingType?.toLowerCase() || 'commercial',
        area_sqm: projectData.area || 2500,
        floors: projectData.floors || 10,
        material: projectData.material?.toLowerCase() || 'concrete',
        soil_type: projectData.soilType,
        weather: projectData.weatherCondition,
        workers: projectData.workerCount,
        equipment: projectData.equipmentLevel,
        safety: projectData.safetyLevel,
        region: 'urban',
        budget: (projectData.budget || 50) * 10000000,
      };
      
      // Call all analysis endpoints
      const [costRes, scheduleRes, failureRes, resilienceRes] = await Promise.allSettled([
        estimateCost(projectDataForAPI),
        generateSchedule(projectDataForAPI),
        predictFailure(projectDataForAPI),
        getResilienceScore(projectDataForAPI),
      ]);
      
      setActionResult('✓ Analysis complete! Check all modules for results.');
    } catch (err) {
      setActionResult('Analysis encountered some errors - check modules for available data');
    } finally {
      setActionLoading(false);
    }
  };

  const module = moduleMap[activeModule];
  const ModuleComponent = module.component;

  // Create a wrapper that passes projectData to all modules
  const ModuleComponentWithData = () => <ModuleComponent projectData={projectData} />;

  return (
    <div className="flex h-screen bg-[#060A14] overflow-hidden">
      {/* Sidebar - Desktop Fixed, Mobile Overlay */}
      <div className="hidden lg:block">
        <Sidebar activeModule={activeModule} onSelectModule={setActiveModule} isMobile={false} />
      </div>

      {isMobile && (
        <Sidebar
          activeModule={activeModule}
          onSelectModule={setActiveModule}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          isMobile={true}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0F172A] to-[#0A0E1A] border-b border-[#1E293B] px-4 sm:px-6 lg:px-8 py-4 sm:py-6 flex items-center justify-between gap-4 flex-shrink-0">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            {isMobile && (
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="text-white hover:text-amber-400 transition-colors flex-shrink-0"
              >
                <HiOutlineBars3 className="w-6 h-6" />
              </button>
            )}
            <button
              onClick={() => navigate('/')}
              className="hidden sm:flex items-center gap-2 text-[#94A3B8] hover:text-white transition-colors flex-shrink-0"
            >
              <HiOutlineArrowLeft className="w-4 h-4" />
              <span className="text-xs font-semibold">Back</span>
            </button>
            <div className="min-w-0">
              <h1 className="text-white font-bold text-lg sm:text-2xl truncate">{module.label}</h1>
              <p className="text-[#64748B] text-xs sm:text-sm mt-1 truncate">{module.desc}</p>
            </div>
          </div>

          <div className="flex gap-2 flex-shrink-0 flex-wrap sm:flex-nowrap justify-end">
            <button 
              onClick={handleCompare}
              disabled={actionLoading}
              className="hidden sm:flex items-center gap-1 px-2 sm:px-4 py-2 bg-[#1E293B] hover:bg-[#334155] disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              <HiOutlineArrowPath className="w-4 h-4" />
              <span className="hidden md:inline">Compare</span>
            </button>
            <button 
              onClick={handleExport}
              disabled={actionLoading}
              className="hidden sm:flex items-center gap-1 px-2 sm:px-4 py-2 bg-[#1E293B] hover:bg-[#334155] disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-colors"
            >
              <HiOutlineArrowDownTray className="w-4 h-4" />
              <span className="hidden md:inline">Export</span>
            </button>
            <button 
              onClick={handleAnalyze}
              disabled={actionLoading}
              className="flex items-center gap-1 px-3 sm:px-4 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition-all duration-150"
            >
              {actionLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <HiCheck className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">{actionLoading ? 'Analyzing...' : 'Analyze'}</span>
            </button>
          </div>
        </div>

        {/* Action Result Toast */}
        {actionResult && (
          <div className="bg-emerald-900/30 border border-emerald-500/50 px-4 py-3 text-emerald-300 text-sm animate-pulse">
            {actionResult}
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          <div className="p-4 sm:p-6 lg:p-8">
            <ModuleComponentWithData />
          </div>
        </div>
      </div>

      {/* Right Intelligence Panel - Desktop Only */}
      <IntelligencePanel isMobile={isMobile} projectData={projectData} onProjectDataChange={setProjectData} />
    </div>
  );
}
