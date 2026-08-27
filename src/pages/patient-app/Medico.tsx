import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { MedicoLayout } from '@/components/patient-app/MedicoLayout';
import { SectionCard } from '@/components/patient-app/SectionCard';
import { AlertPill } from '@/components/patient-app/AlertPill';
import { useMedicoRoster } from '@/hooks/useMedicoRoster';
import { getAlertLevel, getAppAlerts, summarisePatient } from '@/lib/patientAppAlerts';
import { formatDose, getLastDose, formatFullDate } from '@/lib/patientApp';

export default function Medico() {
  const navigate = useNavigate();
  const roster = useMedicoRoster();

  return (
    <MedicoLayout
      title="Acompanhamento"
      subtitle={`${roster.length} ${roster.length === 1 ? 'paciente' : 'pacientes'} em programa`}
    >
      <div className="space-y-3">
        {roster.map(({ id, data }) => {
          const alerts = getAppAlerts(data);
          const level = getAlertLevel(alerts);
          const lastDose = getLastDose(data);

          return (
            <button
              key={id}
              type="button"
              onClick={() => navigate(`/medico/${id}`)}
              className="block w-full text-left"
            >
              <SectionCard>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[17px] leading-tight text-foreground">{data.fullName}</p>
                    <p className="mt-1 text-[12px] text-muted-foreground">
                      {data.medication} {formatDose(data.doseMg)} · {data.program.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <AlertPill level={level} />
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>

                <p className="mt-3 text-[13px] text-foreground">{summarisePatient(data)}</p>

                {alerts.length > 0 && (
                  <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
                    {alerts[0].reason}
                  </p>
                )}

                {lastDose && (
                  <p className="mt-3 border-t border-border pt-2.5 text-[11px] text-muted-foreground">
                    Última aplicação em {formatFullDate(lastDose.date)}
                  </p>
                )}
              </SectionCard>
            </button>
          );
        })}
      </div>
    </MedicoLayout>
  );
}
