import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ActivityItem } from '@/types/patient';
import { Activity, Scale, AlertCircle, CheckCircle, XCircle, Pill } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface RecentActivityProps {
  activities: ActivityItem[];
}

const activityIcons = {
  weight_logged: Scale,
  side_effect_reported: AlertCircle,
  check_in: CheckCircle,
  missed_dose: XCircle,
  dose_taken: Pill,
};

const activityColors = {
  weight_logged: 'text-primary',
  side_effect_reported: 'text-status-warning',
  check_in: 'text-status-ok',
  missed_dose: 'text-status-critical',
  dose_taken: 'text-status-ok',
};

export function RecentActivity({ activities }: RecentActivityProps) {
  const navigate = useNavigate();
  const recentActivities = activities.slice(0, 8);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Activity className="h-4 w-4" />
          Atividade Recente
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recentActivities.map(activity => {
            const Icon = activityIcons[activity.type];
            const colorClass = activityColors[activity.type];
            
            return (
              <div
                key={activity.id}
                onClick={() => navigate(`/patients/${activity.patientId}`)}
                className="flex items-start gap-3 cursor-pointer rounded-lg p-2 -mx-2 transition-colors hover:bg-accent"
              >
                <div className={`mt-0.5 ${colorClass}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">
                    <span className="font-medium">{activity.patientName}</span>
                    {' '}
                    <span className="text-muted-foreground">{activity.description}</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatDistanceToNow(new Date(activity.date), { addSuffix: true, locale: ptBR })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
