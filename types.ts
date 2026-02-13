
export type SubprojectCategory = 'Civil' | 'Utilidades' | 'Processo' | 'Equipamento';
export type SubprojectType = 'Projeto' | 'Retrofit';
export type SubprojectStatus = 'Estimado' | 'Orçado' | 'Inativo';

export const SUBPROJECT_CATEGORIES: SubprojectCategory[] = ['Civil', 'Utilidades', 'Processo', 'Equipamento'];

export type ProjectStatus = 
  | 'Criado' | 'Enviado' | 'Aprovado' | 'Reprovado' 
  | 'Não Iniciado' | 'Andamento' | 'Concluído' | 'Atrasado' | 'StdBy' | 'Entregue';

export type ProjectContext = 'Iniciativa' | 'BP';
export type ProjectLevel = 'A' | 'B' | 'C';

export interface UserDelegation {
  toUsername: string;
  toName: string;
  startDate: number;
  endDate: number;
}

export interface UserData {
  id?: string;
  name: string;
  username: string;
  password?: string;
  unit: string;
  regional: string;
  manager: string; // Nome legado
  managerUsername?: string; // ID hierárquico
  regionalManager: string;
  active?: boolean;
  approved: boolean;
  isAdmin?: boolean;
  x?: number; // Posição visual no organograma
  y?: number;
  delegation?: UserDelegation;
  // Telemetria de Uso
  accessCount?: number;
  totalTimeMinutes?: number;
  lastLogin?: number;
}

export interface LessonLearned {
  id: string;
  description: string;
  impactArea: string;
  stage: 'Engenharia Preliminar' | 'Engenharia Detalhada' | 'Suprimentos' | 'Execução' | 'Aceite';
  impacts: ('prazo' | 'custo' | 'qualidade' | 'segurança' | 'imagem')[];
  type: 'Boa prática' | 'Problema Pontual' | 'Problema Recorrente';
  probability: 'baixo' | 'médio' | 'alto';
  applicability: 'Geral' | 'Específica';
  createdAt: number;
  createdBy: string;
}

export interface ProjectCustomField {
  id: string;
  title: string;
  description: string;
}

export interface ProjectKPI {
  id: string;
  label: string;
  targetValue: string;
}

export interface HandoverInfo {
  recipient: string;
  databookDelivered: boolean;
  deliveryDate: number;
}

export interface Deliverable {
  id: string;
  stage: number;
  title: string;
  isMandatory: boolean;
  status: ProjectStatus;
  completionDate?: number;
  attachments?: Attachment[];
}

export interface ProjectScores {
  financial: number;
  technical: number;
  legal: number;
  stakeholders: number;
}

export interface Attachment {
  id: string;
  fileName: string;
  classification: string;
  uploadDate: number;
  fileSize?: string;
}

export interface AppSettings {
  slaScopeDays: number;
  slaProcurementDays: number;
  slaAcceptanceDays: number;
  percUpfront: number;
  percExecution: number;
  percRetention: number;
  attachmentClassifications: string[];
  units: string[];
}

export interface Subproject {
  id: string;
  title: string;
  category: SubprojectCategory;
  type?: SubprojectType;
  status?: SubprojectStatus;
  value: number; 
  disbursementYear: number;
  observation?: string;
  startMonth: number;
  startYear: number;
  executionMonths: number; 
  rc?: string;
  pc?: string;
  revisedValue?: number;
  isDelivered?: boolean;
}

export interface FieldChange {
  field: string;
  label: string;
  oldValue: any;
  newValue: any;
}

export interface ProjectVersion {
  versionId: string;
  timestamp: number;
  changedBy: string;
  changeReason: string;
  detailedChanges?: FieldChange[];
  snapshot: Project;
  isCritical?: boolean;
}

export interface Project {
  id: string;
  code: string;
  context: ProjectContext;
  category: string;
  subcategory: string;
  fiscalYear: number;
  investmentOrder?: string;
  budgetOI?: number;
  referenceProject?: string;
  physicalProgress?: number;
  financialProgress?: number;
  name: string;
  description?: string;
  unit: string;
  coeOwner: string;
  executionOwner?: string;
  pmOwner?: string;
  status: ProjectStatus;
  level: ProjectLevel;
  score: number;
  isPriority: boolean;
  priorityJustification?: string;
  startDate: number;
  endDate: number;
  startYear: number;
  endYear: number;
  startupYear: number;
  subprojects: Subproject[];
  deliverables?: Deliverable[];
  attachments?: Attachment[];
  lessonsLearned?: LessonLearned[];
  kpis?: ProjectKPI[];
  customFields?: ProjectCustomField[];
  createdAt: number;
  createdBy?: string;
  versions?: ProjectVersion[];
  handover?: HandoverInfo;
  source?: 'Iniciativa' | 'Excel/Manual';
  includeRO?: boolean;
  includeOPR?: boolean;
  regional?: string;
}

export type SidebarMode = 'fixed-open' | 'fixed-closed' | 'dynamic';

export type ViewState = 'home' | 'dashboard' | 'list' | 'new' | 'analysis' | 'gantt' | 'scurve' | 'histogram' | 'settings' | 'comparison' | 'sap_reconciliation' | 'disbursement_bp' | 'change_management' | 'constructive_standards' | 'retrofit_analysis' | 'file_manager' | 'eligibility_matrix' | 'profile' | 'user_management' | 'report_center' | 'lessons_learned' | 'manual_gps';

export const CATEGORIES = ['Regulatório', 'Expansão', 'Infraestrutura', 'Demais Categorias'];
export const SUBCATEGORIES = ['Linhas', 'Greenfield', 'Utilidades', 'Armazenagem', 'Inovação', 'Manutenção'];

export const MONTHS = [
  { val: 1, label: 'Jan' },
  { val: 2, label: 'Fev' },
  { val: 3, label: 'Mar' },
  { val: 4, label: 'Abr' },
  { val: 5, label: 'Mai' },
  { val: 6, label: 'Jun' },
  { val: 7, label: 'Jul' },
  { val: 8, label: 'Ago' },
  { val: 9, label: 'Set' },
  { val: 10, label: 'Out' },
  { val: 11, label: 'Nov' },
  { val: 12, label: 'Dez' }
];

const currentYear = new Date().getFullYear();
export const YEARS_5YP = Array.from({ length: 5 }, (_, i) => currentYear + i);
export const YEARS_INICIATIVAS = YEARS_5YP;
export const YEARS_SELECTION = Array.from({ length: 15 }, (_, i) => 2022 + i);
