import { useState } from 'react';
import { toast } from 'sonner';
import { PatientAppLayout } from '@/components/patient-app/PatientAppLayout';
import { CardLabel, SectionCard } from '@/components/patient-app/SectionCard';
import { PillButton } from '@/components/patient-app/PillButton';
import { WeightChart } from '@/components/patient-app/WeightChart';
import { LogWeightSheet } from '@/components/patient-app/LogWeightSheet';
import { usePatientApp } from '@/hooks/usePatientApp';
import {
  formatDelta,
  formatFullDate,
  formatNumber,
  getChartSeries,
  getCurrentWeight,
  getGoalProgress,
  getSortedWeightHistory,
  getWeightChange,
} from '@/lib/patientApp';

export default function Evolucao() {
  const { data, logWeight } = usePatientApp();
  const [isWeightSheetOpen, setIsWeightSheetOpen] = useState(false);

  if (!data) {
    return (
      <PatientAppLayout>
        <p className="pt-10 text-center text-[14px] text-muted-foreground">Carregando...</p>
      </PatientAppLayout>
    );
  }

  const history = getSortedWeightHistory(data);
  const series = getChartSeries(data);
  const currentWeight = getCurrentWeight(data);
  const weightChange = getWeightChange(data);
  const goalProgress = getGoalProgress(data);
  const remaining = Math.max(0, currentWeight - data.targetWeight);

  // Mais recente primeiro, com a variação em relação ao registro anterior.
  const timeline = [...history].reverse().map((record, index, records) => {
    const previous = records[index + 1];
    return {
      ...record,
      delta: previous ? record.weight - previous.weight : null,
    };
  });

  return (
    <PatientAppLayout>
      <h1 className="mb-6 text-[26px] leading-tight text-foreground">Evolução</h1>

      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-3">
          <SectionCard className="p-3">
            <CardLabel>Atual</CardLabel>
            <p className="mt-2 text-[20px] font-light leading-none text-foreground">
              {formatNumber(currentWeight)}
              <span className="ml-1 text-[12px] text-muted-foreground">kg</span>
            </p>
          </SectionCard>
          <SectionCard className="p-3">
            <CardLabel>Variação</CardLabel>
            <p className="mt-2 text-[20px] font-light leading-none text-primary">
              {formatDelta(weightChange)}
              <span className="ml-1 text-[12px] text-muted-foreground">kg</span>
            </p>
          </SectionCard>
          <SectionCard className="p-3">
            <CardLabel>Meta</CardLabel>
            <p className="mt-2 text-[20px] font-light leading-none text-foreground">
              {formatNumber(data.targetWeight, 0)}
              <span className="ml-1 text-[12px] text-muted-foreground">kg</span>
            </p>
          </SectionCard>
        </div>

        <SectionCard label="Evolução do peso">
          <WeightChart series={series} height={188} showValueLabels showTooltip />
        </SectionCard>

        <SectionCard label="Caminho até a meta">
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-[20px] font-light text-foreground">{goalProgress}%</span>
            <span className="text-[12px] text-muted-foreground">
              faltam {formatNumber(remaining)} kg
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={goalProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-1.5 w-full overflow-hidden rounded-full bg-secondary"
          >
            <div className="h-full rounded-full bg-primary" style={{ width: `${goalProgress}%` }} />
          </div>
        </SectionCard>

        <SectionCard label="Registros">
          <ul className="mb-4 space-y-3">
            {timeline.map(record => (
              <li key={record.date} className="flex items-baseline justify-between gap-3">
                <span className="text-[12px] text-muted-foreground">
                  {formatFullDate(record.date)}
                </span>
                <span className="text-[14px] text-foreground">
                  {formatNumber(record.weight)} kg
                  {record.delta !== null && record.delta !== 0 && (
                    <span className="ml-2 text-[12px] text-muted-foreground">
                      {formatDelta(record.delta)}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>

          <PillButton className="w-full py-3" onClick={() => setIsWeightSheetOpen(true)}>
            Registrar peso
          </PillButton>
        </SectionCard>
      </div>

      <LogWeightSheet
        open={isWeightSheetOpen}
        onOpenChange={setIsWeightSheetOpen}
        currentWeight={currentWeight}
        onSubmit={weight => {
          logWeight(weight);
          toast.success('Peso registrado');
        }}
      />
    </PatientAppLayout>
  );
}
