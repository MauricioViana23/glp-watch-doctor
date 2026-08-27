import {
  LabelList,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartPoint, formatDose, formatNumber } from '@/lib/patientApp';

interface WeightChartProps {
  series: ChartPoint[];
  height?: number;
  /** Rótulos iniciais do eixo X a omitir, para o eixo não encostar na borda. */
  hiddenLeadingTicks?: number;
  /** Escreve o peso acima de cada ponto e a dose daquela data abaixo. */
  showValueLabels?: boolean;
  showTooltip?: boolean;
}

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: ChartPoint }[];
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg">
      <p className="text-muted-foreground">{point.label}</p>
      <p className="font-medium text-foreground">{formatNumber(point.weight)} kg</p>
      {point.doseMg !== null && (
        <p className="text-muted-foreground">{formatDose(point.doseMg)}</p>
      )}
    </div>
  );
}

/**
 * Com os rótulos ligados, a linha precisa recuar do topo e do rodapé do gráfico
 * para o peso e a dose caberem em volta dos pontos.
 */
function labelledDomain(values: number[]): [number, number] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const lowFraction = 0.2;
  const highFraction = 0.88;
  const size = span / (highFraction - lowFraction);
  const low = min - lowFraction * size;
  return [low, low + size];
}

export function WeightChart({
  series,
  height = 88,
  hiddenLeadingTicks = 0,
  showValueLabels = false,
  showTooltip = false,
}: WeightChartProps) {
  const ticks = series.slice(hiddenLeadingTicks).map(point => point.timestamp);
  const labelByTimestamp = new Map(series.map(point => [point.timestamp, point.label]));

  // Quando o primeiro rótulo aparece, ele precisa de folga para não ser cortado.
  const leftMargin = hiddenLeadingTicks > 0 ? 12 : 22;

  // Um ponto só não define intervalo; abre um dia para cada lado.
  const oneDay = 24 * 60 * 60 * 1000;
  const timeDomain: [number, number] =
    series.length > 1
      ? [series[0].timestamp, series[series.length - 1].timestamp]
      : [(series[0]?.timestamp ?? 0) - oneDay, (series[0]?.timestamp ?? 0) + oneDay];

  const weights = series.map(point => point.weight);
  const weightDomain: [number, number] = showValueLabels
    ? labelledDomain(weights)
    : [Math.min(...weights) - 1, Math.max(...weights) + 1];

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={series} margin={{ top: 10, right: 22, bottom: 0, left: leftMargin }}>
        <XAxis
          dataKey="timestamp"
          type="number"
          scale="time"
          domain={timeDomain}
          ticks={ticks}
          tickFormatter={value => labelByTimestamp.get(value) ?? ''}
          interval={0}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }}
        />
        <YAxis hide domain={weightDomain} />

        {showTooltip && <Tooltip content={<ChartTooltip />} cursor={false} />}

        <Line
          type="linear"
          dataKey="weight"
          stroke="hsl(var(--primary))"
          strokeWidth={1.5}
          dot={{ r: 3, fill: 'hsl(var(--primary))', strokeWidth: 0 }}
          activeDot={{ r: 5, fill: 'hsl(var(--primary))', strokeWidth: 0 }}
          isAnimationActive={false}
        >
          {showValueLabels && (
            <>
              <LabelList
                dataKey="weight"
                position="top"
                offset={9}
                fill="hsl(var(--foreground))"
                fontSize={10}
                formatter={(value: number) => formatNumber(value)}
              />
              <LabelList
                dataKey="doseMg"
                position="bottom"
                offset={9}
                fill="hsl(var(--muted-foreground))"
                fontSize={9}
                formatter={(value: number | null) => (value === null ? '' : formatDose(value))}
              />
            </>
          )}
        </Line>
      </LineChart>
    </ResponsiveContainer>
  );
}
