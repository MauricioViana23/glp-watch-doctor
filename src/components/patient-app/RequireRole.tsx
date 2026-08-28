import { ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppRole, useAuth } from '@/hooks/useAuth';
import { MedicoLayout } from './MedicoLayout';

/**
 * Guarda de rota. Sem sessão vai para /entrar; com sessão mas sem o papel
 * certo, vai para o lado do app que corresponde ao papel — o médico não entra
 * no app do paciente e vice-versa.
 */
export function RequireRole({ role, children }: { role: AppRole; children: ReactNode }) {
  const navigate = useNavigate();
  const auth = useAuth();

  useEffect(() => {
    if (auth.isLoading) return;
    if (!auth.session) navigate('/entrar', { replace: true });
    else if (auth.role === 'none') navigate('/comecar', { replace: true });
    else if (auth.role !== role) {
      navigate(auth.role === 'doctor' ? '/medico' : '/app', { replace: true });
    }
  }, [auth, role, navigate]);

  if (auth.isLoading || auth.role !== role) {
    return <MedicoLayout title="Carregando">{null}</MedicoLayout>;
  }
  return <>{children}</>;
}
