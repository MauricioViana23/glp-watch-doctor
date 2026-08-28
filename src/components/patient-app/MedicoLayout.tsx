import { ReactNode, useEffect } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface MedicoLayoutProps {
  title: string;
  subtitle?: string;
  backTo?: string;
  children: ReactNode;
}

/**
 * Casca da visão do médico. Mesma superfície escura do app do paciente, sem a
 * tab bar dele — o médico não navega pelas abas do paciente.
 */
export function MedicoLayout({ title, subtitle, backTo, children }: MedicoLayoutProps) {
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.classList.add('patient-app');
    return () => document.documentElement.classList.remove('patient-app');
  }, []);

  return (
    <div className="min-h-[100dvh] bg-background">
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col px-5 pb-10 pt-6">
        {backTo && (
          <button
            type="button"
            onClick={() => navigate(backTo)}
            className="-ml-1.5 mb-3 flex items-center gap-1 self-start text-[13px] text-primary"
          >
            <ChevronLeft className="h-4 w-4" />
            Voltar
          </button>
        )}

        <header className="mb-5">
          <h1 className="text-[26px] leading-tight text-foreground">{title}</h1>
          {subtitle && <p className="mt-1 text-[13px] text-muted-foreground">{subtitle}</p>}
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
