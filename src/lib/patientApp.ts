import { Medication, SideEffectType } from '@/types/patient';
import { DoseEvent, PatientAppData, SymptomLog } from '@/types/patientApp';

/** Doses válidas de cada medicamento — o paciente escolhe daqui, não digita. */
export const doseLadder: Record<Medication, number[]> = {
  Ozempic: [0.25, 0.5, 1, 1.7, 2.4],
  Wegovy: [0.25, 0.5, 1, 1.7, 2.4],
  Mounjaro: [2.5, 5, 7.5, 10, 12.5, 15],
  Tirzepatide: [2.5, 5, 7.5, 10, 12.5, 15],
};

/**
 * Datas do app são strings YYYY-MM-DD. `new Date('2024-05-10')` seria lida como
 * UTC e voltaria um dia no fuso do Brasil, então montamos a data localmente.
 */
export function parseLocalDate(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function toDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatNumber(value: number, digits = 1): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** Ex.: -6,2 — perdas aparecem com sinal negativo, ganhos com "+". */
export function formatDelta(value: number, digits = 1): string {
  const formatted = formatNumber(Math.abs(value), digits);
  if (value === 0) return formatted;
  return `${value > 0 ? '+' : '−'}${formatted}`;
}

export function formatDose(doseMg: number): string {
  return `${formatNumber(doseMg, doseMg % 1 === 0 ? 0 : 1)} mg`;
}

/** Ex.: 10/05 */
export function formatShortDate(dateString: string): string {
  const date = parseLocalDate(dateString);
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

/** Ex.: 10/05/2024 */
export function formatFullDate(dateString: string): string {
  return parseLocalDate(dateString).toLocaleDateString('pt-BR');
}

/** Ex.: Sexta-feira */
export function formatWeekday(dateString: string): string {
  const weekday = parseLocalDate(dateString).toLocaleDateString('pt-BR', { weekday: 'long' });
  return weekday.charAt(0).toUpperCase() + weekday.slice(1);
}

export const symptomLabels: Record<SideEffectType, string> = {
  nausea: 'Náusea',
  vomiting: 'Vômito',
  diarrhea: 'Diarreia',
  constipation: 'Constipação',
  headache: 'Dor de cabeça',
  fatigue: 'Fadiga',
  dizziness: 'Tontura',
  abdominal_pain: 'Dor abdominal',
};

export const symptomOptions: SideEffectType[] = [
  'nausea',
  'vomiting',
  'diarrhea',
  'constipation',
  'headache',
  'fatigue',
  'dizziness',
  'abdominal_pain',
];

/** O adjetivo concorda com o sintoma: "Náusea intensa", mas "Vômito intenso". */
const symptomGender: Record<SideEffectType, 'm' | 'f'> = {
  nausea: 'f',
  vomiting: 'm',
  diarrhea: 'f',
  constipation: 'f',
  headache: 'f',
  fatigue: 'f',
  dizziness: 'f',
  abdominal_pain: 'f',
};

export function severityLabel(severity: number, type: SideEffectType = 'nausea'): string {
  const isMasculine = symptomGender[type] === 'm';
  if (severity <= 3) return 'leve';
  if (severity <= 6) return isMasculine ? 'moderado' : 'moderada';
  return isMasculine ? 'intenso' : 'intensa';
}

/** Ex.: "Náusea leve" — o resumo mostra o sintoma mais recente nesse formato. */
export function describeSymptom(symptom: SymptomLog): string {
  return `${symptomLabels[symptom.type]} ${severityLabel(symptom.severity, symptom.type)}`;
}

function sortByDateDesc<T extends { date: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => parseLocalDate(b.date).getTime() - parseLocalDate(a.date).getTime()
  );
}

function sortByDateAsc<T extends { date: string }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => parseLocalDate(a.date).getTime() - parseLocalDate(b.date).getTime()
  );
}

