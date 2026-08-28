import { useEffect, useState } from 'react';
import { formatNumber } from '@/lib/patientApp';
import { BottomSheet } from './BottomSheet';
import { CardLabel } from './SectionCard';
import { PillButton } from './PillButton';

interface LogWeightSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentWeight: number;
  onSubmit: (weight: number) => void;
}

export function LogWeightSheet({
  open,
  onOpenChange,
  currentWeight,
  onSubmit,
}: LogWeightSheetProps) {
  const [value, setValue] = useState('');

  useEffect(() => {
    if (open) setValue(formatNumber(currentWeight));
  }, [open, currentWeight]);

  // Aceita vírgula (teclado pt-BR) e ponto.
  const parsed = Number(value.replace(',', '.'));
  const isValid = Number.isFinite(parsed) && parsed > 20 && parsed < 400;

  const handleSubmit = () => {
    if (!isValid) return;
    onSubmit(Math.round(parsed * 10) / 10);
    onOpenChange(false);
  };

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title="Registrar peso">
      <CardLabel className="mb-3">Peso de hoje</CardLabel>
      <div className="mb-6 flex items-baseline gap-2 rounded-xl border border-border bg-background px-4 py-4">
        <input
          value={value}
          onChange={event => setValue(event.target.value)}
          inputMode="decimal"
          autoFocus
          aria-label="Peso em quilos"
          className="w-full bg-transparent text-3xl font-light text-foreground focus:outline-none"
        />
        <span className="text-base text-muted-foreground">kg</span>
      </div>

      <PillButton
        variant="solid"
        onClick={handleSubmit}
        disabled={!isValid}
        className="w-full py-3.5 text-sm"
      >
        Salvar peso
      </PillButton>
      {!isValid && (
        <p className="mt-3 text-center text-[11px] text-muted-foreground">
          Informe um peso entre 20 e 400 kg.
        </p>
      )}
    </BottomSheet>
  );
}
