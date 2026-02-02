import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { PatientWithAlert } from '@/types/patient';
import { generateClinicalInsight } from '@/lib/alertLogic';
import { FileText, Eye, CalendarCheck, Info } from 'lucide-react';

interface ClinicalInsightCardProps {
  patient: PatientWithAlert;
}

export function ClinicalInsightCard({ patient }: ClinicalInsightCardProps) {
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [monitoringDialogOpen, setMonitoringDialogOpen] = useState(false);
  const [followUpDialogOpen, setFollowUpDialogOpen] = useState(false);
  
  const insight = generateClinicalInsight(patient);
  
  return (
    <>
      <Card className="border-l-4 border-l-[hsl(var(--clinical-insight))] bg-[hsl(var(--clinical-insight-bg))]">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-[hsl(var(--clinical-insight-foreground))] flex items-center gap-2">
            <Info className="h-5 w-5 text-[hsl(var(--clinical-insight))]" />
            Observação Clínica
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Summary */}
          <div className="space-y-2">
            <p className="text-sm text-[hsl(var(--clinical-insight-foreground))] leading-relaxed">
              {insight.summary}
            </p>
            <p className="text-sm text-muted-foreground italic leading-relaxed">
              {insight.evidenceContext}
            </p>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2 pt-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setReviewDialogOpen(true)}
              className="border-[hsl(var(--clinical-insight))] text-[hsl(var(--clinical-insight))] hover:bg-[hsl(var(--clinical-insight))]/10"
            >
              <FileText className="h-4 w-4 mr-1" />
              Revisar Caso
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setMonitoringDialogOpen(true)}
              className="border-[hsl(var(--clinical-insight))] text-[hsl(var(--clinical-insight))] hover:bg-[hsl(var(--clinical-insight))]/10"
            >
              <Eye className="h-4 w-4 mr-1" />
              Manter Monitoramento
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setFollowUpDialogOpen(true)}
              className="border-[hsl(var(--clinical-insight))] text-[hsl(var(--clinical-insight))] hover:bg-[hsl(var(--clinical-insight))]/10"
            >
              <CalendarCheck className="h-4 w-4 mr-1" />
              Agendar Retorno
            </Button>
          </div>
          
          {/* Disclaimer */}
          <p className="text-xs text-muted-foreground pt-2 border-t border-[hsl(var(--clinical-insight))]/20">
            Esta observação fornece apenas informações contextuais. As decisões clínicas permanecem sob responsabilidade do médico.
          </p>
        </CardContent>
      </Card>
      
      {/* Review Case Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Revisar Caso: {patient.name}</DialogTitle>
            <DialogDescription>
              Caso marcado para revisão detalhada. Nenhuma ação automatizada foi realizada.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-2 text-sm">
            <p><strong>Paciente:</strong> {patient.name}, {patient.age} anos</p>
            <p><strong>Medicamento:</strong> {patient.medication} {patient.dose}</p>
            <p><strong>Peso Atual:</strong> {patient.currentWeight} kg</p>
            <p><strong>Adesão:</strong> {patient.adherenceRate}%</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialogOpen(false)}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Maintain Monitoring Dialog */}
      <Dialog open={monitoringDialogOpen} onOpenChange={setMonitoringDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Continuar Monitoramento</DialogTitle>
            <DialogDescription>
              O paciente permanecerá no protocolo de monitoramento padrão. Nenhuma alteração aplicada.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 text-sm text-muted-foreground">
            <p>Status de monitoramento atual mantido para {patient.name}. O médico pode ajustar a frequência de monitoramento conforme clinicamente apropriado.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMonitoringDialogOpen(false)}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Schedule Follow-up Dialog */}
      <Dialog open={followUpDialogOpen} onOpenChange={setFollowUpDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Agendar Retorno</DialogTitle>
            <DialogDescription>
              Este é um lembrete para agendar um retorno para este paciente.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 text-sm text-muted-foreground">
            <p>Considere agendar uma consulta de retorno com {patient.name} para discutir o progresso do tratamento e abordar quaisquer preocupações.</p>
            <p className="mt-2 text-xs italic">Nota: Nenhum agendamento automatizado foi realizado. Por favor, utilize o sistema de agendamento da sua clínica.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFollowUpDialogOpen(false)}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
