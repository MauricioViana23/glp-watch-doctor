import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PatientWithAlert } from '@/types/patient';
import { AlertTriangle, ChevronRight } from 'lucide-react';

interface PatientsNeedingAttentionProps {
  patients: PatientWithAlert[];
}

export function PatientsNeedingAttention({ patients }: PatientsNeedingAttentionProps) {
  const navigate = useNavigate();
  
  // Filter and sort: critical first, then warning
  const alertPatients = patients
    .filter(p => p.status !== 'ok')
    .sort((a, b) => {
      if (a.status === 'critical' && b.status !== 'critical') return -1;
      if (a.status !== 'critical' && b.status === 'critical') return 1;
      return new Date(b.lastCheckIn).getTime() - new Date(a.lastCheckIn).getTime();
    })
    .slice(0, 5);

  if (alertPatients.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <AlertTriangle className="h-4 w-4" />
            Pacientes que Precisam de Atenção
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Todos os pacientes estão bem!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <AlertTriangle className="h-4 w-4 text-status-warning" />
          Pacientes que Precisam de Atenção
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {alertPatients.map(patient => (
          <div
            key={patient.id}
            onClick={() => navigate(`/patients/${patient.id}`)}
            className="flex items-center justify-between rounded-lg border border-border p-3 cursor-pointer transition-colors hover:bg-accent"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-medium text-foreground truncate">{patient.name}</p>
                <StatusBadge status={patient.status} />
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 truncate">
                {patient.alertReasons[0]}
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0 ml-2" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
