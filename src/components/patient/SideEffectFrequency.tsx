import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Patient } from '@/types/patient';
import { calculateSideEffectFrequency, getWeekNumber } from '@/lib/alertLogic';
import { BarChart3 } from 'lucide-react';

interface SideEffectFrequencyProps {
  patient: Patient;
}

export function SideEffectFrequency({ patient }: SideEffectFrequencyProps) {
  const frequency = calculateSideEffectFrequency(patient);
  const weekNumber = getWeekNumber(patient);
  
  if (frequency.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            Frequência de Efeitos Colaterais
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Nenhum efeito colateral relatado em {weekNumber} semanas.</p>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-medium flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-primary" />
          Frequência de Efeitos Colaterais
        </CardTitle>
        <p className="text-xs text-muted-foreground mt-1">
          Semanas com efeitos colaterais relatados em {weekNumber} semanas totais
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {frequency.map((item) => (
          <div key={item.type} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="font-medium">{item.label}</span>
              <span className="text-muted-foreground">
                {item.weeksWithEffect}/{item.totalWeeks} semanas ({item.percentage}%)
              </span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-[hsl(var(--status-warning))] rounded-full transition-all"
                style={{ width: `${item.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
