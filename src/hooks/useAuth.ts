import { useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';

export type AppRole = 'doctor' | 'patient' | 'none';

export interface AuthState {
  session: Session | null;
  role: AppRole;
  /** Id em glp_patients quando o usuário logado é paciente. */
  patientId: string | null;
  isLoading: boolean;
}

/**
 * Sessão e papel do usuário. O papel vem do banco, não de um campo no perfil:
 * quem tem linha em glp_doctors é médico; quem está vinculado em glp_patients
 * é paciente. O RLS já garante que cada um só enxerga o que é seu, então a
 * consulta não precisa filtrar nada.
 */
export function useAuth(): AuthState {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<AppRole>('none');
  const [patientId, setPatientId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const resolveRole = async (current: Session | null) => {
      if (!current) {
        if (!active) return;
        setRole('none');
        setPatientId(null);
        setIsLoading(false);
        return;
      }

      const [doctor, patient] = await Promise.all([
        supabase.from('glp_doctors').select('id').eq('id', current.user.id).maybeSingle(),
        supabase.from('glp_patients').select('id').eq('user_id', current.user.id).maybeSingle(),
      ]);

      if (!active) return;
      if (doctor.data) {
        setRole('doctor');
        setPatientId(null);
      } else if (patient.data) {
        setRole('patient');
        setPatientId(patient.data.id);
      } else {
        setRole('none');
        setPatientId(null);
      }
      setIsLoading(false);
    };

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      void resolveRole(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      if (!active) return;
      setSession(next);
      setIsLoading(true);
      void resolveRole(next);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return { session, role, patientId, isLoading };
}

export async function signOut() {
  await supabase.auth.signOut();
}
