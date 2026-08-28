-- O app do paciente mostra "Médica responsável" no Perfil, mas a única policy
-- de leitura em glp_doctors era `id = auth.uid()`: o paciente não conseguia ler
-- a linha da médica dele e o nome caía no texto genérico.
--
-- Helper no schema privado pela mesma razão dos outros: fora da API REST.
--
-- Verificado: paciente logado enxerga 1 médico, o dele, e não o de outro.

create or replace function glp_private.is_my_doctor(p_doctor_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
      from public.glp_patients p
     where p.doctor_id = p_doctor_id
       and p.user_id = auth.uid()
  );
$$;

create policy glp_doctors_patient_select on public.glp_doctors
  for select to authenticated
  using (glp_private.is_my_doctor(id));
