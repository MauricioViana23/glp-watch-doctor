import { useState, useEffect, useCallback } from 'react';
import { Patient, PatientWithAlert, AddPatientFormData } from '@/types/patient';
import { mockPatients } from '@/data/mockPatients';
import { calculateAllPatientAlerts } from '@/lib/alertLogic';

const STORAGE_KEY = 'glp1-patients';

export function usePatients() {
  const [patients, setPatients] = useState<Patient[]>([]);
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

  // Save to localStorage whenever patients change
  useEffect(() => {
    if (!isLoading && patients.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    }
  }, [patients, isLoading]);

  const patientsWithAlerts: PatientWithAlert[] = calculateAllPatientAlerts(patients);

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
    rawPatients: patients,
    isLoading,
    addPatient,
    getPatientById,
  };
}