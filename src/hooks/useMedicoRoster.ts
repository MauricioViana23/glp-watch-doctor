import { useCallback, useEffect, useState } from 'react';
import { PatientRecord, fetchPatients } from '@/lib/patientAppApi';

export type RosterEntry = PatientRecord;

/**
 * Pacientes que o médico logado acompanha. Quem decide a lista é o RLS: a
 * consulta não filtra por médico, o banco é que só devolve os dele.
 */
export function useMedicoRoster() {
  const [roster, setRoster] = useState<RosterEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setRoster(await fetchPatients());
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Falha ao carregar');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { roster, isLoading, error, reload: load };
}
