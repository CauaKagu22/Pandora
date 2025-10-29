

export type ActionCategory = 'income' | 'creative' | 'restorative';

export interface Action {
  id: string;
  name:string;
  categories: ActionCategory[];
  enthusiasm: number;
  size: number;
  notes?: string;
}

export interface FeelingLog {
  id: string;
  timestamp: Date;
  emotion: string;
  need: string;
  redirectedActionId?: string;
}

export interface CompletedActionLog {
  actionId: string;
  date: string; // YYYY-MM-DD
}

export interface Plan {
  id: string;
  goal: string;
  actions: Action[];
  completedActions: CompletedActionLog[];
  feelingHistory: FeelingLog[];
}

export interface CompletedPlannedAction {
  planId: string;
  actionId: string;
  comment?: string;
}

export interface CompletedOneOffAction {
  id: string; 
  planId: string;
  name: string;
  comment?: string;
}

export interface DailyLog {
  completedPlannedActions: CompletedPlannedAction[];
  completedOneOffActions: CompletedOneOffAction[];
  dailyNotes: string;
}

export interface Review {
  id: string;
  date: string; // YYYY-MM-DD of completion
  periodStartDate: string;
  periodEndDate: string;
  whatWorked: string;
  whatNeedsChange: string;
  whatToRest: string;
  coherenceCheck: string;
  aiFeedback: string;
  completedActionsSummary: { name: string; count: number; planId: string; }[];
}

export interface Settings {
    reviewCycle: number; // in days
}

export interface AppContextType {
  plans: Plan[];
  activePlanId: string | null;
  setActivePlanId: (id: string | null) => void;
  addPlan: (goal: string, actions: Omit<Action, 'size'>[]) => void;
  updatePlan: (planId: string, updates: { goal: string; actions: Omit<Action, 'size'>[] }) => void;
  deletePlan: (planId: string) => void;
  getActivePlan: () => Plan | undefined;
  updateActionInActivePlan: (id: string, updates: Partial<Action>) => void;
  affirmations: string[];
  addAffirmation: (affirmation: string) => void;
  addMultipleAffirmations: (newAffirmations: string[]) => void;
  removeAffirmation: (index: number) => void;
  addFeelingLogToActivePlan: (log: Omit<FeelingLog, 'id' | 'timestamp'>) => void;
  startNewPlan: () => void;
  cancelNewPlan: () => void;
  isCreatingPlan: boolean;
  dailyLogs: Record<string, DailyLog>; // key is "YYYY-MM-DD"
  updateDailyLog: (date: string, logData: DailyLog) => void;
  reviews: Review[];
  addReview: (reviewData: Omit<Review, 'id' | 'date'>) => void;
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
  isReviewDue: () => { due: boolean; startDate?: string; endDate?: string, logsCount?: number };
  apiKey: string | null;
  setApiKey: (key: string) => void;
  importState: (data: any) => boolean;
  dataForExport: () => any;
}