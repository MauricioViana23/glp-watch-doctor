import { Medication, SideEffectType, WeightRecord } from '@/types/patient';

export type DoseStatus = 'taken' | 'scheduled';

export interface DoseEvent {
  id: string;
  medication: Medication;
  doseMg: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: DoseStatus;
}

export interface SymptomLog {
  id: string;
  type: SideEffectType;
  severity: number; // 1-10
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface PatientProgram {
  name: string;
  durationDays: number;
  startDate: string; // YYYY-MM-DD
}

export interface PatientAppData {
  firstName: string;
  fullName: string;
  age: number;
  sex: 'Male' | 'Female';
  doctorName: string;
  clinicName: string;
  program: PatientProgram;
  medication: Medication;
  doseMg: number;
  reminderEnabled: boolean;
  initialWeight: number;
  targetWeight: number;
  weightHistory: WeightRecord[];
  doses: DoseEvent[];
  symptoms: SymptomLog[];
}
