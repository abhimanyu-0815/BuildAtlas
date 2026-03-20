import React, { useState } from 'react';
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
  HiOutlineArrowDownUp,
  HiCheck,
} from 'react-icons/hi2';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const modules = [
  {
    id: 'cost',
    label: 'Cost Estimation',
    icon: HiOutlineCurrencyDollar,
    category: 'Analysis',
  },
  {
    id: 'schedule',
    label: 'Schedule Planning',
    icon: HiOutlineCalendar,
    category: 'Analysis',
  },
  {
    id: 'failure',
    label: 'Failure Risk',
    icon: HiOutlineExclamationTriangle,
    category: 'Analysis',
  },
  {
    id: 'resilience',
    label: 'Resilience Score',
    icon: HiOutlineShieldCheck,
    category: 'Analysis',
  },
  {
    id: 'blueprint',
    label: 'Blueprint Generator',
    icon: HiOutlineSquare3Stack3D,
    category: 'Design',
  },
  {
    id: 'location',
    label: 'Location Intelligence',
    icon: HiOutlineMapPin,
    category: 'Design',
  },
  {
    id: 'whatif',
    label: 'What-If Comparison',
    icon: HiOutlineArrowsRightLeft,
    category: 'Tools',
  },
  {
    id: 'copilot',
    label: 'AI Copilot',
    icon: HiOutlineChatBubbleLeftRight,
    category: 'Tools',
  },
];

