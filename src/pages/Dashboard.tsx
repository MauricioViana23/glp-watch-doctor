import { AppLayout } from '@/components/layout/AppLayout';
import { KPICard } from '@/components/dashboard/KPICard';
import { PatientsNeedingAttention } from '@/components/dashboard/PatientsNeedingAttention';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { usePatients } from '@/hooks/usePatients';
import { generateActivityFeed } from '@/data/mockPatients';
import { Users, TrendingDown, Target, AlertTriangle } from 'lucide-react';
import { useMemo } from 'react';

export default function Dashboard() {
  const { patients, rawPatients } = usePatients();
  
  const activities = useMemo(() => generateActivityFeed(rawPatients), [rawPatients]);
  
  // Calculate KPIs
  const activePatients = patients.length;
  
  const avgWeightLoss = useMemo(() => {
    if (patients.length === 0) return 0;
    const totalLossPercent = patients.reduce((sum, p) => {
      const loss = p.initialWeight - p.currentWeight;
      const percent = (loss / p.initialWeight) * 100;
      return sum + percent;
    }, 0);
    return (totalLossPercent / patients.length).toFixed(1);
  }, [patients]);
  
  const avgAdherence = useMemo(() => {
    if (patients.length === 0) return 0;
    const total = patients.reduce((sum, p) => sum + p.adherenceRate, 0);
    return Math.round(total / patients.length);
  }, [patients]);
  
  const patientsWithAlerts = patients.filter(p => p.status !== 'ok').length;
  const alertPercentage = patients.length > 0 
    ? Math.round((patientsWithAlerts / patients.length) * 100) 
    : 0;

  return (
    <AppLayout title="Painel">
      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <KPICard
          title="Pacientes Ativos"
          value={activePatients}
          subtitle="Em terapia GLP-1"
          icon={Users}
        />
        <KPICard
          title="Perda de Peso Média"
          value={`${avgWeightLoss}%`}
          subtitle="Desde peso inicial"
          icon={TrendingDown}
        />
        <KPICard
          title="Taxa de Adesão"
          value={`${avgAdherence}%`}
          subtitle="Média entre pacientes"
          icon={Target}
        />
        <KPICard
          title="Pacientes com Alertas"
          value={patientsWithAlerts}
          subtitle={`${alertPercentage}% do total`}
          icon={AlertTriangle}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        <PatientsNeedingAttention patients={patients} />
        <RecentActivity activities={activities} />
      </div>
    </AppLayout>
  );
}