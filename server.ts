/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { MOCK_PROJECTS } from './src/data/mockIpsData.js';
import { ProjectData, IntegrityError, ActionItem, Project } from './src/types.js';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-memory database initialized with preloaded realistic mock projects
let projectsDatabase: ProjectData[] = JSON.parse(JSON.stringify(MOCK_PROJECTS));

// Lazy initialization of Gemini SDK
let aiClient: GoogleGenAI | null = null;

function getGemini(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is missing. Please configure it in your Secrets panel.');
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// REST API Endpoints

// 1. Get all projects
app.get('/api/projects', (req, res) => {
  try {
    const simplified = projectsDatabase.map((p) => ({
      project: p.project,
      bomCount: p.bom.length,
      psaCount: p.psa.length,
      fmeaCount: p.fmea.length,
      errorCount: p.errors.length,
      actionCount: p.actions.length,
    }));
    res.json({ success: true, projects: simplified });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. Get specific project with full details
app.get('/api/projects/:id', (req, res) => {
  try {
    const proj = projectsDatabase.find((p) => p.project.id === req.params.id);
    if (!proj) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }
    res.json({ success: true, data: proj });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. Create or reset a project
app.post('/api/projects', (req, res) => {
  try {
    const { project, bom, psa, fmea, spares, manuals, errors, changes, actions } = req.body;
    if (!project || !project.name) {
      return res.status(400).json({ success: false, message: 'Invalid project layout' });
    }

    const newProj: ProjectData = {
      project: {
        id: project.id || `proj-${Date.now()}`,
        name: project.name,
        code: project.code || `PROJ-${Date.now().toString().slice(-4)}`,
        systemType: project.systemType || 'Mechanical System',
        version: project.version || 'v1.0',
        updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      },
      bom: bom || [],
      psa: psa || [],
      fmea: fmea || [],
      spares: spares || [],
      manuals: manuals || [],
      errors: errors || [],
      changes: changes || [],
      actions: actions || [],
    };

    projectsDatabase.push(newProj);
    res.json({ success: true, project: newProj.project });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. Update specific project dataset
app.put('/api/projects/:id', (req, res) => {
  try {
    const idx = projectsDatabase.findIndex((p) => p.project.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const current = projectsDatabase[idx];
    const { bom, psa, fmea, spares, manuals, errors, changes, actions, project } = req.body;

    projectsDatabase[idx] = {
      project: {
        ...current.project,
        ...project,
        updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      },
      bom: bom || current.bom,
      psa: psa || current.psa,
      fmea: fmea || current.fmea,
      spares: spares || current.spares,
      manuals: manuals || current.manuals,
      errors: errors || current.errors,
      changes: changes || current.changes,
      actions: actions || current.actions,
    };

    res.json({ success: true, data: projectsDatabase[idx] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. Reset all projects to default mockup
app.post('/api/projects/reset', (req, res) => {
  try {
    projectsDatabase = JSON.parse(JSON.stringify(MOCK_PROJECTS));
    res.json({ success: true, message: 'All projects have been reset to factory military specifications.' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Intelligent AI APIs using @google/genai

// 6. Gemini-powered generic IPS consultant assistant
app.post('/api/gemini/advisor', async (req, res) => {
  try {
    const { prompt, history } = req.body;
    if (!prompt) {
      return res.status(400).json({ success: false, message: 'Prompt is required' });
    }

    const ai = getGemini();
    const systemInstruction = `
      You are an elite Military Integrated Product Support (IPS) and Logistics Support Analysis (LSA) AI Expert Consultant.
      You guide Korean defense contractors on MIL-STD-1388-1A/2B, GEIA-STD-0007, S1000D, FMEA/FMECA, RAM (Reliability, Maintainability, Availability), LCC (Life Cycle Costing) simulations, and standard technical manual checking.
      Respond in clear, professional, military-domain Korean (한국어).
      Provide structured, deeply detailed, actionable advice. Avoid high-level generic advice, be highly specific with MIL standards, SMR codes (e.g., PAFFF, KBFLD), MTBF/MTTR formulas, and Poisson spares distribution where applicable.
    `;

    // Construct simple context or chat structure
    let formattedContents = '';
    if (history && history.length > 0) {
      history.forEach((h: any) => {
        formattedContents += `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.text}\n`;
      });
    }
    formattedContents += `User: ${prompt}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: formattedContents,
      config: { systemInstruction },
    });

    res.json({ success: true, text: response.text });
  } catch (error: any) {
    console.error('Gemini advisor error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 7. Gemini-powered detailed Integrity Error Analyst
app.post('/api/gemini/analyze-error', async (req, res) => {
  try {
    const { errorItem, systemType } = req.body;
    if (!errorItem) {
      return res.status(400).json({ success: false, message: 'Error item data is required' });
    }

    const ai = getGemini();
    const prompt = `
      시스템 유형: ${systemType || '군용 정밀 체계'}
      오류 정보:
      - 대상 품목번호: ${errorItem.targetItem}
      - 품목명: ${errorItem.targetName}
      - 오류 종류: ${errorItem.type} (MISSING: 누락, DISCREPANCY: 정합성 불일치, SMR_MISMATCH: 정비구분 코드 상이)
      - 검출 근거: ${errorItem.sourceFile}
      - 오류 현황 설명: ${errorItem.description}
      - 현재 조치 권고안: ${errorItem.recommendedAction}

      위 IPS 데이터 검증 오류에 대하여 다음의 체계지원공학적 관점의 정밀 검토 내용을 마크다운 형식으로 작성해주십시오:
      1. **영향 분석**: 해당 불일치가 정비 계획(Maintenance Concept), 군수 장비 산출물(LSA Record) 및 수명주기비용(LCC)에 미칠 수 있는 구체적인 가상 실패 시나리오 및 전술적 위험도.
      2. **정밀 조치 가이드**: 엔지니어가 실무적으로 도면 확인, SMR 코드 결정기준 적용 등 당장 수행해야 하는 3단계 구체적 엔지니어링 행동 계획.
      3. **SMR 코드 해석**: 군수 규격(PAFFF, PCFFF, KBFLF 등)에 부합하는 SMR 코드의 타당성 조언.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: '당신은 방위산업 IPS LSA 검증 엔지니어입니다. 실무 중심의 기술적이고 상세한 조치 계획을 한국어로 답변해 주십시오.',
      },
    });

    res.json({ success: true, text: response.text });
  } catch (error: any) {
    console.error('Gemini error analysis failed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 8. Gemini-powered FMEA suggestions generator
app.post('/api/gemini/fmea-suggest', async (req, res) => {
  try {
    const { partNo, partName, category } = req.body;
    if (!partName) {
      return res.status(400).json({ success: false, message: 'Part name is required' });
    }

    const ai = getGemini();
    const prompt = `
      품목번호: ${partNo || 'TEMP-001'}
      품명: ${partName}
      분류 카테고리: ${category || '기계/전자'}

      위 군수 부품에 대하여 방산 규격 수준의 대표적인 고장 모드(Failure Mode) 2가지를 분석하고, 각각에 대해 다음 필드를 포함하는 완벽한 FMEA 행 데이터를 제안해 주십시오. JSON 형식으로 반드시 전달해야 합니다.

      반환해야 할 JSON 형식 스키마:
      [
        {
          "failureMode": "구체적인 고장 모드명",
          "failureCause": "고장 원인 기술",
          "localEffect": "국부적 영향 (인접 부품)",
          "systemEffect": "체계적 영향 (전체 자주포/UAV/잠수함)",
          "severity": 8, // 심각도 (1-10)
          "occurrence": 3, // 빈도 (1-10)
          "detection": 4, // 탐지성 (1-10)
          "rpn": 96, // RPN = severity * occurrence * detection
          "mitigation": "예방 정비 대책 및 설계 개선 권고"
        }
      ]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        systemInstruction: 'You must output strictly valid JSON conforming to the requested array of FMEA objects. Do not wrap in markdown quotes, only raw JSON.',
      },
    });

    const parsedJson = JSON.parse(response.text.trim());
    res.json({ success: true, suggestions: parsedJson });
  } catch (error: any) {
    console.error('Gemini FMEA suggestion failed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 9. Gemini-powered Technical Manual procedural check & S1000D validation
app.post('/api/gemini/manual-verify', async (req, res) => {
  try {
    const { manualItem } = req.body;
    if (!manualItem) {
      return res.status(400).json({ success: false, message: 'Manual item data is required' });
    }

    const ai = getGemini();
    const prompt = `
      기술교범 모듈 코드: ${manualItem.dmCode}
      절차명: ${manualItem.title}
      투입 인력: ${manualItem.manpower}명
      소요 공구: ${JSON.stringify(manualItem.tools)}
      소요 부품: ${JSON.stringify(manualItem.partsNeeded)}
      경고사항(Warning): ${JSON.stringify(manualItem.warnings)}
      주의사항(Caution): ${JSON.stringify(manualItem.cautions)}
      XML 정합성: ${manualItem.xmlStructureValid ? '정상' : 'XML 오류 검출됨'}

      위 정비 절차에 대해 군용 안전 표준 규정 및 S1000D 사양에 근거하여 다음 항목을 검사하고 마크다운 형태의 피드백을 주십시오:
      1. **안전성 평가**: 경고(Warning) 및 주의사항(Caution)의 누락 여부나 형식적 타당성 검토 (예: 고압, 고열, 감전 관련 미비한 가이드 지적).
      2. **정비 자원 정합성**: 소요 부품 및 투입 인력 대비 공구 세팅의 논리적 모순성 검토.
      3. **S1000D 스키마 교정**: XML 구조 오류(태그 유실 등)가 있을 경우, 이를 해결할 수 있는 올바른 <warning> 또는 <caution> XML 코드 조각 제안.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: '당신은 대한민국 육해공군 군수사령부 기술교범 검증 관제사입니다. 기술교범의 무결성과 정비병의 안전을 위한 혹독하고 상세한 피드백을 제공하십시오.',
      },
    });

    res.json({ success: true, text: response.text });
  } catch (error: any) {
    console.error('Gemini manual verification failed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 10. Gemini-powered Weekly/Compliance Report Generator
app.post('/api/gemini/draft-report', async (req, res) => {
  try {
    const { projectData } = req.body;
    if (!projectData) {
      return res.status(400).json({ success: false, message: 'Project data is required' });
    }

    const ai = getGemini();
    const p = projectData.project;
    const errors = projectData.errors || [];
    const actions = projectData.actions || [];
    const changes = projectData.changes || [];

    const prompt = `
      사업명: ${p.name} (${p.code})
      버전 및 업데이트: ${p.version} / ${p.updatedAt}
      BOM 품목 개수: ${projectData.bom?.length || 0}개
      PSA 항목 수: ${projectData.psa?.length || 0}개
      FMEA 고장 모드 개수: ${projectData.fmea?.length || 0}개
      
      현재 미결 검증 오류 개수: ${errors.filter((e: any) => e.status === 'PENDING').length}개 / 전체 ${errors.length}개
      미결 조치 항목 (Action Items): ${actions.filter((a: any) => a.status !== 'DONE').length}개 / 전체 ${actions.length}개
      최근 설계변경 이력 수: ${changes.length}개

      위 최신 IPS 데이터 정합성 검증 및 활동 통계를 바탕으로, 방위산업체 사내 경영진 및 방사청(DAPA) 제출용 주간 IPS 진행현황 보고서(Weekly Status Report) 초안을 생성해 주십시오.
      반드시 다음 목차를 준수하고, 전문적이며 격식 있는 보고서 서체(개조식 포함)로 작성해 주십시오:
      1. **IPS 업무 종합 요약 (Executive Summary)**
      2. **데이터 정합성(Integrity) 검증 결과 및 중점 해결 이슈** (미결 오류 및 조치계획 분석)
      3. **설계변경(Design Change) 군수지원 영향성 및 리스크 관리**
      4. **종합 건의 및 차주 중점 추진 사항** (RAM 지표 및 가용도 극대화 관점 기재)
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: '방위산업 전문 IPS LSA 총괄 PM 수준의 정돈되고 설득력 있는 문체로 한국어 보고서 보고 체계를 작성해 주십시오. 숫자는 실제 데이터를 정확히 인용해 기재하십시오.',
      },
    });

    res.json({ success: true, text: response.text });
  } catch (error: any) {
    console.error('Gemini report drafting failed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Configure Vite middleware in development or serve static build files in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[IIS SERVER] Running successfully on http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
