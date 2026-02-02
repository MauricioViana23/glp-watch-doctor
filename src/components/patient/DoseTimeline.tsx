import { DoseChange } from '@/types/patient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pill } from 'lucide-react';

interface DoseTimelineProps {
  doseHistory: DoseChange[];
  currentDose: string;
}

export function DoseTimeline({ doseHistory, currentDose }: DoseTimelineProps) {
  const doses = doseHistory || [];
  const sortedDoses = [...doses].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  
  if (sortedDoses.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Pill className="h-4 w-4 text-primary" />
            Linha do Tempo de Doses
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Sem histórico de doses disponível.</p>
        </CardContent>
      </Card>
    );
  }
  
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', { month: 'short', day: 'numeric' });
  };
  
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium flex items-center gap-2">
          <Pill className="h-4 w-4 text-primary" />
          Linha do Tempo de Doses
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute top-4 left-0 right-0 h-0.5 bg-border" />
          
          {/* Dose points */}
          <div className="relative flex justify-between items-start">
            {sortedDoses.map((dose, index) => {
              const isCompleted = dose.status === 'completed';
              const isCurrent = dose.status === 'current';
              const isPlanned = dose.status === 'planned';
              
              return (
                <div 
                  key={dose.id} 
                  className="flex flex-col items-center relative"
                  style={{ flex: 1 }}
                >
                  {/* Point */}
                  <div 
                    className={`
                      w-8 h-8 rounded-full flex items-center justify-center z-10 transition-all
                      ${isCurrent 
                        ? 'bg-primary text-primary-foreground ring-4 ring-primary/20' 
                        : isCompleted 
                          ? 'bg-[hsl(var(--status-ok))] text-white' 
                          : 'bg-muted border-2 border-dashed border-muted-foreground/40'
                      }
                    `}
                  >
                    <span className={`text-xs font-medium ${isPlanned ? 'text-muted-foreground' : ''}`}>
                      {index + 1}
                    </span>
                  </div>
                  
                  {/* Dose label */}
                  <div className={`mt-2 text-center ${isPlanned ? 'opacity-50' : ''}`}>
                    <p className={`text-sm font-medium ${isCurrent ? 'text-primary' : ''}`}>
                      {dose.dose}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(dose.date)}
                    </p>
                    {isCurrent && (
                      <span className="text-xs text-primary font-medium">Atual</span>
                    )}
                    {isPlanned && (
                      <span className="text-xs text-muted-foreground italic">Planejado</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
