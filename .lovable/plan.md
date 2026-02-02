

## Plano: Traduzir Aplicativo para Português e Substituir Zepbound por Tirzepatide

### Objetivo
Traduzir toda a interface do aplicativo de monitoramento GLP-1 para português brasileiro e substituir "Zepbound" por "Tirzepatide" em todos os lugares.

---

### Arquivos a Modificar

| Arquivo | Alterações |
|---------|-----------|
| `src/types/patient.ts` | Alterar tipo `Medication` e `sex` para português |
| `src/data/mockPatients.ts` | Substituir Zepbound → Tirzepatide |
| `src/components/patients/AddPatientModal.tsx` | Traduzir formulário, substituir Zepbound |
| `src/pages/Dashboard.tsx` | Traduzir títulos e textos |
| `src/pages/Patients.tsx` | Traduzir labels e botões |
| `src/pages/PatientProfile.tsx` | Traduzir todos os textos |
| `src/components/layout/AppSidebar.tsx` | Traduzir navegação |
| `src/components/dashboard/KPICard.tsx` | Já genérico (sem alterações) |
| `src/components/dashboard/PatientsNeedingAttention.tsx` | Traduzir títulos |
| `src/components/dashboard/RecentActivity.tsx` | Traduzir títulos |
| `src/components/patient/ClinicalInsightCard.tsx` | Traduzir textos clínicos |
| `src/components/patient/ActionableAlertCard.tsx` | Traduzir botões e mensagens |
| `src/components/patient/DoseTimeline.tsx` | Traduzir labels |
| `src/components/patient/SideEffectFrequency.tsx` | Traduzir labels |
| `src/components/ui/StatusBadge.tsx` | Traduzir status |
| `src/lib/alertLogic.ts` | Traduzir mensagens de alerta e insights clínicos |

---

### Mudanças de Texto Principais

**Navegação:**
- Dashboard → Painel
- Patients → Pacientes
- Add Patient → Adicionar Paciente
- Navigation → Navegação

**Dashboard:**
- Active Patients → Pacientes Ativos
- Currently on GLP-1 therapy → Em terapia GLP-1
- Avg. Weight Loss → Perda de Peso Média
- From initial weight → Desde peso inicial
- Adherence Rate → Taxa de Adesão
- Average across patients → Média entre pacientes
- Patients with Alerts → Pacientes com Alertas

**Lista de Pacientes:**
- Search by name... → Buscar por nome...
- All → Todos
- Critical → Crítico
- Warning → Atenção
- OK → OK
- Newest → Mais Recentes
- Oldest → Mais Antigos
- Patient → Paciente
- Status → Status
- Medication → Medicamento
- Weight → Peso
- Last Update → Última Atualização
- No patients found → Nenhum paciente encontrado
- Showing X of Y patients → Mostrando X de Y pacientes

**Perfil do Paciente:**
- Back to Patients → Voltar para Pacientes
- years old → anos
- Male → Masculino
- Female → Feminino
- Week → Semana
- Current Weight → Peso Atual
- Adherence → Adesão
- Start → Início
- Lost → Perdido
- Target → Meta
- to goal → da meta
- Treatment Journey → Jornada de Tratamento
- Weight Evolution → Evolução do Peso
- Side Effects History → Histórico de Efeitos Colaterais
- Recent Activity → Atividade Recente

**Clinical Insight (Observação Clínica):**
- Clinical Insight → Observação Clínica
- Review Case → Revisar Caso
- Maintain Monitoring → Manter Monitoramento
- Schedule Follow-up → Agendar Retorno
- This insight provides contextual information only. Clinical decisions remain the responsibility of the physician. → Esta observação fornece apenas informações contextuais. As decisões clínicas permanecem sob responsabilidade do médico.

**Alertas:**
- Critical → Crítico
- Attention → Atenção
- Informational → Informativo
- Mark Reviewed → Marcar como Revisado
- Open Profile → Abrir Perfil
- Copy Message → Copiar Mensagem
- Vomiting reported → Vômito relatado
- Severe nausea → Náusea intensa
- No weight recorded for X days → Peso não registrado há X dias
- Low adherence → Baixa adesão
- Weight loss stalled → Perda de peso estagnada

**Efeitos Colaterais:**
- Nausea → Náusea
- Vomiting → Vômito
- Diarrhea → Diarreia
- Constipation → Constipação
- Headache → Dor de cabeça
- Fatigue → Fadiga
- Dizziness → Tontura
- Abdominal Pain → Dor abdominal

**Timeline de Dose:**
- Dose Timeline → Linha do Tempo de Doses
- Current → Atual
- Planned → Planejado
- No dose history available → Sem histórico de doses disponível

**Formulário de Adicionar Paciente:**
- Add New Patient → Adicionar Novo Paciente
- Full Name → Nome Completo
- Age → Idade
- Sex → Sexo
- Medication → Medicamento
- Dose → Dose
- Initial Weight (kg) → Peso Inicial (kg)
- Current Weight (kg) → Peso Atual (kg)
- Target Weight (kg) → Peso Meta (kg)
- Cancel → Cancelar

**Mensagem Sugerida:**
- "Hi, just checking in to see how you've been feeling and if you need any support." → "Olá, estou entrando em contato para saber como você está se sentindo e se precisa de algum suporte."

---

### Substituição de Medicamento

**Em todos os arquivos:**
- `Zepbound` → `Tirzepatide`

**Tipo TypeScript:**
```typescript
export type Medication = 'Ozempic' | 'Wegovy' | 'Mounjaro' | 'Tirzepatide';
```

---

### Detalhes Técnicos

1. **Localização de datas**: Alterar formato de data de `en-US` para `pt-BR` onde aplicável

2. **Tipo `sex`**: Manter valores internos `'Male' | 'Female'` mas exibir como `Masculino | Feminino` na UI

3. **Mensagens de insight clínico**: Traduzir todas as mensagens em `alertLogic.ts` mantendo a semântica neutra (descreve, observa, relata - nunca recomenda)

4. **date-fns**: Importar locale `pt-BR` para formatação de datas relativas

---

### Resumo de Arquivos

**16 arquivos serão modificados:**
- 1 arquivo de tipos
- 1 arquivo de dados mock
- 1 arquivo de lógica
- 9 componentes
- 4 páginas

