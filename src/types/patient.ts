export type AlertStatus = 'critical' | 'warning' | 'ok';

export type AlertCategory = 'critical' | 'attention' | 'informational';

export type Medication = 'Ozempic' | 'Wegovy' | 'Mounjaro' | 'Tirzepatide';

export type SideEffectType = 
  | 'nausea' 
  | 'vomiting' 
  | 'diarrhea' 
  | 'constipation' 
  | 'headache' 
  | 'fatigue' 
  | 'dizziness'
  | 'abdominal_pain';

export interface WeightRecord {
  date: string;
  weight: number;
}

export interface SideEffect {
  id: string;
  type: SideEffectType;
  severity: number; // 1-10
  date: string;
  notes?: string;
}

export interface DoseChange {
  id: string;
  dose: string;
  date: string;
  status: 'completed' | 'current' | 'planned';
}

export interface EnhancedAlert {
  id: string;
  category: AlertCategory;
  reason: string;
  isReviewed: boolean;
}

export interface ActivityItem {
  id: string;
  type: 'weight_logged' | 'side_effect_reported' | 'check_in' | 'missed_dose' | 'dose_taken';
  date: string;
  description: string;
  patientId: string;
  patientName: string;
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  sex: 'Male' | 'Female';
  medication: Medication;
  dose: string;
  doseHistory: DoseChange[];
  startDate: string;
  initialWeight: number;
  currentWeight: number;
  targetWeight: number;
  weightHistory: WeightRecord[];
  sideEffects: SideEffect[];
  adherenceRate: number; // 0-100
  lastCheckIn: string;
  /** 'app' quando os dados vêm do que o próprio paciente registrou no app. */
  source?: 'app';
}

export interface PatientWithAlert extends Patient {
  status: AlertStatus;
  alertReasons: string[];
  enhancedAlerts: EnhancedAlert[];
}

export interface AddPatientFormData {
  name: string;
  age: number;
  sex: 'Male' | 'Female';
  medication: Medication;
  dose: string;
  initialWeight: number;
  currentWeight: number;
  targetWeight: number;
}