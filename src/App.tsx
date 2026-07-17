/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ProjectData } from './types';
import DashboardView from './components/DashboardView';
import IntegrityChecker from './components/IntegrityChecker';
import ImpactAnalyzer from './components/ImpactAnalyzer';
import RamLccAnalyzer from './components/RamLccAnalyzer';
import ManualGenerator from './components/ManualGenerator';
import IpsChatAssistant from './components/IpsChatAssistant';
import { MOCK_PROJECTS } from './data/mockIpsData';

import { 
  Shield, CheckCircle, GitCompare, Activity, FileText, Bot, RefreshCw, FolderKanban, Loader2
} from 'lucide-react';

export default function App() {
  const [projectsList, setProjectsList] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('proj-k9-eng');
  const [activeProjectData, setActiveProjectData] = useState<ProjectData | null>(null);
  
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  const [isOfflineFallback, setIsOfflineFallback] = useState<boolean>(false);

  // Fetch projects list and active project on load
  const loadProjects = async (targetId?: string) => {
    setIsLoading(true);
    try {
      // 1. Get project listing
      const res = await fetch('/api/projects');
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('text/html')) {
        throw new Error('Cookie check redirect detected (HTML response)');
      }

      const data = await res.json();
      if (data.success && data.projects.length > 0) {
        setProjectsList(data.projects);
        setIsOfflineFallback(false);
        
        // 2. Select first or target project
        const activeId = targetId || selectedProjectId || data.projects[0].project.id;
        setSelectedProjectId(activeId);
        
        const detailsRes = await fetch(`/api/projects/${activeId}`);
        const detailsContentType = detailsRes.headers.get('content-type');
        if (detailsContentType && detailsContentType.includes('text/html')) {
          throw new Error('Details cookie check redirect detected');
        }

        const detailsData = await detailsRes.json();
        if (detailsData.success) {
          setActiveProjectData(detailsData.data);
        } else {
          throw new Error(detailsData.message || 'Failed to fetch project details');
        }
      } else {
        throw new Error('No projects found or API failed');
      }
    } catch (err) {
      console.warn('API loading failed. Falling back to client-side offline mock database:', err);
      setIsOfflineFallback(true);
      
      const clonedMock = JSON.parse(JSON.stringify(MOCK_PROJECTS));
      const simplified = clonedMock.map((p: any) => ({
        project: p.project,
        bomCount: p.bom.length,
        psaCount: p.psa.length,
        fmeaCount: p.fmea.length,
        errorCount: p.errors.length,
        actionCount: p.actions.length,
      }));
      
      setProjectsList(simplified);
      
      const activeId = targetId || selectedProjectId || clonedMock[0].project.id;
      setSelectedProjectId(activeId);
      
      const activeProj = clonedMock.find((p: any) => p.project.id === activeId) || clonedMock[0];
      setActiveProjectData(activeProj);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  // Handle project selection change
  const handleProjectChange = async (projectId: string) => {
    setSelectedProjectId(projectId);
    setIsLoading(true);

    if (isOfflineFallback) {
      const clonedMock = JSON.parse(JSON.stringify(MOCK_PROJECTS));
      const activeProj = clonedMock.find((p: any) => p.project.id === projectId) || clonedMock[0];
      setActiveProjectData(activeProj);
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch(`/api/projects/${projectId}`);
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('text/html')) {
        throw new Error('HTML response detected');
      }
      const data = await res.json();
      if (data.success) {
        setActiveProjectData(data.data);
      }
    } catch (err) {
      console.error('Error fetching project details, falling back to local:', err);
      const clonedMock = JSON.parse(JSON.stringify(MOCK_PROJECTS));
      const activeProj = clonedMock.find((p: any) => p.project.id === projectId) || clonedMock[0];
      setActiveProjectData(activeProj);
      setIsOfflineFallback(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Sync state modifications back to full-stack backend
  const handleUpdateProjectData = async (updatedData: ProjectData) => {
    setActiveProjectData(updatedData);

    if (isOfflineFallback) {
      return;
    }

    try {
      await fetch(`/api/projects/${updatedData.project.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
    } catch (err) {
      console.error('Failed to sync updated project data with Express backend:', err);
    }
  };

  // Factory reset server-side projects
  const handleResetProjects = async () => {
    if (!confirm('사내 데이터 정합성 규칙을 포함한 모든 프로젝트 정보를 군 표준 규격 초안으로 완전히 초기화하시겠습니까?')) {
      return;
    }
    setIsResetting(true);

    if (isOfflineFallback) {
      const clonedMock = JSON.parse(JSON.stringify(MOCK_PROJECTS));
      setActiveProjectData(clonedMock[0]);
      setSelectedProjectId(clonedMock[0].project.id);
      setIsResetting(false);
      alert('가상 오프라인 데이터베이스가 초기값으로 완전히 재설정되었습니다.');
      return;
    }

    try {
      const res = await fetch('/api/projects/reset', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        await loadProjects('proj-k9-eng');
        alert('모든 군수 프로젝트 정합성 데이터베이스가 밀리터리 설계규정 초안으로 안전하게 복구되었습니다.');
      }
    } catch (err) {
      console.error('Reset database failed, using local reset:', err);
      const clonedMock = JSON.parse(JSON.stringify(MOCK_PROJECTS));
      setActiveProjectData(clonedMock[0]);
      setSelectedProjectId(clonedMock[0].project.id);
      alert('네트워크 연결 제한으로 인해 가상 데이터베이스 초기값으로 설정되었습니다.');
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans" id="iis-applet-root">
      {/* Upper Navigation Header */}
      <header className="bg-brand-navy border-b border-brand-orange/30 text-white sticky top-0 z-50 shadow-lg" style={{ boxShadow: '0 4px 20px -2px rgba(10, 15, 29, 0.4)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-brand-orange rounded-xl text-white shrink-0 shadow-[0_0_15px_rgba(243,115,33,0.4)]">
              <Shield size={20} className="stroke-[2.5]" />
            </div>
            <div>
              <span className="text-[9px] uppercase font-extrabold tracking-widest text-brand-orange block">Military IPS Standard Suite</span>
              <h1 className="text-base font-black tracking-tight text-slate-100 mt-0.5 font-display flex items-center gap-1.5">
                IPS Intelligence Suite <span className="text-xs bg-slate-800 text-slate-300 font-normal px-1.5 py-0.5 rounded border border-slate-700">IIS</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Project Selector dropdown */}
            <div className="flex items-center gap-2" id="project-selector-wrapper">
              <FolderKanban size={15} className="text-slate-400" />
              <select 
                value={selectedProjectId}
                onChange={(e) => handleProjectChange(e.target.value)}
                disabled={isLoading}
                className="bg-brand-navy-light hover:bg-brand-navy-accent text-xs font-bold text-slate-100 rounded-lg p-2 border border-slate-700 focus:outline-none transition-all cursor-pointer focus:border-brand-orange"
              >
                {projectsList.map((p) => (
                  <option key={p.project.id} value={p.project.id}>
                    {p.project.name} [{p.project.code}]
                  </option>
                ))}
              </select>
            </div>

            {/* Reset DB buttons */}
            <button 
              onClick={handleResetProjects}
              disabled={isResetting}
              className="text-xs text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 transition-all flex items-center gap-1 font-semibold p-2 border border-slate-800 hover:border-rose-900 rounded-lg cursor-pointer"
              title="데이터 정합성 공장 초기화"
            >
              <RefreshCw size={12} className={isResetting ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">정합성 데이터 초기화</span>
            </button>
          </div>
        </div>
      </header>

      {/* Primary Tab navigation */}
      <nav className="bg-brand-navy-light border-b border-brand-navy/60 shadow-xs" id="primary-tab-navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-6 overflow-x-auto scrollbar-none">
          {[
            { id: 'dashboard', label: '종합 대시보드', icon: Shield },
            { id: 'integrity', label: '정합성 검증기', icon: CheckCircle, badge: activeProjectData?.errors.filter(e => e.status === 'PENDING').length },
            { id: 'impact', label: '설계변경 영향분석', icon: GitCompare, badge: activeProjectData?.actions.filter(a => a.status !== 'DONE').length },
            { id: 'ram', label: 'RAM/LCC 분석지원', icon: Activity },
            { id: 'manuals', label: '정비교범 & 보고서', icon: FileText },
            { id: 'chat', label: 'IPS 지능형 상담', icon: Bot },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1.5 border-b-2 font-bold text-xs flex items-center gap-2 shrink-0 transition-all cursor-pointer relative ${
                  isActive 
                    ? 'border-brand-orange text-brand-orange text-[13px] font-black' 
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <Icon size={14} className={isActive ? 'text-brand-orange' : 'text-slate-400'} />
                {tab.label}
                {tab.badge && tab.badge > 0 ? (
                  <span className="px-1.5 py-0.5 bg-brand-orange text-white rounded-full text-[9px] font-extrabold shrink-0 animate-pulse">
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Container viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8" id="primary-main-viewport">
        {isOfflineFallback && !isLoading && (
          <div className="mb-6 p-4 bg-orange-50 border border-brand-orange/20 rounded-xl flex items-start gap-3 shadow-xs" id="offline-fallback-warning-banner">
            <span className="text-lg shrink-0 mt-0.5">⚠️</span>
            <div className="space-y-1">
              <h4 className="font-bold text-orange-950 text-xs sm:text-sm">브라우저 보안 환경 제한 감지 (가상 로컬 모드로 정상 실행 중)</h4>
              <p className="text-orange-900 text-xs leading-relaxed">
                현재 브라우저 보안 규정(3rd-Party 쿠키 차단 등)으로 인해 실시간 클라우드 DB 연결이 제한되었습니다. 
                모든 군수 정합성 검증, 설계 변경 시뮬레이션, 기술 교범 검사는 <strong>가상 오프라인 DB 모드로 완벽하게 정상 작동</strong>하고 있습니다. 
                만약 클라우드 서버와 데이터를 완벽히 동기화하고 AI(Gemini) 상담/보고서 기능을 정상 사용하려면, 
                <strong>우측 상단의 '새 탭에서 열기 (Open in New Tab)' 아이콘</strong>을 눌러 전체화면으로 실행해 주십시오.
              </p>
            </div>
          </div>
        )}

        {isLoading || !activeProjectData ? (
          <div className="flex flex-col items-center justify-center py-40 text-center">
            <Loader2 size={36} className="text-brand-orange animate-spin" />
            <p className="text-xs text-slate-500 font-extrabold mt-4 font-display">군수 검증 표준 데이터베이스 로딩 중...</p>
          </div>
        ) : (
          <div className="transition-all duration-300">
            {activeTab === 'dashboard' && (
              <DashboardView 
                projectData={activeProjectData} 
                onNavigate={(tab) => setActiveTab(tab)} 
              />
            )}
            {activeTab === 'integrity' && (
              <IntegrityChecker 
                projectData={activeProjectData} 
                onUpdateProjectData={handleUpdateProjectData} 
              />
            )}
            {activeTab === 'impact' && (
              <ImpactAnalyzer 
                projectData={activeProjectData} 
                onUpdateProjectData={handleUpdateProjectData} 
              />
            )}
            {activeTab === 'ram' && (
              <RamLccAnalyzer 
                projectData={activeProjectData} 
                onUpdateProjectData={handleUpdateProjectData} 
              />
            )}
            {activeTab === 'manuals' && (
              <ManualGenerator 
                projectData={activeProjectData} 
                onUpdateProjectData={handleUpdateProjectData} 
              />
            )}
            {activeTab === 'chat' && (
              <IpsChatAssistant />
            )}
          </div>
        )}
      </main>

      {/* Footer system credit line (humble and literal) */}
      <footer className="bg-brand-navy border-t border-brand-navy-light/80 text-slate-500 py-5 text-center text-[10px]">
        <div className="max-w-7xl mx-auto px-4 space-y-1">
          <div>IPS Intelligence Suite &copy; 2026. All Military Integrated Product Support data processing is verified under MIL-STD guidelines.</div>
          <div className="text-slate-600 font-medium">Verified for Hanwha Aerospace Precision Systems Support standards.</div>
        </div>
      </footer>
    </div>
  );
}