export function getTakenDoses(data: PatientAppData): DoseEvent[] {
  return sortByDateDesc(data.doses.filter(d => d.status === 'taken'));
}

export function getLastDose(data: PatientAppData): DoseEvent | null {
  return getTakenDoses(data)[0] ?? null;
}

export function getNextDose(data: PatientAppData): DoseEvent | null {
  const scheduled = sortByDateAsc(data.doses.filter(d => d.status === 'scheduled'));
  return scheduled[0] ?? null;
}

export function getSortedWeightHistory(data: PatientAppData) {
  return sortByDateAsc(data.weightHistory);
}

export function getCurrentWeight(data: PatientAppData): number {
  const history = getSortedWeightHistory(data);
  return history.length > 0 ? history[history.length - 1].weight : data.initialWeight;
}

/** Negativo quando o paciente perdeu peso. */
export function getWeightChange(data: PatientAppData): number {
  return getCurrentWeight(data) - data.initialWeight;
}

export function getSortedSymptoms(data: PatientAppData): SymptomLog[] {
  return sortByDateDesc(data.symptoms);
}

export function getLatestSymptom(data: PatientAppData): SymptomLog | null {
  return getSortedSymptoms(data)[0] ?? null;
}

/** Dia atual dentro do programa, limitado à duração contratada. */
export function getProgramDay(data: PatientAppData, reference?: string): number {
  const lastDose = getLastDose(data);
  const referenceDate = parseLocalDate(
    reference ?? lastDose?.date ?? toDateString(new Date())
  );
  const start = parseLocalDate(data.program.startDate);
  const days = Math.floor((referenceDate.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return Math.min(Math.max(days, 1), data.program.durationDays);
}

export interface ChartPoint {
  date: string;
  /** Eixo X é temporal: a distância entre pontos tem que ser a distância real. */
  timestamp: number;
  label: string;
  weight: number | null;
  doseMg: number | null;
}

/**
 * Série do gráfico: peso e dose no mesmo eixo de datas.
 *
 * Com `includeDoseDates`, as datas de aplicação entram no eixo mesmo sem
 * pesagem — o peso fica nulo ali (a linha atravessa) e a dose é arrastada para
 * a frente a partir da última aplicação, porque uma dose vale até a seguinte.
 * Sem ele, o eixo tem só as pesagens: é o que o gráfico do Resumo quer, já que
 * lá a dose não aparece e datas vazias só poluiriam o eixo.
 */
export function getChartSeries(data: PatientAppData, includeDoseDates = false): ChartPoint[] {
  const weights = getSortedWeightHistory(data);
  const taken = getTakenDoses(data);

  const dates = Array.from(
    new Set([
      ...weights.map(w => w.date),
      ...(includeDoseDates ? taken.map(d => d.date) : []),
    ])
  ).sort((a, b) => parseLocalDate(a).getTime() - parseLocalDate(b).getTime());

  const weightByDate = new Map(weights.map(w => [w.date, w.weight]));
  // getTakenDoses vem da mais recente para a mais antiga; inverter deixa a
  // última aplicação do dia como a que vale, caso haja mais de uma.
  const doseByDate = new Map([...taken].reverse().map(d => [d.date, d.doseMg]));

  let currentDose: number | null = null;

  return dates.map(date => {
    if (doseByDate.has(date)) currentDose = doseByDate.get(date)!;
    return {
      date,
      timestamp: parseLocalDate(date).getTime(),
      label: formatShortDate(date),
      weight: weightByDate.get(date) ?? null,
      doseMg: currentDose,
    };
  });
}

/** 0-100, quanto do caminho até a meta de peso já foi percorrido. */
export function getGoalProgress(data: PatientAppData): number {
  const totalToLose = data.initialWeight - data.targetWeight;
  if (totalToLose <= 0) return 100;
  const lost = data.initialWeight - getCurrentWeight(data);
  return Math.min(100, Math.max(0, Math.round((lost / totalToLose) * 100)));
}
