import { useState } from 'react';
import { Calendar, Check, Syringe } from 'lucide-react';
import { toast } from 'sonner';
import { PatientAppLayout } from '@/components/patient-app/PatientAppLayout';
import { CardLabel, IconBadge, SectionCard } from '@/components/patient-app/SectionCard';
import { PillButton } from '@/components/patient-app/PillButton';
import { LogSymptomSheet } from '@/components/patient-app/LogSymptomSheet';
import { ConfirmDoseSheet } from '@/components/patient-app/ConfirmDoseSheet';
import { Switch } from '@/components/ui/switch';
import { usePatientApp } from '@/hooks/usePatientApp';
import {
  describeSymptom,
  formatDose,
  formatFullDate,
  formatWeekday,
  getNextDose,
  getProgramDay,
  getSortedSymptoms,
  getTakenDoses,
} from '@/lib/patientApp';

export default function Tratamento() {
  const { data, logSymptom, markDoseTaken, setReminderEnabled } = usePatientApp();
  const [isSymptomSheetOpen, setIsSymptomSheetOpen] = useState(false);
  const [isDoseSheetOpen, setIsDoseSheetOpen] = useState(false);

  if (!data) {
    return (
      <PatientAppLayout>
        <p className="pt-10 text-center text-[14px] text-muted-foreground">Carregando...</p>
      </PatientAppLayout>
    );
  }

  const nextDose = getNextDose(data);
  const takenDoses = getTakenDoses(data);
  const symptoms = getSortedSymptoms(data).slice(0, 4);
  const programDay = getProgramDay(data);

  return (
    <PatientAppLayout>
      <h1 className="mb-6 text-[26px] leading-tight text-foreground">Tratamento</h1>

      <div className="space-y-3">
        <SectionCard label="Próxima dose">
          {nextDose ? (
            <>
              <div className="flex items-center gap-3">
                <IconBadge>
                  <Calendar className="h-5 w-5" strokeWidth={1.5} />
                </IconBadge>
                <div className="min-w-0 flex-1">
                  <p className="text-[17px] leading-tight text-foreground">
                    {formatFullDate(nextDose.date)} · {formatDose(nextDose.doseMg)}
                  </p>
                  <p className="mt-1 text-[12px] text-muted-foreground">
                    {formatWeekday(nextDose.date)} – {nextDose.time}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                <span className="text-[14px] text-foreground">Lembrete de aplicação</span>
                <Switch
                  checked={data.reminderEnabled}
                  onCheckedChange={enabled => {
                    setReminderEnabled(enabled);
                    toast.success(enabled ? 'Lembrete ativado' : 'Lembrete desativado');
                  }}
                  aria-label="Lembrete de aplicação"
                />
              </div>

              <PillButton
                variant="solid"
                className="mt-4 w-full py-3"
                onClick={() => setIsDoseSheetOpen(true)}
              >
                Marcar como aplicada
              </PillButton>
            </>
          ) : (
            <p className="text-[14px] text-muted-foreground">
              Nenhuma aplicação agendada. Fale com a equipe clínica.
            </p>
          )}
        </SectionCard>

        <SectionCard label="Medicamento atual">
          <div className="flex items-center gap-3">
            <IconBadge>
              <Syringe className="h-5 w-5 -rotate-45" strokeWidth={1.5} />
            </IconBadge>
            <div>
              <p className="text-[17px] leading-tight text-foreground">
                {data.medication} {formatDose(data.doseMg)}
              </p>
              <p className="mt-1 text-[12px] text-muted-foreground">
                Dia {programDay} de {data.program.durationDays} do programa
              </p>
            </div>
          </div>
        </SectionCard>

        <SectionCard label="Histórico de aplicações">
          <ul className="space-y-3">
            {takenDoses.map(dose => (
              <li key={dose.id} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-primary/40 text-primary">
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
                <span className="flex-1 text-[14px] text-foreground">
                  {formatDose(dose.doseMg)}
                </span>
                <span className="text-[12px] text-muted-foreground">
                  {formatFullDate(dose.date)} – {dose.time}
                </span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard label="Sintomas recentes">
          {symptoms.length > 0 ? (
            <ul className="mb-4 space-y-3">
              {symptoms.map(symptom => (
                <li key={symptom.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[14px] text-foreground">{describeSymptom(symptom)}</span>
                    <span className="text-[12px] text-muted-foreground">
                      {formatFullDate(symptom.date)}
                    </span>
                  </div>
                  {symptom.notes && (
                    <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                      {symptom.notes}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mb-4 text-[14px] text-muted-foreground">Nenhum sintoma registrado.</p>
          )}

          <PillButton className="w-full py-3" onClick={() => setIsSymptomSheetOpen(true)}>
            Registrar sintoma
          </PillButton>
        </SectionCard>

        <CardLabel className="block px-1 pt-2 text-center leading-relaxed">
          Em caso de sintoma intenso, procure atendimento
        </CardLabel>
      </div>

      <ConfirmDoseSheet
        open={isDoseSheetOpen}
        onOpenChange={setIsDoseSheetOpen}
        dose={nextDose}
        medication={data.medication}
        onConfirm={doseMg => {
          if (!nextDose) return;
          markDoseTaken(nextDose.id, doseMg);
          toast.success(`Aplicação de ${formatDose(doseMg)} registrada`);
        }}
      />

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
