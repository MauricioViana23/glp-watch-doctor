import { PatientAppData } from '@/types/patientApp';

/**
 * Datas relativas a hoje, como o mock do painel do médico. O eixo do gráfico é
 * temporal, então datas fixas envelheceriam: um peso registrado hoje abriria um
 * vazio de anos até a série de demonstração e achataria o gráfico inteiro.
 */
function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Aplicações e pesagens semanais; a última ficou há 3 dias. */
const week = (index: number) => daysAgo(38 - index * 7);

export const mockPatientApp: PatientAppData = {
  firstName: 'Mauricio',
  fullName: 'Mauricio Viana',
  age: 38,
  sex: 'Male',
  doctorName: 'Dra. Helena Moraes',
  clinicName: 'Precision Health',
  program: {
    name: 'Precision Weight',
    durationDays: 60,
    startDate: week(0),
  },
  medication: 'Mounjaro',
  doseMg: 7.5,
  reminderEnabled: true,
  initialWeight: 96.4,
  targetWeight: 84,
  weightHistory: [
    { date: week(0), weight: 96.4 },
    { date: week(1), weight: 95.1 },
    { date: week(2), weight: 94 },
    { date: week(3), weight: 92.8 },
    { date: week(4), weight: 91.5 },
    { date: week(5), weight: 90.2 },
  ],
  doses: [
    { id: 'dose-1', medication: 'Mounjaro', doseMg: 2.5, date: week(0), time: '08:30', status: 'taken' },
    { id: 'dose-2', medication: 'Mounjaro', doseMg: 2.5, date: week(1), time: '08:30', status: 'taken' },
    { id: 'dose-3', medication: 'Mounjaro', doseMg: 5, date: week(2), time: '08:30', status: 'taken' },
    { id: 'dose-4', medication: 'Mounjaro', doseMg: 5, date: week(3), time: '08:30', status: 'taken' },
    { id: 'dose-5', medication: 'Mounjaro', doseMg: 7.5, date: week(4), time: '08:30', status: 'taken' },
    { id: 'dose-6', medication: 'Mounjaro', doseMg: 7.5, date: week(5), time: '08:30', status: 'taken' },
    { id: 'dose-7', medication: 'Mounjaro', doseMg: 7.5, date: week(6), time: '08:30', status: 'scheduled' },
  ],
  symptoms: [
    { id: 'sym-1', type: 'nausea', severity: 3, date: daysAgo(2), notes: 'Logo após a aplicação, passou no fim do dia.' },
    { id: 'sym-2', type: 'fatigue', severity: 2, date: daysAgo(8) },
    { id: 'sym-3', type: 'nausea', severity: 4, date: daysAgo(16) },
  ],
};
