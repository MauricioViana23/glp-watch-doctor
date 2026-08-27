import { LayoutDashboard, Smartphone, UserPlus, Users } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';

const navItems = [
  { title: 'Painel', url: '/dashboard', icon: LayoutDashboard },
  { title: 'Pacientes', url: '/patients', icon: Users },
];

interface AppSidebarProps {
  onAddPatient: () => void;
}

export function AppSidebar({ onAddPatient }: AppSidebarProps) {
  return (
    <Sidebar className="border-r border-border">
      <SidebarHeader className="border-b border-border px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <span className="text-sm font-bold text-primary-foreground">G1</span>
          </div>
          <div>
            <h1 className="text-base font-semibold text-foreground">GLP-1 Monitor</h1>
            <p className="text-xs text-muted-foreground">Painel de Pacientes</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Navegação
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink 
                      to={item.url} 
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                      activeClassName="bg-accent text-foreground font-medium"
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border p-4">
        <Button
          onClick={onAddPatient}
          className="w-full gap-2"
        >
          <UserPlus className="h-4 w-4" />
          Adicionar Paciente
        </Button>
        <a
          href="/app"
          className="flex items-center justify-center gap-2 pt-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <Smartphone className="h-3.5 w-3.5" />
          Ver app do paciente
        </a>
      </SidebarFooter>
    </Sidebar>
  );
}