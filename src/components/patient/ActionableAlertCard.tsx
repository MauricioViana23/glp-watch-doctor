import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EnhancedAlert, AlertCategory } from '@/types/patient';
import { Check, ExternalLink, Copy, CheckCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface ActionableAlertCardProps {
  alert: EnhancedAlert;
  patientId: string;
  patientName: string;
  onMarkReviewed?: (alertId: string) => void;
}

const categoryStyles: Record<AlertCategory, { bg: string; text: string; badge: string }> = {
  critical: {
    bg: 'bg-[hsl(var(--status-critical-bg))] border-l-4 border-l-[hsl(var(--status-critical))]',
    text: 'text-[hsl(var(--status-critical))]',
    badge: 'bg-[hsl(var(--status-critical))] text-[hsl(var(--status-critical-foreground))]',
  },
  attention: {
    bg: 'bg-[hsl(var(--status-attention-bg))] border-l-4 border-l-[hsl(var(--status-attention))]',
    text: 'text-[hsl(var(--status-attention))]',
    badge: 'bg-[hsl(var(--status-attention))] text-[hsl(var(--status-attention-foreground))]',
  },
  informational: {
    bg: 'bg-[hsl(var(--status-informational-bg))] border-l-4 border-l-[hsl(var(--status-informational))]',
    text: 'text-[hsl(var(--status-informational))]',
    badge: 'bg-[hsl(var(--status-informational))] text-[hsl(var(--status-informational-foreground))]',
  },
};

const categoryLabels: Record<AlertCategory, string> = {
  critical: 'Crítico',
  attention: 'Atenção',
  informational: 'Informativo',
};

const SUGGESTED_MESSAGE = "Olá, estou entrando em contato para saber como você está se sentindo e se precisa de algum suporte.";

export function ActionableAlertCard({ 
  alert, 
  patientId, 
  patientName,
  onMarkReviewed 
}: ActionableAlertCardProps) {
  const navigate = useNavigate();
  const [isReviewed, setIsReviewed] = useState(alert.isReviewed);
  const [copied, setCopied] = useState(false);
  
  const styles = categoryStyles[alert.category];
  
  const handleMarkReviewed = () => {
    setIsReviewed(true);
    onMarkReviewed?.(alert.id);
    toast({
      title: 'Alerta marcado como revisado',
      description: `O alerta de ${patientName} foi marcado como revisado.`,
    });
  };
  
  const handleOpenProfile = () => {
    navigate(`/patients/${patientId}`);
  };
  
  const handleCopyMessage = async () => {
    await navigator.clipboard.writeText(SUGGESTED_MESSAGE);
    setCopied(true);
    toast({
      title: 'Mensagem copiada',
      description: 'Mensagem de check-in sugerida copiada para a área de transferência.',
    });
    setTimeout(() => setCopied(false), 2000);
  };
  
  if (isReviewed) {
    return (
      <Card className="bg-muted/50 border-l-4 border-l-muted-foreground/20">
        <CardContent className="py-3 px-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <CheckCircle className="h-4 w-4" />
            <span className="text-sm">Revisado: {alert.reason}</span>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className={styles.bg}>
      <CardContent className="py-3 px-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Badge and Reason */}
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <Badge className={`${styles.badge} text-xs font-medium`}>
                {categoryLabels[alert.category]}
              </Badge>
              <span className="text-sm font-medium">{patientName}</span>
            </div>
            <p className="text-sm text-foreground">{alert.reason}</p>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkReviewed}
              className="text-xs"
            >
              <Check className="h-3 w-3 mr-1" />
              Marcar Revisado
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleOpenProfile}
              className="text-xs"
            >
              <ExternalLink className="h-3 w-3 mr-1" />
              Abrir Perfil
            </Button>
            {alert.category !== 'informational' && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyMessage}
                className="text-xs"
              >
                {copied ? (
                  <CheckCircle className="h-3 w-3 mr-1 text-[hsl(var(--status-ok))]" />
                ) : (
                  <Copy className="h-3 w-3 mr-1" />
                )}
                {copied ? 'Copiado!' : 'Copiar Mensagem'}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
