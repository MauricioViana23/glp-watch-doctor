import { LineChart, PieChart, Syringe, User } from 'lucide-react';
import { NavLink } from '@/components/NavLink';

const tabs = [
  { to: '/app', label: 'Resumo', icon: PieChart, end: true },
  { to: '/app/tratamento', label: 'Tratamento', icon: Syringe, end: false },
  { to: '/app/evolucao', label: 'Evolução', icon: LineChart, end: false },
  { to: '/app/perfil', label: 'Perfil', icon: User, end: false },
];

export function PatientBottomNav() {
  return (
    <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <ul className="flex">
        {tabs.map(tab => (
          <li key={tab.to} className="flex-1">
            <NavLink
              to={tab.to}
              end={tab.end}
              className="flex flex-col items-center gap-1.5 py-3 text-muted-foreground transition-colors"
              activeClassName="text-primary"
            >
              <tab.icon className="h-[22px] w-[22px]" strokeWidth={1.6} />
              <span className="text-[11px]">{tab.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
