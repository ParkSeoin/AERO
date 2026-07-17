/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Types for IPS Intelligence Suite (IIS)

export interface Project {
  id: string;
  name: string;
  code: string;
  systemType: string; // e.g., "Engine System", "UAV Payload", "Radar"
  version: string;
  updatedAt: string;
}

export interface BomItem {
  partNo: string;
  partName: string;
  qty: number;
  unit: string;
  level: number;
  parentPartNo?: string;
  maintenanceCode?: string; // SMR Code (Source, Maintenance, Recoverability)
  category?: string; // e.g., "Structure", "Electronic", "Hydraulic"
  remarks?: string;
}

export interface PsaItem {
  partNo: string;
  partName: string;
  smrCode: string; // Source, Maintenance, Recoverability
  mtbf: number; // Mean Time Between Failures
  mttr: number; // Mean Time To Repair
  unitCost: number;
  essentialityCode: string; // MEC (Mission Essentiality Code)
  operatingHoursPerYear: number;
}

export interface FmeaItem {
  partNo: string;
  partName: string;
  failureMode: string;
  failureCause: string;
  localEffect: string;
  systemEffect: string;
  severity: number; // 1 to 10
  occurrence: number; // 1 to 10
  detection: number; // 1 to 10
  rpn: number; // RPN = Severity * Occurrence * Detection
  mitigation: string;
}

export interface SparePartsItem {
  partNo: string;
  partName: string;
  failureRate: number; // per 10^6 hours
  operatingQty: number;
  leadTimeMonths: number; // 조달기간 (월)
  requiredConfidence: number; // 신뢰수준 (e.g., 0.90, 0.95)
  recommendedSpares: number; // 계산된 예비품 권장수량
}

export interface TechnicalManualItem {
  dmCode: string; // Data Module Code (S1000D)
  title: string;
  procedureNo: string;
  manpower: number;
  tools: string[];
  partsNeeded: string[];
  warnings: string[];
  cautions: string[];
  xmlStructureValid: boolean;
  contentVerified: boolean;
}

export interface IntegrityError {
  id: string;
  type: 'MISSING' | 'DISCREPANCY' | 'DUPLICATE' | 'SMR_MISMATCH';
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  targetItem: string; // Part Number
  targetName: string;
  sourceFile: string; // e.g., "BOM.xlsx", "PSA.xlsx"
  description: string;
  recommendedAction: string;
  status: 'PENDING' | 'RESOLVED' | 'IGNORED';
  assignee?: string;
}

export interface DesignChange {
  id: string;
  partNo: string;
  partName: string;
  changeType: 'ADD' | 'DELETE' | 'MODIFY';
  beforeValue?: string;
  afterValue?: string;
  reason: string;
  date: string;
  affectedDocuments: {
    psa: boolean;
    fmea: boolean;
    spares: boolean;
    manuals: boolean;
    training: boolean;
  };
}

export interface ActionItem {
  id: string;
  title: string;
  targetPartNo: string;
  category: 'PSA' | 'FMEA' | 'RAM' | 'MANUAL' | 'SPARES';
  assignee: string;
  dueDate: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  notes: string;
}

export interface LccSimulationResult {
  policyName: string;
  repairCost: number;
  exchangeCost: number;
  depotCost: number;
  transportCost: number;
  totalCost: number;
  downtimeHours: number;
}

export interface ProjectData {
  project: Project;
  bom: BomItem[];
  psa: PsaItem[];
  fmea: FmeaItem[];
  spares: SparePartsItem[];
  manuals: TechnicalManualItem[];
  errors: IntegrityError[];
  changes: DesignChange[];
  actions: ActionItem[];
}
