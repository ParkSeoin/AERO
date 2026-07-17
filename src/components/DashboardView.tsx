/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ProjectData } from '../types';
import { 
  ResponsiveContainer, PieChart, Pie, Cell, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from 'recharts';
import { Shield, AlertTriangle, CheckCircle, Clock, Database, TrendingUp, Settings } from 'lucide-react';

interface DashboardViewProps {
  projectData: ProjectData;
  onNavigate: (tab: string) => void;
}

export default function DashboardView({ projectData, onNavigate }: DashboardViewProps) {
  const { project, errors, actions, bom, fmea, psa } = projectData;

  // Calculations for dashboard KPIs
  const totalErrors = errors.length;
  const pendingErrors = errors.filter(e => e.status === 'PENDING').length;
  const resolvedErrors = errors.filter(e => e.status === 'RESOLVED').length;
  const integrityScore = Math.max(0, Math.min(100, Math.round(100 - (pendingErrors * 12))));

  const totalActions = actions.length;
  const completedActions = actions.filter(a => a.status === 'DONE').length;
  const completionRate = totalActions > 0 ? Math.round((completedActions / totalActions) * 100) : 100;

  // LCC Costs Mock Analysis
  const lccCostData = [
    { name: '수리 (Repair)', value: 45000000, color: '#F37321' }, // Hanwha Orange
    { name: '교환 (Exchange)', value: 28000000, color: '#0F172A' }, // Deep Navy
    { name: '국내회송 (Depot)', value: 18000000, color: '#475569' }, // Steel Grey
    { name: '현지정비 (Field)', value: 12000000, color: '#8B5CF6' }, // Field Purple
  ];

  // Error types distribution data
  const errorTypeData = [
    { name: '자료 누락 (Missing)', count: errors.filter(e => e.type === 'MISSING').length, color: '#EF4444' },
    { name: '소요량 불일치 (Qty)', count: errors.filter(e => e.type === 'DISCREPANCY').length, color: '#F37321' }, // Orange
    { name: '중복 기재 (Duplicate)', count: errors.filter(e => e.type === 'DUPLICATE').length, color: '#FBBF24' },
    { name: 'SMR 불일치 (SMR)', count: errors.filter(e => e.type === 'SMR_MISMATCH').length, color: '#8B5CF6' },
  ];

  const RADIAN = Math.PI / 180;
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="text-[10px] font-extrabold font-mono">
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-6" id="dashboard-view-container">
      {/* Upper Section: Project Information Banner */}
      <div className="bg-brand-navy border border-brand-orange/30 rounded-2xl p-6 text-white relative overflow-hidden shadow-xl" style={{ background: 'linear-gradient(135deg, #0A0F1D 0%, #121A2E 100%)' }}>
        <div className="absolute right-0 top-0 opacity-[0.04] translate-x-12 -translate-y-12 select-none pointer-events-none">
          <Shield size={250} className="text-white" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-1 bg-brand-orange/20 text-brand-orange border border-brand-orange/30 rounded-md text-xs font-bold tracking-wider uppercase font-display">
                {project.systemType}
              </span>
              <span className="text-xs text-slate-400 font-mono">CODE: {project.code}</span>
            </div>
            <h1 className="text-2xl font-black mt-2 text-slate-100 font-display">{project.name}</h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              본 지능형 지원 도구는 무기체계 수명주기비용(LCC) 절감과 높은 가동률 보장을 달성하기 위해, BOM·FMEA·PSA 등 연계 데이터 군수정합성을 실시간 통합 검증하고 신속한 설계변경 여파 분석을 수행합니다.
            </p>
          </div>
          <div className="flex items-center gap-2.5 bg-brand-navy-light/80 border border-slate-800 rounded-xl p-3.5 self-start md:self-auto">
            <Clock size={16} className="text-brand-orange" />
            <div className="text-xs">
              <div className="text-slate-400 font-medium">최종 데이터 갱신</div>
              <div className="font-extrabold text-slate-200 font-mono mt-0.5">{project.updatedAt} ({project.version})</div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: KPIs Card Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="kpi-cards-grid">
        {/* KPI 1: Integrity Score */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-1.5">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">자료 정합성 신뢰도</span>
            <div className="flex items-baseline gap-2">
              <span className={`text-3xl font-black font-display ${integrityScore >= 90 ? 'text-emerald-600' : integrityScore >= 75 ? 'text-amber-500' : 'text-rose-500'}`}>
                {integrityScore}%
              </span>
              <span className="text-xs text-slate-400 font-medium">무결성 지수</span>
            </div>
            <button 
              onClick={() => onNavigate('integrity')}
              className="text-xs text-brand-orange hover:text-brand-orange-hover hover:underline font-extrabold flex items-center gap-1 cursor-pointer"
            >
              오류 내역 바로가기 →
            </button>
          </div>
          <div className={`p-3 rounded-2xl ${integrityScore >= 90 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-500'}`}>
            <CheckCircle size={26} className="stroke-[2.5]" />
          </div>
        </div>

        {/* KPI 2: Pending Integrity Errors */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-1.5">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">미결 검증 오류</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900 font-display">{pendingErrors}</span>
              <span className="text-xs text-slate-500">건 미해결 / 전체 {totalErrors}건</span>
            </div>
            <div className="text-xs text-slate-400 font-medium">
              조치율 {Math.round((resolvedErrors / (totalErrors || 1)) * 100)}% 완료됨
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-rose-50 text-rose-500">
            <AlertTriangle size={26} className="stroke-[2.5]" />
          </div>
        </div>

        {/* KPI 3: Action Tracker Completion */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-1.5">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">후속 조치 완료율</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900 font-display">{completionRate}%</span>
              <span className="text-xs text-slate-400">이행 완료</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
              <div className="bg-brand-orange h-full rounded-full transition-all duration-500" style={{ width: `${completionRate}%` }}></div>
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-orange-50 text-brand-orange">
            <TrendingUp size={26} className="stroke-[2.5]" />
          </div>
        </div>

        {/* KPI 4: Dataset Coverage */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-1.5">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider block">IPS 자료 등재 수</span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-900 font-display">
                {bom.length + fmea.length + psa.length}
              </span>
              <span className="text-xs text-slate-400">데이터 행</span>
            </div>
            <div className="text-xs text-slate-400 font-medium font-mono">
              BOM {bom.length} | FMEA {fmea.length} | PSA {psa.length}
            </div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-100 text-slate-700">
            <Database size={26} className="stroke-[2]" />
          </div>
        </div>
      </div>

      {/* Grid: Charts & Analytical insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6" id="charts-analysis-grid">
        {/* Card: LCC Breakdown Chart */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h3 className="font-bold text-slate-800 text-xs sm:text-sm flex items-center gap-2">
              <Settings className="text-brand-orange" size={16} />
              수명주기비용(LCC) 항목별 시뮬레이션 분포
            </h3>
            <span className="text-[11px] font-bold text-slate-400">정책: 국내외회송 병행</span>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="w-full sm:w-1/2 h-56 flex justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={lccCostData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomizedLabel}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {lccCostData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${(Number(value) / 10000).toLocaleString()} 만원`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full sm:w-1/2 space-y-3">
              {lccCostData.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-600 font-bold">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }}></span>
                    {item.name}
                  </div>
                  <div className="text-xs font-bold text-slate-800 font-mono">
                    {(item.value / 10000).toLocaleString()} 만원
                  </div>
                </div>
              ))}
              <div className="pt-2 flex justify-between items-center text-xs font-extrabold text-slate-900 border-t border-slate-200">
                <span>총 시뮬레이션 비용 (30년)</span>
                <span className="font-mono text-brand-orange">{(103000000 / 10000).toLocaleString()} 만원</span>
              </div>
            </div>
          </div>
        </div>

        {/* Card: Error Types distribution chart */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <h3 className="font-bold text-slate-800 text-xs sm:text-sm flex items-center gap-2">
              <AlertTriangle className="text-rose-500" size={16} />
              검출 정합성 오류 유형 분포 현황
            </h3>
            <span className="text-[11px] text-slate-400 font-bold">실시간 AI 검증 결과</span>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={errorTypeData}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {errorTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Lower Section: Core Action Tracking Items */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs" id="dashboard-recent-actions">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
          <div>
            <h3 className="font-bold text-slate-800 text-xs sm:text-sm">실시간 설계변경 영향 조치 과제</h3>
            <p className="text-slate-400 text-[11px] mt-0.5">BOM 형상 변경에 따른 데이터 및 기술교범 후속 보완 현황</p>
          </div>
          <button 
            onClick={() => onNavigate('impact')}
            className="text-xs font-bold text-brand-orange border border-brand-orange/30 hover:bg-orange-50 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            전체 과제 추적 관리
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 font-bold bg-slate-50">
                <th className="p-3">과제명</th>
                <th className="p-3">관련부품</th>
                <th className="p-3">IPS 요소</th>
                <th className="p-3">담당자</th>
                <th className="p-3">기한</th>
                <th className="p-3">상태</th>
              </tr>
            </thead>
            <tbody>
              {actions.slice(0, 4).map((act, index) => (
                <tr key={index} className="border-b border-slate-100 hover:bg-slate-50/50 text-xs text-slate-700">
                  <td className="p-3 font-bold text-slate-800">{act.title}</td>
                  <td className="p-3 font-mono text-slate-500 font-semibold">{act.targetPartNo}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase font-mono">
                      {act.category}
                    </span>
                  </td>
                  <td className="p-3 text-slate-600 font-semibold">{act.assignee}</td>
                  <td className="p-3 text-slate-500 font-mono font-medium">{act.dueDate}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      act.status === 'DONE' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                      act.status === 'IN_PROGRESS' ? 'bg-orange-50 text-brand-orange border border-brand-orange/20' :
                      'bg-amber-50 text-amber-600 border border-amber-200'
                    }`}>
                      {act.status === 'DONE' ? '완료' : act.status === 'IN_PROGRESS' ? '조치중' : '대기'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
