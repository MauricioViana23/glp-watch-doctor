import { useState, useEffect, useCallback } from 'react';
import { Patient, PatientWithAlert, AddPatientFormData } from '@/types/patient';
import { mockPatients } from '@/data/mockPatients';
import { calculateAllPatientAlerts } from '@/lib/alertLogic';
import {
  PATIENT_APP_STORAGE_KEY,
  patientAppToPatient,
  readPatientAppData,
} from '@/lib/patientAppBridge';

const STORAGE_KEY = 'glp1-patients';

export function usePatients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appPatient, setAppPatient] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load patients from localStorage or use mock data
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Ensure all patients have required fields (for backwards compatibility)
        const normalized = parsed.map((p: Patient) => ({
          ...p,
          doseHistory: p.doseHistory || [],
          sideEffects: p.sideEffects || [],
          weightHistory: p.weightHistory || [],
        }));
        setPatients(normalized);
      } catch {
        setPatients(mockPatients);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mockPatients));
      }
    } else {
      setPatients(mockPatients);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(mockPatients));
    }
    setIsLoading(false);
  }, []);

  // O paciente do app é derivado, não editado aqui: fica em estado separado
  // para nunca ser gravado no armazenamento do painel e envelhecer lá dentro.
  useEffect(() => {
    const load = () => setAppPatient(patientAppToPatient(readPatientAppData()));
    load();

    // O app do paciente pode estar aberto em outra aba do mesmo navegador.
    const handleStorage = (event: StorageEvent) => {
      if (event.key === PATIENT_APP_STORAGE_KEY) load();
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Save to localStorage whenever patients change
  useEffect(() => {
    if (!isLoading && patients.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    }
  }, [patients, isLoading]);

  const allPatients = appPatient ? [appPatient, ...patients] : patients;
  const patientsWithAlerts: PatientWithAlert[] = calculateAllPatientAlerts(allPatients);

  const addPatient = useCallback((data: AddPatientFormData) => {
    const newPatient: Patient = {
      id: Date.now().toString(),
      name: data.name,
      age: data.age,
      sex: data.sex,
      medication: data.medication,
      dose: data.dose,
      doseHistory: [
        {
          id: 'dose-0',
          dose: data.dose,
          date: new Date().toISOString().split('T')[0],
          status: 'current',
        },
      ],
      startDate: new Date().toISOString().split('T')[0],
      initialWeight: data.initialWeight,
      currentWeight: data.currentWeight,
      targetWeight: data.targetWeight,
      weightHistory: [
        { date: new Date().toISOString().split('T')[0], weight: data.currentWeight }
      ],
      sideEffects: [],
      adherenceRate: 100,
      lastCheckIn: new Date().toISOString().split('T')[0],
    };
    
    setPatients(prev => [...prev, newPatient]);
  }, []);

  const getPatientById = useCallback((id: string): PatientWithAlert | undefined => {
    return patientsWithAlerts.find(p => p.id === id);
  }, [patientsWithAlerts]);

  return {
    patients: patientsWithAlerts,
    rawPatients: allPatients,
    isLoading,
    addPatient,
    getPatientById,
  };
}