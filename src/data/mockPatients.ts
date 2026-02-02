import { Patient, ActivityItem, DoseChange } from '@/types/patient';

const generateWeightHistory = (
  startWeight: number,
  currentWeight: number,
  weeks: number,
  stalled: boolean = false
): { date: string; weight: number }[] => {
  const history: { date: string; weight: number }[] = [];
  const totalLoss = startWeight - currentWeight;
  const lossPerWeek = stalled ? 0.05 : totalLoss / weeks;
  
  for (let i = 0; i <= weeks; i++) {
    const date = new Date();
    date.setDate(date.getDate() - (weeks - i) * 7);
    
    let weight = startWeight - (lossPerWeek * i);
    // Add some variance
    weight += (Math.random() - 0.5) * 0.5;
    weight = Math.max(currentWeight - 1, Math.min(startWeight + 1, weight));
    
    history.push({
      date: date.toISOString().split('T')[0],
      weight: Math.round(weight * 10) / 10,
    });
  }
  
  return history;
};

const generateStartDate = (weeksAgo: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - weeksAgo * 7);
  return date.toISOString().split('T')[0];
};

const generateLastCheckIn = (daysAgo: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
};

const generateDoseHistory = (
  medication: 'Ozempic' | 'Wegovy' | 'Mounjaro' | 'Tirzepatide',
  currentDose: string,
  weeksOnTreatment: number
): DoseChange[] => {
  const doseTitration: Record<string, string[]> = {
    'Ozempic': ['0.25 mg', '0.5 mg', '1.0 mg', '1.7 mg', '2.4 mg'],
    'Wegovy': ['0.25 mg', '0.5 mg', '1.0 mg', '1.7 mg', '2.4 mg'],
    'Mounjaro': ['2.5 mg', '5 mg', '7.5 mg', '10 mg', '12.5 mg', '15 mg'],
    'Tirzepatide': ['2.5 mg', '5 mg', '7.5 mg', '10 mg', '12.5 mg', '15 mg'],
  };

  const doses = doseTitration[medication];
  const currentIndex = doses.indexOf(currentDose);
  const effectiveIndex = currentIndex >= 0 ? currentIndex : 1;
  
  const history: DoseChange[] = [];
  const weeksPerDose = 4;
  
  for (let i = 0; i <= Math.min(effectiveIndex + 1, doses.length - 1); i++) {
    const date = new Date();
    date.setDate(date.getDate() - (weeksOnTreatment - i * weeksPerDose) * 7);
    
    let status: 'completed' | 'current' | 'planned' = 'completed';
    if (i === effectiveIndex) status = 'current';
    else if (i > effectiveIndex) status = 'planned';
    
    // Future doses
    if (date > new Date()) {
      status = 'planned';
    }
    
    history.push({
      id: `dose-${i}`,
      dose: doses[i],
      date: date.toISOString().split('T')[0],
      status,
    });
  }
  
  // Add a planned future dose
  if (effectiveIndex < doses.length - 1) {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + weeksPerDose * 7);
    history.push({
      id: `dose-${effectiveIndex + 1}`,
      dose: doses[effectiveIndex + 1],
      date: futureDate.toISOString().split('T')[0],
      status: 'planned',
    });
  }
  
  return history;
};

