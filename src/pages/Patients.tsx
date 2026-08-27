import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { usePatients } from '@/hooks/usePatients';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { getWeekNumber } from '@/lib/alertLogic';
import { AlertStatus } from '@/types/patient';
import { Search, ChevronRight, ArrowUpDown, Smartphone } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

type SortOrder = 'newest' | 'oldest';
type FilterStatus = 'all' | AlertStatus;

export default function Patients() {
  const navigate = useNavigate();
  const { patients, isLoading } = usePatients();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const filteredPatients = useMemo(() => {
    let result = [...patients];

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(searchLower)
      );
    }

    // Status filter
    if (filterStatus !== 'all') {
      result = result.filter(p => p.status === filterStatus);
    }

    // Sort by last update
    result.sort((a, b) => {
      const dateA = new Date(a.lastCheckIn).getTime();
      const dateB = new Date(b.lastCheckIn).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [patients, search, filterStatus, sortOrder]);

  const filterButtons: { value: FilterStatus; label: string }[] = [
    { value: 'all', label: 'Todos' },
    { value: 'critical', label: 'Crítico' },
    { value: 'warning', label: 'Atenção' },
    { value: 'ok', label: 'OK' },
  ];

  if (isLoading) {
    return (
      <AppLayout title="Pacientes">
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Carregando pacientes...</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Pacientes">
      {/* Search and Filters */}
      <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-border p-1">
            {filterButtons.map(btn => (
              <Button
                key={btn.value}
                variant={filterStatus === btn.value ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => setFilterStatus(btn.value)}
                className="h-7 px-3 text-xs"
              >
                {btn.label}
              </Button>
            ))}
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSortOrder(prev => prev === 'newest' ? 'oldest' : 'newest')}
            className="gap-1"
          >
            <ArrowUpDown className="h-3 w-3" />
            {sortOrder === 'newest' ? 'Mais Recentes' : 'Mais Antigos'}
          </Button>
        </div>
      </div>

      {/* Patient List */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-12 gap-4 px-4 py-3 border-b border-border bg-muted/50 text-sm font-medium text-muted-foreground">
          <div className="col-span-3">Paciente</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-2">Medicamento</div>
          <div className="col-span-2">Peso</div>
          <div className="col-span-2">Última Atualização</div>
          <div className="col-span-1"></div>
        </div>

        {/* Rows */}
        {filteredPatients.length === 0 ? (
          <div className="px-4 py-8 text-center text-muted-foreground">
            Nenhum paciente encontrado
          </div>
        ) : (
          filteredPatients.map(patient => {
            const weightChange = patient.initialWeight - patient.currentWeight;
            const weekNum = getWeekNumber(patient);
            const sexLabel = patient.sex === 'Male' ? 'M' : 'F';
            
            return (
              <div
                key={patient.id}
                onClick={() => navigate(`/patients/${patient.id}`)}
                className="grid grid-cols-12 gap-4 px-4 py-3 border-b border-border last:border-0 cursor-pointer transition-colors hover:bg-accent"
              >
                <div className="col-span-3">
                  <div className="flex items-center gap-1.5">
                    <p className="font-medium text-foreground">{patient.name}</p>
                    {patient.source === 'app' && (
                      <Smartphone
                        className="h-3.5 w-3.5 shrink-0 text-primary"
                        aria-label="Registros vindos do app do paciente"
                      />
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {patient.age}a, {sexLabel} • Semana {weekNum}
                  </p>
                </div>
                <div className="col-span-2 flex items-center">
                  <StatusBadge status={patient.status} />
                </div>
                <div className="col-span-2 flex items-center text-sm text-foreground">
                  {patient.medication} {patient.dose}
                </div>
                <div className="col-span-2 flex items-center">
                  <div>
                    <p className="text-sm text-foreground">{patient.currentWeight} kg</p>
                    <p className="text-xs text-status-ok">
                      -{weightChange.toFixed(1)} kg
                    </p>
                  </div>
                </div>
                <div className="col-span-2 flex items-center text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(patient.lastCheckIn), { addSuffix: true, locale: ptBR })}
                </div>
                <div className="col-span-1 flex items-center justify-end">
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            );
          })
        )}
      </div>
      
      <p className="mt-4 text-sm text-muted-foreground">
        Mostrando {filteredPatients.length} de {patients.length} pacientes
      </p>
    </AppLayout>
  );
}
