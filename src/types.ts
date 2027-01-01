export type TabId = 'mi-dia' | 'automatika' | 'vida' | 'independencia';

export type EnergyLevel = 'alta' | 'media' | 'baja';

export type DayMode = 'home-office' | 'presencial';

export type DayKey =
  | 'lunes'
  | 'martes'
  | 'miercoles'
  | 'jueves'
  | 'viernes'
  | 'sabado'
  | 'domingo';

export type BlockCategory =
  | 'gym'
  | 'chimal'
  | 'juan'
  | 'comida'
  | 'aseo'
  | 'automatika'
  | 'juego'
  | 'cierre';

export interface TaskItem {
  id: string;
  text: string;
  done: boolean;
  optional?: boolean;
  micro?: boolean; // Tarea de ~15 min sugerida en energía baja
  note?: string;
}

export interface DayBlock {
  id: string;
  timeRange: string;
  title: string;
  subtitle: string;
  category: BlockCategory;
  protectedBlock?: boolean;
  tasks: TaskItem[];
}

export interface PriorityItem {
  id: string;
  domain: 'vida' | 'chimal' | 'automatika';
  label: string;
  text: string;
  done: boolean;
}

export interface NightCloseEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mood: 'excelente' | 'bien' | 'normal' | 'pesado';
  winOfDay: string;
  note: string;
  tomorrowPriorities: {
    vida: string;
    chimal: string;
    automatika: string;
  };
  appliedToDay?: boolean;
}

export interface BalanceLog {
  id: string;
  date: string;
  type: 'vender' | 'construir';
  minutes: number;
  note: string;
}

export interface ProductChecklist {
  demo: boolean;
  precio: boolean;
  pitch: boolean;
}

export interface AutomatikaProduct {
  id: string;
  name: string;
  description: string;
  priceMxn: number;
  status: 'listo' | 'en-proceso' | 'idea';
  checklist: ProductChecklist;
  pitchNote: string;
}

export type ProspectStage = 'contacto' | 'demo' | 'propuesta' | 'cerrado';

export interface Prospect {
  id: string;
  name: string;
  business: string;
  product: string;
  amountMxn: number;
  stage: ProspectStage;
  nextStep: string;
  notes: string;
  createdAt: string;
  closedAt?: string;
  linkedIncomeId?: string;
}

export interface GymDay {
  day: DayKey;
  label: string;
  shortLabel: string;
  routine: string;
  completed: boolean;
  isRest?: boolean;
}

export interface AutonomyStage {
  id: number;
  title: string;
  description: string;
  criteria: string;
  completed: boolean;
  completedDate?: string;
}

export interface Recipe {
  id: string;
  name: string;
  timeMinutes: number;
  portions: number;
  protein: string;
  ingredients: string[];
  steps: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  category: 'proteina' | 'verdura' | 'despensa' | 'limpieza' | 'otros';
  checked: boolean;
}

export interface QuickNote {
  id: string;
  scope: 'juan' | 'casa';
  text: string;
  createdAt: string;
}

export interface IncomeEntry {
  id: string;
  date: string;
  source: string;
  category: 'automatika' | 'extra' | 'reembolso' | 'otro';
  amountMxn: number;
  note: string;
  prospectId?: string;
}

export interface Milestone {
  id: string;
  title: string;
  subtitle: string;
  targetMxn: number;
}

export interface AppState {
  version: number;
  lastSavedAt: string;
  currentDate: string; // YYYY-MM-DD para reset diario suave
  energy: EnergyLevel;
  heavyDayMode: boolean;
  dayMode: DayMode;
  juanAutonomous: boolean;
  activeAseoDayOverride: DayKey | null;
  priorities: PriorityItem[];
  blocks: DayBlock[];
  nightCloses: NightCloseEntry[];

  // Motor Automatika
  sellMinutes: number;
  buildMinutes: number;
  balanceLogs: BalanceLog[];
  products: AutomatikaProduct[];
  prospects: Prospect[];

  // Vida, Casa y Juan
  gymWeek: GymDay[];
  zeroJunkDates: string[]; // Fechas YYYY-MM-DD selladas
  waterGlasses: number;
  waterGoal: number;
  autonomyStages: AutonomyStage[];
  recipes: Recipe[];
  groceries: GroceryItem[];
  notes: QuickNote[];

  // Independencia
  privacyHidden: boolean;
  milestones: Milestone[];
  monthlyGoalOverride: number | null; // Si null, calcula de ingresos del mes actual
  emergencyCurrentMxn: number;
  emergencyTargetMxn: number;
  incomes: IncomeEntry[];
}
