import { ReactNode, useEffect } from 'react';
import { PatientBottomNav } from './PatientBottomNav';

/**
 * Casca do app do paciente: superfície escura, largura de celular e tab bar
 * fixa. Em telas maiores o app continua sendo uma coluna de celular centralizada
 * — é um produto mobile-only, não uma versão responsiva do painel do médico.
 */
export function PatientAppLayout({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.add('patient-app');
    return () => document.documentElement.classList.remove('patient-app');
  }, []);

  return (
    <div className="min-h-[100dvh] bg-background">
      <div className="relative mx-auto flex min-h-[100dvh] w-full max-w-[430px] flex-col">
        <main className="flex-1 px-5 pb-24 pt-6">{children}</main>
        <PatientBottomNav />
      </div>
    </div>
  );
}
