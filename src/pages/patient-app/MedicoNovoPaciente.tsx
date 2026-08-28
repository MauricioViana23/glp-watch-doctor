import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { MedicoLayout } from '@/components/patient-app/MedicoLayout';
import { CardLabel, SectionCard } from '@/components/patient-app/SectionCard';
import { PillButton } from '@/components/patient-app/PillButton';
import { doseLadder, formatDose, toDateString } from '@/lib/patientApp';
import { Medication } from '@/types/patient';
import { cn } from '@/lib/utils';

const inputClass =
  'w-full rounded-xl border border-border bg-background px-3.5 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none';

const medications: Medication[] = ['Mounjaro', 'Ozempic', 'Wegovy', 'Tirzepatide'];

export default function MedicoNovoPaciente() {
  const navigate = useNavigate();
  const { session } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState('');
  const [sex, setSex] = useState<'Male' | 'Female'>('Male');
  const [medication, setMedication] = useState<Medication>('Mounjaro');
  const [doseMg, setDoseMg] = useState(2.5);
  const [initialWeight, setInitialWeight] = useState('');
  const [targetWeight, setTargetWeight] = useState('');
  const [busy, setBusy] = useState(false);

  const parsed = (value: string) => Number(value.replace(',', '.'));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!session) return;
    setBusy(true);
    try {
      const weight = parsed(initialWeight);
      const target = parsed(targetWeight);

      const { data, error } = await supabase
        .from('glp_patients')
        .insert({
          doctor_id: session.user.id,
          email: email.trim().toLowerCase(),
          full_name: fullName.trim(),
          age: age ? Number(age) : null,
          sex,
          medication,
          dose_mg: doseMg,
          initial_weight: weight,
          target_weight: target,
        })
        .select('id')
        .single();

      if (error || !data) {
        toast.error(
          error?.message.includes('duplicate')
            ? 'Já existe um paciente com esse e-mail'
            : (error?.message ?? 'Não foi possível cadastrar')
        );
        return;
      }

      // Peso inicial e primeira aplicação, para o programa já começar com dados.
      const today = toDateString(new Date());
      await Promise.all([
        supabase.from('glp_weight_records').insert({
          patient_id: data.id,
          recorded_on: today,
          weight,
        }),
        supabase.from('glp_doses').insert({
          patient_id: data.id,
          medication,
          dose_mg: doseMg,
          scheduled_for: today,
          status: 'scheduled',
        }),
      ]);

      toast.success('Paciente cadastrado');
      navigate('/medico');
    } finally {
      setBusy(false);
    }
  };

  return (
    <MedicoLayout title="Novo paciente" backTo="/medico">
      <form onSubmit={handleSubmit}>
        <SectionCard label="Paciente">
          <CardLabel className="mb-2">Nome completo</CardLabel>
          <input required value={fullName} onChange={e => setFullName(e.target.value)}
                 className={cn(inputClass, 'mb-4')} placeholder="Mauricio Viana" />

          <CardLabel className="mb-2">E-mail</CardLabel>
          <input required type="email" value={email} onChange={e => setEmail(e.target.value)}
                 className={cn(inputClass, 'mb-1')} placeholder="paciente@exemplo.com" />
          <p className="mb-4 text-[11px] leading-relaxed text-muted-foreground">
            É por este e-mail que o app dele encontra o acompanhamento quando ele entrar.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <CardLabel className="mb-2">Idade</CardLabel>
              <input inputMode="numeric" value={age} onChange={e => setAge(e.target.value)}
                     className={inputClass} placeholder="38" />
            </div>
            <div>
              <CardLabel className="mb-2">Sexo</CardLabel>
              <div className="grid grid-cols-2 gap-2">
                {(['Male', 'Female'] as const).map(option => (
                  <button key={option} type="button" onClick={() => setSex(option)}
                    className={cn('rounded-lg border py-3 text-[13px]',
                      option === sex ? 'border-primary bg-primary/15 text-primary'
                                     : 'border-border text-muted-foreground')}>
                    {option === 'Male' ? 'M' : 'F'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard label="Tratamento" className="mt-3">
          <CardLabel className="mb-2">Medicamento</CardLabel>
          <div className="mb-4 grid grid-cols-2 gap-2">
            {medications.map(option => (
              <button key={option} type="button"
                onClick={() => { setMedication(option); setDoseMg(doseLadder[option][0]); }}
                className={cn('rounded-lg border py-2.5 text-[13px]',
                  option === medication ? 'border-primary bg-primary/15 text-primary'
                                        : 'border-border text-muted-foreground')}>
                {option}
              </button>
            ))}
          </div>

          <CardLabel className="mb-2">Dose inicial</CardLabel>
          <div className="grid grid-cols-3 gap-2">
            {doseLadder[medication].map(option => (
              <button key={option} type="button" onClick={() => setDoseMg(option)}
                className={cn('rounded-lg border py-2.5 text-[13px]',
                  option === doseMg ? 'border-primary bg-primary/15 text-primary'
                                    : 'border-border text-muted-foreground')}>
                {formatDose(option)}
              </button>
            ))}
          </div>
        </SectionCard>

        <SectionCard label="Peso" className="mt-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <CardLabel className="mb-2">Inicial (kg)</CardLabel>
              <input required inputMode="decimal" value={initialWeight}
                     onChange={e => setInitialWeight(e.target.value)}
                     className={inputClass} placeholder="96,4" />
            </div>
            <div>
              <CardLabel className="mb-2">Meta (kg)</CardLabel>
              <input required inputMode="decimal" value={targetWeight}
                     onChange={e => setTargetWeight(e.target.value)}
                     className={inputClass} placeholder="84" />
            </div>
          </div>
        </SectionCard>

        <PillButton type="submit" variant="solid" className="mt-3 w-full py-3.5 text-sm" disabled={busy}>
          {busy ? 'Cadastrando...' : 'Cadastrar paciente'}
        </PillButton>
      </form>
    </MedicoLayout>
  );
}
