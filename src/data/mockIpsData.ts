/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ProjectData } from '../types';

export const MOCK_PROJECTS: ProjectData[] = [
  {
    project: {
      id: 'proj-k9-eng',
      name: 'K-9 자주포 고성능 디젤엔진 국산화 체계',
      code: 'K9-ENG-2026',
      systemType: 'Engine System',
      version: 'v1.2',
      updatedAt: '2026-07-15 14:30',
    },
    bom: [
      { partNo: 'ENG-1000', partName: '디젤엔진 주동력 장치 어셈블리', qty: 1, unit: 'EA', level: 0, maintenanceCode: 'PAFFF', category: 'Structure' },
      { partNo: 'ENG-1100', partName: '실린더 헤드 & 블록 구조체', qty: 1, unit: 'EA', level: 1, parentPartNo: 'ENG-1000', maintenanceCode: 'PAFFF', category: 'Structure' },
      { partNo: 'ENG-1101', partName: '실린더 가스켓 메탈 패킹', qty: 6, unit: 'EA', level: 2, parentPartNo: 'ENG-1100', maintenanceCode: 'KBFLF', category: 'Structure' },
      { partNo: 'ENG-1102', partName: '피스톤 왕복 어셈블리', qty: 6, unit: 'SET', level: 2, parentPartNo: 'ENG-1100', maintenanceCode: 'PCFFF', category: 'Mechanical' },
      { partNo: 'ENG-1200', partName: '연료 직분사 레일 펌프 시스템', qty: 1, unit: 'EA', level: 1, parentPartNo: 'ENG-1000', maintenanceCode: 'PAFFF', category: 'Fuel System' },
      { partNo: 'ENG-1201', partName: '커먼레일 초고압 분사기 (인젝터)', qty: 6, unit: 'EA', level: 2, parentPartNo: 'ENG-1200', maintenanceCode: 'PCFFF', category: 'Fuel System' },
      { partNo: 'ENG-1202', partName: '저압 연료 수송 파이프 라인', qty: 1, unit: 'EA', level: 2, parentPartNo: 'ENG-1200', maintenanceCode: 'PAFLA', category: 'Fuel System' },
      { partNo: 'ENG-1300', partName: '과급 터보차저 어셈블리', qty: 2, unit: 'EA', level: 1, parentPartNo: 'ENG-1000', maintenanceCode: 'PAFFF', category: 'Air Intake' },
      { partNo: 'ENG-1301', partName: '배기 가스 연동 터빈 블레이드', qty: 2, unit: 'EA', level: 2, parentPartNo: 'ENG-1300', maintenanceCode: 'PAFLD', category: 'Air Intake' },
      { partNo: 'ENG-1400', partName: '스마트 엔진 제어 유닛 (ECU)', qty: 1, unit: 'EA', level: 1, parentPartNo: 'ENG-1000', maintenanceCode: 'PAFFF', category: 'Electronic' },
      { partNo: 'ENG-1401', partName: '디지털 온도 압력 복합 센서', qty: 4, unit: 'EA', level: 2, parentPartNo: 'ENG-1400', maintenanceCode: 'PBFLA', category: 'Electronic' },
      { partNo: 'ENG-1500', partName: '고성능 오일 필터 어셈블리', qty: 1, unit: 'EA', level: 1, parentPartNo: 'ENG-1000', maintenanceCode: 'PCFFF', category: 'Hydraulic' },
    ],
    psa: [
      { partNo: 'ENG-1000', partName: '디젤엔진 주동력 장치 어셈블리', smrCode: 'PAFFF', mtbf: 1500, mttr: 12, unitCost: 150000000, essentialityCode: 'I', operatingHoursPerYear: 800 },
      { partNo: 'ENG-1100', partName: '실린더 헤드 & 블록 구조체', smrCode: 'PAFFF', mtbf: 5000, mttr: 24, unitCost: 45000000, essentialityCode: 'I', operatingHoursPerYear: 800 },
      { partNo: 'ENG-1101', partName: '실린더 가스켓 메탈 패킹', smrCode: 'KBFLF', mtbf: 2500, mttr: 4, unitCost: 350000, essentialityCode: 'II', operatingHoursPerYear: 800 },
      { partNo: 'ENG-1102', partName: '피스톤 왕복 어셈블리', smrCode: 'PCFFF', mtbf: 3500, mttr: 8, unitCost: 4200000, essentialityCode: 'I', operatingHoursPerYear: 800 },
      { partNo: 'ENG-1200', partName: '연료 직분사 레일 펌프 시스템', smrCode: 'PAFFF', mtbf: 1200, mttr: 6, unitCost: 18000000, essentialityCode: 'I', operatingHoursPerYear: 800 },
      { partNo: 'ENG-1201', partName: '커먼레일 초고압 분사기 (인젝터)', smrCode: 'PCFFF', mtbf: 850, mttr: 2.5, unitCost: 1200000, essentialityCode: 'I', operatingHoursPerYear: 800 },
      // ENG-1202 is missing from PSA (INTEGRITY ERROR 1)
      { partNo: 'ENG-1300', partName: '과급 터보차저 어셈블리', smrCode: 'PAFFF', mtbf: 980, mttr: 5, unitCost: 22000000, essentialityCode: 'I', operatingHoursPerYear: 800 },
      { partNo: 'ENG-1301', partName: '배기 가스 연동 터빈 블레이드', smrCode: 'PAFLD', mtbf: 1600, mttr: 4, unitCost: 3800000, essentialityCode: 'I', operatingHoursPerYear: 800 },
      { partNo: 'ENG-1400', partName: '스마트 엔진 제어 유닛 (ECU)', smrCode: 'PDFFF', mtbf: 4500, mttr: 1.5, unitCost: 15400000, essentialityCode: 'I', operatingHoursPerYear: 800 }, // SMR Code mismatch (PDFFF in PSA, PAFFF in BOM) (INTEGRITY ERROR 2)
      { partNo: 'ENG-1401', partName: '디지털 온도 압력 복합 센서', smrCode: 'PBFLA', mtbf: 2800, mttr: 1, unitCost: 450000, essentialityCode: 'II', operatingHoursPerYear: 800 },
      // ENG-1500 has description/quantity discrepancy (INTEGRITY ERROR 3: qty 2 in PSA, but 1 in BOM)
    ],
    fmea: [
      { partNo: 'ENG-1101', partName: '실린더 가스켓 메탈 패킹', failureMode: '고온 팽창으로 인한 압착 파손', failureCause: '엔진 과열 및 냉각수 불량', localEffect: '엔진 가스 누출 및 압력 감쇄', systemEffect: '엔진 출력 저하 및 비정상 정지', severity: 8, occurrence: 3, detection: 4, rpn: 96, mitigation: '메탈 복합 신소재로 변경 및 조임 토크 관리 강화' },
      { partNo: 'ENG-1201', partName: '커먼레일 초고압 분사기 (인젝터)', failureMode: '노즐 미세홀 카본 슬러지 고착', failureCause: '연료 필터링 미흡 및 저질 유류 사용', localEffect: '연료 분사 패턴 불균형 및 불완전 연소', systemEffect: '엔진 부진, 노킹 소음 유발 및 시동 불능', severity: 7, occurrence: 6, detection: 3, rpn: 126, mitigation: '필터 조밀도 2단계 향상 및 노즐 고주파 코팅 적용' },
      { partNo: 'ENG-1301', partName: '배기 가스 연동 터빈 블레이드', failureMode: '고온 피로파괴 및 크랙 발생', failureCause: '초고온 배기가스 지속 접촉', localEffect: '터빈 구동 축 진동 증가', systemEffect: '터보차저 과급 기능 파괴 및 연소실 파손 유발', severity: 9, occurrence: 2, detection: 5, rpn: 90, mitigation: '내열 코팅제(TBC) 두께 확대 및 분기 정밀 점검' },
      { partNo: 'ENG-1400', partName: '스마트 엔진 제어 유닛 (ECU)', failureMode: '반도체 칩셋 논리 연산 오류', failureCause: '엔진실 고온 진동 노출', localEffect: '센서 신호 수신 및 매핑 데이터 왜곡', systemEffect: '비정상 유량 제어 및 긴급 엔진 보호 셧다운', severity: 9, occurrence: 1, detection: 3, rpn: 27, mitigation: '알루미늄 댐퍼 하우징 밀폐 및 내진동 설계 강화' },
      { partNo: 'ENG-1401', partName: '디지털 온도 압력 복합 센서', failureMode: '전기적 쇼트 및 센서 출력 드리프트', failureCause: '커넥터 수분 침투 및 회로 노화', localEffect: '오류 계측값 ECU 송신', systemEffect: '엔진 온도 오진단 및 예비 경보 오작동', severity: 6, occurrence: 4, detection: 4, rpn: 96, mitigation: '방수 등급 IP68 커넥터 밀봉재 적용' },
    ],
    spares: [
      { partNo: 'ENG-1101', partName: '실린더 가스켓 메탈 패킹', failureRate: 400, operatingQty: 6, leadTimeMonths: 6, requiredConfidence: 0.90, recommendedSpares: 4 },
      { partNo: 'ENG-1102', partName: '피스톤 왕복 어셈블리', failureRate: 285.7, operatingQty: 6, leadTimeMonths: 12, requiredConfidence: 0.95, recommendedSpares: 3 },
      { partNo: 'ENG-1201', partName: '커먼레일 초고압 분사기 (인젝터)', failureRate: 1176.5, operatingQty: 6, leadTimeMonths: 9, requiredConfidence: 0.95, recommendedSpares: 8 },
      { partNo: 'ENG-1301', partName: '배기 가스 연동 터빈 블레이드', failureRate: 625, operatingQty: 2, leadTimeMonths: 8, requiredConfidence: 0.90, recommendedSpares: 2 },
      { partNo: 'ENG-1401', partName: '디지털 온도 압력 복합 센서', failureRate: 357.1, operatingQty: 4, leadTimeMonths: 3, requiredConfidence: 0.90, recommendedSpares: 2 },
    ],
    manuals: [
      { dmCode: 'DMC-K9ENG-A-11-00-00A-520A-A', title: '실린더 가스켓 및 피스톤 분해정비 절차', procedureNo: 'MMP-01', manpower: 2, tools: ['정밀 토크렌치', '헤드 고정 리프팅 크레인', '피스톤 링 컴프레셔'], partsNeeded: ['ENG-1101', 'ENG-1102'], warnings: ['어셈블리 인양 시 중량물 낙하에 주의할 것.', '고압 체결볼트 과토크 조임 시 헤드 균열 유발 위험.'], cautions: ['실린더 내벽 미세 이물질 유입 시 피스톤 소착 원인이 되므로 방진 덮개를 적용할 것.'], xmlStructureValid: true, contentVerified: true },
      { dmCode: 'DMC-K9ENG-A-12-00-00A-520A-A', title: '커먼레일 초고압 분사기 인젝터 탈착 및 장착', procedureNo: 'MMP-02', manpower: 1, tools: ['인젝터 전용 플러', '소켓 세트'], partsNeeded: ['ENG-1201'], warnings: ['연료 라인 잔류 압력(최대 2000bar) 제거 전 절대 피팅을 풀지 말 것.'], cautions: ['노즐 팁 충격 방지 보호캡을 탈거 직전까지 유지할 것.'], xmlStructureValid: true, contentVerified: true },
      { dmCode: 'DMC-K9ENG-A-14-00-00A-720A-A', title: 'ECU 펌웨어 업데이트 및 모듈 자가진단 교체', procedureNo: 'MMP-03', manpower: 1, tools: ['군용 진단 노트북', '인터페이스 케이블'], partsNeeded: ['ENG-1400'], warnings: ['업데이트 중 전원이 단절될 경우 플래시 메모리 영구 파손이 발생함.'], cautions: ['정전기 방지 손목 밴드(ESD)를 필히 접지할 것.'], xmlStructureValid: false, contentVerified: false }, // XML Structure Error (S1000D Check Error)
    ],
    errors: [
      { id: 'err-1', type: 'MISSING', severity: 'HIGH', targetItem: 'ENG-1202', targetName: '저압 연료 수송 파이프 라인', sourceFile: 'PSA.xlsx', description: 'BOM 구조에는 저압 연료 수송 파이프 라인(ENG-1202)이 선언되어 있으나, PSA 신뢰성 데이터셋 및 정비분석 목록에서 완전히 유실되었습니다.', recommendedAction: 'PSA 분석 데이터에 해당 품목을 신규 추가하고 신뢰성 계수(MTBF, SMR 코드)를 부여하십시오.', status: 'PENDING', assignee: '김민수 연구원' },
      { id: 'err-2', type: 'SMR_MISMATCH', severity: 'MEDIUM', targetItem: 'ENG-1400', targetName: '스마트 엔진 제어 유닛 (ECU)', sourceFile: 'BOM.xlsx vs PSA.xlsx', description: 'BOM 표준 양식에 SMR 코드가 "PAFFF"로 명시되어 있으나, PSA 데이터 모듈에는 "PDFFF"(창정비 레벨 교체)로 작성되어 고장 발생 시 정비 계통의 심각한 모순이 발생합니다.', recommendedAction: 'ECU 정비 수준을 확인하여 "PAFFF"(야전 부대 정비)로 일치하도록 PSA 데이터를 수정하십시오.', status: 'PENDING', assignee: '이준호 책임' },
      { id: 'err-3', type: 'DISCREPANCY', severity: 'HIGH', targetItem: 'ENG-1500', targetName: '고성능 오일 필터 어셈블리', sourceFile: 'BOM.xlsx vs PSA.xlsx', description: 'BOM에서는 소요량이 1개(EA)로 기록되어 있으나, PSA 목록에는 수량이 2개로 기록되어 소요 예측 및 LCC 산출 불일치를 유발합니다.', recommendedAction: '체계설계 도면을 검토하여 소요량을 1개로 정정하고 PSA의 수량을 동기화하십시오.', status: 'PENDING', assignee: '박아름 책임' },
      { id: 'err-4', type: 'DISCREPANCY', severity: 'LOW', targetItem: 'ENG-1400', targetName: '스마트 엔진 제어 유닛 (ECU)', sourceFile: 'Manual_DMC.xml', description: 'S1000D 기술교범 데이터 모듈(DMC-K9ENG-A-14-00-00A-720A-A)에서 태그 마감이 제대로 되지 않아 XML 검증기가 오류를 리턴했습니다.', recommendedAction: 'XML 소스 파일 42라인의 마감 태그 </caution> 누락 부분을 검토하여 복구하십시오.', status: 'PENDING', assignee: '정태우 선임' }
    ],
    changes: [
      { id: 'chg-1', partNo: 'ENG-1201', partName: '커먼레일 초고압 분사기 (인젝터)', changeType: 'MODIFY', beforeValue: '인젝터 단일 홀 노즐 (허용압력 1600bar)', afterValue: '초고밀도 멀티 홀 인젝터 (허용압력 2200bar)', reason: '엔진 고온 시 연료 미분화 향상 및 유해 배기가스 절감을 위한 고성능 인젝터 하드웨어 변경 적용', date: '2026-07-10', affectedDocuments: { psa: true, fmea: true, spares: true, manuals: true, training: false } },
      { id: 'chg-2', partNo: 'ENG-1402', partName: '고온 댐퍼 케이블 실딩 슬리브', changeType: 'ADD', beforeValue: '미반영', afterValue: '고전압 실딩 글래스파이버 슬리브', reason: 'ECU 센서 신호 전송 라인 고온 내열 방지 및 전자기 간섭(EMI) 방지 차폐 부품 신규 삽입', date: '2026-07-12', affectedDocuments: { psa: true, fmea: false, spares: true, manuals: true, training: true } },
    ],
    actions: [
      { id: 'act-1', title: '연료 파이프라인 (ENG-1202) SMR 및 MTBF 산정', targetPartNo: 'ENG-1202', category: 'PSA', assignee: '김민수 연구원', dueDate: '2026-07-20', status: 'IN_PROGRESS', notes: 'BOM과의 누락 정합성 검사에서 검출됨. 협력업체 공급 데이터 수집 중.' },
      { id: 'act-2', title: 'ECU (ENG-1400) SMR 코드 PAFFF 정정', targetPartNo: 'ENG-1400', category: 'PSA', assignee: '이준호 책임', dueDate: '2026-07-18', status: 'TODO', notes: 'BOM 정합성 "PAFFF"와 PSA "PDFFF" 불일치 해결 목적. 야전정비 적합 판단.' },
      { id: 'act-3', title: '인젝터 노즐 FMEA 고장모드 및 RPN 전면 재평가', targetPartNo: 'ENG-1201', category: 'FMEA', assignee: '박아름 책임', dueDate: '2026-07-25', status: 'TODO', notes: '설계 변경(멀티 홀 인젝터 변경)에 수반되는 신규 고장 시나리오 분석 필요.' },
      { id: 'act-4', title: 'ECU 기술교범 XML 데이터 모듈 태그 교정', targetPartNo: 'ENG-1400', category: 'MANUAL', assignee: '정태우 선임', dueDate: '2026-07-19', status: 'DONE', notes: 'XML 스키마 마감 태그 유실 오류 복구 및 기술교범 시스템 반영 완료.' }
    ]
  },
  {
    project: {
      id: 'proj-uav-com',
      name: 'UAV 차세대 광대역 전술통신 중계 모듈',
      code: 'UAV-TCOM-2026',
      systemType: 'UAV Payload',
      version: 'v2.0',
      updatedAt: '2026-07-10 11:15',
    },
    bom: [
      { partNo: 'UAV-2000', partName: '전술 통신 중계 랙 시스템 어셈블리', qty: 1, unit: 'EA', level: 0, maintenanceCode: 'PAFFF', category: 'Structure' },
      { partNo: 'UAV-2100', partName: 'RF 전력 증폭기 유닛 (HPA)', qty: 2, unit: 'EA', level: 1, parentPartNo: 'UAV-2000', maintenanceCode: 'PAFFF', category: 'Electronic' },
      { partNo: 'UAV-2101', partName: '질화갈륨(GaN) 전력 트랜지스터', qty: 2, unit: 'EA', level: 2, parentPartNo: 'UAV-2100', maintenanceCode: 'PCFFF', category: 'Electronic' },
      { partNo: 'UAV-2200', partName: '소형 고이득 위상배열 지향성 안테나', qty: 1, unit: 'EA', level: 1, parentPartNo: 'UAV-2000', maintenanceCode: 'PAFFF', category: 'RF System' },
      { partNo: 'UAV-2201', partName: '다채널 안테나 스위칭 모듈', qty: 1, unit: 'EA', level: 2, parentPartNo: 'UAV-2200', maintenanceCode: 'PCFLF', category: 'RF System' },
      { partNo: 'UAV-2300', partName: '중앙 신호 처리 기저대역 프로세서(DSP)', qty: 1, unit: 'EA', level: 1, parentPartNo: 'UAV-2000', maintenanceCode: 'PAFFF', category: 'Electronic' },
      { partNo: 'UAV-2301', partName: '밀리터리 등급 초고속 FPGA 모듈', qty: 1, unit: 'EA', level: 2, parentPartNo: 'UAV-2300', maintenanceCode: 'KBFLF', category: 'Electronic' },
      { partNo: 'UAV-2400', partName: '밀폐식 복합 공랭 팬 쿨링 모듈', qty: 2, unit: 'EA', level: 1, parentPartNo: 'UAV-2000', maintenanceCode: 'PCFFF', category: 'Structure' },
    ],
    psa: [
      { partNo: 'UAV-2000', partName: '전술 통신 중계 랙 시스템 어셈블리', smrCode: 'PAFFF', mtbf: 2500, mttr: 4, unitCost: 120000000, essentialityCode: 'I', operatingHoursPerYear: 1200 },
      { partNo: 'UAV-2100', partName: 'RF 전력 증폭기 유닛 (HPA)', smrCode: 'PAFFF', mtbf: 1100, mttr: 1.5, unitCost: 35000000, essentialityCode: 'I', operatingHoursPerYear: 1200 },
      { partNo: 'UAV-2101', partName: '질화갈륨(GaN) 전력 트랜지스터', smrCode: 'PCFFF', mtbf: 3200, mttr: 0.5, unitCost: 4500000, essentialityCode: 'I', operatingHoursPerYear: 1200 },
      { partNo: 'UAV-2200', partName: '소형 고이득 위상배열 지향성 안테나', smrCode: 'PAFFF', mtbf: 1800, mttr: 2, unitCost: 55000000, essentialityCode: 'I', operatingHoursPerYear: 1200 },
      { partNo: 'UAV-2201', partName: '다채널 안테나 스위칭 모듈', smrCode: 'PCFLF', mtbf: 4000, mttr: 1, unitCost: 8200000, essentialityCode: 'II', operatingHoursPerYear: 1200 },
      { partNo: 'UAV-2300', partName: '중앙 신호 처리 기저대역 프로세서(DSP)', smrCode: 'PAFFF', mtbf: 1500, mttr: 1, unitCost: 28000000, essentialityCode: 'I', operatingHoursPerYear: 1200 },
      // UAV-2301 is missing from PSA (INTEGRITY ERROR 1)
      { partNo: 'UAV-2400', partName: '밀폐식 복합 공랭 팬 쿨링 모듈', smrCode: 'PCFFF', mtbf: 850, mttr: 1.2, unitCost: 1500000, essentialityCode: 'I', operatingHoursPerYear: 1200 },
    ],
    fmea: [
      { partNo: 'UAV-2101', partName: '질화갈륨(GaN) 전력 트랜지스터', failureMode: '열 폭주에 의한 내부 게이트 소모', failureCause: '송신 출력 집중 및 과열 상태 지속', localEffect: '송신 출력 차단 및 이득 감쇄', systemEffect: '무인기 지상국과의 데이터 링크 장거리 송수신 거리 급감', severity: 9, occurrence: 4, detection: 3, rpn: 108, mitigation: '열전소자 하우징 융합 및 실시간 다이나믹 출력 제어 알고리즘 탑재' },
      { partNo: 'UAV-2400', partName: '밀폐식 복합 공랭 팬 쿨링 모듈', failureMode: '팬 모터 축 베어링 마모 소착', failureCause: '고고도 저온 고속 운전 누적 및 윤활유 증발', localEffect: '팬 기계적 구동 정지', systemEffect: '랙 내부 모듈 온도 급등으로 전체 통신 시스템 보호 정지 유발', severity: 8, occurrence: 5, detection: 4, rpn: 160, mitigation: '듀얼 볼 베어링 무유식 공랭식 팬으로 교체 검토' },
    ],
    spares: [
      { partNo: 'UAV-2100', partName: 'RF 전력 증폭기 유닛 (HPA)', failureRate: 909.1, operatingQty: 2, leadTimeMonths: 10, requiredConfidence: 0.95, recommendedSpares: 3 },
      { partNo: 'UAV-2101', partName: '질화갈륨(GaN) 전력 트랜지스터', failureRate: 312.5, operatingQty: 2, leadTimeMonths: 6, requiredConfidence: 0.90, recommendedSpares: 1 },
      { partNo: 'UAV-2400', partName: '밀폐식 복합 공랭 팬 쿨링 모듈', failureRate: 1176.5, operatingQty: 2, leadTimeMonths: 3, requiredConfidence: 0.95, recommendedSpares: 2 },
    ],
    manuals: [
      { dmCode: 'DMC-UAVT-A-21-00-00A-520A-A', title: 'HPA 증폭 모듈 고장 자가진단 및 긴급 교체절차', procedureNo: 'MMP-UAV-01', manpower: 1, tools: ['ESD 전용 육각렌치', '디지털 멀티미터'], partsNeeded: ['UAV-2100'], warnings: ['장치 내부 고전압 충전부가 존재하므로 고장 진단 전 반드시 정전원 공급을 완전 차단할 것.'], cautions: ['ESD 정전기 방지 조치를 수행하고 메인 소켓 정밀 피팅 구조에 무리한 기계적 토크 가력을 가하지 말 것.'], xmlStructureValid: true, contentVerified: true },
    ],
    errors: [
      { id: 'err-uav-1', type: 'MISSING', severity: 'HIGH', targetItem: 'UAV-2301', targetName: '밀리터리 등급 초고속 FPGA 모듈', sourceFile: 'PSA.xlsx', description: 'BOM 구조의 DSP 보드 하위 소요 품목인 FPGA 모듈(UAV-2301)이 PSA 신뢰성 계수 분석에서 전면 누락되었습니다.', recommendedAction: 'FPGA 단품의 수명 데이터 및 부하 조건별 MTBF 정보를 신규 수집하여 정비분석 시스템에 입력하십시오.', status: 'PENDING', assignee: '강동원 선임' }
    ],
    changes: [],
    actions: []
  }
];
