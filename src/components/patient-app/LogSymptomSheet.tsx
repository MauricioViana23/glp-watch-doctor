import { useEffect, useState } from 'react';
import { SideEffectType } from '@/types/patient';
import { severityLabel, symptomLabels, symptomOptions } from '@/lib/patientApp';
import { BottomSheet } from './BottomSheet';
import { CardLabel } from './SectionCard';
import { PillButton } from './PillButton';
import { cn } from '@/lib/utils';

const severityScale = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

interface LogSymptomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (symptom: { type: SideEffectType; severity: number; notes?: string }) => void;
}

export function LogSymptomSheet({ open, onOpenChange, onSubmit }: LogSymptomSheetProps) {
  const [type, setType] = useState<SideEffectType>('nausea');
  const [severity, setSeverity] = useState(3);
  const [notes, setNotes] = useState('');

  // Cada abertura começa do zero, para o paciente não reenviar o registro anterior.
  useEffect(() => {
    if (open) {
      setType('nausea');
      setSeverity(3);
      setNotes('');
    }
  }, [open]);

  const handleSubmit = () => {
    onSubmit({ type, severity, notes });
    onOpenChange(false);
  };

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title="Registrar sintoma">
      <CardLabel className="mb-3">O que você sentiu</CardLabel>
      <div className="mb-6 flex flex-wrap gap-2">
        {symptomOptions.map(option => (
          <button
            key={option}
            type="button"
            onClick={() => setType(option)}
            className={cn(
              'rounded-full border px-3.5 py-2 text-[13px] transition-colors',
              option === type
                ? 'border-primary bg-primary/15 text-primary'
                : 'border-border text-muted-foreground'
            )}
          >
            {symptomLabels[option]}
          </button>
        ))}
      </div>

      <div className="mb-3 flex items-baseline justify-between">
        <CardLabel>Intensidade</CardLabel>
        <span className="text-[13px] text-foreground">
          {severity} — {severityLabel(severity, type)}
        </span>
      </div>
      <div className="mb-6 grid grid-cols-10 gap-1.5">
        {severityScale.map(value => (
          <button
            key={value}
            type="button"
            onClick={() => setSeverity(value)}
            aria-label={`Intensidade ${value}`}
            className={cn(
              'h-9 rounded-md border text-[13px] transition-colors',
              value === severity
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-muted-foreground'
            )}
          >
            {value}
          </button>
        ))}
      </div>

      <CardLabel className="mb-3">Observação (opcional)</CardLabel>
      <textarea
        value={notes}
        onChange={event => setNotes(event.target.value)}
        rows={3}
        placeholder="Quando começou, quanto durou..."
        className="mb-6 w-full resize-none rounded-xl border border-border bg-background px-3.5 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
      />

      <PillButton variant="solid" onClick={handleSubmit} className="w-full py-3.5 text-sm">
        Enviar para minha médica
      </PillButton>
      <p className="mt-3 text-center text-[11px] text-muted-foreground">
        Seus registros aparecem no acompanhamento da equipe clínica.
      </p>
    </BottomSheet>
  );
}
