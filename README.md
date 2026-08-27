# GLP-1 Doctor Dashboard

You are building a DESKTOP-FIRST MVP web app.

IMPORTANT:
- This is an MVP, not a full product
- Do NOT add features not explicitly listed
- Focus on functionality over polish
- Use mock data (local state or localStorage)
- No authentication required
- No mobile optimization required

Build a GLP-1 Patient Monitoring Dashboard for doctors.

CORE GOAL:
Help doctors quickly identify which GLP-1 patients are doing well and which need attention.

PAGES (ONLY THESE 3):

1) /dashboard
- KPIs: active patients, average weight loss, adherence rate, % with alerts
- Section: “Patients needing attention” (top 3–5)
- Recent activity list

2) /patients
- List view of patients
- Search by name
- Filters: Critical, Warning, OK
- Sort by last update
- Clicking a row opens patient profile

3) /patients/:id
- Patient overview card (name, age, sex, medication, dose, week)
- Weight evolution line chart
- Side effects list
- Recent activity timeline

ALERT LOGIC (RULE-BASED, NO AI):
- No weight recorded for 14+ days → Warning
- Nausea severity ≥7 in 2+ check-ins → Critical
- Vomiting recorded → Critical
- Adherence <80% → Warning
- Weight loss <0.2kg/week for 4 weeks → Warning

ADD PATIENT:
- Simple modal (single step)
- Fields: name, age, sex, medication, dose, initial weight, current weight, target weight

OUT OF SCOPE (DO NOT BUILD):
- Messaging/chat
- Reports
- Exports (PDF/Excel)
- Prescriptions
- AI recommendations
- Mobile app

TECH:
- React + Tailwind-style components
- Simple layout: sidebar + topbar
- Desktop only

---

# App do Paciente (MOBILE-ONLY)

Segunda ponta do mesmo sistema: o paciente registra, o médico acompanha.
Vive no mesmo projeto, em `/app`, com superfície visual própria (escura).

IMPORTANT:
- MOBILE-ONLY — em telas grandes continua sendo uma coluna de celular centralizada
- SEM backend: dados mock + localStorage (nada sai do navegador)
- Sem autenticação
- O que o paciente registra APARECE no painel do médico (ver "Ponte" abaixo)

TELAS (SOMENTE ESTAS 4 + tab bar):

1) /app — Resumo
- Saudação + programa (nome + duração)
- Evolução do peso: variação acumulada + gráfico de linha
- Última dose, próxima dose (com estado do lembrete)
- Último sintoma + botão registrar

2) /app/tratamento
- Próxima dose, switch de lembrete, "marcar como aplicada"
- Medicamento e dose atual, dia do programa
- Histórico de aplicações
- Sintomas recentes + registrar

3) /app/evolucao
- KPIs: peso atual, variação, meta
- Gráfico de peso, UMA linha só. Em cada ponto: o peso em branco acima e a
  dose que estava valendo naquela data em cinza abaixo. Sem segunda série,
  sem segundo eixo, sem faixas de fundo.
- Progresso até a meta
- Lista de registros + registrar peso

4) /app/perfil
- Dados do paciente, programa, medicamento, equipe clínica
- Preferência de lembrete
- Restaurar dados de demonstração

REGISTROS DO PACIENTE:
- Sintoma: tipo + intensidade 1-10 + observação (a intensidade é o que alimenta
  a regra de alerta do painel do médico: náusea ≥7 em 2+ check-ins → crítico)
- Peso: um registro por dia
- Dose aplicada: o paciente escolhe a dose na escada válida do medicamento
  (vem pré-selecionada a agendada), confirma e a seguinte é agendada em +7 dias
  com a mesma dose. Sem alerta de desvio — a dose é dele.

FORA DE ESCOPO (NÃO CONSTRUIR):
- Backend / Supabase / sincronia com o painel do médico
- Login e cadastro
- Push notification real (o lembrete é só estado local)
- Chat com o médico
- Prescrição, exames, telemedicina

PONTE COM O PAINEL DO MÉDICO (`src/lib/patientAppBridge.ts`):
- O painel lê o localStorage do app e converte para o `Patient` que ele já usa.
  O paciente do app entra na lista, no painel e no perfil como qualquer outro,
  marcado com ícone de celular para o médico saber que aquele dado é real.
- As regras de alerta existentes passam a rodar sobre dado de verdade: náusea
  ≥7 em 2+ check-ins registrada no app deixa o paciente Crítico sozinho.
- A atividade recente dele é real (peso, sintoma, dose), não o feed sintético.
- É derivado, nunca gravado no armazenamento do painel. Quando o backend
  entrar, só este arquivo troca de fonte.
- Sem notificação para o médico ainda — ele vê quando abre a tela.

DADOS:
- `src/data/mockPatientApp.ts` — datas relativas a hoje, como o mock do painel
  do médico: programa de 60 dias, 6 pesagens e aplicações semanais, a última há
  3 dias. O eixo do gráfico é temporal, então data fixa envelheceria e abriria
  um vazio entre o mock e qualquer registro novo.

---

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://glp-watch-doctor.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/51a4fa1f-514f-4316-a01d-d4acc098a12c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
