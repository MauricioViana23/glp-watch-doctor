import { useEffect, useState } from 'react';
import { PatientAppData } from '@/types/patientApp';
import { mockPatientApp } from '@/data/mockPatientApp';

const STORAGE_KEY = 'glp1-patient-app';

/** Id fixo: nesta versão existe um paciente com app. */
export const MEDICO_PACIENTE_ID = 'paciente-1';

export interface RosterEntry {
  id: string;
  data: PatientAppData;
}

function readPatientApp(): PatientAppData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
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

/**
 * Pacientes que o médico acompanha, lidos do que foi registrado no app.
 * Sem backend ainda: hoje é um paciente, no localStorage do mesmo navegador.
 */
export function useMedicoRoster() {
  const [roster, setRoster] = useState<RosterEntry[]>([]);

  useEffect(() => {
    const load = () => setRoster([{ id: MEDICO_PACIENTE_ID, data: readPatientApp() }]);
    load();

    // O app do paciente pode estar aberto em outra aba do mesmo navegador.
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) load();
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return roster;
}