function Sidebar({ activeModule, onSelectModule }) {
  const categories = ['Analysis', 'Design', 'Tools'];

  return (
    <div className="w-64 bg-[#0F172A] border-r border-[#1E293B] flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-[#1E293B]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-lg">BA</div>
          <div>
            <h1 className="font-bold text-white text-sm">BuildAtlas</h1>
            <p className="text-[#64748B] text-xs">Intelligence Platform</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-6 space-y-8">
        {categories.map(category => (
          <div key={category}>
            <h3 className="text-[#94A3B8] text-xs font-bold uppercase tracking-wider px-3 mb-3">{category}</h3>
            <div className="space-y-1">
              {modules
                .filter(m => m.category === category)
                .map(module => {
                  const Icon = module.icon;
                  const isActive = activeModule === module.id;
                  return (
                    <button
                      key={module.id}
                      onClick={() => onSelectModule(module.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                        isActive
                          ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-cyan-400 border border-cyan-500/30'
                          : 'text-[#CBD5E1] hover:bg-[#1E293B] hover:text-white'
                      }`}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      <span className="text-sm font-medium">{module.label}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-[#1E293B]">
        <button className="w-full px-3 py-2 bg-[#1E293B] hover:bg-[#334155] rounded-lg text-[#CBD5E1] text-sm font-medium transition-colors">
          Settings
        </button>
      </div>
    </div>
  );
}

function CostEstimator() {
  const costData = [
    { name: 'Materials', value: 2400000, percentage: 48 },
    { name: 'Labor', value: 1200000, percentage: 24 },
    { name: 'Equipment', value: 800000, percentage: 16 },
    { name: 'Permits', value: 300000, percentage: 6 },
    { name: 'Contingency', value: 300000, percentage: 6 },
  ];

  const totalCost = costData.reduce((sum, item) => sum + item.value, 0);
  const budget = 5500000;
  const variance = budget - totalCost;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Estimated Cost</p>
          <p className="text-3xl font-bold text-white">₹{(totalCost / 10000000).toFixed(1)}Cr</p>
          <p className="text-[#64748B] text-xs mt-2">Based on project parameters</p>
        </div>
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Budget</p>
          <p className="text-3xl font-bold text-white">₹{(budget / 10000000).toFixed(1)}Cr</p>
          <p className="text-[#64748B] text-xs mt-2">Allocated budget</p>
        </div>
        <div className={`rounded-xl p-4 border ${variance >= 0 ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Variance</p>
          <p className={`text-3xl font-bold ${variance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {variance >= 0 ? '+' : ''}₹{(variance / 10000000).toFixed(1)}Cr
          </p>
          <p className="text-[#64748B] text-xs mt-2">{variance >= 0 ? 'Under budget' : 'Over budget'}</p>
        </div>
      </div>

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
        <h3 className="text-white font-bold text-lg mb-4">Cost Breakdown</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={costData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
            <XAxis dataKey="name" stroke="#64748B" />
            <YAxis stroke="#64748B" />
            <Tooltip
              contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}
              labelStyle={{ color: '#F1F5F9' }}
              formatter={(value) => `₹${(value / 1000000).toFixed(1)}M`}
            />
            <Bar dataKey="value" fill="#06B6D4" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
        <h3 className="text-white font-bold text-lg mb-4">Cost Items</h3>
        <div className="space-y-3">
          {costData.map((item) => (
            <div key={item.name} className="flex items-center justify-between p-3 bg-[#1E293B] rounded-lg">
              <div className="flex-1">
                <p className="text-white font-medium text-sm">{item.name}</p>
                <div className="w-full bg-[#0F172A] rounded-full h-2 mt-1">
                  <div
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 h-2 rounded-full"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
              <div className="text-right ml-4">
                <p className="text-white font-bold text-sm">₹{(item.value / 10000000).toFixed(2)}Cr</p>
                <p className="text-[#64748B] text-xs">{item.percentage}%</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ScheduleGenerator() {
  const scheduleData = [
    { phase: 'Foundation', duration: 8, start: 0, completion: 15 },
    { phase: 'Structure', duration: 16, start: 8, completion: 45 },
    { phase: 'MEP', duration: 12, start: 20, completion: 65 },
    { phase: 'Finishing', duration: 10, start: 30, completion: 85 },
    { phase: 'Handover', duration: 5, start: 40, completion: 100 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Total Duration</p>
          <p className="text-3xl font-bold text-white">45 Months</p>
          <p className="text-[#64748B] text-xs mt-2">Estimated timeline</p>
        </div>
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Critical Path</p>
          <p className="text-3xl font-bold text-white">42M</p>
          <p className="text-[#64748B] text-xs mt-2">Minimum duration</p>
        </div>
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Slack Time</p>
          <p className="text-3xl font-bold text-amber-400">3M</p>
          <p className="text-[#64748B] text-xs mt-2">Float available</p>
        </div>
        <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Progress</p>
          <p className="text-3xl font-bold text-cyan-400">0%</p>
          <p className="text-[#64748B] text-xs mt-2">Project status</p>
        </div>
      </div>

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
        <h3 className="text-white font-bold text-lg mb-4">Project Timeline</h3>
        <div className="space-y-4">
          {scheduleData.map((phase) => (
            <div key={phase.phase}>
              <div className="flex items-center justify-between mb-2">
                <p className="text-white font-medium text-sm">{phase.phase}</p>
                <p className="text-[#64748B] text-xs">{phase.duration} months</p>
              </div>
              <div className="w-full bg-[#1E293B] rounded-full h-3">
                <div
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 h-3 rounded-full"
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

function FailurePredictor() {
  const risks = [
    { name: 'Structural Failure', probability: 2.3, severity: 9.5, color: 'red' },
    { name: 'Cost Overrun', probability: 35.2, severity: 7.2, color: 'amber' },
    { name: 'Schedule Delay', probability: 42.1, severity: 6.8, color: 'amber' },
    { name: 'Quality Issues', probability: 18.5, severity: 5.1, color: 'amber' },
    { name: 'Safety Incidents', probability: 8.2, severity: 8.9, color: 'red' },
    { name: 'Environmental Issues', probability: 5.1, severity: 4.2, color: 'yellow' },
  ];

  const overallRisk = (risks.reduce((sum, r) => sum + (r.probability * r.severity), 0) / risks.length / 100).toFixed(1);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-red-500/20 to-red-600/10 border border-red-500/30 rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Overall Risk</p>
          <p className="text-4xl font-bold text-red-400">{overallRisk}</p>
          <p className="text-[#64748B] text-xs mt-2">Risk score (0-10)</p>
        </div>
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">High Risk Items</p>
          <p className="text-3xl font-bold text-white">2</p>
          <p className="text-[#64748B] text-xs mt-2">Require attention</p>
        </div>
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Medium Risk</p>
          <p className="text-3xl font-bold text-white">3</p>
          <p className="text-[#64748B] text-xs mt-2">Monitor closely</p>
        </div>
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Low Risk</p>
          <p className="text-3xl font-bold text-white">1</p>
          <p className="text-[#64748B] text-xs mt-2">Well managed</p>
        </div>
      </div>

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
        <h3 className="text-white font-bold text-lg mb-4">Risk Factors</h3>
        <div className="space-y-3">
          {risks.map((risk) => {
            const riskScore = (risk.probability * risk.severity) / 100;
            let bgColor = 'bg-green-500/10 border-green-500/30';
            let textColor = 'text-green-400';
            if (risk.color === 'red') {
              bgColor = 'bg-red-500/10 border-red-500/30';
              textColor = 'text-red-400';
            } else if (risk.color === 'amber') {
              bgColor = 'bg-amber-500/10 border-amber-500/30';
              textColor = 'text-amber-400';
            }

            return (
              <div key={risk.name} className={`${bgColor} border rounded-lg p-4`}>
                <div className="flex items-start justify-between mb-2">
                  <p className="text-white font-medium text-sm">{risk.name}</p>
                  <span className={`${textColor} font-bold text-sm`}>{riskScore.toFixed(1)}</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="text-[#64748B] mb-1">Probability</p>
                    <p className="text-white font-semibold">{risk.probability.toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-[#64748B] mb-1">Severity</p>
                    <p className="text-white font-semibold">{risk.severity.toFixed(1)}/10</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ResilienceScore() {
  const scores = [
    { category: 'Flood Resistance', value: 7.2 },
    { category: 'Earthquake Resistance', value: 8.4 },
    { category: 'Fire Safety', value: 9.1 },
    { category: 'Heat Wave Mitigation', value: 6.8 },
    { category: 'Wind Resistance', value: 7.9 },
    { category: 'Structural Redundancy', value: 8.3 },
  ];

  const overall = (scores.reduce((sum, s) => sum + s.value, 0) / scores.length).toFixed(1);
  const grade = overall >= 8.5 ? 'A+' : overall >= 8 ? 'A' : overall >= 7 ? 'B' : overall >= 6 ? 'C' : 'D';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-500/20 to-green-600/10 border border-green-500/30 rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Resilience Score</p>
          <p className="text-3xl font-bold text-green-400">{overall}</p>
          <p className="text-[#64748B] text-xs mt-2">Out of 10</p>
        </div>
        <div className="bg-gradient-to-br from-cyan-500/20 to-blue-600/10 border border-cyan-500/30 rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Grade</p>
          <p className="text-4xl font-bold text-cyan-400">{grade}</p>
          <p className="text-[#64748B] text-xs mt-2">Performance rating</p>
        </div>
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Recommendation</p>
          <p className="text-white font-semibold text-sm mt-2">Good resilience. Minor improvements recommended.</p>
        </div>
      </div>

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
        <h3 className="text-white font-bold text-lg mb-4">Resilience Dimensions</h3>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={scores} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <PolarGrid stroke="#1E293B" />
            <PolarAngleAxis dataKey="category" stroke="#64748B" />
            <PolarRadiusAxis stroke="#64748B" />
            <Radar name="Score" dataKey="value" stroke="#06B6D4" fill="#06B6D4" fillOpacity={0.3} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
        <h3 className="text-white font-bold text-lg mb-4">Category Scores</h3>
        <div className="space-y-3">
          {scores.map((item) => (
            <div key={item.category} className="flex items-center justify-between p-3 bg-[#1E293B] rounded-lg">
              <p className="text-white text-sm font-medium">{item.category}</p>
              <div className="flex items-center gap-3">
                <div className="w-24 bg-[#0F172A] rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-green-500 to-cyan-500 h-2 rounded-full"
                    style={{ width: `${(item.value / 10) * 100}%` }}
                  />
                </div>
                <p className="text-white font-bold text-sm w-8">{item.value.toFixed(1)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BlueprintGenerator() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Generated Blueprints</p>
          <p className="text-3xl font-bold text-white">847</p>
          <p className="text-[#64748B] text-xs mt-2">Available variations</p>
        </div>
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Selected Design</p>
          <p className="text-xl font-bold text-cyan-400">Variant #245</p>
          <p className="text-[#64748B] text-xs mt-2">Active blueprint</p>
        </div>
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Optimization</p>
          <p className="text-2xl font-bold text-green-400">94%</p>
          <p className="text-[#64748B] text-xs mt-2">Space efficiency</p>
        </div>
      </div>

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-8">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-48 h-48 bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border-2 border-dashed border-cyan-500/30 rounded-xl flex items-center justify-center mb-4">
              <div className="text-center">
                <svg className="w-24 h-24 text-cyan-500/50 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-[#64748B] text-sm">Blueprint Preview</p>
              </div>
            </div>
            <p className="text-white font-semibold text-sm mb-4">Commercial Complex - Floor 5</p>
            <button className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-white text-sm font-semibold hover:shadow-lg hover:shadow-cyan-500/20 transition-all duration-150">
              View Full Blueprint
            </button>
          </div>
        </div>
      </div>

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
        <h3 className="text-white font-bold text-lg mb-4">Generation Parameters</h3>
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Floor Area', value: '2,500 m²' },
            { label: 'Number of Units', value: '12' },
            { label: 'Common Area %', value: '28%' },
            { label: 'Parking Ratio', value: '1:2.5' },
          ].map((param) => (
            <div key={param.label} className="p-3 bg-[#1E293B] rounded-lg">
              <p className="text-[#64748B] text-xs font-semibold uppercase tracking-wider mb-1">{param.label}</p>
              <p className="text-white font-bold text-sm">{param.value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LocationIntelligence() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Seismic Zone</p>
          <p className="text-2xl font-bold text-white">III</p>
          <p className="text-[#64748B] text-xs mt-2">Moderate hazard</p>
        </div>
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Flood Risk</p>
          <p className="text-2xl font-bold text-amber-400">Medium</p>
          <p className="text-[#64748B] text-xs mt-2">10-year return period</p>
        </div>
        <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Distance to Fault</p>
          <p className="text-2xl font-bold text-white">42 km</p>
          <p className="text-[#64748B] text-xs mt-2">From nearest fault</p>
        </div>
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
          <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">Soil Quality</p>
          <p className="text-2xl font-bold text-green-400">Good</p>
          <p className="text-[#64748B] text-xs mt-2">Suitable for construction</p>
        </div>
      </div>

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-8">
        <div className="flex items-center justify-center h-80">
          <div className="text-center">
            <svg className="w-24 h-24 text-cyan-500/50 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 003 16.382V5.618a1 1 0 011.553-.894L9 7m0 0l6.553-3.276A1 1 0 0117 5.618v10.764a1 1 0 01-1.447.894L9 13m0 0l6.553-3.276A1 1 0 0117 5.618v10.764a1 1 0 01-1.447.894L9 13m6-3.276V16.38a1 1 0 001.447.894l5.447-2.724A1 1 0 0023 16.382V5.618a1 1 0 00-1.553-.894L15 9" />
            </svg>
            <p className="text-white font-semibold mb-4">Interactive Location Map</p>
            <p className="text-[#64748B] text-sm mb-4">28°36'52.2"N 77°13'47.5"E</p>
            <button className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-white text-sm font-semibold hover:shadow-lg hover:shadow-cyan-500/20 transition-all duration-150">
              Open Map
            </button>
          </div>
        </div>
      </div>

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
        <h3 className="text-white font-bold text-lg mb-4">Nearby Infrastructure</h3>
        <div className="space-y-2">
          {[
            { name: 'Metro Station', distance: '1.2 km', type: 'Transport' },
            { name: 'Water Supply Plant', distance: '2.1 km', type: 'Utilities' },
            { name: 'Hospital', distance: '1.8 km', type: 'Healthcare' },
            { name: 'Fire Station', distance: '2.5 km', type: 'Emergency' },
          ].map((item) => (
            <div key={item.name} className="flex items-center justify-between p-3 bg-[#1E293B] rounded-lg">
              <div>
                <p className="text-white text-sm font-medium">{item.name}</p>
                <p className="text-[#64748B] text-xs">{item.type}</p>
              </div>
              <p className="text-cyan-400 font-semibold text-sm">{item.distance}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WhatIfComparison() {
  const scenarios = [
    {
      name: 'Baseline',
      cost: 5000000,
      duration: 45,
      risk: 4.2,
      resilience: 7.8,
    },
    {
      name: 'Cost-Optimized',
      cost: 4200000,
      duration: 48,
      risk: 5.1,
      resilience: 7.2,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Cost Difference', value: '-₹80L', color: 'green' },
          { label: 'Duration Impact', value: '+3M', color: 'amber' },
          { label: 'Risk Change', value: '+0.9', color: 'red' },
          { label: 'Resilience Impact', value: '-0.6', color: 'red' },
        ].map((item) => {
          const colorMap = {
            green: 'bg-green-500/10 border-green-500/30 text-green-400',
            amber: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
            red: 'bg-red-500/10 border-red-500/30 text-red-400',
          };
          return (
            <div key={item.label} className={`${colorMap[item.color]} border rounded-xl p-4`}>
              <p className="text-[#94A3B8] text-xs font-semibold uppercase tracking-wider mb-2">{item.label}</p>
              <p className="text-2xl font-bold">{item.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {scenarios.map((scenario) => (
          <div key={scenario.name} className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
            <h3 className="text-white font-bold text-lg mb-4">{scenario.name}</h3>
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[#64748B] text-xs font-semibold uppercase tracking-wider">Cost</p>
                  <p className="text-white font-bold">₹{(scenario.cost / 10000000).toFixed(1)}Cr</p>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[#64748B] text-xs font-semibold uppercase tracking-wider">Duration</p>
                  <p className="text-white font-bold">{scenario.duration}M</p>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[#64748B] text-xs font-semibold uppercase tracking-wider">Risk Score</p>
                  <p className={`font-bold ${scenario.risk > 4.5 ? 'text-red-400' : 'text-green-400'}`}>{scenario.risk}</p>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[#64748B] text-xs font-semibold uppercase tracking-wider">Resilience</p>
                  <p className="text-cyan-400 font-bold">{scenario.resilience}</p>
                </div>
              </div>
            </div>
            <button className="w-full mt-6 px-3 py-2 bg-[#1E293B] hover:bg-[#334155] rounded-lg text-white text-sm font-semibold transition-colors">
              Select Scenario
            </button>
          </div>
        ))}
      </div>

      <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
        <h3 className="text-white font-bold text-lg mb-4">Comparison Chart</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={scenarios}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
            <XAxis dataKey="name" stroke="#64748B" />
            <YAxis stroke="#64748B" />
            <Tooltip
              contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155' }}
              labelStyle={{ color: '#F1F5F9' }}
            />
            <Legend />
            <Line type="monotone" dataKey="cost" stroke="#06B6D4" name="Cost (Cr)" />
            <Line type="monotone" dataKey="duration" stroke="#06B6D4" name="Duration (M)" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function AICopilot() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'assistant',
      text: 'Hello! I\'m your BuildAtlas AI Copilot. I can help you optimize your construction project across cost, schedule, risk, and resilience dimensions. What would you like to analyze?',
    },
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (input.trim()) {
      setMessages([
        ...messages,
        { id: messages.length + 1, type: 'user', text: input },
        {
          id: messages.length + 2,
          type: 'assistant',
          text: 'I\'ve analyzed your question. Based on current project parameters, I recommend focusing on schedule optimization to reduce overall project duration by 8-12%.',
        },
      ]);
      setInput('');
    }
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="bg-[#0F172A] border border-[#1E293B] rounded-xl p-6">
        <h3 className="text-white font-bold text-lg">Project Assistant</h3>
        <p className="text-[#64748B] text-sm mt-1">AI-powered recommendations and analysis</p>
      </div>

      <div className="flex-1 bg-[#0F172A] border border-[#1E293B] rounded-xl p-6 overflow-y-auto">
        <div className="space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  msg.type === 'user'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                    : 'bg-[#1E293B] text-[#E2E8F0]'
                }`}
              >
                <p className="text-sm">{msg.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask me anything about your project..."
          className="flex-1 px-4 py-3 bg-[#1E293B] border border-[#334155] rounded-lg text-white placeholder-[#64748B] focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20 transition-all duration-150"
        />
        <button
          onClick={handleSend}
          className="px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-white font-semibold hover:shadow-lg hover:shadow-cyan-500/20 transition-all duration-150"
        >
          Send
        </button>
      </div>
    </div>
  );
}

const moduleComponents = {
  cost: CostEstimator,
  schedule: ScheduleGenerator,
  failure: FailurePredictor,
  resilience: ResilienceScore,
  blueprint: BlueprintGenerator,
  location: LocationIntelligence,
  whatif: WhatIfComparison,
  copilot: AICopilot,
};

function Header({ activeModule, onExport, onAnalyze }) {
  const module = modules.find(m => m.id === activeModule);
  return (
    <div className="h-20 bg-[#0F172A] border-b border-[#1E293B] px-8 flex items-center justify-between">
      <div>
        <h1 className="text-white font-bold text-2xl">{module?.label}</h1>
        <p className="text-[#64748B] text-sm mt-1">Comprehensive analysis and insights</p>
      </div>
      <div className="flex gap-3">
        <button className="flex items-center gap-2 px-4 py-2 bg-[#1E293B] hover:bg-[#334155] rounded-lg text-[#CBD5E1] font-medium transition-colors text-sm">
          <HiOutlineLightBulb className="w-4 h-4" />
          Insights
        </button>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#1E293B] hover:bg-[#334155] rounded-lg text-[#CBD5E1] font-medium transition-colors text-sm">
          <HiOutlineArrowDownTray className="w-4 h-4" />
          Export
        </button>
        <button className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg text-white font-medium hover:shadow-lg hover:shadow-cyan-500/20 transition-all duration-150 text-sm">
          <HiCheck className="w-4 h-4" />
          Analyze
        </button>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [activeModule, setActiveModule] = useState('cost');
  const ModuleComponent = moduleComponents[activeModule];

  return (
    <div className="flex h-screen bg-[#060A14]">
      <Sidebar activeModule={activeModule} onSelectModule={setActiveModule} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header activeModule={activeModule} />
        <div className="flex-1 overflow-auto p-8">
          <ModuleComponent />
        </div>
      </div>
    </div>
  );
}
