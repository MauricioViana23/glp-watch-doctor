import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Calendar, Syringe } from 'lucide-react';
import { toast } from 'sonner';
import { PatientAppLayout } from '@/components/patient-app/PatientAppLayout';
import { IconBadge, SectionCard } from '@/components/patient-app/SectionCard';
import { PillButton } from '@/components/patient-app/PillButton';
import { WeightChart } from '@/components/patient-app/WeightChart';
import { LogSymptomSheet } from '@/components/patient-app/LogSymptomSheet';
import { usePatientApp } from '@/hooks/usePatientApp';
import {
  describeSymptom,
  formatDelta,
  formatDose,
  formatFullDate,
  formatWeekday,
  getChartSeries,
  getLastDose,
  getLatestSymptom,
  getNextDose,
  getWeightChange,
} from '@/lib/patientApp';

export default function Resumo() {
  const navigate = useNavigate();
  const { data, logSymptom } = usePatientApp();
  const [isSymptomSheetOpen, setIsSymptomSheetOpen] = useState(false);

  if (!data) {
    return (
      <PatientAppLayout>
        <p className="pt-10 text-center text-[14px] text-muted-foreground">Carregando...</p>
      </PatientAppLayout>
    );
  }

  const weightChange = getWeightChange(data);
  const series = getChartSeries(data);
  const lastDose = getLastDose(data);
  const nextDose = getNextDose(data);
  const latestSymptom = getLatestSymptom(data);

  return (
    <PatientAppLayout>
      <header className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] leading-tight text-foreground">Olá, {data.firstName}</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">
            Seu progresso é o nosso objetivo.
          </p>
        </div>
        <button
          type="button"
          aria-label="Notificações"
          className="-mr-1 shrink-0 p-1 text-primary"
        >
          <Bell className="h-[22px] w-[22px]" strokeWidth={1.6} />
        </button>
      </header>

      <div className="space-y-3">
        <SectionCard label="Seu programa">
          <h2 className="text-[24px] font-light uppercase leading-none tracking-[0.03em] text-foreground">
            {data.program.name}
          </h2>
          <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.16em] text-primary/85">
            {data.program.durationDays} dias
          </p>
        </SectionCard>

        <SectionCard label="Evolução do peso">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[32px] font-light leading-none text-foreground">
              {formatDelta(weightChange)}
            </span>
            <span className="text-base text-muted-foreground">kg</span>
          </div>
          <p className="mt-1.5 text-[12px] text-muted-foreground">desde o início do programa</p>
          <div className="mt-2">
            <WeightChart series={series} hiddenLeadingTicks={1} />
          </div>
        </SectionCard>

        {lastDose && (
          <SectionCard label="Última dose">
            <div className="flex items-center gap-3">
              <IconBadge>
                <Syringe className="h-5 w-5 -rotate-45" strokeWidth={1.5} />
              </IconBadge>
              <div className="min-w-0 flex-1">
                <p className="whitespace-nowrap text-[16px] leading-tight text-foreground">
                  {lastDose.medication} {formatDose(lastDose.doseMg)}
                </p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">
                  {formatFullDate(lastDose.date)} – {lastDose.time}
                </p>
              </div>
              <PillButton onClick={() => navigate('/app/tratamento')}>Ver histórico</PillButton>
            </div>
          </SectionCard>
        )}

        {nextDose && (
          <SectionCard label="Próxima dose">
            <div className="flex items-center gap-3">
              <IconBadge>
                <Calendar className="h-5 w-5" strokeWidth={1.5} />
              </IconBadge>
              <div className="min-w-0 flex-1">
                <p className="whitespace-nowrap text-[16px] leading-tight text-foreground">
                  {formatFullDate(nextDose.date)} · {formatDose(nextDose.doseMg)}
                </p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">
                  {formatWeekday(nextDose.date)} – {nextDose.time}
                </p>
              </div>
              <PillButton onClick={() => navigate('/app/tratamento')}>
                {data.reminderEnabled ? 'Lembrete ativo' : 'Ativar lembrete'}
              </PillButton>
            </div>
          </SectionCard>
        )}

        <SectionCard label="Sintomas">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[15px] text-foreground">
              {latestSymptom ? describeSymptom(latestSymptom) : 'Nenhum sintoma registrado'}
            </p>
            <PillButton onClick={() => setIsSymptomSheetOpen(true)}>Registrar</PillButton>
          </div>
        </SectionCard>
      </div>

      <LogSymptomSheet
        open={isSymptomSheetOpen}
        onOpenChange={setIsSymptomSheetOpen}
        onSubmit={symptom => {
          logSymptom(symptom);
          toast.success('Sintoma registrado');
        }}
      />
    </PatientAppLayout>
  );
}
