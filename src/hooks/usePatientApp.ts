import { useCallback, useEffect, useState } from 'react';
import { SideEffectType } from '@/types/patient';
import { PatientAppData } from '@/types/patientApp';
import { mockPatientApp } from '@/data/mockPatientApp';
import { parseLocalDate, toDateString } from '@/lib/patientApp';
import { PATIENT_APP_STORAGE_KEY as STORAGE_KEY } from '@/lib/patientAppBridge';

/**
 * Estado do app do paciente. Ainda sem backend: os dados vêm do mock e o que o
 * paciente registra fica no localStorage do próprio aparelho.
 */
export function usePatientApp() {
  const [data, setData] = useState<PatientAppData>(mockPatientApp);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as PatientAppData;
        setData({
          ...mockPatientApp,
          ...parsed,
          weightHistory: parsed.weightHistory ?? mockPatientApp.weightHistory,
          doses: parsed.doses ?? mockPatientApp.doses,
          symptoms: parsed.symptoms ?? mockPatientApp.symptoms,
        });
      } catch {
        setData(mockPatientApp);
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (isLoading) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, isLoading]);

  const logSymptom = useCallback(
    (symptom: { type: SideEffectType; severity: number; notes?: string }) => {
      setData(current => ({
        ...current,
        symptoms: [
          {
            id: `sym-${Date.now()}`,
            type: symptom.type,
            severity: symptom.severity,
            date: toDateString(new Date()),
            notes: symptom.notes?.trim() || undefined,
          },
          ...current.symptoms,
        ],
      }));
    },
    []
  );

  const logWeight = useCallback((weight: number, date = toDateString(new Date())) => {
    setData(current => ({
      ...current,
      weightHistory: [
        ...current.weightHistory.filter(record => record.date !== date),
        { date, weight },
      ],
    }));
  }, []);

  /** O paciente confirma a aplicação e informa a dose que de fato aplicou. */
  const markDoseTaken = useCallback((doseId: string, appliedDoseMg: number) => {
    setData(current => {
      const target = current.doses.find(dose => dose.id === doseId);
      if (!target || target.status === 'taken') return current;

      const doses = current.doses.map(dose =>
        dose.id === doseId
          ? { ...dose, doseMg: appliedDoseMg, status: 'taken' as const }
          : dose
      );

      // Aplicação é semanal: ao confirmar uma dose, já agenda a da semana
      // seguinte, mantendo a dose aplicada agora — o paciente pode trocá-la de
      // novo na próxima confirmação.
      const nextDate = parseLocalDate(target.date);
      nextDate.setDate(nextDate.getDate() + 7);
      doses.push({
        ...target,
        id: `dose-${Date.now()}`,
        doseMg: appliedDoseMg,
        date: toDateString(nextDate),
        status: 'scheduled',
      });

      return { ...current, doseMg: appliedDoseMg, doses };
    });
  }, []);

  const setReminderEnabled = useCallback((enabled: boolean) => {
    setData(current => ({ ...current, reminderEnabled: enabled }));
  }, []);

  const resetData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setData(mockPatientApp);
  }, []);

  return {
    data,
    isLoading,
    logSymptom,
    logWeight,
    markDoseTaken,
    setReminderEnabled,
    resetData,
  };
}
