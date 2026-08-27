import { PatientAppData } from '@/types/patientApp';

/**
 * Dados de demonstração do app do paciente.
 *
 * As datas são fixas e reproduzem a referência visual do app (programa de 60
 * dias iniciado em 05/04/2024, aplicações semanais às sextas-feiras). Quando o
 * backend entrar, este objeto é substituído pelos dados reais do paciente.
 */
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
    startDate: '2024-04-05',
  },
  medication: 'Mounjaro',
  doseMg: 7.5,
  reminderEnabled: true,
  initialWeight: 96.4,
  targetWeight: 84,
  weightHistory: [
    { date: '2024-04-05', weight: 96.4 },
    { date: '2024-04-12', weight: 95.1 },
    { date: '2024-04-19', weight: 94 },
    { date: '2024-04-26', weight: 92.8 },
    { date: '2024-05-03', weight: 91.5 },
    { date: '2024-05-10', weight: 90.2 },
  ],
  doses: [
    { id: 'dose-1', medication: 'Mounjaro', doseMg: 2.5, date: '2024-04-05', time: '08:30', status: 'taken' },
    { id: 'dose-2', medication: 'Mounjaro', doseMg: 2.5, date: '2024-04-12', time: '08:30', status: 'taken' },
    { id: 'dose-3', medication: 'Mounjaro', doseMg: 5, date: '2024-04-19', time: '08:30', status: 'taken' },
    { id: 'dose-4', medication: 'Mounjaro', doseMg: 5, date: '2024-04-26', time: '08:30', status: 'taken' },
    { id: 'dose-5', medication: 'Mounjaro', doseMg: 7.5, date: '2024-05-03', time: '08:30', status: 'taken' },
    { id: 'dose-6', medication: 'Mounjaro', doseMg: 7.5, date: '2024-05-10', time: '08:30', status: 'taken' },
    { id: 'dose-7', medication: 'Mounjaro', doseMg: 7.5, date: '2024-05-17', time: '08:30', status: 'scheduled' },
  ],
  symptoms: [
    { id: 'sym-1', type: 'nausea', severity: 3, date: '2024-05-11', notes: 'Logo após a aplicação, passou no fim do dia.' },
    { id: 'sym-2', type: 'fatigue', severity: 2, date: '2024-05-05' },
    { id: 'sym-3', type: 'nausea', severity: 4, date: '2024-04-27' },
  ],
};
