import { Patient, PatientWithAlert, AlertStatus } from '@/types/patient';

const DAYS_WITHOUT_WEIGHT_WARNING = 14;
const NAUSEA_SEVERITY_THRESHOLD = 7;
const NAUSEA_COUNT_THRESHOLD = 2;
const ADHERENCE_WARNING_THRESHOLD = 80;
const WEIGHT_LOSS_THRESHOLD_KG_PER_WEEK = 0.2;
const STALL_WEEKS_THRESHOLD = 4;

function daysSinceDate(dateString: string): number {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = now.getTime() - date.getTime();
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

function getLastWeightDate(patient: Patient): string | null {
  if (patient.weightHistory.length === 0) return null;
  const sorted = [...patient.weightHistory].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  return sorted[0].date;
}

function hasVomiting(patient: Patient): boolean {
  return patient.sideEffects.some(se => se.type === 'vomiting');
}

function hasHighNauseaCount(patient: Patient): number {
  return patient.sideEffects.filter(
    se => se.type === 'nausea' && se.severity >= NAUSEA_SEVERITY_THRESHOLD
  ).length;
}

function getWeeklyWeightLoss(patient: Patient): number | null {
  if (patient.weightHistory.length < STALL_WEEKS_THRESHOLD) return null;
  
  const sorted = [...patient.weightHistory].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  
  const recent = sorted.slice(-STALL_WEEKS_THRESHOLD);
  if (recent.length < STALL_WEEKS_THRESHOLD) return null;
  
  const firstWeight = recent[0].weight;
  const lastWeight = recent[recent.length - 1].weight;
  const totalLoss = firstWeight - lastWeight;
  const weeks = STALL_WEEKS_THRESHOLD;
  
  return totalLoss / weeks;
}

export function calculatePatientAlert(patient: Patient): PatientWithAlert {
  const alertReasons: string[] = [];
  let status: AlertStatus = 'ok';

  // Critical: Vomiting recorded
  if (hasVomiting(patient)) {
    status = 'critical';
    alertReasons.push('Vomiting reported');
  }

  // Critical: Nausea ≥7 in 2+ check-ins
  const highNauseaCount = hasHighNauseaCount(patient);
  if (highNauseaCount >= NAUSEA_COUNT_THRESHOLD) {
    status = 'critical';
    alertReasons.push(`Severe nausea (≥7) reported ${highNauseaCount} times`);
  }

  // Warning: No weight recorded for 14+ days
  const lastWeightDate = getLastWeightDate(patient);
  if (lastWeightDate) {
    const daysSince = daysSinceDate(lastWeightDate);
    if (daysSince >= DAYS_WITHOUT_WEIGHT_WARNING) {
      if (status !== 'critical') status = 'warning';
      alertReasons.push(`No weight recorded for ${daysSince} days`);
    }
  }

  // Warning: Adherence <80%
  if (patient.adherenceRate < ADHERENCE_WARNING_THRESHOLD) {
    if (status !== 'critical') status = 'warning';
    alertReasons.push(`Low adherence: ${patient.adherenceRate}%`);
  }

  // Warning: Weight loss <0.2kg/week for 4 weeks
  const weeklyLoss = getWeeklyWeightLoss(patient);
  if (weeklyLoss !== null && weeklyLoss < WEIGHT_LOSS_THRESHOLD_KG_PER_WEEK) {
    if (status !== 'critical') status = 'warning';
    alertReasons.push(`Weight loss stalled (${weeklyLoss.toFixed(2)} kg/week)`);
  }

  return {
    ...patient,
    status,
    alertReasons,
  };
}

export function calculateAllPatientAlerts(patients: Patient[]): PatientWithAlert[] {
  return patients.map(calculatePatientAlert);
}

export function getWeekNumber(patient: Patient): number {
  const start = new Date(patient.startDate);
  const now = new Date();
  const diffTime = now.getTime() - start.getTime();
  return Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 7)));
}