export const mockPatients: Patient[] = [
  {
    id: '1',
    name: 'Sarah Mitchell',
    age: 45,
    sex: 'Female',
    medication: 'Ozempic',
    dose: '1.0 mg',
    doseHistory: generateDoseHistory('Ozempic', '1.0 mg', 12),
    startDate: generateStartDate(12),
    initialWeight: 98.5,
    currentWeight: 91.2,
    targetWeight: 75,
    weightHistory: generateWeightHistory(98.5, 91.2, 12),
    sideEffects: [
      { id: 'se1', type: 'nausea', severity: 4, date: generateLastCheckIn(7), notes: 'Mild nausea after eating' },
      { id: 'se2', type: 'fatigue', severity: 3, date: generateLastCheckIn(14) },
    ],
    adherenceRate: 95,
    lastCheckIn: generateLastCheckIn(2),
  },
  {
    id: '2',
    name: 'Michael Chen',
    age: 52,
    sex: 'Male',
    medication: 'Mounjaro',
    dose: '7.5 mg',
    doseHistory: generateDoseHistory('Mounjaro', '7.5 mg', 8),
    startDate: generateStartDate(8),
    initialWeight: 112.3,
    currentWeight: 105.8,
    targetWeight: 90,
    weightHistory: generateWeightHistory(112.3, 105.8, 8),
    sideEffects: [
      { id: 'se3', type: 'nausea', severity: 8, date: generateLastCheckIn(3), notes: 'Severe nausea' },
      { id: 'se4', type: 'nausea', severity: 7, date: generateLastCheckIn(10), notes: 'Ongoing nausea issues' },
      { id: 'se3b', type: 'nausea', severity: 7, date: generateLastCheckIn(17), notes: 'Persistent nausea' },
    ],
    adherenceRate: 88,
    lastCheckIn: generateLastCheckIn(1),
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    age: 38,
    sex: 'Female',
    medication: 'Wegovy',
    dose: '2.4 mg',
    doseHistory: generateDoseHistory('Wegovy', '2.4 mg', 16),
    startDate: generateStartDate(16),
    initialWeight: 89.2,
    currentWeight: 78.5,
    targetWeight: 68,
    weightHistory: generateWeightHistory(89.2, 78.5, 16),
    sideEffects: [
      { id: 'se5', type: 'headache', severity: 3, date: generateLastCheckIn(21) },
    ],
    adherenceRate: 98,
    lastCheckIn: generateLastCheckIn(3),
  },
  {
    id: '4',
    name: 'James Thompson',
    age: 61,
    sex: 'Male',
    medication: 'Tirzepatide',
    dose: '10 mg',
    doseHistory: generateDoseHistory('Tirzepatide', '10 mg', 6),
    startDate: generateStartDate(6),
    initialWeight: 125.0,
    currentWeight: 120.1,
    targetWeight: 95,
    weightHistory: generateWeightHistory(125.0, 120.1, 6),
    sideEffects: [
      { id: 'se6', type: 'vomiting', severity: 6, date: generateLastCheckIn(2), notes: 'Episode after large meal' },
      { id: 'se7', type: 'nausea', severity: 5, date: generateLastCheckIn(5) },
    ],
    adherenceRate: 82,
    lastCheckIn: generateLastCheckIn(1),
  },
  {
    id: '5',
    name: 'Lisa Park',
    age: 44,
    sex: 'Female',
    medication: 'Ozempic',
    dose: '0.5 mg',
    doseHistory: generateDoseHistory('Ozempic', '0.5 mg', 4),
    startDate: generateStartDate(4),
    initialWeight: 82.3,
    currentWeight: 80.1,
    targetWeight: 65,
    weightHistory: generateWeightHistory(82.3, 80.1, 4),
    sideEffects: [],
    adherenceRate: 100,
    lastCheckIn: generateLastCheckIn(1),
  },
  {
    id: '6',
    name: 'Robert Garcia',
    age: 55,
    sex: 'Male',
    medication: 'Mounjaro',
    dose: '5 mg',
    doseHistory: generateDoseHistory('Mounjaro', '5 mg', 10),
    startDate: generateStartDate(10),
    initialWeight: 108.7,
    currentWeight: 108.0,
    targetWeight: 85,
    weightHistory: generateWeightHistory(108.7, 108.0, 10, true),
    sideEffects: [
      { id: 'se8', type: 'constipation', severity: 4, date: generateLastCheckIn(7) },
    ],
    adherenceRate: 72,
    lastCheckIn: generateLastCheckIn(5),
  },
  {
    id: '7',
    name: 'Amanda White',
    age: 33,
    sex: 'Female',
    medication: 'Wegovy',
    dose: '1.7 mg',
    doseHistory: generateDoseHistory('Wegovy', '1.7 mg', 7),
    startDate: generateStartDate(7),
    initialWeight: 95.0,
    currentWeight: 89.3,
    targetWeight: 70,
    weightHistory: generateWeightHistory(95.0, 89.3, 7),
    sideEffects: [
      { id: 'se9', type: 'diarrhea', severity: 4, date: generateLastCheckIn(10) },
      { id: 'se10', type: 'nausea', severity: 3, date: generateLastCheckIn(14) },
    ],
    adherenceRate: 91,
    lastCheckIn: generateLastCheckIn(2),
  },
  {
    id: '8',
    name: 'David Kim',
    age: 48,
    sex: 'Male',
    medication: 'Tirzepatide',
    dose: '5 mg',
    doseHistory: generateDoseHistory('Tirzepatide', '5 mg', 3),
    startDate: generateStartDate(3),
    initialWeight: 102.5,
    currentWeight: 100.8,
    targetWeight: 82,
    weightHistory: generateWeightHistory(102.5, 100.8, 3),
    sideEffects: [],
    adherenceRate: 100,
    lastCheckIn: generateLastCheckIn(16),
  },
  {
    id: '9',
    name: 'Jennifer Martinez',
    age: 41,
    sex: 'Female',
    medication: 'Ozempic',
    dose: '1.0 mg',
    doseHistory: generateDoseHistory('Ozempic', '1.0 mg', 14),
    startDate: generateStartDate(14),
    initialWeight: 91.8,
    currentWeight: 82.4,
    targetWeight: 68,
    weightHistory: generateWeightHistory(91.8, 82.4, 14),
    sideEffects: [
      { id: 'se11', type: 'fatigue', severity: 5, date: generateLastCheckIn(4) },
      { id: 'se12', type: 'dizziness', severity: 3, date: generateLastCheckIn(8) },
    ],
    adherenceRate: 94,
    lastCheckIn: generateLastCheckIn(1),
  },
  {
    id: '10',
    name: 'Christopher Brown',
    age: 58,
    sex: 'Male',
    medication: 'Mounjaro',
    dose: '10 mg',
    doseHistory: generateDoseHistory('Mounjaro', '10 mg', 11),
    startDate: generateStartDate(11),
    initialWeight: 118.2,
    currentWeight: 106.5,
    targetWeight: 88,
    weightHistory: generateWeightHistory(118.2, 106.5, 11),
    sideEffects: [
      { id: 'se13', type: 'nausea', severity: 8, date: generateLastCheckIn(6) },
      { id: 'se14', type: 'nausea', severity: 9, date: generateLastCheckIn(12) },
      { id: 'se15', type: 'abdominal_pain', severity: 5, date: generateLastCheckIn(8) },
    ],
    adherenceRate: 85,
    lastCheckIn: generateLastCheckIn(2),
  },
  {
    id: '11',
    name: 'Nicole Taylor',
    age: 36,
    sex: 'Female',
    medication: 'Wegovy',
    dose: '2.4 mg',
    doseHistory: generateDoseHistory('Wegovy', '2.4 mg', 9),
    startDate: generateStartDate(9),
    initialWeight: 87.5,
    currentWeight: 79.8,
    targetWeight: 65,
    weightHistory: generateWeightHistory(87.5, 79.8, 9),
    sideEffects: [
      { id: 'se16', type: 'headache', severity: 4, date: generateLastCheckIn(5) },
    ],
    adherenceRate: 97,
    lastCheckIn: generateLastCheckIn(1),
  },
  {
    id: '12',
    name: 'William Anderson',
    age: 50,
    sex: 'Male',
    medication: 'Tirzepatide',
    dose: '7.5 mg',
    doseHistory: generateDoseHistory('Tirzepatide', '7.5 mg', 5),
    startDate: generateStartDate(5),
    initialWeight: 115.8,
    currentWeight: 111.2,
    targetWeight: 92,
    weightHistory: generateWeightHistory(115.8, 111.2, 5),
    sideEffects: [
      { id: 'se17', type: 'nausea', severity: 6, date: generateLastCheckIn(3) },
      { id: 'se18', type: 'fatigue', severity: 4, date: generateLastCheckIn(7) },
    ],
    adherenceRate: 89,
    lastCheckIn: generateLastCheckIn(2),
  },
];

