-- Os helpers de RLS e o trigger nasceram SECURITY DEFINER no schema `public`,
-- que o Supabase expõe como API REST: o linter apontou que qualquer um podia
-- chamá-los por /rest/v1/rpc. Movidos para um schema fora da API.
--
-- Verificado depois de aplicar: as policies continuam avaliando os helpers
-- normalmente, e `authenticated` chamando direto recebe
-- "permission denied for schema glp_private".

create schema if not exists glp_private;
revoke all on schema glp_private from anon, authenticated;

create or replace function glp_private.can_view_patient(p_patient_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
      from public.glp_patients p
     where p.id = p_patient_id
       and (p.user_id = auth.uid() or p.doctor_id = auth.uid())
  );
$$;

create or replace function glp_private.is_patient_owner(p_patient_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
      from public.glp_patients p
     where p.id = p_patient_id
       and p.user_id = auth.uid()
  );
$$;

create or replace function glp_private.link_patient_to_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.glp_patients
     set user_id = new.id
   where lower(email) = lower(new.email)
     and user_id is null;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_link_glp_patient on auth.users;
create trigger on_auth_user_created_link_glp_patient
  after insert on auth.users
  for each row execute function glp_private.link_patient_to_user();

drop policy glp_weights_select on public.glp_weight_records;
drop policy glp_weights_owner_write on public.glp_weight_records;
drop policy glp_weights_owner_update on public.glp_weight_records;
drop policy glp_weights_owner_delete on public.glp_weight_records;

create policy glp_weights_select on public.glp_weight_records
  for select to authenticated using (glp_private.can_view_patient(patient_id));
create policy glp_weights_owner_write on public.glp_weight_records
  for insert to authenticated with check (glp_private.is_patient_owner(patient_id));
create policy glp_weights_owner_update on public.glp_weight_records
  for update to authenticated
  using (glp_private.is_patient_owner(patient_id))
  with check (glp_private.is_patient_owner(patient_id));
create policy glp_weights_owner_delete on public.glp_weight_records
  for delete to authenticated using (glp_private.is_patient_owner(patient_id));

drop policy glp_symptoms_select on public.glp_symptoms;
drop policy glp_symptoms_owner_write on public.glp_symptoms;
drop policy glp_symptoms_owner_update on public.glp_symptoms;
drop policy glp_symptoms_owner_delete on public.glp_symptoms;

create policy glp_symptoms_select on public.glp_symptoms
  for select to authenticated using (glp_private.can_view_patient(patient_id));
create policy glp_symptoms_owner_write on public.glp_symptoms
  for insert to authenticated with check (glp_private.is_patient_owner(patient_id));
create policy glp_symptoms_owner_update on public.glp_symptoms
  for update to authenticated
  using (glp_private.is_patient_owner(patient_id))
  with check (glp_private.is_patient_owner(patient_id));
create policy glp_symptoms_owner_delete on public.glp_symptoms
  for delete to authenticated using (glp_private.is_patient_owner(patient_id));

drop policy glp_doses_select on public.glp_doses;
drop policy glp_doses_owner_write on public.glp_doses;
drop policy glp_doses_owner_update on public.glp_doses;
drop policy glp_doses_owner_delete on public.glp_doses;

create policy glp_doses_select on public.glp_doses
  for select to authenticated using (glp_private.can_view_patient(patient_id));
create policy glp_doses_owner_write on public.glp_doses
  for insert to authenticated with check (glp_private.is_patient_owner(patient_id));
create policy glp_doses_owner_update on public.glp_doses
  for update to authenticated
  using (glp_private.is_patient_owner(patient_id))
  with check (glp_private.is_patient_owner(patient_id));
create policy glp_doses_owner_delete on public.glp_doses
  for delete to authenticated using (glp_private.is_patient_owner(patient_id));

drop function public.glp_can_view_patient(uuid);
drop function public.glp_is_patient_owner(uuid);
drop function public.glp_link_patient_to_user();
