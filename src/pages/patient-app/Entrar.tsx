import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { MedicoLayout } from '@/components/patient-app/MedicoLayout';
import { CardLabel, SectionCard } from '@/components/patient-app/SectionCard';
import { PillButton } from '@/components/patient-app/PillButton';
import { cn } from '@/lib/utils';

type Mode = 'entrar' | 'criar';

const inputClass =
  'w-full rounded-xl border border-border bg-background px-3.5 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none';

export default function Entrar() {
  const navigate = useNavigate();
  const { session, role, isLoading } = useAuth();
  const [mode, setMode] = useState<Mode>('entrar');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  // Já logado: vai direto para o lado certo do app.
  useEffect(() => {
    if (isLoading || !session) return;
    if (role === 'doctor') navigate('/medico', { replace: true });
    else if (role === 'patient') navigate('/app', { replace: true });
    else navigate('/comecar', { replace: true });
  }, [isLoading, session, role, navigate]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const { error } =
        mode === 'entrar'
          ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
          : await supabase.auth.signUp({ email: email.trim(), password });

      if (error) {
        toast.error(
          error.message === 'Invalid login credentials'
            ? 'E-mail ou senha incorretos'
            : error.message
        );
        return;
      }
      if (mode === 'criar') toast.success('Conta criada');
    } finally {
      setBusy(false);
    }
  };

  return (
    <MedicoLayout title="Precision Weight" subtitle="Acompanhamento de tratamento">
      <SectionCard>
        <div className="mb-5 grid grid-cols-2 gap-2">
          {(['entrar', 'criar'] as Mode[]).map(option => (
            <button
              key={option}
              type="button"
              onClick={() => setMode(option)}
              className={cn(
                'rounded-lg border py-2.5 text-[13px] transition-colors',
                option === mode
                  ? 'border-primary bg-primary/15 text-primary'
                  : 'border-border text-muted-foreground'
              )}
            >
              {option === 'entrar' ? 'Entrar' : 'Criar conta'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <CardLabel className="mb-2">E-mail</CardLabel>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={event => setEmail(event.target.value)}
            className={cn(inputClass, 'mb-4')}
            placeholder="voce@exemplo.com"
          />

          <CardLabel className="mb-2">Senha</CardLabel>
          <input
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'entrar' ? 'current-password' : 'new-password'}
            value={password}
            onChange={event => setPassword(event.target.value)}
            className={cn(inputClass, 'mb-5')}
            placeholder="pelo menos 6 caracteres"
          />

          <PillButton
            type="submit"
            variant="solid"
            className="w-full py-3.5 text-sm"
            disabled={busy}
          >
            {busy ? 'Aguarde...' : mode === 'entrar' ? 'Entrar' : 'Criar conta'}
          </PillButton>
        </form>
      </SectionCard>

      <p className="mt-4 px-1 text-center text-[11px] leading-relaxed text-muted-foreground">
        Se sua médica já cadastrou seu e-mail, crie a conta com ele e o seu
        acompanhamento aparece automaticamente.
      </p>
    </MedicoLayout>
  );
}
