import { useCallback, useEffect, useState } from 'react';
import { SideEffectType } from '@/types/patient';
import { PatientAppData } from '@/types/patientApp';
import { parseLocalDate, toDateString } from '@/lib/patientApp';
import {
  confirmDose,
  fetchPatients,
  insertSymptom,
  setReminder,
  upsertWeight,
} from '@/lib/patientAppApi';
import { useAuth } from '@/hooks/useAuth';

/**
 * Estado do app do paciente, vindo do Supabase.
 *
 * Cada escrita vai ao banco e depois recarrega — o volume é pequeno (uma
 * pessoa, algumas dezenas de linhas) e assim a tela nunca mostra um estado
 * otimista que o banco recusou.
 */
export function usePatientApp() {
  const { patientId } = useAuth();
  const [data, setData] = useState<PatientAppData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!patientId) {
      setData(null);
      setIsLoading(false);
      return;
    }
    try {
      const patients = await fetchPatients();
      const mine = patients.find(p => p.id === patientId) ?? null;
      setData(mine?.data ?? null);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Falha ao carregar');
    } finally {
      setIsLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    void load();
  }, [load]);

  const logSymptom = useCallback(
    async (symptom: { type: SideEffectType; severity: number; notes?: string }) => {
      if (!patientId) return;
      await insertSymptom(patientId, { ...symptom, date: toDateString(new Date()) });
      await load();
    },
    [patientId, load]
  );

  const logWeight = useCallback(
    async (weight: number, date = toDateString(new Date())) => {
      if (!patientId) return;
      await upsertWeight(patientId, date, weight);
      await load();
    },
    [patientId, load]
  );

  const markDoseTaken = useCallback(
    async (doseId: string, appliedDoseMg: number) => {
      if (!patientId || !data) return;
      const dose = data.doses.find(d => d.id === doseId);
      if (!dose) return;

      // Aplicação é semanal: ao confirmar, já agenda a da semana seguinte.
      const next = parseLocalDate(dose.date);
      next.setDate(next.getDate() + 7);

      await confirmDose(
        patientId,
        doseId,
        appliedDoseMg,
        data.medication,
        toDateString(next),
        dose.time
      );
      await load();
    },
    [patientId, data, load]
  );

  const setReminderEnabled = useCallback(
    async (enabled: boolean) => {
      if (!patientId) return;
      await setReminder(patientId, enabled);
      await load();
    },
    [patientId, load]
  );

  return {
    data,
    isLoading,
    error,
    reload: load,
    logSymptom,
    logWeight,
    markDoseTaken,
    setReminderEnabled,
  };
}
