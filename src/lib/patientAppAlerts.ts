import { SideEffectType } from '@/types/patient';
import { PatientAppData } from '@/types/patientApp';
import {
  describeSymptom,
  getCurrentWeight,
  getSortedSymptoms,
  getSortedWeightHistory,
  parseLocalDate,
  symptomLabels,
} from '@/lib/patientApp';

/**
 * Leitura clínica do que o paciente registrou no app.
 *
 * Escrito aqui de propósito, sobre `PatientAppData`, para o app não depender do
 * painel de pacientes que já existia no projeto — são produtos separados.
 */
export type AppAlertLevel = 'critical' | 'attention' | 'ok';

export interface AppAlert {
  id: string;
  level: Exclude<AppAlertLevel, 'ok'>;
  reason: string;
}

const NAUSEA_SEVERITY_THRESHOLD = 7;
const NAUSEA_COUNT_THRESHOLD = 2;
const DAYS_WITHOUT_WEIGHT = 14;
const ADHERENCE_THRESHOLD = 80;
const STALL_KG_PER_WEEK = 0.2;
const STALL_WEEKS = 4;

function daysSince(dateString: string): number {
  const diff = Date.now() - parseLocalDate(dateString).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

/** Aplicações feitas sobre as esperadas desde o início do programa. */
export function getAdherence(data: PatientAppData): number {
  const start = parseLocalDate(data.program.startDate).getTime();
  const weeksElapsed = Math.floor((Date.now() - start) / (1000 * 60 * 60 * 24 * 7));
  const expected = Math.max(1, weeksElapsed + 1);
  const taken = data.doses.filter(dose => dose.status === 'taken').length;
  return Math.min(100, Math.round((taken / expected) * 100));
}

/** Semana atual do tratamento, a partir do início do programa. */
export function getTreatmentWeek(data: PatientAppData): number {
  const start = parseLocalDate(data.program.startDate).getTime();
  return Math.max(1, Math.ceil((Date.now() - start) / (1000 * 60 * 60 * 24 * 7)));
}

/** kg por semana nas últimas semanas; null quando não há histórico suficiente. */
export function getWeeklyLossRate(data: PatientAppData): number | null {
  const history = getSortedWeightHistory(data);
  if (history.length < STALL_WEEKS) return null;

  const recent = history.slice(-STALL_WEEKS);
  const first = recent[0];
  const last = recent[recent.length - 1];
  const weeks =
    (parseLocalDate(last.date).getTime() - parseLocalDate(first.date).getTime()) /
    (1000 * 60 * 60 * 24 * 7);
  if (weeks <= 0) return null;

  return (first.weight - last.weight) / weeks;
}

export function getAppAlerts(data: PatientAppData): AppAlert[] {
  const alerts: AppAlert[] = [];

  const vomiting = data.symptoms.filter(s => s.type === 'vomiting');
  if (vomiting.length > 0) {
    alerts.push({
      id: 'vomiting',
      level: 'critical',
      reason: `Vômito relatado ${vomiting.length}x — pode indicar intolerância`,
    });
  }

  const intenseNausea = data.symptoms.filter(
    s => s.type === 'nausea' && s.severity >= NAUSEA_SEVERITY_THRESHOLD
  );
  if (intenseNausea.length >= NAUSEA_COUNT_THRESHOLD) {
    alerts.push({
      id: 'nausea',
      level: 'critical',
      reason: `Náusea intensa (≥${NAUSEA_SEVERITY_THRESHOLD}) relatada ${intenseNausea.length}x`,
    });
  }

  const history = getSortedWeightHistory(data);
  if (history.length > 0) {
    const days = daysSince(history[history.length - 1].date);
    if (days >= DAYS_WITHOUT_WEIGHT) {
      alerts.push({
        id: 'no-weight',
        level: 'attention',
        reason: `Sem registrar peso há ${days} dias`,
      });
    }
  }

  const adherence = getAdherence(data);
  if (adherence < ADHERENCE_THRESHOLD) {
    alerts.push({
      id: 'adherence',
      level: 'attention',
      reason: `Adesão às aplicações em ${adherence}%`,
    });
  }

  const rate = getWeeklyLossRate(data);
  if (rate !== null && rate < STALL_KG_PER_WEEK) {
    alerts.push({
      id: 'stall',
      level: 'attention',
      reason: `Perda estagnada: ${rate.toFixed(2)} kg/semana nas últimas ${STALL_WEEKS} pesagens`,
    });
  }

  return alerts;
}

export function getAlertLevel(alerts: AppAlert[]): AppAlertLevel {
  if (alerts.some(a => a.level === 'critical')) return 'critical';
  if (alerts.length > 0) return 'attention';
  return 'ok';
}

export const alertLevelLabel: Record<AppAlertLevel, string> = {
  critical: 'Crítico',
  attention: 'Atenção',
  ok: 'Estável',
};

/** Quantas semanas distintas tiveram cada sintoma, para ler frequência. */
export function getSymptomFrequency(data: PatientAppData) {
  const totalWeeks = getTreatmentWeek(data);
  const start = parseLocalDate(data.program.startDate).getTime();

  const byType = new Map<SideEffectType, Set<number>>();
  for (const symptom of data.symptoms) {
    const week = Math.max(
      1,
      Math.ceil((parseLocalDate(symptom.date).getTime() - start) / (1000 * 60 * 60 * 24 * 7))
    );
    const weeks = byType.get(symptom.type) ?? new Set<number>();
    weeks.add(week);
    byType.set(symptom.type, weeks);
  }

  return [...byType.entries()]
    .map(([type, weeks]) => ({
      type,
      label: symptomLabels[type],
      weeks: weeks.size,
      totalWeeks,
      percentage: Math.round((weeks.size / totalWeeks) * 100),
    }))
    .sort((a, b) => b.percentage - a.percentage);
}

/** Última leitura em uma frase, para o card da lista. */
export function summarisePatient(data: PatientAppData): string {
  const latest = getSortedSymptoms(data)[0];
  const current = getCurrentWeight(data);
  const change = current - data.initialWeight;
  const parts = [`${change <= 0 ? '−' : '+'}${Math.abs(change).toFixed(1).replace('.', ',')} kg`];
  if (latest) parts.push(describeSymptom(latest));
  return parts.join(' · ');
}
