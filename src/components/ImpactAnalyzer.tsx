/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ProjectData, DesignChange, ActionItem } from '../types';
import { 
  GitCompare, ArrowRight, ShieldAlert, CheckSquare, Plus, Check, Clock, User, AlertCircle 
} from 'lucide-react';

interface ImpactAnalyzerProps {
  projectData: ProjectData;
  onUpdateProjectData: (data: ProjectData) => void;
}

export default function ImpactAnalyzer({ projectData, onUpdateProjectData }: ImpactAnalyzerProps) {
  const { project, changes, actions } = projectData;

  const [selectedChange, setSelectedChange] = useState<DesignChange | null>(changes[0] || null);
  
  // New action form state
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newAction, setNewAction] = useState({
    title: '',
    category: 'PSA' as any,
    assignee: '',
    dueDate: '',
    notes: '',
  });

  // Handle adding new follow-up action
  const handleAddAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAction.title || !newAction.assignee || !newAction.dueDate) {
      alert('모든 필수 항목을 입력해 주십시오.');
      return;
    }

    const actionItem: ActionItem = {
      id: `act-manual-${Date.now()}`,
      title: newAction.title,
      targetPartNo: selectedChange ? selectedChange.partNo : 'GENERAL',
      category: newAction.category,
      assignee: newAction.assignee,
      dueDate: newAction.dueDate,
      status: 'TODO',
      notes: newAction.notes,
    };

    onUpdateProjectData({
      ...projectData,
      actions: [actionItem, ...actions],
    });

    // Reset form
    setNewAction({
      title: '',
      category: 'PSA',
      assignee: '',
      dueDate: '',
      notes: '',
    });
    setShowAddForm(false);
  };

  // Toggle status of action (e.g. TODO -> IN_PROGRESS -> DONE)
  const handleCycleActionStatus = (actionId: string) => {
    const updatedActions = actions.map(act => {
      if (act.id === actionId) {
        let nextStatus: 'TODO' | 'IN_PROGRESS' | 'DONE';
        if (act.status === 'TODO') nextStatus = 'IN_PROGRESS';
        else if (act.status === 'IN_PROGRESS') nextStatus = 'DONE';
        else nextStatus = 'TODO';
        return { ...act, status: nextStatus };
      }
      return act;
    });

    onUpdateProjectData({
      ...projectData,
      actions: updatedActions,
    });
  };

  return (
    <div className="space-y-6" id="impact-analyzer-view">
      {/* Design Change Overview Dashboard */}
      <div className="bg-brand-navy border border-brand-orange/30 rounded-2xl p-6 text-white relative overflow-hidden shadow-xl" style={{ background: 'linear-gradient(135deg, #0A0F1D 0%, #121A2E 100%)' }}>
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <GitCompare className="text-brand-orange" size={20} />
            <h3 className="font-bold text-sm font-display">BOM 버전 변경이력 & 군수 영향성 연동</h3>
          </div>
          <span className="text-[10px] sm:text-xs bg-slate-800 text-slate-300 px-2.5 py-1 rounded-md font-bold font-mono">
            BOM 비교 소스: v1.1 vs v1.2 (최신 반영본)
          </span>
        </div>
        
        {/* Table/List of Design Changes */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {changes.map((chg) => (
            <div 
              key={chg.id}
              onClick={() => setSelectedChange(chg)}
              className={`p-4 rounded-xl cursor-pointer transition-all border ${
                selectedChange?.id === chg.id 
                  ? 'border-brand-orange bg-brand-orange/10 shadow-lg' 
                  : 'border-slate-800 hover:border-slate-700 bg-brand-navy-light/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                  chg.changeType === 'ADD' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                  chg.changeType === 'MODIFY' ? 'bg-brand-orange/20 text-brand-orange border border-brand-orange/30' :
                  'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                }`}>
                  {chg.changeType === 'ADD' ? '신규 추가' : chg.changeType === 'MODIFY' ? '품목 개정' : '품목 삭제'}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">{chg.date}</span>
              </div>
              <h4 className="font-bold text-xs text-slate-200 mt-2">{chg.partName}</h4>
              <p className="text-[11px] text-slate-400 mt-1 font-mono">{chg.partNo}</p>
              <p className="text-[11px] text-slate-500 mt-2 line-clamp-1 italic">사유: {chg.reason}</p>
            </div>
          ))}

          {changes.length === 0 && (
            <div className="col-span-full py-8 text-center bg-slate-900/20 border border-slate-800 rounded-xl">
              <p className="text-xs text-slate-500">등록된 최신 설계변경 형상이 없습니다. 원본 BOM에서 새 버전이 감지되면 자동 표시됩니다.</p>
            </div>
          )}
        </div>
      </div>

      {/* Selected Change - Impact Analysis & Downstream Mapping */}
      {selectedChange && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Section 1: Detailed Change Spec & Downstream Matrix */}
          <div className="lg:col-span-2 bg-white border border-slate-100 rounded-xl p-5 shadow-xs space-y-5">
            <div>
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                <ShieldAlert className="text-rose-500" size={16} />
                형상 변경 부품 상세 및 LSA 파급 계통도
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">선택된 부품 개정에 따라 수정 보완해야 할 IPS 종속 산출물 및 문서 목록입니다.</p>
            </div>

            {/* Change specification panel */}
            <div className="bg-slate-50 rounded-xl p-4 text-xs space-y-3.5 border border-slate-100">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 font-medium block">기존 형상 사양 (Before)</span>
                  <span className="font-semibold text-slate-700 block mt-0.5">{selectedChange.beforeValue || '미반영'}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">변경 확정 사양 (After)</span>
                  <span className="font-bold text-brand-orange block mt-0.5">{selectedChange.afterValue}</span>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <span className="text-slate-400 font-medium block">설계 변경 사유 (Engineering Change Notice)</span>
                <p className="text-slate-700 leading-relaxed mt-0.5 font-medium">{selectedChange.reason}</p>
              </div>
            </div>

            {/* Downstream Document Linkage Checklist */}
            <div className="border border-slate-100 rounded-xl p-4">
              <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-3">연관된 후속 IPS 산출물 영향도 분석 (Impact Matrix)</h4>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
                <div className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1.5 ${
                  selectedChange.affectedDocuments.psa ? 'border-brand-orange/30 bg-orange-50/10 text-brand-orange font-bold shadow-xs' : 'border-slate-100 bg-slate-50 text-slate-400'
                }`}>
                  <span className="text-xs font-bold block">PSA 분석</span>
                  <span className="text-[10px] font-semibold">{selectedChange.affectedDocuments.psa ? '⚠️ 수정필요' : '정상 (영향없음)'}</span>
                </div>
                <div className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1.5 ${
                  selectedChange.affectedDocuments.fmea ? 'border-rose-200 bg-rose-50/20 text-rose-800' : 'border-slate-100 bg-slate-50 text-slate-400'
                }`}>
                  <span className="text-xs font-bold block">FMEA 고장</span>
                  <span className="text-[10px] font-semibold">{selectedChange.affectedDocuments.fmea ? '⚠️ 개정필요' : '정상 (영향없음)'}</span>
                </div>
                <div className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1.5 ${
                  selectedChange.affectedDocuments.spares ? 'border-brand-orange/30 bg-orange-50/10 text-brand-orange font-bold shadow-xs' : 'border-slate-100 bg-slate-50 text-slate-400'
                }`}>
                  <span className="text-xs font-bold block">예비품 산정</span>
                  <span className="text-[10px] font-semibold">{selectedChange.affectedDocuments.spares ? '⚠️ 계산필요' : '정상 (영향없음)'}</span>
                </div>
                <div className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1.5 ${
                  selectedChange.affectedDocuments.manuals ? 'border-brand-orange/40 bg-orange-50/20 text-brand-orange font-black shadow-xs' : 'border-slate-100 bg-slate-50 text-slate-400'
                }`}>
                  <span className="text-xs font-bold block">정비 교범</span>
                  <span className="text-[10px] font-semibold">{selectedChange.affectedDocuments.manuals ? '⚠️ 교정필요' : '정상 (영향없음)'}</span>
                </div>
                <div className={`p-3 rounded-lg border flex flex-col items-center justify-center gap-1.5 ${
                  selectedChange.affectedDocuments.training ? 'border-amber-200 bg-amber-50/20 text-amber-800' : 'border-slate-100 bg-slate-50 text-slate-400'
                }`}>
                  <span className="text-xs font-bold block">교육 자료</span>
                  <span className="text-[10px] font-semibold">{selectedChange.affectedDocuments.training ? '⚠️ 개정필요' : '정상 (영향없음)'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Action tracker & add manual action log */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                <CheckSquare className="text-brand-orange" size={16} />
                후속 조치 태스크 연계
              </h3>
              <button 
                onClick={() => setShowAddForm(!showAddForm)}
                className="text-xs font-bold text-brand-orange hover:text-brand-orange-hover flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <Plus size={14} />
                과제 추가
              </button>
            </div>

            {/* Inline Action Form */}
            {showAddForm && (
              <form onSubmit={handleAddAction} className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <AlertCircle size={14} className="text-amber-500" />
                  신규 후속 조치 업무 등록
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">업무 과제명 (필수)</label>
                  <input 
                    type="text" 
                    placeholder="예: 변경 인젝터 수명수정 및 계산" 
                    value={newAction.title}
                    onChange={(e) => setNewAction({ ...newAction, title: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1.5 mt-1 text-xs"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">IPS 요소</label>
                    <select 
                      value={newAction.category}
                      onChange={(e) => setNewAction({ ...newAction, category: e.target.value as any })}
                      className="w-full bg-white border border-slate-200 rounded-lg p-1.5 mt-1 text-xs"
                    >
                      <option value="PSA">PSA</option>
                      <option value="FMEA">FMEA</option>
                      <option value="RAM">RAM</option>
                      <option value="MANUAL">MANUAL</option>
                      <option value="SPARES">SPARES</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">기한 (Due Date)</label>
                    <input 
                      type="date" 
                      value={newAction.dueDate}
                      onChange={(e) => setNewAction({ ...newAction, dueDate: e.target.value })}
                      className="w-full bg-white border border-slate-200 rounded-lg p-1.5 mt-1 text-xs"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">담당 엔지니어</label>
                  <input 
                    type="text" 
                    placeholder="성함 입력" 
                    value={newAction.assignee}
                    onChange={(e) => setNewAction({ ...newAction, assignee: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1.5 mt-1 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase">검토 메모 및 비고</label>
                  <textarea 
                    placeholder="수행 방법 및 가이드 입력" 
                    value={newAction.notes}
                    onChange={(e) => setNewAction({ ...newAction, notes: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg p-1.5 mt-1 text-xs h-12"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button 
                    type="button" 
                    onClick={() => setShowAddForm(false)}
                    className="text-[11px] text-slate-500 hover:text-slate-700 font-bold"
                  >
                    취소
                  </button>
                  <button 
                    type="submit" 
                    className="bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold py-1 px-3.5 rounded-lg text-[11px] transition-colors cursor-pointer"
                  >
                    과제 등록
                  </button>
                </div>
              </form>
            )}

            {/* List of actions filtering by active part */}
            <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
              {actions
                .filter(act => act.targetPartNo === selectedChange.partNo || act.targetPartNo === 'GENERAL')
                .map((act) => (
                  <div 
                    key={act.id}
                    onClick={() => handleCycleActionStatus(act.id)}
                    className="p-3 border border-slate-100 rounded-xl hover:border-slate-200 cursor-pointer transition-all bg-slate-50/50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[9px] font-extrabold uppercase">
                        {act.category}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        act.status === 'DONE' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' :
                        act.status === 'IN_PROGRESS' ? 'bg-orange-50 text-brand-orange border border-brand-orange/20' :
                        'bg-amber-50 text-amber-600 border border-amber-200'
                      }`}>
                        {act.status === 'DONE' ? '조치 완료' : act.status === 'IN_PROGRESS' ? '조치 진행중' : '대기 상태'}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-800 text-xs mt-1.5 leading-snug">{act.title}</h4>
                    {act.notes && <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{act.notes}</p>}

                    <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-2.5 pt-2 border-t border-slate-50">
                      <span className="flex items-center gap-1"><User size={12} /> {act.assignee}</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {act.dueDate} 까지</span>
                    </div>
                  </div>
                ))}

              {actions.filter(act => act.targetPartNo === selectedChange.partNo || act.targetPartNo === 'GENERAL').length === 0 && (
                <div className="text-center py-10">
                  <AlertCircle size={24} className="text-slate-300 mx-auto" />
                  <p className="text-xs text-slate-400 mt-1.5">선택된 부품에 할당된 개별 후속과제가 존재하지 않습니다.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
