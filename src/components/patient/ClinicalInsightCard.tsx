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
            Clinical Insight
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
              Review Case
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setMonitoringDialogOpen(true)}
              className="border-[hsl(var(--clinical-insight))] text-[hsl(var(--clinical-insight))] hover:bg-[hsl(var(--clinical-insight))]/10"
            >
              <Eye className="h-4 w-4 mr-1" />
              Maintain Monitoring
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setFollowUpDialogOpen(true)}
              className="border-[hsl(var(--clinical-insight))] text-[hsl(var(--clinical-insight))] hover:bg-[hsl(var(--clinical-insight))]/10"
            >
              <CalendarCheck className="h-4 w-4 mr-1" />
              Schedule Follow-up
            </Button>
          </div>
          
          {/* Disclaimer */}
          <p className="text-xs text-muted-foreground pt-2 border-t border-[hsl(var(--clinical-insight))]/20">
            This insight provides contextual information only. Clinical decisions remain the responsibility of the physician.
          </p>
        </CardContent>
      </Card>
      
      {/* Review Case Dialog */}
      <Dialog open={reviewDialogOpen} onOpenChange={setReviewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Case: {patient.name}</DialogTitle>
            <DialogDescription>
              Case marked for detailed review. No automated action has been taken.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-2 text-sm">
            <p><strong>Patient:</strong> {patient.name}, {patient.age} years old</p>
            <p><strong>Medication:</strong> {patient.medication} {patient.dose}</p>
            <p><strong>Current Weight:</strong> {patient.currentWeight} kg</p>
            <p><strong>Adherence:</strong> {patient.adherenceRate}%</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Maintain Monitoring Dialog */}
      <Dialog open={monitoringDialogOpen} onOpenChange={setMonitoringDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Continue Monitoring</DialogTitle>
            <DialogDescription>
              Patient will remain in standard monitoring protocol. No changes applied.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 text-sm text-muted-foreground">
            <p>Current monitoring status maintained for {patient.name}. The physician may adjust monitoring frequency as clinically appropriate.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMonitoringDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Schedule Follow-up Dialog */}
      <Dialog open={followUpDialogOpen} onOpenChange={setFollowUpDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Follow-up</DialogTitle>
            <DialogDescription>
              This is a reminder to schedule a follow-up for this patient.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 text-sm text-muted-foreground">
            <p>Consider scheduling a follow-up appointment with {patient.name} to discuss treatment progress and address any concerns.</p>
            <p className="mt-2 text-xs italic">Note: No automated scheduling has been performed. Please use your clinic's scheduling system.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFollowUpDialogOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
