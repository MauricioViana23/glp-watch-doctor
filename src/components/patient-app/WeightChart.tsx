import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { WeightRecord } from '@/types/patient';
import { formatNumber, formatShortDate } from '@/lib/patientApp';

interface WeightChartProps {
  history: WeightRecord[];
  height?: number;
  /** Rótulos iniciais do eixo X a omitir, para o eixo não encostar na borda. */
  hiddenLeadingTicks?: number;
  showTooltip?: boolean;
}

interface ChartPoint {
  label: string;
  weight: number;
}

function WeightTooltip({ active, payload }: { active?: boolean; payload?: { payload: ChartPoint }[] }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg">
      <p className="text-muted-foreground">{point.label}</p>
      <p className="font-medium text-foreground">{formatNumber(point.weight)} kg</p>
    </div>
  );
}

export function WeightChart({
  history,
  height = 88,
  hiddenLeadingTicks = 0,
  showTooltip = false,
}: WeightChartProps) {
  const data: ChartPoint[] = history.map(record => ({
    label: formatShortDate(record.date),
    weight: record.weight,
  }));

  const ticks = data.slice(hiddenLeadingTicks).map(point => point.label);

  // Quando o primeiro rótulo aparece, ele precisa de folga para não ser cortado.
  const leftMargin = hiddenLeadingTicks > 0 ? 12 : 22;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 22, bottom: 0, left: leftMargin }}>
        <XAxis
          dataKey="label"
          ticks={ticks}
          interval={0}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
        />
        <YAxis hide domain={['dataMin - 1', 'dataMax + 1']} />
        {showTooltip && <Tooltip content={<WeightTooltip />} cursor={false} />}
        <Line
          type="linear"
          dataKey="weight"
          stroke="hsl(var(--primary))"
          strokeWidth={1.5}
          dot={{ r: 3, fill: 'hsl(var(--primary))', strokeWidth: 0 }}
          activeDot={{ r: 5, fill: 'hsl(var(--primary))', strokeWidth: 0 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
