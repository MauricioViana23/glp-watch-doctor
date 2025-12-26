import { ReactNode, useState } from 'react';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { AddPatientModal } from '@/components/patients/AddPatientModal';
import { usePatients } from '@/hooks/usePatients';

interface AppLayoutProps {
  children: ReactNode;
  title?: string;
}

export function AppLayout({ children, title }: AppLayoutProps) {
  const [isAddPatientOpen, setIsAddPatientOpen] = useState(false);
  const { addPatient } = usePatients();

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar onAddPatient={() => setIsAddPatientOpen(true)} />
        
        <div className="flex flex-1 flex-col">
          <header className="flex h-14 items-center gap-4 border-b border-border bg-card px-6">
            <SidebarTrigger className="-ml-2" />
            {title && (
              <h1 className="text-lg font-semibold text-foreground">{title}</h1>
            )}
          </header>
          
          <main className="flex-1 overflow-auto p-6">
            {children}
          </main>
        </div>
      </div>

      <AddPatientModal 
        open={isAddPatientOpen} 
        onOpenChange={setIsAddPatientOpen}
        onSubmit={(data) => {
          addPatient(data);
          setIsAddPatientOpen(false);
        }}
      />
    </SidebarProvider>
  );
}