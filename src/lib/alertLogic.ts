import { Patient, PatientWithAlert, AlertStatus, EnhancedAlert, SideEffectType } from '@/types/patient';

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
  const enhancedAlerts: EnhancedAlert[] = [];
  let status: AlertStatus = 'ok';

  // Critical: Vomiting recorded
  if (hasVomiting(patient)) {
    status = 'critical';
    alertReasons.push('Vomiting reported');
    enhancedAlerts.push({
      id: `alert-vomiting-${patient.id}`,
      category: 'critical',
      reason: 'Vomiting reported - may indicate medication intolerance',
      isReviewed: false,
    });
  }

  // Critical: Nausea ≥7 in 2+ check-ins
  const highNauseaCount = hasHighNauseaCount(patient);
  if (highNauseaCount >= NAUSEA_COUNT_THRESHOLD) {
    status = 'critical';
    alertReasons.push(`Severe nausea (≥7) reported ${highNauseaCount} times`);
    enhancedAlerts.push({
      id: `alert-nausea-${patient.id}`,
      category: 'critical',
      reason: `Severe nausea (severity ≥7) reported ${highNauseaCount} times`,
      isReviewed: false,
    });
  }

  // Attention: No weight recorded for 14+ days
  const lastWeightDate = getLastWeightDate(patient);
  if (lastWeightDate) {
    const daysSince = daysSinceDate(lastWeightDate);
    if (daysSince >= DAYS_WITHOUT_WEIGHT_WARNING) {
      if (status !== 'critical') status = 'warning';
      alertReasons.push(`No weight recorded for ${daysSince} days`);
      enhancedAlerts.push({
        id: `alert-weight-${patient.id}`,
        category: 'attention',
        reason: `No weight recorded for ${daysSince} days`,
        isReviewed: false,
      });
    }
  }

  // Attention: Adherence <80%
  if (patient.adherenceRate < ADHERENCE_WARNING_THRESHOLD) {
    if (status !== 'critical') status = 'warning';
    alertReasons.push(`Low adherence: ${patient.adherenceRate}%`);
    enhancedAlerts.push({
      id: `alert-adherence-${patient.id}`,
      category: 'attention',
      reason: `Low medication adherence: ${patient.adherenceRate}%`,
      isReviewed: false,
    });
  }

  // Attention: Weight loss <0.2kg/week for 4 weeks
  const weeklyLoss = getWeeklyWeightLoss(patient);
  if (weeklyLoss !== null && weeklyLoss < WEIGHT_LOSS_THRESHOLD_KG_PER_WEEK) {
    if (status !== 'critical') status = 'warning';
    alertReasons.push(`Weight loss stalled (${weeklyLoss.toFixed(2)} kg/week)`);
    enhancedAlerts.push({
      id: `alert-stall-${patient.id}`,
      category: 'attention',
      reason: `Weight loss stalled at ${weeklyLoss.toFixed(2)} kg/week over past ${STALL_WEEKS_THRESHOLD} weeks`,
      isReviewed: false,
    });
  }

  // Informational: Good progress (only if no other alerts)
  if (enhancedAlerts.length === 0) {
    const weekNumber = getWeekNumber(patient);
    const totalLoss = patient.initialWeight - patient.currentWeight;
    if (totalLoss > 3 && weekNumber >= 4) {
      enhancedAlerts.push({
        id: `alert-progress-${patient.id}`,
        category: 'informational',
        reason: `On track: ${totalLoss.toFixed(1)} kg lost over ${weekNumber} weeks`,
        isReviewed: false,
      });
    }
  }

  return {
    ...patient,
    status,
    alertReasons,
    enhancedAlerts,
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

// Clinical insight generation (rule-based, safe semantics)
export function generateClinicalInsight(patient: PatientWithAlert): {
  summary: string;
  evidenceContext: string;
} {
  const weekNumber = getWeekNumber(patient);
  const totalLoss = patient.initialWeight - patient.currentWeight;
  const weeklyLossRate = totalLoss / Math.max(1, weekNumber);
  
  // Check for consecutive nausea
  const nauseaEvents = patient.sideEffects.filter(se => se.type === 'nausea');
  const hasConsecutiveNausea = nauseaEvents.length >= 2;
  const highSeverityNausea = nauseaEvents.filter(se => se.severity >= 7);
  
  // Check for vomiting
  const hasVomitingEvents = patient.sideEffects.some(se => se.type === 'vomiting');
  
  // Weight stall check
  const isWeightStalled = weeklyLossRate < 0.2 && weekNumber > 4;
  
  // Build insight based on patient state
  if (hasVomitingEvents) {
    return {
      summary: `Vomiting episode reported. Current weight loss trajectory observed at ${totalLoss.toFixed(1)} kg over ${weekNumber} weeks.`,
      evidenceContext: 'Clinical studies indicate that gastrointestinal events may occur during dose titration and typically diminish over time at a stable dose.',
    };
  }
  
  if (hasConsecutiveNausea && highSeverityNausea.length >= 2) {
    const isProgressing = weeklyLossRate >= 0.3;
    return {
      summary: `Persistent nausea reported over ${nauseaEvents.length} check-ins, with ${isProgressing ? 'adequate' : 'limited'} weight loss progression.`,
      evidenceContext: 'Clinical studies such as STEP-1 describe gradual improvement in gastrointestinal tolerability after 4–8 weeks at a stable dose.',
    };
  }
  
  if (isWeightStalled) {
    return {
      summary: `Weight loss rate observed at ${weeklyLossRate.toFixed(2)} kg/week over the past ${weekNumber} weeks. Current dose: ${patient.dose}.`,
      evidenceContext: 'Literature indicates that weight loss response varies by individual, and dose optimization may be associated with improved outcomes.',
    };
  }
  
  if (patient.adherenceRate < 80) {
    return {
      summary: `Medication adherence observed at ${patient.adherenceRate}%. Weight change of ${totalLoss.toFixed(1)} kg recorded since treatment start.`,
      evidenceContext: 'Studies show that consistent medication adherence is associated with improved treatment outcomes in GLP-1 receptor agonist therapy.',
    };
  }
  
  // Good progress
  if (weeklyLossRate >= 0.5 && patient.adherenceRate >= 90) {
    return {
      summary: `Weight loss trajectory observed at ${weeklyLossRate.toFixed(2)} kg/week over ${weekNumber} weeks, with ${patient.adherenceRate}% adherence.`,
      evidenceContext: 'This rate is within the expected range reported in phase 3 clinical trials for the current medication class.',
    };
  }
  
  // Default neutral insight
  return {
    summary: `Patient is in week ${weekNumber} of treatment with ${patient.medication} ${patient.dose}. Total weight change: ${totalLoss.toFixed(1)} kg.`,
    evidenceContext: 'Continued monitoring allows for observation of treatment response patterns over time.',
  };
}

// Side effect frequency calculation
export function calculateSideEffectFrequency(patient: Patient): {
  type: SideEffectType;
  label: string;
  weeksWithEffect: number;
  totalWeeks: number;
  percentage: number;
}[] {
  const weekNumber = getWeekNumber(patient);
  const sideEffectTypes: SideEffectType[] = ['nausea', 'vomiting', 'diarrhea', 'constipation', 'headache', 'fatigue', 'dizziness', 'abdominal_pain'];
  
  const frequency = sideEffectTypes.map(type => {
    const events = patient.sideEffects.filter(se => se.type === type);
    // Count unique weeks with this side effect
    const uniqueWeeks = new Set(events.map(e => {
      const eventDate = new Date(e.date);
      const startDate = new Date(patient.startDate);
      const weekNum = Math.ceil((eventDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 7));
      return weekNum;
    }));
    
    const label = type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
    
    return {
      type,
      label,
      weeksWithEffect: uniqueWeeks.size,
      totalWeeks: weekNumber,
      percentage: Math.round((uniqueWeeks.size / weekNumber) * 100),
    };
  }).filter(f => f.weeksWithEffect > 0);
  
  // Sort by frequency descending
  return frequency.sort((a, b) => b.percentage - a.percentage);
}
