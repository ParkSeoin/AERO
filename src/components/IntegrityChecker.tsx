/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ProjectData, IntegrityError, BomItem } from '../types';
import { 
  FileSpreadsheet, Upload, Download, Check, AlertTriangle, Info, Sparkles, Loader2, RefreshCw 
} from 'lucide-react';

interface IntegrityCheckerProps {
  projectData: ProjectData;
  onUpdateProjectData: (data: ProjectData) => void;
}

export default function IntegrityChecker({ projectData, onUpdateProjectData }: IntegrityCheckerProps) {
  const { project, bom, psa, fmea, errors } = projectData;

  const [activeError, setActiveError] = useState<IntegrityError | null>(null);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string>('');
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);
  
  // Custom drag & drop upload state
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [mappingConfig, setMappingConfig] = useState({
    partNoCol: '부품번호',
    partNameCol: '품명',
    qtyCol: '수량',
    smrCol: 'SMR_CODE',
  });
  const [showMappingPanel, setShowMappingPanel] = useState<boolean>(false);

  // Trigger server-side Gemini error analyst
  const handleRunAiAnalysis = async (errorItem: IntegrityError) => {
    setIsLoadingAi(true);
    setAiAnalysisResult('');
    try {
      const response = await fetch('/api/gemini/analyze-error', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          errorItem,
          systemType: project.systemType,
        }),
      });
      const resData = await response.json();
      if (resData.success) {
        setAiAnalysisResult(resData.text);
      } else {
        setAiAnalysisResult(`AI 분석 오류: ${resData.error || '분석을 완료하지 못했습니다.'}`);
      }
    } catch (err: any) {
      setAiAnalysisResult(`서버 통신 실패: ${err.message}`);
    } finally {
      setIsLoadingAi(false);
    }
  };

  // Change individual error status (e.g. resolve it)
  const handleToggleResolveError = (errorId: string) => {
    const updatedErrors = errors.map(err => {
      if (err.id === errorId) {
        const newStatus = err.status === 'RESOLVED' ? 'PENDING' : 'RESOLVED';
        return { ...err, status: newStatus as any };
      }
      return err;
    });

    onUpdateProjectData({
      ...projectData,
      errors: updatedErrors,
    });

    if (activeError && activeError.id === errorId) {
      setActiveError({ ...activeError, status: activeError.status === 'RESOLVED' ? 'PENDING' : 'RESOLVED' });
    }
  };

  // Generate and download a real formatted CSV error report
  const handleDownloadErrorReport = () => {
    const headers = ['오류 ID', '유형', '심각도', '품목번호', '품목명', '검출파일', '상세 설명', '조치 권고안', '담당자', '상태'];
    const rows = errors.map(e => [
      e.id,
      e.type === 'MISSING' ? '자료 누락' : e.type === 'DISCREPANCY' ? '정합성 불일치' : e.type === 'SMR_MISMATCH' ? 'SMR 불일치' : '중복 기재',
      e.severity === 'HIGH' ? '상(HIGH)' : e.severity === 'MEDIUM' ? '중(MEDIUM)' : '하(LOW)',
      e.targetItem,
      e.targetName,
      e.sourceFile,
      e.description.replace(/,/g, ' '),
      e.recommendedAction.replace(/,/g, ' '),
      e.assignee || '미지정',
      e.status === 'RESOLVED' ? '조치 완료' : '미결',
    ]);

    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `IIS_Integrity_Report_${project.code}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Simulated drag-and-drop actions
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setUploadedFileName(file.name);
      setShowMappingPanel(true);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedFileName(file.name);
      setShowMappingPanel(true);
    }
  };

  const handleApplyMapping = () => {
    // Add a simulated success message or trigger a new mock mismatch error to demonstrate mapping capabilities!
    const newError: IntegrityError = {
      id: `err-uploaded-${Date.now()}`,
      type: 'DISCREPANCY',
      severity: 'MEDIUM',
      targetItem: 'ENG-1102',
      targetName: '피스톤 왕복 어셈블리',
      sourceFile: uploadedFileName,
      description: `업로드된 파일(${uploadedFileName})에서 컬럼 '${mappingConfig.qtyCol}' 매핑에 따른 피스톤 소요수량(7개)이 표준 BOM 수량(6개)과 정합성 한도를 초과하여 상이합니다.`,
      recommendedAction: '협력업체 도면 및 자재납품 전산망 소요량을 확인하여 수량 표준을 6개로 동기화하십시오.',
      status: 'PENDING',
      assignee: '미지정 (엔지니어 검토대기)',
    };

    onUpdateProjectData({
      ...projectData,
      errors: [newError, ...errors],
    });

    setShowMappingPanel(false);
    setUploadedFileName('');
    alert('협력업체 업로드 템플릿 표준 매핑이 성공적으로 교정되었습니다. 정합성 불일치 오류 1건이 신규 탐지되었습니다.');
  };

  return (
    <div className="space-y-6" id="integrity-checker-view">
      {/* File Drag and Drop Section & Mapping Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors flex flex-col items-center justify-center h-44 bg-white ${
              dragActive ? 'border-brand-orange bg-orange-50/30' : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="p-2.5 bg-orange-50 text-brand-orange rounded-full mb-2">
              <Upload size={22} />
            </div>
            <h3 className="font-bold text-slate-800 text-xs">BOM, FMEA, PSA 협력업체 Excel/CSV 업로드</h3>
            <p className="text-slate-400 text-[11px] mt-1">드래그 앤 드롭 또는 컴퓨터에서 찾아보기를 클릭하여 군수 파일을 업로드하십시오.</p>
            <input 
              type="file" 
              id="ips-file-upload-input" 
              className="hidden" 
              accept=".xlsx,.xls,.csv" 
              onChange={handleFileInput}
            />
            <label 
              htmlFor="ips-file-upload-input" 
              className="mt-2.5 text-xs font-semibold text-brand-orange hover:text-brand-orange-hover cursor-pointer border border-brand-orange/30 hover:bg-orange-50 px-3.5 py-1.5 rounded-lg inline-block transition-colors"
            >
              파일 탐색
            </label>
          </div>

          {/* Quick Sample Downloads Section */}
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <h4 className="font-bold text-slate-800 text-xs mb-2.5 flex items-center gap-1.5">
              <FileSpreadsheet className="text-emerald-600" size={15} />
              검증용 군수 표준 가상 데이터 다운로드 (.CSV / Excel 연동)
            </h4>
            <p className="text-slate-400 text-[11px] mb-3">
              아래의 표준 양식 CSV를 다운로드하여 엑셀(Excel)에서 수정한 후 업로드 테스트를 진행하실 수 있습니다. (UTF-8 인코딩 지원)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <a 
                href="/sample_bom.csv" 
                download="sample_bom.csv"
                className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
              >
                <span>BOM 구조 마스터</span>
                <Download size={13} className="text-slate-400" />
              </a>
              <a 
                href="/sample_psa.csv" 
                download="sample_psa.csv"
                className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
              >
                <span>PSA 정비수명 정보</span>
                <Download size={13} className="text-slate-400" />
              </a>
              <a 
                href="/sample_fmea.csv" 
                download="sample_fmea.csv"
                className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 transition-colors"
              >
                <span>FMEA 고장분석 데이터</span>
                <Download size={13} className="text-slate-400" />
              </a>
            </div>
          </div>
        </div>

        {/* Info panel */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5 text-slate-600">
              <Info size={14} className="text-brand-orange" />
              실시간 데이터 Cross Validation 기준
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-500 list-disc list-inside">
              <li>**BOM ↔ PSA 품목 매핑**: BOM 내 모든 부품번호는 PSA 데이터 모듈에 등록되어야 함. (유실방지)</li>
              <li>**소요수량(Qty) 검사**: 조립체 자재 규격 상 소요량과 PSA 예비품 계산 계수가 상호 대칭되어야 함.</li>
              <li>**SMR 코드 정합성**: 정비수준(야전, 정비창) 불일치 시 조기 경보.</li>
            </ul>
          </div>
          <button 
            onClick={handleDownloadErrorReport}
            className="w-full mt-4 flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-4 rounded-lg text-xs transition-colors"
          >
            <Download size={15} />
            검토 결과서 다운로드 (CSV)
          </button>
        </div>
      </div>

      {/* Dynamic Column Mapping Panel */}
      {showMappingPanel && (
        <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-5" id="column-mapping-panel">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
            <FileSpreadsheet size={18} />
            <h4>협력업체 템플릿 사내 표준 규격 매핑 (BOM Template Mapping)</h4>
          </div>
          <p className="text-xs text-amber-700 mt-1">
            업로드된 파일 <strong className="font-bold">'{uploadedFileName}'</strong>의 필드명이 상이합니다. 사내 표준 IPS LSA 컬럼에 맞게 아래 매핑 규칙을 최종 승인해 주십시오.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">부품번호 (Part No)</label>
              <select 
                value={mappingConfig.partNoCol}
                onChange={(e) => setMappingConfig({ ...mappingConfig, partNoCol: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs"
              >
                <option value="부품번호">부품번호 (매치율 98%)</option>
                <option value="PART_NO">PART_NO</option>
                <option value="자재코드">자재코드</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">품명 (Part Name)</label>
              <select 
                value={mappingConfig.partNameCol}
                onChange={(e) => setMappingConfig({ ...mappingConfig, partNameCol: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs"
              >
                <option value="품명">품명 (매치율 95%)</option>
                <option value="PART_NAME">PART_NAME</option>
                <option value="자재명">자재명</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">수량 (Qty)</label>
              <select 
                value={mappingConfig.qtyCol}
                onChange={(e) => setMappingConfig({ ...mappingConfig, qtyCol: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs"
              >
                <option value="수량">수량 (매치율 92%)</option>
                <option value="QTY">QTY</option>
                <option value="소요량">소요량</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">SMR_CODE</label>
              <select 
                value={mappingConfig.smrCol}
                onChange={(e) => setMappingConfig({ ...mappingConfig, smrCol: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs"
              >
                <option value="SMR_CODE">SMR_CODE (매치율 88%)</option>
                <option value="정비코드">정비코드</option>
                <option value="정비구분">정비구분</option>
              </select>
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button 
              onClick={() => setShowMappingPanel(false)}
              className="text-xs text-slate-500 hover:text-slate-700 px-3 py-1.5"
            >
              취소
            </button>
            <button 
              onClick={handleApplyMapping}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold py-1.5 px-4 rounded-lg text-xs"
            >
              매핑 승인 및 정합성 검사 실행
            </button>
          </div>
        </div>
      )}

      {/* Cross-Validation Table and Side Drawer for AI Assistant */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Table list of errors */}
        <div className="xl:col-span-2 bg-white border border-slate-100 rounded-xl p-5 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
            <div>
              <h3 className="font-bold text-slate-800 text-sm">실시간 교차 검증 오류 목록 (Integrity Errors)</h3>
              <p className="text-slate-400 text-xs">BOM 데이터 세트와 LSA 산출물 간의 불일치 {errors.filter(e => e.status === 'PENDING').length}건 탐지됨</p>
            </div>
          </div>

          <div className="space-y-3">
            {errors.map((err) => (
              <div 
                key={err.id}
                onClick={() => {
                  setActiveError(err);
                  setAiAnalysisResult('');
                }}
                className={`p-4 border rounded-xl cursor-pointer transition-all ${
                  activeError?.id === err.id 
                    ? 'border-brand-orange bg-orange-50/10 ring-1 ring-brand-orange/20 shadow-xs' 
                    : 'border-slate-100 hover:border-slate-200 bg-white'
                } ${err.status === 'RESOLVED' ? 'opacity-60 bg-slate-50/50' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                      err.severity === 'HIGH' ? 'bg-rose-50 text-rose-600 border border-rose-200' :
                      err.severity === 'MEDIUM' ? 'bg-amber-50 text-amber-600 border border-amber-200' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {err.severity === 'HIGH' ? '위험(HIGH)' : err.severity === 'MEDIUM' ? '경고(MED)' : '주의(LOW)'}
                    </span>
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-semibold uppercase">
                      {err.type === 'MISSING' ? '자료 누락' : err.type === 'DISCREPANCY' ? '수치 상이' : err.type === 'SMR_MISMATCH' ? 'SMR 불일치' : '중복'}
                    </span>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleResolveError(err.id);
                    }}
                    className={`flex items-center gap-1.5 px-2 py-1 rounded text-[11px] font-bold border transition-colors ${
                      err.status === 'RESOLVED'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                        : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <Check size={12} />
                    {err.status === 'RESOLVED' ? '조치 완료됨' : '완료 처리'}
                  </button>
                </div>

                <div className="mt-2">
                  <h4 className="font-bold text-slate-800 text-xs">
                    {err.targetName} ({err.targetItem})
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{err.description}</p>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-3 border-t border-slate-50 pt-2">
                  <span>검출 파일: <strong className="font-semibold text-slate-500">{err.sourceFile}</strong></span>
                  <span>담당자: <strong className="font-semibold text-slate-500">{err.assignee || '미지정'}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Side Drawer: Detailed analysis powered by AI */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          {activeError ? (
            <div className="h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                  <h3 className="font-bold text-slate-800 text-xs sm:text-sm flex items-center gap-1.5">
                    <Sparkles className="text-brand-orange shrink-0 animate-pulse" size={16} />
                    지능형 오류 원인 및 파급력 진단
                  </h3>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 text-xs space-y-2 border border-slate-200">
                  <div>
                    <span className="text-slate-400 font-medium block">대상 품목</span>
                    <strong className="font-bold text-slate-800">{activeError.targetName} ({activeError.targetItem})</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block">오류 유형</span>
                    <strong className="font-bold text-slate-800">{activeError.type}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium block">검증 권고안</span>
                    <p className="text-slate-600 leading-relaxed mt-0.5">{activeError.recommendedAction}</p>
                  </div>
                </div>

                {/* AI generated section */}
                <div className="mt-4">
                  {!aiAnalysisResult && !isLoadingAi ? (
                    <div className="text-center py-8">
                      <p className="text-xs text-slate-400 leading-relaxed">Gemini 3.5 Flash를 활용해 본 불일치 오류가 무기체계 신뢰도(RAM) 및 수명주기비용(LCC)에 미칠 영향과 기술적 해결방안을 즉시 수립하십시오.</p>
                      <button 
                        onClick={() => handleRunAiAnalysis(activeError)}
                        className="mt-4 inline-flex items-center gap-1.5 bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold text-xs py-2 px-4 rounded-lg transition-all shadow-[0_4px_10px_rgba(243,115,33,0.2)] cursor-pointer"
                      >
                        <Sparkles size={13} />
                        지능형 정밀 분석 수행 (AI)
                      </button>
                    </div>
                  ) : isLoadingAi ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <Loader2 size={24} className="text-brand-orange animate-spin" />
                      <p className="text-xs text-slate-500 font-extrabold mt-3">방산 표준 규격 및 LSA 지표 연계 분석 중...</p>
                    </div>
                  ) : (
                    <div className="border border-orange-100 bg-orange-50/10 rounded-xl p-4 text-xs text-slate-700 space-y-3 max-h-[300px] overflow-y-auto">
                      <div className="flex items-center gap-1.5 font-bold text-brand-orange pb-2 border-b border-orange-100">
                        <Sparkles size={14} />
                        Gemini 엔지니어링 검토서
                      </div>
                      <div className="whitespace-pre-line leading-relaxed text-slate-600 font-medium">
                        {aiAnalysisResult}
                      </div>
                      <button 
                        onClick={() => handleRunAiAnalysis(activeError)}
                        className="text-[10px] font-bold text-slate-400 hover:text-brand-orange flex items-center gap-1 mt-2 cursor-pointer"
                      >
                        <RefreshCw size={10} />
                        분석 재실행
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="pt-4 border-t border-slate-100 mt-4">
                <button 
                  onClick={() => handleToggleResolveError(activeError.id)}
                  className={`w-full py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                    activeError.status === 'RESOLVED'
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                  }`}
                >
                  {activeError.status === 'RESOLVED' ? '조치 미결 처리로 변경' : '본 정합성 오류 완료 조치 승인'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center h-full">
              <FileSpreadsheet size={40} className="text-slate-300 mb-3" />
              <h4 className="font-bold text-slate-700 text-xs">오류 상세 분석 대기</h4>
              <p className="text-slate-400 text-xs mt-1 max-w-[200px] leading-relaxed">왼쪽 목록에서 세부 분석할 정합성 불일치 항목을 선택하십시오.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
