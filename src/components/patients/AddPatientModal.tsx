import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AddPatientFormData, Medication } from '@/types/patient';

interface AddPatientModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: AddPatientFormData) => void;
}

const medications: { value: Medication; doses: string[] }[] = [
  { value: 'Ozempic', doses: ['0.25 mg', '0.5 mg', '1.0 mg', '2.0 mg'] },
  { value: 'Wegovy', doses: ['0.25 mg', '0.5 mg', '1.0 mg', '1.7 mg', '2.4 mg'] },
  { value: 'Mounjaro', doses: ['2.5 mg', '5 mg', '7.5 mg', '10 mg', '12.5 mg', '15 mg'] },
  { value: 'Tirzepatide', doses: ['2.5 mg', '5 mg', '7.5 mg', '10 mg', '12.5 mg', '15 mg'] },
];

export function AddPatientModal({ open, onOpenChange, onSubmit }: AddPatientModalProps) {
  const [formData, setFormData] = useState<Partial<AddPatientFormData>>({
    sex: 'Female',
    medication: 'Ozempic',
    dose: '0.5 mg',
  });

  const selectedMedication = medications.find(m => m.value === formData.medication);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (
      formData.name &&
      formData.age &&
      formData.sex &&
      formData.medication &&
      formData.dose &&
      formData.initialWeight &&
      formData.currentWeight &&
      formData.targetWeight
    ) {
      onSubmit(formData as AddPatientFormData);
      setFormData({
        sex: 'Female',
        medication: 'Ozempic',
        dose: '0.5 mg',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Adicionar Novo Paciente</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="name">Nome Completo</Label>
              <Input
                id="name"
                value={formData.name || ''}
                onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Digite o nome do paciente"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="age">Idade</Label>
              <Input
                id="age"
                type="number"
                min={18}
                max={100}
                value={formData.age || ''}
                onChange={e => setFormData(prev => ({ ...prev, age: parseInt(e.target.value) }))}
                placeholder="Idade"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="sex">Sexo</Label>
              <Select
                value={formData.sex}
                onValueChange={value => setFormData(prev => ({ ...prev, sex: value as 'Male' | 'Female' }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Female">Feminino</SelectItem>
                  <SelectItem value="Male">Masculino</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="medication">Medicamento</Label>
              <Select
                value={formData.medication}
                onValueChange={value => {
                  const med = medications.find(m => m.value === value);
                  setFormData(prev => ({ 
                    ...prev, 
                    medication: value as Medication,
                    dose: med?.doses[0] || ''
                  }));
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {medications.map(med => (
                    <SelectItem key={med.value} value={med.value}>
                      {med.value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="dose">Dose</Label>
              <Select
                value={formData.dose}
                onValueChange={value => setFormData(prev => ({ ...prev, dose: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {selectedMedication?.doses.map(dose => (
                    <SelectItem key={dose} value={dose}>
                      {dose}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="initialWeight">Peso Inicial (kg)</Label>
              <Input
                id="initialWeight"
                type="number"
                step="0.1"
                min={40}
                max={250}
                value={formData.initialWeight || ''}
                onChange={e => setFormData(prev => ({ ...prev, initialWeight: parseFloat(e.target.value) }))}
                placeholder="Peso inicial"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="currentWeight">Peso Atual (kg)</Label>
              <Input
                id="currentWeight"
                type="number"
                step="0.1"
                min={40}
                max={250}
                value={formData.currentWeight || ''}
                onChange={e => setFormData(prev => ({ ...prev, currentWeight: parseFloat(e.target.value) }))}
                placeholder="Peso atual"
                required
              />
            </div>
            
            <div className="col-span-2">
              <Label htmlFor="targetWeight">Peso Meta (kg)</Label>
              <Input
                id="targetWeight"
                type="number"
                step="0.1"
                min={40}
                max={200}
                value={formData.targetWeight || ''}
                onChange={e => setFormData(prev => ({ ...prev, targetWeight: parseFloat(e.target.value) }))}
                placeholder="Peso meta"
                required
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">Adicionar Paciente</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}