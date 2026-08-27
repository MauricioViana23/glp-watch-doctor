import { ActivityItem, DoseChange, Patient } from '@/types/patient';
import { PatientAppData } from '@/types/patientApp';
import { mockPatientApp } from '@/data/mockPatientApp';
import {
  describeSymptom,
  formatDose,
  formatNumber,
  getCurrentWeight,
  parseLocalDate,
} from '@/lib/patientApp';

/**
 * Ponte entre o app do paciente e o painel do médico.
 *
 * Ainda não há backend: os dois vivem no mesmo navegador, então o painel lê o
 * localStorage do app e converte para o formato de paciente que ele já usa.
 * Quando o backend entrar, é este arquivo que troca de fonte — o resto do
 * painel não muda, porque continua recebendo um `Patient`.
 */
export const PATIENT_APP_STORAGE_KEY = 'glp1-patient-app';

/** Id fixo: o paciente do app é sempre a mesma pessoa nesta versão. */
export const PATIENT_APP_ID = 'app-paciente';

export function readPatientAppData(): PatientAppData {
  try {
    const stored = localStorage.getItem(PATIENT_APP_STORAGE_KEY);
    if (!stored) return mockPatientApp;
    const parsed = JSON.parse(stored) as PatientAppData;
    return {
      ...mockPatientApp,
      ...parsed,
      weightHistory: parsed.weightHistory ?? mockPatientApp.weightHistory,
      doses: parsed.doses ?? mockPatientApp.doses,
      symptoms: parsed.symptoms ?? mockPatientApp.symptoms,
    };
  } catch {
    return mockPatientApp;
  }
}

function toDoseHistory(app: PatientAppData): DoseChange[] {
  const sorted = [...app.doses].sort(
    (a, b) => parseLocalDate(a.date).getTime() - parseLocalDate(b.date).getTime()
  );
  const lastTakenIndex = sorted.map(d => d.status).lastIndexOf('taken');

  return sorted.map((dose, index) => ({
    id: dose.id,
    dose: formatDose(dose.doseMg),
    date: dose.date,
    status:
      dose.status === 'scheduled'
        ? 'planned'
        : index === lastTakenIndex
          ? 'current'
          : 'completed',
  }));
}

/** Aplicações feitas sobre as esperadas desde o início do programa. */
function calculateAdherence(app: PatientAppData): number {
  const start = parseLocalDate(app.program.startDate).getTime();
  const weeksElapsed = Math.floor((Date.now() - start) / (1000 * 60 * 60 * 24 * 7));
  const expected = Math.max(1, weeksElapsed + 1);
  const taken = app.doses.filter(dose => dose.status === 'taken').length;
  return Math.min(100, Math.round((taken / expected) * 100));
}

function latestDate(dates: string[]): string {
  return dates.reduce((latest, date) =>
    parseLocalDate(date).getTime() > parseLocalDate(latest).getTime() ? date : latest
  );
}

export function patientAppToPatient(app: PatientAppData): Patient {
  const takenDoses = app.doses.filter(dose => dose.status === 'taken');

  const checkInDates = [
    ...app.weightHistory.map(w => w.date),
    ...app.symptoms.map(s => s.date),
    ...takenDoses.map(d => d.date),
  ];

  return {
    id: PATIENT_APP_ID,
    name: app.fullName,
    age: app.age,
    sex: app.sex,
    medication: app.medication,
    dose: formatDose(app.doseMg),
    doseHistory: toDoseHistory(app),
    startDate: app.program.startDate,
    initialWeight: app.initialWeight,
    currentWeight: getCurrentWeight(app),
    targetWeight: app.targetWeight,
    weightHistory: app.weightHistory,
    // SymptomLog e SideEffect têm a mesma forma: tipo, severidade 1-10, data.
    sideEffects: app.symptoms,
    adherenceRate: calculateAdherence(app),
    lastCheckIn: checkInDates.length > 0 ? latestDate(checkInDates) : app.program.startDate,
    source: 'app',
  };
}

/**
 * Atividade real do paciente, montada do que ele registrou no app — não do
 * gerador sintético que alimenta os pacientes de demonstração.
 */
export function patientAppActivities(app: PatientAppData): ActivityItem[] {
  const patientId = PATIENT_APP_ID;
  const patientName = app.fullName;

  const items: ActivityItem[] = [
    ...app.weightHistory.map(record => ({
      id: `act-weight-${record.date}`,
      type: 'weight_logged' as const,
      date: record.date,
      description: `Peso registrado: ${formatNumber(record.weight)} kg`,
      patientId,
      patientName,
    })),
    ...app.symptoms.map(symptom => ({
      id: `act-symptom-${symptom.id}`,
      type: 'side_effect_reported' as const,
      date: symptom.date,
      description: `Sintoma relatado: ${describeSymptom(symptom)} (${symptom.severity}/10)`,
      patientId,
      patientName,
    })),
    ...app.doses
      .filter(dose => dose.status === 'taken')
      .map(dose => ({
        id: `act-dose-${dose.id}`,
        type: 'dose_taken' as const,
        date: dose.date,
        description: `Dose aplicada: ${dose.medication} ${formatDose(dose.doseMg)}`,
        patientId,
        patientName,
      })),
  ];

  return items.sort(
    (a, b) => parseLocalDate(b.date).getTime() - parseLocalDate(a.date).getTime()
  );
}