const sideEffectTranslations: Record<string, string> = {
  nausea: 'náusea',
  vomiting: 'vômito',
  diarrhea: 'diarreia',
  constipation: 'constipação',
  headache: 'dor de cabeça',
  fatigue: 'fadiga',
  dizziness: 'tontura',
  abdominal_pain: 'dor abdominal',
};

export const generateActivityFeed = (patients: Patient[]): ActivityItem[] => {
  const activities: ActivityItem[] = [];
  
  patients.forEach(patient => {
    // Add weight log activities
    if (patient.weightHistory.length > 0) {
      const recentWeight = patient.weightHistory[patient.weightHistory.length - 1];
      activities.push({
        id: `act-weight-${patient.id}`,
        type: 'weight_logged',
        date: recentWeight.date,
        description: `Registrou peso: ${recentWeight.weight} kg`,
        patientId: patient.id,
        patientName: patient.name,
      });
    }
    
    // Add side effect activities
    patient.sideEffects.slice(0, 2).forEach((se, idx) => {
      const translatedType = sideEffectTranslations[se.type] || se.type.replace('_', ' ');
      activities.push({
        id: `act-se-${patient.id}-${idx}`,
        type: 'side_effect_reported',
        date: se.date,
        description: `Relatou ${translatedType} (severidade: ${se.severity}/10)`,
        patientId: patient.id,
        patientName: patient.name,
      });
    });
    
    // Add check-in
    activities.push({
      id: `act-checkin-${patient.id}`,
      type: 'check_in',
      date: patient.lastCheckIn,
      description: 'Check-in concluído',
      patientId: patient.id,
      patientName: patient.name,
    });
    
    // Add some dose activities for variety
    if (patient.adherenceRate < 90) {
      const missedDate = new Date();
      missedDate.setDate(missedDate.getDate() - Math.floor(Math.random() * 7) - 1);
      activities.push({
        id: `act-missed-${patient.id}`,
        type: 'missed_dose',
        date: missedDate.toISOString().split('T')[0],
        description: 'Dose não tomada',
        patientId: patient.id,
        patientName: patient.name,
      });
    }
  });
  
  // Sort by date descending
  return activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};
