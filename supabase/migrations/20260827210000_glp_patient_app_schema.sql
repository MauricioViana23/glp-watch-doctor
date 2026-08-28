-- Esquema do app do paciente.
--
-- Duas pontas sobre os mesmos dados: o paciente registra, o médico acompanha.
-- Toda a separação de quem vê o quê é feita por RLS, não pelo app: a chave do
-- Supabase vive no navegador e é pública por natureza, então sem RLS qualquer
-- pessoa com o link leria o banco inteiro. Dado de saúde não admite isso.

-- ---------------------------------------------------------------- tabelas ---

create table public.glp_doctors (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  clinic_name text,
  created_at timestamptz not null default now()
);

comment on table public.glp_doctors is 'Médico que acompanha; id é o usuário autenticado.';

create table public.glp_patients (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.glp_doctors (id) on delete cascade,
  -- Preenchido no primeiro login do paciente, pelo e-mail que o médico cadastrou.
  user_id uuid unique references auth.users (id) on delete set null,
  email text not null unique,
  full_name text not null,
  age integer check (age between 0 and 120),
  sex text check (sex in ('Male', 'Female')),
  program_name text not null default 'Precision Weight',
  program_duration_days integer not null default 60 check (program_duration_days > 0),
  program_start_date date not null default current_date,
  medication text not null check (medication in ('Ozempic', 'Wegovy', 'Mounjaro', 'Tirzepatide')),
  dose_mg numeric(5, 2) not null check (dose_mg > 0),
  reminder_enabled boolean not null default true,
  initial_weight numeric(5, 1) not null check (initial_weight > 20 and initial_weight < 400),
  target_weight numeric(5, 1) not null check (target_weight > 20 and target_weight < 400),
  created_at timestamptz not null default now()
);

comment on column public.glp_patients.user_id is
  'Null até o paciente entrar pela primeira vez; o trigger liga pelo e-mail.';

create table public.glp_weight_records (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.glp_patients (id) on delete cascade,
  recorded_on date not null,
  weight numeric(5, 1) not null check (weight > 20 and weight < 400),
  created_at timestamptz not null default now(),
  -- Uma pesagem por dia: registrar de novo corrige a do dia.
  unique (patient_id, recorded_on)
);

create table public.glp_symptoms (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.glp_patients (id) on delete cascade,
  type text not null check (
    type in ('nausea', 'vomiting', 'diarrhea', 'constipation',
             'headache', 'fatigue', 'dizziness', 'abdominal_pain')
  ),
  -- A escala 1-10 é o que alimenta a regra de alerta; adjetivo não alimentaria.
  severity integer not null check (severity between 1 and 10),
  recorded_on date not null,
  notes text,
  created_at timestamptz not null default now()
);

create table public.glp_doses (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.glp_patients (id) on delete cascade,
  medication text not null check (medication in ('Ozempic', 'Wegovy', 'Mounjaro', 'Tirzepatide')),
  dose_mg numeric(5, 2) not null check (dose_mg > 0),
  scheduled_for date not null,
  time_of_day time not null default '08:30',
  status text not null check (status in ('taken', 'scheduled')),
  created_at timestamptz not null default now()
);

create index glp_patients_doctor_id_idx on public.glp_patients (doctor_id);
create index glp_weight_records_patient_idx on public.glp_weight_records (patient_id, recorded_on desc);
create index glp_symptoms_patient_idx on public.glp_symptoms (patient_id, recorded_on desc);
create index glp_doses_patient_idx on public.glp_doses (patient_id, scheduled_for desc);

-- ---------------------------------------------------- vínculo no 1º login ---

-- O médico cadastra o paciente pelo e-mail; quando esse e-mail entra pela
-- primeira vez, o registro passa a apontar para o usuário criado.
create or replace function public.glp_link_patient_to_user()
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

create trigger on_auth_user_created_link_glp_patient
  after insert on auth.users
  for each row execute function public.glp_link_patient_to_user();

-- ------------------------------------------------------- helpers de acesso ---

-- security definer para a policy não reconsultar patients sob RLS e recursar.
create or replace function public.glp_can_view_patient(p_patient_id uuid)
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

-- Só o próprio paciente escreve os registros dele. O médico lê, não registra
-- por ele: o dado tem que ser o que o paciente relatou.
create or replace function public.glp_is_patient_owner(p_patient_id uuid)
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

-- ------------------------------------------------------------------- RLS ---

alter table public.glp_doctors enable row level security;
alter table public.glp_patients enable row level security;
alter table public.glp_weight_records enable row level security;
alter table public.glp_symptoms enable row level security;
alter table public.glp_doses enable row level security;

create policy glp_doctors_self_select on public.glp_doctors
  for select to authenticated using (id = auth.uid());
create policy glp_doctors_self_insert on public.glp_doctors
  for insert to authenticated with check (id = auth.uid());
create policy glp_doctors_self_update on public.glp_doctors
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- O paciente vê a si mesmo; o médico vê os pacientes dele. Ninguém vê o resto.
create policy glp_patients_select on public.glp_patients
  for select to authenticated
  using (user_id = auth.uid() or doctor_id = auth.uid());

create policy glp_patients_doctor_insert on public.glp_patients
  for insert to authenticated with check (doctor_id = auth.uid());

create policy glp_patients_doctor_update on public.glp_patients
  for update to authenticated
  using (doctor_id = auth.uid()) with check (doctor_id = auth.uid());

-- O paciente ajusta as próprias preferências (lembrete, dose atual).
create policy glp_patients_self_update on public.glp_patients
  for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy glp_patients_doctor_delete on public.glp_patients
  for delete to authenticated using (doctor_id = auth.uid());

create policy glp_weights_select on public.glp_weight_records
  for select to authenticated using (public.glp_can_view_patient(patient_id));
create policy glp_weights_owner_write on public.glp_weight_records
  for insert to authenticated with check (public.glp_is_patient_owner(patient_id));
create policy glp_weights_owner_update on public.glp_weight_records
  for update to authenticated
  using (public.glp_is_patient_owner(patient_id))
  with check (public.glp_is_patient_owner(patient_id));
create policy glp_weights_owner_delete on public.glp_weight_records
  for delete to authenticated using (public.glp_is_patient_owner(patient_id));

create policy glp_symptoms_select on public.glp_symptoms
  for select to authenticated using (public.glp_can_view_patient(patient_id));
create policy glp_symptoms_owner_write on public.glp_symptoms
  for insert to authenticated with check (public.glp_is_patient_owner(patient_id));
create policy glp_symptoms_owner_update on public.glp_symptoms
  for update to authenticated
  using (public.glp_is_patient_owner(patient_id))
  with check (public.glp_is_patient_owner(patient_id));
create policy glp_symptoms_owner_delete on public.glp_symptoms
  for delete to authenticated using (public.glp_is_patient_owner(patient_id));

create policy glp_doses_select on public.glp_doses
  for select to authenticated using (public.glp_can_view_patient(patient_id));
create policy glp_doses_owner_write on public.glp_doses
  for insert to authenticated with check (public.glp_is_patient_owner(patient_id));
create policy glp_doses_owner_update on public.glp_doses
  for update to authenticated
  using (public.glp_is_patient_owner(patient_id))
  with check (public.glp_is_patient_owner(patient_id));
create policy glp_doses_owner_delete on public.glp_doses
  for delete to authenticated using (public.glp_is_patient_owner(patient_id));
