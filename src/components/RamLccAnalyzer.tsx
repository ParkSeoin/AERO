/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { ProjectData, FmeaItem } from '../types';
import { 
  ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from 'recharts';
import { 
  Sliders, ShieldAlert, Sparkles, Loader2, DollarSign, Activity, Percent, Calculator, BookOpen 
} from 'lucide-react';

interface RamLccAnalyzerProps {
  projectData: ProjectData;
  onUpdateProjectData: (data: ProjectData) => void;
}

export default function RamLccAnalyzer({ projectData, onUpdateProjectData }: RamLccAnalyzerProps) {
  const { project, fmea, psa } = projectData;

  // 1. RAM Calculation Sliders
  const [mtbf, setMtbf] = useState<number>(1200); // hours
  const [mttr, setMttr] = useState<number>(4); // hours
  const [mldt, setMldt] = useState<number>(48); // Logistics delay hours

  // Calculate System Availability: A = MTBF / (MTBF + MTTR + MLDT)
  const availability = useMemo(() => {
    if (mtbf <= 0) return 0;
    const val = (mtbf / (mtbf + mttr + mldt)) * 100;
    return Math.round(val * 1000) / 1000; // 3 decimal places
  }, [mtbf, mttr, mldt]);

  // Derived failure rate (per million hours)
  const failureRatePerMillion = useMemo(() => {
    if (mtbf <= 0) return 0;
    return Math.round((1000000 / mtbf) * 10) / 10;
  }, [mtbf]);

  // 2. Poisson Spare Parts Forecast
  const [forecastQty, setForecastQty] = useState<number>(6);
  const [operatingHours, setOperatingHours] = useState<number>(800);
  const [leadTimeMonths, setLeadTimeMonths] = useState<number>(6);
  const [confidenceLevel, setConfidenceLevel] = useState<number>(0.90); // 90% or 95%

  // Real Poisson Spare Parts Calculation:
  // lambda = 1 / MTBF
  // Expected failures (mu) = Qty * (Hours * (LeadTimeMonths / 12)) * lambda
  const recommendedSpares = useMemo(() => {
    if (mtbf <= 0 || forecastQty <= 0) return 0;
    const lambda = 1 / mtbf;
    const durationYears = leadTimeMonths / 12;
    const totalOperatingTime = forecastQty * operatingHours * durationYears;
    const mu = totalOperatingTime * lambda; // expected failures (mean of Poisson)

    // Calculate cumulative Poisson sum: sum_{k=0}^{S} (e^-mu * mu^k) / k! >= confidence
    let spares = 0;
    let sum = 0;
    const expTerm = Math.exp(-mu);
    
    // Safety guard against high values
    if (mu > 100) {
      // Normal approximation: S = mu + Z * sqrt(mu)
      const z = confidenceLevel === 0.95 ? 1.645 : 1.282;
      return Math.ceil(mu + z * Math.sqrt(mu));
    }

    let term = expTerm; // k = 0 term
    sum += term;
    
    while (sum < confidenceLevel && spares < 50) {
      spares++;
      term = (term * mu) / spares;
      sum += term;
    }

    return spares;
  }, [mtbf, forecastQty, operatingHours, leadTimeMonths, confidenceLevel]);

  // 3. Sensitivity Analysis Dataset
  const sensitivityData = useMemo(() => {
    // Generate a line curve for Availability vs MTBF (varying from 200 to 4000 hours)
    const points = [];
    for (let currentMtbf = 200; currentMtbf <= 4000; currentMtbf += 200) {
      const avail = (currentMtbf / (currentMtbf + mttr + mldt)) * 100;
      points.push({
        MTBF: currentMtbf,
        '가동률(Availability)': Math.round(avail * 100) / 100,
      });
    }
    return points;
  }, [mttr, mldt]);

  // 4. LCC Simulation based on repair/exchange factor sliders
  const [partUnitCost, setPartUnitCost] = useState<number>(1200000); // 1.2 Million KRW (인젝터 단가)
  const [repairLaborCost, setRepairLaborCost] = useState<number>(150000); // hourly rate

  const lccSimulations = useMemo(() => {
    // Compare Local Field Repair vs Exchange Depot vs Outsource
    // Over a 20-year system lifecycle assuming 10 failures
    const failuresOverLifecycle = 15;
    
    return [
      {
        policy: '야전 정비정책 (Field)',
        자재비: failuresOverLifecycle * 0.1 * partUnitCost, // only 10% components swapped, others repaired
        정비인건비: failuresOverLifecycle * mttr * repairLaborCost,
        물류비용: failuresOverLifecycle * 50000,
        총LCC: Math.round((failuresOverLifecycle * 0.1 * partUnitCost) + (failuresOverLifecycle * mttr * repairLaborCost) + (failuresOverLifecycle * 50000)),
      },
      {
        policy: '창수송 교체정책 (Exchange)',
        자재비: failuresOverLifecycle * partUnitCost, // 100% replacement
        정비인건비: failuresOverLifecycle * 0.5 * repairLaborCost, // fast swap (30 mins)
        물류비용: failuresOverLifecycle * 150000,
        총LCC: Math.round((failuresOverLifecycle * partUnitCost) + (failuresOverLifecycle * 0.5 * repairLaborCost) + (failuresOverLifecycle * 150000)),
      },
      {
        policy: '창정비 회송정책 (Depot Repair)',
        자재비: failuresOverLifecycle * 0.3 * partUnitCost, // some swap, heavy rebuild
        정비인건비: failuresOverLifecycle * 12 * repairLaborCost, // heavy depot hours (12h)
        물류비용: failuresOverLifecycle * 300000, // depot shipping
        총LCC: Math.round((failuresOverLifecycle * 0.3 * partUnitCost) + (failuresOverLifecycle * 12 * repairLaborCost) + (failuresOverLifecycle * 300000)),
      },
    ];
  }, [partUnitCost, mttr, repairLaborCost]);

  // 5. Intelligent FMEA assistant
  const [selectedPartFmea, setSelectedPartFmea] = useState<FmeaItem | null>(fmea[0] || null);
  const [aiFmeaLoading, setAiFmeaLoading] = useState<boolean>(false);
  const [aiFmeaSuggestions, setAiFmeaSuggestions] = useState<any[] | null>(null);

  const handleGenerateAiFmea = async () => {
    if (!selectedPartFmea) return;
    setAiFmeaLoading(true);
    setAiFmeaSuggestions(null);
    try {
      const response = await fetch('/api/gemini/fmea-suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partNo: selectedPartFmea.partNo,
          partName: selectedPartFmea.partName,
          category: 'Mechanical System',
        }),
      });
      const data = await response.json();
      if (data.success && Array.isArray(data.suggestions)) {
        setAiFmeaSuggestions(data.suggestions);
      } else {
        alert('AI 고장모드 도출에 실패했습니다. 다시 시도해 주십시오.');
      }
    } catch (err: any) {
      alert(`서버 통신 오류: ${err.message}`);
    } finally {
      setAiFmeaLoading(false);
    }
  };

  const handleApplyAiFmea = (suggestion: any) => {
    const newFmeaItem: FmeaItem = {
      partNo: selectedPartFmea?.partNo || 'TEMP-01',
      partName: selectedPartFmea?.partName || '부품',
      failureMode: suggestion.failureMode,
      failureCause: suggestion.failureCause,
      localEffect: suggestion.localEffect,
      systemEffect: suggestion.systemEffect,
      severity: suggestion.severity,
      occurrence: suggestion.occurrence,
      detection: suggestion.detection,
      rpn: suggestion.rpn,
      mitigation: suggestion.mitigation,
    };

    onUpdateProjectData({
      ...projectData,
      fmea: [newFmeaItem, ...fmea],
    });

    alert('제안된 군사용 FMEA 고장 시나리오가 프로젝트 산출물에 성공적으로 반영되었습니다.');
    setAiFmeaSuggestions(null);
  };

  return (
    <div className="space-y-6" id="ram-lcc-assistant-view">
      {/* Upper Grid: Sliders & Availability gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sliders Card */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Sliders size={18} className="text-brand-orange" />
            <h3 className="font-bold text-slate-800 text-xs sm:text-sm">RAM 파라미터 미세 조율 (Real-time RAM)</h3>
          </div>

          <div className="space-y-4 text-xs">
            {/* MTBF Slider */}
            <div>
              <div className="flex justify-between font-bold text-slate-600 mb-1">
                <span>평균 고장 간격 (MTBF)</span>
                <span className="text-brand-orange font-extrabold">{mtbf.toLocaleString()} 시간</span>
              </div>
              <input 
                type="range" 
                min="200" 
                max="5000" 
                step="50"
                value={mtbf} 
                onChange={(e) => setMtbf(Number(e.target.value))}
                className="w-full accent-brand-orange cursor-pointer"
              />
              <span className="text-[10px] text-slate-400 font-mono">derived failure rate: {failureRatePerMillion} / 10⁶ Hr</span>
            </div>

            {/* MTTR Slider */}
            <div>
              <div className="flex justify-between font-bold text-slate-600 mb-1">
                <span>평균 수리 시간 (MTTR)</span>
                <span className="text-brand-orange font-extrabold">{mttr} 시간</span>
              </div>
              <input 
                type="range" 
                min="1" 
                max="48" 
                step="0.5"
                value={mttr} 
                onChange={(e) => setMttr(Number(e.target.value))}
                className="w-full accent-brand-orange cursor-pointer"
              />
            </div>

            {/* MLDT Slider */}
            <div>
              <div className="flex justify-between font-bold text-slate-600 mb-1">
                <span>보급/물류 지연시간 (MLDT)</span>
                <span className="text-brand-orange font-extrabold">{mldt} 시간 ({(mldt/24).toFixed(1)} 일)</span>
              </div>
              <input 
                type="range" 
                min="8" 
                max="120" 
                step="4"
                value={mldt} 
                onChange={(e) => setMldt(Number(e.target.value))}
                className="w-full accent-brand-orange cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Real-time Calculation Display */}
        <div className="bg-brand-navy border border-brand-orange/30 text-white rounded-2xl p-5 flex flex-col justify-between shadow-xl" style={{ background: 'linear-gradient(135deg, #0A0F1D 0%, #121A2E 100%)' }}>
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <Calculator size={18} className="text-brand-orange" />
            <h3 className="font-bold text-xs sm:text-sm font-display">체계 전술 가용도 계산기 (Operational Availability)</h3>
          </div>
          <div className="py-6 text-center">
            <span className="text-[11px] text-slate-400 uppercase tracking-widest font-extrabold block">운용가용도 (Ao)</span>
            <span className="text-5xl font-black text-brand-orange tracking-tight mt-1.5 block font-display animate-pulse-glow">
              {availability}%
            </span>
            <p className="text-[11px] text-slate-300 mt-2 max-w-xs mx-auto leading-relaxed">
              {availability >= 98 ? '🟢 군 요구조건(ROC) 최고 수준 충족' : availability >= 95 ? '🟡 정비 개념 보완 권장' : '🔴 군 전투준비태세 요구수준 하회 (조치필수)'}
            </p>
          </div>
          <div className="bg-slate-800/40 p-2.5 rounded-xl text-[10px] text-slate-400 font-mono text-center border border-slate-800">
            Formula: Ao = MTBF / (MTBF + MTTR + MLDT)
          </div>
        </div>

        {/* Spare Parts Poisson Calculator */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Percent size={18} className="text-emerald-500" />
            <h3 className="font-bold text-slate-800 text-sm">예비품 소요량 푸아송 예측 (Spares Forecast)</h3>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs mt-3">
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-0.5">운용 수량</label>
              <input 
                type="number" 
                value={forecastQty}
                onChange={(e) => setForecastQty(Math.max(1, Number(e.target.value)))}
                className="w-full border border-slate-200 rounded p-1"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-0.5">연간 운용시간</label>
              <input 
                type="number" 
                value={operatingHours}
                onChange={(e) => setOperatingHours(Math.max(10, Number(e.target.value)))}
                className="w-full border border-slate-200 rounded p-1"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-0.5">조달기간 (LT - 월)</label>
              <input 
                type="number" 
                value={leadTimeMonths}
                onChange={(e) => setLeadTimeMonths(Math.max(1, Number(e.target.value)))}
                className="w-full border border-slate-200 rounded p-1"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-0.5">신뢰수준 (Confidence)</label>
              <select 
                value={confidenceLevel} 
                onChange={(e) => setConfidenceLevel(Number(e.target.value))}
                className="w-full border border-slate-200 rounded p-1"
              >
                <option value={0.90}>90% (보통 수송)</option>
                <option value={0.95}>95% (중요 부품)</option>
                <option value={0.99}>99% (핵심 전투무기)</option>
              </select>
            </div>
          </div>

          <div className="bg-emerald-50 text-emerald-800 p-3 rounded-lg text-center font-bold text-sm mt-4 border border-emerald-200">
            권장 예비품 소요수량: <span className="text-lg font-extrabold">{recommendedSpares}</span> EA
          </div>
        </div>
      </div>

      {/* Mid Section: Recharts Plot Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line graph: Sensitivity Curve of Availability vs MTBF */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Activity size={14} className="text-brand-orange" />
              민감도 분석: 고장주기(MTBF) 변화에 따른 운용가용도 응답 곡선
            </h4>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sensitivityData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="MTBF" tick={{ fontSize: 9, fontWeight: 'bold' }} label={{ value: 'MTBF (Hours)', position: 'insideBottom', offset: -5, fontSize: 9, fontWeight: 'bold' }} />
                <YAxis domain={[80, 100]} tick={{ fontSize: 9, fontWeight: 'bold' }} label={{ value: 'Availability (%)', angle: -90, position: 'insideLeft', offset: 10, fontSize: 9, fontWeight: 'bold' }} />
                <Tooltip />
                <Line type="monotone" dataKey="가동률(Availability)" stroke="#F37321" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar graph: LCC simulation policies costs */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <DollarSign size={14} className="text-brand-orange" />
              LCC 시뮬레이션: 정비 개념(야전 vs 교체 vs 회송) 정책별 수명주기비용 분석
            </h4>
          </div>
          <div className="grid grid-cols-3 gap-4 mb-3 text-center">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block">부품 조달 단가</label>
              <input 
                type="number" 
                value={partUnitCost}
                onChange={(e) => setPartUnitCost(Math.max(1000, Number(e.target.value)))}
                className="w-full text-center font-bold text-slate-700 text-xs border border-slate-200 rounded p-1 mt-1 font-mono"
                step="50000"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase block">정비공률 단가(시간당)</label>
              <input 
                type="number" 
                value={repairLaborCost}
                onChange={(e) => setRepairLaborCost(Math.max(1000, Number(e.target.value)))}
                className="w-full text-center font-bold text-slate-700 text-xs border border-slate-200 rounded p-1 mt-1 font-mono"
                step="10000"
              />
            </div>
            <div className="bg-slate-50 flex items-center justify-center rounded-lg text-[10px] font-bold text-slate-500 border border-slate-100">
              수명 주기 내 예상 고장수: 15회 기준
            </div>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={lccSimulations} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="policy" tick={{ fontSize: 9, fontWeight: 'bold' }} />
                <YAxis tick={{ fontSize: 9, fontWeight: 'bold' }} />
                <Tooltip formatter={(value) => `${(Number(value) / 10000).toLocaleString()} 만원`} />
                <Legend wrapperStyle={{ fontSize: 9, fontWeight: 'bold' }} />
                <Bar dataKey="자재비" stackId="a" fill="#0A0F1D" />
                <Bar dataKey="정비인건비" stackId="a" fill="#F37321" />
                <Bar dataKey="물류비용" stackId="a" fill="#475569" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* FMEA verification & auto high-fidelity scenario suggestions */}
      <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div>
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <ShieldAlert className="text-amber-500" size={16} />
              신뢰성 검토: FMEA 고장모드 및 RPN 정합성 점검
            </h3>
            <p className="text-slate-400 text-xs">선택 품목별 치명도 평가 및 Gemini AI 기반 군사규격 고장 시나리오 자동 생성</p>
          </div>
          <select 
            value={selectedPartFmea ? selectedPartFmea.partNo : ''}
            onChange={(e) => {
              const found = fmea.find(f => f.partNo === e.target.value);
              if (found) setSelectedPartFmea(found);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-800"
          >
            {fmea.map(f => (
              <option key={f.partNo} value={f.partNo}>{f.partName} ({f.partNo})</option>
            ))}
          </select>
        </div>

        {selectedPartFmea && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Display active FMEA row details */}
            <div className="lg:col-span-2 space-y-4 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-lg">
                  <span className="text-[10px] text-slate-400 block font-semibold">RPN (치명도 지수)</span>
                  <span className="text-xl font-bold text-slate-800 mt-1 block">{selectedPartFmea.rpn}</span>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-lg">
                  <span className="text-[10px] text-slate-400 block font-semibold">심각도 (Severity)</span>
                  <span className="text-xl font-bold text-rose-500 mt-1 block">{selectedPartFmea.severity} / 10</span>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-lg">
                  <span className="text-[10px] text-slate-400 block font-semibold">발생도 (Occurrence)</span>
                  <span className="text-xl font-bold text-amber-500 mt-1 block">{selectedPartFmea.occurrence} / 10</span>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-lg">
                  <span className="text-[10px] text-slate-400 block font-semibold">탐지성 (Detection)</span>
                  <span className="text-xl font-bold text-blue-500 mt-1 block">{selectedPartFmea.detection} / 10</span>
                </div>
              </div>

              <div className="space-y-2 text-slate-600 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                <p><strong>고장 모드 (Failure Mode):</strong> {selectedPartFmea.failureMode}</p>
                <p><strong>고장 원인 (Failure Cause):</strong> {selectedPartFmea.failureCause}</p>
                <p><strong>임무 영향 (System Effect):</strong> {selectedPartFmea.systemEffect}</p>
                <p><strong>설계 및 관리 예방책:</strong> {selectedPartFmea.mitigation}</p>
              </div>
            </div>

            {/* Smart Gemini generator section */}
            <div className="border border-orange-100 rounded-2xl p-4 flex flex-col justify-between bg-orange-50/10 shadow-xs">
              <div>
                <h4 className="font-bold text-brand-orange text-xs flex items-center gap-1.5">
                  <Sparkles size={14} className="animate-pulse text-brand-orange" />
                  지능형 고장모드(FMEA) 추천
                </h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  Gemini 3.5 Flash를 활용해 <strong>{selectedPartFmea.partName}</strong>에 관련된 가상 군사 규격 고장 시나리오와 경감 대책을 도출하십시오.
                </p>
              </div>

              {aiFmeaLoading ? (
                <div className="flex flex-col items-center justify-center py-6 text-center">
                  <Loader2 className="text-brand-orange animate-spin" size={20} />
                  <span className="text-[10px] text-slate-500 font-extrabold mt-2.5">고장 시나리오 추론 중...</span>
                </div>
              ) : aiFmeaSuggestions ? (
                <div className="space-y-2 mt-3 max-h-[220px] overflow-y-auto">
                  {aiFmeaSuggestions.map((sug, idx) => (
                    <div key={idx} className="p-2 border border-orange-100 bg-white rounded-lg text-[11px] space-y-1 shadow-xs">
                      <p className="font-bold text-slate-800">모드: {sug.failureMode}</p>
                      <p className="text-slate-500 line-clamp-1 font-medium">원인: {sug.failureCause}</p>
                      <div className="flex justify-between items-center text-[10px] text-slate-400 border-t border-slate-50 pt-1 mt-1 font-mono">
                        <span>RPN: {sug.rpn} (S:{sug.severity} O:{sug.occurrence} D:{sug.detection})</span>
                        <button 
                          onClick={() => handleApplyAiFmea(sug)}
                          className="text-brand-orange hover:text-brand-orange-hover font-extrabold flex items-center gap-0.5 cursor-pointer"
                        >
                          <BookOpen size={10} />
                          산출물 반영
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <button 
                  onClick={handleGenerateAiFmea}
                  className="w-full mt-4 flex items-center justify-center gap-1.5 bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold py-2 px-3 rounded-xl text-xs transition-colors shadow-[0_4px_10px_rgba(243,115,33,0.15)] cursor-pointer"
                >
                  <Sparkles size={13} />
                  AI 고장 모드 시나리오 도출
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
