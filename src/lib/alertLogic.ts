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
    alertReasons.push('Vômito relatado');
    enhancedAlerts.push({
      id: `alert-vomiting-${patient.id}`,
      category: 'critical',
      reason: 'Vômito relatado - pode indicar intolerância ao medicamento',
      isReviewed: false,
    });
  }

  // Critical: Nausea ≥7 in 2+ check-ins
  const highNauseaCount = hasHighNauseaCount(patient);
  if (highNauseaCount >= NAUSEA_COUNT_THRESHOLD) {
    status = 'critical';
    alertReasons.push(`Náusea intensa (≥7) relatada ${highNauseaCount} vezes`);
    enhancedAlerts.push({
      id: `alert-nausea-${patient.id}`,
      category: 'critical',
      reason: `Náusea intensa (severidade ≥7) relatada ${highNauseaCount} vezes`,
      isReviewed: false,
    });
  }

  // Attention: No weight recorded for 14+ days
  const lastWeightDate = getLastWeightDate(patient);
  if (lastWeightDate) {
    const daysSince = daysSinceDate(lastWeightDate);
    if (daysSince >= DAYS_WITHOUT_WEIGHT_WARNING) {
      if (status !== 'critical') status = 'warning';
      alertReasons.push(`Peso não registrado há ${daysSince} dias`);
      enhancedAlerts.push({
        id: `alert-weight-${patient.id}`,
        category: 'attention',
        reason: `Peso não registrado há ${daysSince} dias`,
        isReviewed: false,
      });
    }
  }

  // Attention: Adherence <80%
  if (patient.adherenceRate < ADHERENCE_WARNING_THRESHOLD) {
    if (status !== 'critical') status = 'warning';
    alertReasons.push(`Baixa adesão: ${patient.adherenceRate}%`);
    enhancedAlerts.push({
      id: `alert-adherence-${patient.id}`,
      category: 'attention',
      reason: `Baixa adesão ao medicamento: ${patient.adherenceRate}%`,
      isReviewed: false,
    });
  }

  // Attention: Weight loss <0.2kg/week for 4 weeks
  const weeklyLoss = getWeeklyWeightLoss(patient);
  if (weeklyLoss !== null && weeklyLoss < WEIGHT_LOSS_THRESHOLD_KG_PER_WEEK) {
    if (status !== 'critical') status = 'warning';
    alertReasons.push(`Perda de peso estagnada (${weeklyLoss.toFixed(2)} kg/semana)`);
    enhancedAlerts.push({
      id: `alert-stall-${patient.id}`,
      category: 'attention',
      reason: `Perda de peso estagnada em ${weeklyLoss.toFixed(2)} kg/semana nas últimas ${STALL_WEEKS_THRESHOLD} semanas`,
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
        reason: `No caminho certo: ${totalLoss.toFixed(1)} kg perdidos em ${weekNumber} semanas`,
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
      summary: `Episódio de vômito relatado. Trajetória de perda de peso observada em ${totalLoss.toFixed(1)} kg ao longo de ${weekNumber} semanas.`,
      evidenceContext: 'Estudos clínicos indicam que eventos gastrointestinais podem ocorrer durante a titulação de dose e tipicamente diminuem ao longo do tempo em dose estável.',
    };
  }
  
  if (hasConsecutiveNausea && highSeverityNausea.length >= 2) {
    const isProgressing = weeklyLossRate >= 0.3;
    return {
      summary: `Náusea persistente relatada em ${nauseaEvents.length} check-ins, com progressão de perda de peso ${isProgressing ? 'adequada' : 'limitada'}.`,
      evidenceContext: 'Estudos clínicos como o STEP-1 descrevem melhora gradual na tolerabilidade gastrointestinal após 4-8 semanas em dose estável.',
    };
  }
  
  if (isWeightStalled) {
    return {
      summary: `Taxa de perda de peso observada em ${weeklyLossRate.toFixed(2)} kg/semana nas últimas ${weekNumber} semanas. Dose atual: ${patient.dose}.`,
      evidenceContext: 'A literatura indica que a resposta de perda de peso varia por indivíduo, e a otimização da dose pode estar associada a melhores resultados.',
    };
  }
  
  if (patient.adherenceRate < 80) {
    return {
      summary: `Adesão ao medicamento observada em ${patient.adherenceRate}%. Mudança de peso de ${totalLoss.toFixed(1)} kg registrada desde o início do tratamento.`,
      evidenceContext: 'Estudos mostram que adesão consistente ao medicamento está associada a melhores resultados no tratamento com agonistas do receptor GLP-1.',
    };
  }
  
  // Good progress
  if (weeklyLossRate >= 0.5 && patient.adherenceRate >= 90) {
    return {
      summary: `Trajetória de perda de peso observada em ${weeklyLossRate.toFixed(2)} kg/semana ao longo de ${weekNumber} semanas, com ${patient.adherenceRate}% de adesão.`,
      evidenceContext: 'Esta taxa está dentro da faixa esperada relatada em ensaios clínicos de fase 3 para a classe atual de medicamentos.',
    };
  }
  
  // Default neutral insight
  return {
    summary: `Paciente está na semana ${weekNumber} de tratamento com ${patient.medication} ${patient.dose}. Mudança total de peso: ${totalLoss.toFixed(1)} kg.`,
    evidenceContext: 'O monitoramento contínuo permite a observação de padrões de resposta ao tratamento ao longo do tempo.',
  };
}

// Side effect frequency calculation
const sideEffectLabels: Record<SideEffectType, string> = {
  nausea: 'Náusea',
  vomiting: 'Vômito',
  diarrhea: 'Diarreia',
  constipation: 'Constipação',
  headache: 'Dor de cabeça',
  fatigue: 'Fadiga',
  dizziness: 'Tontura',
  abdominal_pain: 'Dor abdominal',
};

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
    
    return {
      type,
      label: sideEffectLabels[type],
      weeksWithEffect: uniqueWeeks.size,
      totalWeeks: weekNumber,
      percentage: Math.round((uniqueWeeks.size / weekNumber) * 100),
    };
  }).filter(f => f.weeksWithEffect > 0);
  
  // Sort by frequency descending
  return frequency.sort((a, b) => b.percentage - a.percentage);
}
