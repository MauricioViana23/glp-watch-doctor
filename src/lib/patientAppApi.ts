import { supabase } from '@/integrations/supabase/client';
import { Medication, SideEffectType } from '@/types/patient';
import { PatientAppData } from '@/types/patientApp';

/**
 * Leitura e escrita do app no Supabase.
 *
 * Todo o controle de quem vê o quê é do RLS, não daqui: estas funções não
 * filtram por paciente. Um paciente autenticado só recebe as próprias linhas
 * porque o banco decide isso; o médico recebe as dos pacientes dele.
 */

export interface PatientRecord {
  id: string;
  data: PatientAppData;
}

/** Uma linha de glp_patients + os filhos viram o PatientAppData que as telas usam. */
function toPatientAppData(
  patient: {
    full_name: string;
    age: number | null;
    sex: string | null;
    program_name: string;
    program_duration_days: number;
    program_start_date: string;
    medication: string;
    dose_mg: number;
    reminder_enabled: boolean;
    initial_weight: number;
    target_weight: number;
    glp_doctors?: { full_name: string; clinic_name: string | null } | null;
  },
  weights: { recorded_on: string; weight: number }[],
  symptoms: { id: string; type: string; severity: number; recorded_on: string; notes: string | null }[],
  doses: { id: string; medication: string; dose_mg: number; scheduled_for: string; time_of_day: string; status: string }[]
): PatientAppData {
  return {
    firstName: patient.full_name.split(' ')[0],
    fullName: patient.full_name,
    age: patient.age ?? 0,
    sex: patient.sex === 'Female' ? 'Female' : 'Male',
    doctorName: patient.glp_doctors?.full_name ?? 'Sua equipe clínica',
    clinicName: patient.glp_doctors?.clinic_name ?? '',
    program: {
      name: patient.program_name,
      durationDays: patient.program_duration_days,
      startDate: patient.program_start_date,
    },
    medication: patient.medication as Medication,
    doseMg: Number(patient.dose_mg),
    reminderEnabled: patient.reminder_enabled,
    initialWeight: Number(patient.initial_weight),
    targetWeight: Number(patient.target_weight),
    weightHistory: weights.map(w => ({ date: w.recorded_on, weight: Number(w.weight) })),
    symptoms: symptoms.map(s => ({
      id: s.id,
      type: s.type as SideEffectType,
      severity: s.severity,
      date: s.recorded_on,
      notes: s.notes ?? undefined,
    })),
    doses: doses.map(d => ({
      id: d.id,
      medication: d.medication as Medication,
      doseMg: Number(d.dose_mg),
      date: d.scheduled_for,
      // O banco guarda 'HH:MM:SS'; as telas mostram 'HH:MM'.
      time: d.time_of_day.slice(0, 5),
      status: d.status === 'taken' ? 'taken' : 'scheduled',
    })),
  };
}

/** Todos os pacientes que o usuário logado pode ver — o RLS define quais. */
export async function fetchPatients(): Promise<PatientRecord[]> {
  const { data: patients, error } = await supabase
    .from('glp_patients')
    .select('*, glp_doctors ( full_name, clinic_name )')
    .order('full_name');
  if (error) throw error;
  if (!patients || patients.length === 0) return [];

  const ids = patients.map(p => p.id);

  const [weights, symptoms, doses] = await Promise.all([
    supabase.from('glp_weight_records').select('*').in('patient_id', ids).order('recorded_on'),
    supabase.from('glp_symptoms').select('*').in('patient_id', ids).order('recorded_on', { ascending: false }),
    supabase.from('glp_doses').select('*').in('patient_id', ids).order('scheduled_for'),
  ]);

  if (weights.error) throw weights.error;
  if (symptoms.error) throw symptoms.error;
  if (doses.error) throw doses.error;

  return patients.map(patient => ({
    id: patient.id,
    data: toPatientAppData(
      patient as never,
      (weights.data ?? []).filter(w => w.patient_id === patient.id),
      (symptoms.data ?? []).filter(s => s.patient_id === patient.id),
      (doses.data ?? []).filter(d => d.patient_id === patient.id)
    ),
  }));
}

export async function insertSymptom(
  patientId: string,
  symptom: { type: SideEffectType; severity: number; notes?: string; date: string }
) {
  const { error } = await supabase.from('glp_symptoms').insert({
    patient_id: patientId,
    type: symptom.type,
    severity: symptom.severity,
    recorded_on: symptom.date,
    notes: symptom.notes ?? null,
  });
  if (error) throw error;
}

/** Uma pesagem por dia: registrar de novo corrige a do dia. */
export async function upsertWeight(patientId: string, date: string, weight: number) {
  const { error } = await supabase
    .from('glp_weight_records')
    .upsert({ patient_id: patientId, recorded_on: date, weight }, { onConflict: 'patient_id,recorded_on' });
  if (error) throw error;
}

export async function confirmDose(
  patientId: string,
  doseId: string,
  appliedDoseMg: number,
  medication: Medication,
  nextDate: string,
  time: string
) {
  const { error: updateError } = await supabase
    .from('glp_doses')
    .update({ dose_mg: appliedDoseMg, status: 'taken' })
    .eq('id', doseId);
  if (updateError) throw updateError;

  const { error: insertError } = await supabase.from('glp_doses').insert({
    patient_id: patientId,
    medication,
    dose_mg: appliedDoseMg,
    scheduled_for: nextDate,
    time_of_day: time,
    status: 'scheduled',
  });
  if (insertError) throw insertError;

  // A dose atual do paciente acompanha a última aplicada.
  const { error: patientError } = await supabase
    .from('glp_patients')
    .update({ dose_mg: appliedDoseMg })
    .eq('id', patientId);
  if (patientError) throw patientError;
}

export async function setReminder(patientId: string, enabled: boolean) {
  const { error } = await supabase
    .from('glp_patients')
    .update({ reminder_enabled: enabled })
    .eq('id', patientId);
  if (error) throw error;
}
