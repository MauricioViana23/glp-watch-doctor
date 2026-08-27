import { useEffect, useState } from 'react';
import { Medication } from '@/types/patient';
import { DoseEvent } from '@/types/patientApp';
import { doseLadder, formatDose, formatFullDate, formatWeekday } from '@/lib/patientApp';
import { BottomSheet } from './BottomSheet';
import { CardLabel } from './SectionCard';
import { PillButton } from './PillButton';
import { cn } from '@/lib/utils';

interface ConfirmDoseSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dose: DoseEvent | null;
  medication: Medication;
  onConfirm: (doseMg: number) => void;
}

export function ConfirmDoseSheet({
  open,
  onOpenChange,
  dose,
  medication,
  onConfirm,
}: ConfirmDoseSheetProps) {
  const [selected, setSelected] = useState(dose?.doseMg ?? 0);

  // Abre já na dose agendada: quem não mudou nada confirma com um toque.
  useEffect(() => {
    if (open && dose) setSelected(dose.doseMg);
  }, [open, dose]);

  if (!dose) return null;

  const options = doseLadder[medication];

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title="Confirmar aplicação">
      <p className="mb-6 text-[13px] text-muted-foreground">
        {medication} · {formatFullDate(dose.date)} · {formatWeekday(dose.date)}
      </p>

      <CardLabel className="mb-3">Dose aplicada</CardLabel>
      <div className="mb-6 grid grid-cols-3 gap-2">
        {options.map(option => (
          <button
            key={option}
            type="button"
            onClick={() => setSelected(option)}
            className={cn(
              'rounded-lg border py-2.5 text-[14px] transition-colors',
              option === selected
                ? 'border-primary bg-primary/15 text-primary'
                : 'border-border text-muted-foreground'
            )}
          >
            {formatDose(option)}
          </button>
        ))}
      </div>

      <PillButton
        variant="solid"
        onClick={() => {
          onConfirm(selected);
          onOpenChange(false);
        }}
        className="w-full py-3.5 text-sm"
      >
        Confirmar {formatDose(selected)}
      </PillButton>
    </BottomSheet>
  );
}
