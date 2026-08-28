import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { signOut, useAuth } from '@/hooks/useAuth';
import { MedicoLayout } from '@/components/patient-app/MedicoLayout';
import { CardLabel, SectionCard } from '@/components/patient-app/SectionCard';
import { PillButton } from '@/components/patient-app/PillButton';
import { cn } from '@/lib/utils';

const inputClass =
  'w-full rounded-xl border border-border bg-background px-3.5 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none';

/**
 * Usuário autenticado que ainda não é nem médico nem paciente.
 *
 * Só existem dois caminhos: virar médico (cria a própria linha em glp_doctors)
 * ou aguardar que um médico cadastre o e-mail dele — o trigger faz o vínculo.
 */
export default function Comecar() {
  const navigate = useNavigate();
  const { session, role, isLoading } = useAuth();
  const [fullName, setFullName] = useState('');
  const [clinicName, setClinicName] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!session) navigate('/entrar', { replace: true });
    else if (role === 'doctor') navigate('/medico', { replace: true });
    else if (role === 'patient') navigate('/app', { replace: true });
  }, [isLoading, session, role, navigate]);

  const createDoctor = async (event: FormEvent) => {
    event.preventDefault();
    if (!session) return;
    setBusy(true);
    try {
      const { error } = await supabase.from('glp_doctors').insert({
        id: session.user.id,
        full_name: fullName.trim(),
        clinic_name: clinicName.trim() || null,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success('Perfil criado');
      // O papel é relido pelo listener de auth; forçamos a navegação.
      window.location.assign('/medico');
    } finally {
      setBusy(false);
    }
  };

  return (
    <MedicoLayout title="Quase lá" subtitle={session?.user.email ?? ''}>
      <SectionCard label="Sou o médico">
        <form onSubmit={createDoctor}>
          <CardLabel className="mb-2">Seu nome</CardLabel>
          <input
            required
            value={fullName}
            onChange={event => setFullName(event.target.value)}
            className={cn(inputClass, 'mb-4')}
            placeholder="Dra. Helena Moraes"
          />

          <CardLabel className="mb-2">Clínica (opcional)</CardLabel>
          <input
            value={clinicName}
            onChange={event => setClinicName(event.target.value)}
            className={cn(inputClass, 'mb-5')}
            placeholder="Precision Health"
          />

          <PillButton type="submit" variant="solid" className="w-full py-3.5 text-sm" disabled={busy}>
            {busy ? 'Criando...' : 'Criar perfil de médico'}
          </PillButton>
        </form>
      </SectionCard>

      <SectionCard label="Sou paciente" className="mt-3">
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          Seu acompanhamento aparece assim que sua equipe clínica cadastrar este
          e-mail. Se você acabou de ser cadastrado, saia e entre de novo.
        </p>
      </SectionCard>

      <PillButton
        variant="ghost"
        className="mt-3 w-full py-3"
        onClick={async () => {
          await signOut();
          navigate('/entrar', { replace: true });
        }}
      >
        Sair
      </PillButton>
    </MedicoLayout>
  );
}
