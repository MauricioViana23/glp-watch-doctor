import { useParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { usePatients } from '@/hooks/usePatients';
import { getWeekNumber } from '@/lib/alertLogic';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ClinicalInsightCard } from '@/components/patient/ClinicalInsightCard';
import { DoseTimeline } from '@/components/patient/DoseTimeline';
import { SideEffectFrequency } from '@/components/patient/SideEffectFrequency';
import { ActionableAlertCard } from '@/components/patient/ActionableAlertCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  ArrowLeft, 
  User, 
  Pill, 
  Scale, 
  Target, 
  Calendar,
  Activity,
  AlertCircle,
  Smartphone
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { format, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { generateActivityFeed } from '@/data/mockPatients';
import { patientAppActivities, readPatientAppData } from '@/lib/patientAppBridge';
import { useMemo } from 'react';

const sideEffectLabels: Record<string, string> = {
  nausea: 'Náusea',
  vomiting: 'Vômito',
  diarrhea: 'Diarreia',
  constipation: 'Constipação',
  headache: 'Dor de cabeça',
  fatigue: 'Fadiga',
  dizziness: 'Tontura',
  abdominal_pain: 'Dor abdominal',
};

export default function PatientProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getPatientById, rawPatients } = usePatients();
  
  const patient = id ? getPatientById(id) : undefined;
  
  const patientActivities = useMemo(() => {
    if (!patient) return [];
    // Para o paciente do app a atividade é real: é o que ele registrou.
    if (patient.source === 'app') {
      return patientAppActivities(readPatientAppData()).slice(0, 10);
    }
    const all = generateActivityFeed(rawPatients);
    return all.filter(a => a.patientId === patient.id).slice(0, 10);
  }, [patient, rawPatients]);

  if (!patient) {
    return (
      <AppLayout title="Paciente Não Encontrado">
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <p className="text-muted-foreground">Paciente não encontrado</p>
          <Button onClick={() => navigate('/patients')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar para Pacientes
          </Button>
        </div>
      </AppLayout>
    );
  }

  const weekNum = getWeekNumber(patient);
  const weightLoss = patient.initialWeight - patient.currentWeight;
  const weightLossPercent = ((weightLoss / patient.initialWeight) * 100).toFixed(1);
  const progressToGoal = ((weightLoss / (patient.initialWeight - patient.targetWeight)) * 100).toFixed(0);
  const sexLabel = patient.sex === 'Male' ? 'Masculino' : 'Feminino';

  const chartData = patient.weightHistory.map(w => ({
    date: format(new Date(w.date), 'd MMM', { locale: ptBR }),
    weight: w.weight,
  }));

  return (
    <AppLayout>
      {/* Back Button */}
      <Button 
        variant="ghost" 
        onClick={() => navigate('/patients')}
        className="mb-4 -ml-2"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Voltar para Pacientes
      </Button>

      {/* Overview Card */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
                <User className="h-7 w-7 text-primary" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-foreground">{patient.name}</h1>
                  <StatusBadge status={patient.status} />
                  {patient.source === 'app' && (
                    <span className="flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                      <Smartphone className="h-3 w-3" />
                      Registros do app
                    </span>
                  )}
                </div>
                <p className="text-muted-foreground">
                  {patient.age} anos • {sexLabel}
                </p>
                {patient.alertReasons.length > 0 && (
                  <div className="flex items-center gap-1 mt-1 text-sm text-status-warning">
                    <AlertCircle className="h-3 w-3" />
                    {patient.alertReasons[0]}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
              <div className="flex items-center gap-2">
                <Pill className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Medicamento</p>
                  <p className="text-sm font-medium">{patient.medication} {patient.dose}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Semana</p>
                  <p className="text-sm font-medium">Semana {weekNum}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Peso Atual</p>
                  <p className="text-sm font-medium">{patient.currentWeight} kg</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Adesão</p>
                  <p className="text-sm font-medium">{patient.adherenceRate}%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Weight Progress Summary */}
          <div className="mt-6 pt-6 border-t border-border">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-sm text-muted-foreground">Início</p>
                <p className="text-lg font-semibold">{patient.initialWeight} kg</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Perdido</p>
                <p className="text-lg font-semibold text-status-ok">-{weightLoss.toFixed(1)} kg ({weightLossPercent}%)</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Meta</p>
                <p className="text-lg font-semibold">{patient.targetWeight} kg</p>
                <p className="text-xs text-muted-foreground">{progressToGoal}% da meta</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Clinical Insight Card - NEW */}
      <div className="mb-6">
        <ClinicalInsightCard patient={patient} />
      </div>

      {/* Actionable Alerts - NEW */}
      {patient.enhancedAlerts && patient.enhancedAlerts.length > 0 && (
        <div className="mb-6 space-y-3">
          <h2 className="text-lg font-semibold text-foreground">Alertas Ativos</h2>
          {patient.enhancedAlerts.map(alert => (
            <ActionableAlertCard
              key={alert.id}
              alert={alert}
              patientId={patient.id}
              patientName={patient.name}
            />
          ))}
        </div>
      )}

      {/* Treatment Journey Section - NEW */}
      <div className="mb-6 space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Jornada de Tratamento</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <DoseTimeline doseHistory={patient.doseHistory || []} currentDose={patient.dose} />
          <SideEffectFrequency patient={patient} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Weight Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Evolução do Peso</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="date" 
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <YAxis 
                    domain={['dataMin - 2', 'dataMax + 2']}
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={12}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <ReferenceLine 
                    y={patient.targetWeight} 
                    stroke="hsl(var(--status-ok))" 
                    strokeDasharray="5 5"
                    label={{ value: 'Meta', fill: 'hsl(var(--status-ok))', fontSize: 12 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="weight" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Side Effects */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Histórico de Efeitos Colaterais</CardTitle>
          </CardHeader>
          <CardContent>
            {patient.sideEffects.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum efeito colateral relatado</p>
            ) : (
              <div className="space-y-3">
                {patient.sideEffects.map(se => (
                  <div key={se.id} className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {sideEffectLabels[se.type] || se.type}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(se.date), "d 'de' MMM, yyyy", { locale: ptBR })}
                      </p>
                    </div>
                    <div className={`text-sm font-medium ${
                      se.severity >= 7 ? 'text-status-critical' : 
                      se.severity >= 4 ? 'text-status-warning' : 
                      'text-muted-foreground'
                    }`}>
                      {se.severity}/10
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Activity Timeline */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Activity className="h-4 w-4" />
            Atividade Recente
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {patientActivities.map(activity => (
              <div key={activity.id} className="flex items-start gap-3">
                <div className="mt-1 h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                <div>
                  <p className="text-sm text-foreground">{activity.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(activity.date), { addSuffix: true, locale: ptBR })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
