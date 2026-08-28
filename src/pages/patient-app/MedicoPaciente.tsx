import { useParams } from 'react-router-dom';
import { AlertTriangle, Check } from 'lucide-react';
import { MedicoLayout } from '@/components/patient-app/MedicoLayout';
import { CardLabel, SectionCard } from '@/components/patient-app/SectionCard';
import { AlertPill } from '@/components/patient-app/AlertPill';
import { WeightChart } from '@/components/patient-app/WeightChart';
import { useMedicoRoster } from '@/hooks/useMedicoRoster';
import {
  getAdherence,
  getAlertLevel,
  getAppAlerts,
  getSymptomFrequency,
  getTreatmentWeek,
  getWeeklyLossRate,
} from '@/lib/patientAppAlerts';
import {
  describeSymptom,
  formatDelta,
  formatDose,
  formatFullDate,
  formatNumber,
  getChartSeries,
  getCurrentWeight,
  getNextDose,
  getSortedSymptoms,
  getTakenDoses,
  getWeightChange,
} from '@/lib/patientApp';

export default function MedicoPaciente() {
  const { id } = useParams<{ id: string }>();
  const { roster, isLoading } = useMedicoRoster();
  const entry = roster.find(item => item.id === id);

  if (isLoading) return <MedicoLayout title="Carregando" backTo="/medico">{null}</MedicoLayout>;

  if (!entry) {
    return (
      <MedicoLayout title="Paciente não encontrado" backTo="/medico">
        <p className="text-[14px] text-muted-foreground">
          Esse paciente não está na sua lista de acompanhamento.
        </p>
      </MedicoLayout>
    );
  }

  const { data } = entry;
  const alerts = getAppAlerts(data);
  const level = getAlertLevel(alerts);
  const series = getChartSeries(data);
  const currentWeight = getCurrentWeight(data);
  const weightChange = getWeightChange(data);
  const adherence = getAdherence(data);
  const week = getTreatmentWeek(data);
  const lossRate = getWeeklyLossRate(data);
  const symptoms = getSortedSymptoms(data);
  const frequency = getSymptomFrequency(data);
  const doses = getTakenDoses(data);
  const nextDose = getNextDose(data);

  return (
    <MedicoLayout
      title={data.fullName}
      subtitle={`${data.age} anos · ${data.sex === 'Male' ? 'Masculino' : 'Feminino'} · Semana ${week}`}
      backTo="/medico"
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[13px] text-muted-foreground">
            {data.medication} {formatDose(data.doseMg)} · {data.program.name}
          </p>
          <AlertPill level={level} />
        </div>

        {alerts.length > 0 && (
          <SectionCard label="Alertas">
            <ul className="space-y-2.5">
              {alerts.map(alert => (
                <li key={alert.id} className="flex items-start gap-2.5">
                  <AlertTriangle
                    className={
                      alert.level === 'critical'
                        ? 'mt-0.5 h-4 w-4 shrink-0 text-status-critical'
                        : 'mt-0.5 h-4 w-4 shrink-0 text-status-warning'
                    }
                  />
                  <span className="text-[13px] leading-relaxed text-foreground">{alert.reason}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
        )}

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
            <CardLabel>Adesão</CardLabel>
            <p className="mt-2 text-[20px] font-light leading-none text-foreground">
              {adherence}
              <span className="ml-1 text-[12px] text-muted-foreground">%</span>
            </p>
          </SectionCard>
        </div>

        <SectionCard label="Curva de evolução">
          <WeightChart series={series} height={188} showValueLabels showTooltip />
          {lossRate !== null && (
            <p className="mt-2 text-center text-[12px] text-muted-foreground">
              {formatNumber(lossRate, 2)} kg/semana nas últimas pesagens
            </p>
          )}
        </SectionCard>

        <SectionCard label="Efeitos colaterais">
          {frequency.length === 0 ? (
            <p className="text-[13px] text-muted-foreground">Nenhum sintoma registrado.</p>
          ) : (
            <>
              <div className="mb-4 space-y-2.5">
                {frequency.map(item => (
                  <div key={item.type}>
                    <div className="mb-1 flex items-baseline justify-between">
                      <span className="text-[13px] text-foreground">{item.label}</span>
                      <span className="text-[11px] text-muted-foreground">
                        {item.weeks}/{item.totalWeeks} semanas
                      </span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-status-warning"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <CardLabel className="mb-2.5">Registros</CardLabel>
              <ul className="space-y-2">
                {symptoms.slice(0, 6).map(symptom => (
                  <li key={symptom.id}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[13px] text-foreground">
                        {describeSymptom(symptom)}
                      </span>
                      <span
                        className={
                          symptom.severity >= 7
                            ? 'text-[12px] text-status-critical'
                            : symptom.severity >= 4
                              ? 'text-[12px] text-status-warning'
                              : 'text-[12px] text-muted-foreground'
                        }
                      >
                        {symptom.severity}/10
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {formatFullDate(symptom.date)}
                      {symptom.notes ? ` — ${symptom.notes}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </SectionCard>

        <SectionCard label="Aplicações">
          {nextDose && (
            <p className="mb-3 text-[12px] text-muted-foreground">
              Próxima em {formatFullDate(nextDose.date)} · {formatDose(nextDose.doseMg)}
            </p>
          )}
          <ul className="space-y-2.5">
            {doses.map(dose => (
              <li key={dose.id} className="flex items-center gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-primary/40 text-primary">
                  <Check className="h-3 w-3" strokeWidth={2} />
                </span>
                <span className="flex-1 text-[13px] text-foreground">
                  {formatDose(dose.doseMg)}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {formatFullDate(dose.date)}
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <p className="px-1 pt-1 text-center text-[11px] leading-relaxed text-muted-foreground">
          Somente leitura. Tudo aqui foi registrado pelo paciente no app dele.
        </p>
      </div>
    </MedicoLayout>
  );
}
