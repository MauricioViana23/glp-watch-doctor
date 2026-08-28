import { ReactNode } from 'react';
import { toast } from 'sonner';
import { PatientAppLayout } from '@/components/patient-app/PatientAppLayout';
import { SectionCard } from '@/components/patient-app/SectionCard';
import { PillButton } from '@/components/patient-app/PillButton';
import { Switch } from '@/components/ui/switch';
import { usePatientApp } from '@/hooks/usePatientApp';
import { signOut } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { formatDose, formatFullDate, getProgramDay } from '@/lib/patientApp';

function InfoRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="text-[13px] text-muted-foreground">{label}</span>
      <span className="text-[14px] text-foreground">{value}</span>
    </div>
  );
}

export default function Perfil() {
  const navigate = useNavigate();
  const { data, setReminderEnabled } = usePatientApp();

  if (!data) {
    return (
      <PatientAppLayout>
        <p className="pt-10 text-center text-[14px] text-muted-foreground">Carregando...</p>
      </PatientAppLayout>
    );
  }

  const initials = data.fullName
    .split(' ')
    .slice(0, 2)
    .map(part => part[0])
    .join('');

  return (
    <PatientAppLayout>
      <h1 className="mb-6 text-[26px] leading-tight text-foreground">Perfil</h1>

      <div className="space-y-3">
        <SectionCard>
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-border text-[18px] font-light text-foreground">
              {initials}
            </div>
            <div>
              <p className="text-[18px] leading-tight text-foreground">{data.fullName}</p>
              <p className="mt-1 text-[12px] text-muted-foreground">
                {data.age} anos · {data.sex === 'Male' ? 'Masculino' : 'Feminino'}
              </p>
            </div>
          </div>
        </SectionCard>

        <SectionCard label="Programa">
          <div className="divide-y divide-border">
            <InfoRow label="Plano" value={data.program.name} />
            <InfoRow label="Duração" value={`${data.program.durationDays} dias`} />
            <InfoRow label="Início" value={formatFullDate(data.program.startDate)} />
            <InfoRow
              label="Dia atual"
              value={`${getProgramDay(data)} de ${data.program.durationDays}`}
            />
          </div>
        </SectionCard>

        <SectionCard label="Medicamento">
          <div className="divide-y divide-border">
            <InfoRow label="Medicamento" value={data.medication} />
            <InfoRow label="Dose atual" value={formatDose(data.doseMg)} />
          </div>
        </SectionCard>

        <SectionCard label="Equipe clínica">
          <div className="divide-y divide-border">
            <InfoRow label="Médica responsável" value={data.doctorName} />
            <InfoRow label="Clínica" value={data.clinicName} />
          </div>
        </SectionCard>

        <SectionCard label="Preferências">
          <div className="flex items-center justify-between gap-3">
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
        </SectionCard>

        <PillButton
          variant="ghost"
          className="w-full py-3"
          onClick={async () => {
            await signOut();
            navigate('/entrar', { replace: true });
          }}
        >
          Sair
        </PillButton>

        <p className="pb-2 text-center text-[11px] leading-relaxed text-muted-foreground">
          Seus registros ficam na sua conta e vão para a sua equipe clínica.
        </p>
      </div>
    </PatientAppLayout>
  );
}
