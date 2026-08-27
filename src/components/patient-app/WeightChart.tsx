import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ChartPoint, formatDose, formatNumber } from '@/lib/patientApp';

interface WeightChartProps {
  series: ChartPoint[];
  height?: number;
  /** Rótulos iniciais do eixo X a omitir, para o eixo não encostar na borda. */
  hiddenLeadingTicks?: number;
  /** Adiciona a dose como segunda série, com eixo próprio à direita. */
  showDose?: boolean;
  showTooltip?: boolean;
}

function ChartTooltip({
  active,
  payload,
  showDose,
}: {
  active?: boolean;
  payload?: { payload: ChartPoint }[];
  showDose?: boolean;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-lg">
      <p className="text-muted-foreground">{point.label}</p>
      {point.weight !== null && (
        <p className="font-medium text-foreground">{formatNumber(point.weight)} kg</p>
      )}
      {showDose && point.doseMg !== null && (
        <p className="text-muted-foreground">{formatDose(point.doseMg)}</p>
      )}
    </div>
  );
}

/**
 * Peso e dose ficam em faixas separadas do mesmo gráfico — o peso na parte de
 * cima, a dose na de baixo — para as duas linhas não se cruzarem. Por isso cada
 * eixo recebe um domínio mais largo que os próprios dados.
 */
function bandDomain(values: number[], lowFraction: number, highFraction: number): [number, number] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const size = span / (highFraction - lowFraction);
  const low = min - lowFraction * size;
  return [low, low + size];
}

export function WeightChart({
  series,
  height = 88,
  hiddenLeadingTicks = 0,
  showDose = false,
  showTooltip = false,
}: WeightChartProps) {
  const ticks = series.slice(hiddenLeadingTicks).map(point => point.timestamp);
  const labelByTimestamp = new Map(series.map(point => [point.timestamp, point.label]));

  // Um ponto só não define intervalo; abre um dia para cada lado.
  const oneDay = 24 * 60 * 60 * 1000;
  const timeDomain: [number, number] =
    series.length > 1
      ? [series[0].timestamp, series[series.length - 1].timestamp]
      : [(series[0]?.timestamp ?? 0) - oneDay, (series[0]?.timestamp ?? 0) + oneDay];

  // Quando o primeiro rótulo aparece, ele precisa de folga para não ser cortado.
  const leftMargin = hiddenLeadingTicks > 0 ? 12 : 22;

  const weights = series.map(point => point.weight).filter((w): w is number => w !== null);
  const doses = series.map(point => point.doseMg).filter((d): d is number => d !== null);
  const hasDose = showDose && doses.length > 0;

  // Sem a dose no gráfico, o peso volta a ocupar a altura inteira.
  const weightDomain: [number, number] = hasDose
    ? bandDomain(weights, 0.45, 0.95)
    : [Math.min(...weights) - 1, Math.max(...weights) + 1];
  const doseDomain = hasDose ? bandDomain(doses, 0.05, 0.25) : undefined;
  const doseTicks = Array.from(new Set(doses)).sort((a, b) => a - b);

  return (
    <div>
      {hasDose && (
        <div className="mb-1 flex items-center justify-end gap-3 text-[9px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="h-0 w-3 border-t-2 border-primary" />
            peso
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0 w-3 border-t-2 border-dashed border-muted-foreground" />
            dose (mg)
          </span>
        </div>
      )}

      <ResponsiveContainer width="100%" height={height}>
        <LineChart
          data={series}
          margin={{ top: 10, right: hasDose ? 4 : 22, bottom: 0, left: leftMargin }}
        >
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
          <YAxis yAxisId="weight" hide domain={weightDomain} />
          {hasDose && (
            <YAxis
              yAxisId="dose"
              orientation="right"
              domain={doseDomain}
              ticks={doseTicks}
              // Sem isto o recharts descarta rótulos que considera próximos, e
              // some justamente com os níveis intermediários de dose.
              interval={0}
              tickFormatter={value => formatNumber(value, value % 1 === 0 ? 0 : 1)}
              tickLine={false}
              axisLine={false}
              width={30}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 9 }}
            />
          )}

          {showTooltip && (
            <Tooltip content={<ChartTooltip showDose={hasDose} />} cursor={false} />
          )}

          {hasDose && (
            // Degrau, não rampa: a dose segura o valor até a aplicação seguinte.
            <Line
              yAxisId="dose"
              type="stepAfter"
              dataKey="doseMg"
              stroke="hsl(var(--muted-foreground))"
              strokeWidth={1.5}
              strokeDasharray="4 3"
              dot={{ r: 2.5, fill: 'hsl(var(--muted-foreground))', strokeWidth: 0 }}
              activeDot={false}
              isAnimationActive={false}
            />
          )}

          <Line
            yAxisId="weight"
            type="linear"
            dataKey="weight"
            connectNulls
            stroke="hsl(var(--primary))"
            strokeWidth={1.5}
            dot={{ r: 3, fill: 'hsl(var(--primary))', strokeWidth: 0 }}
            activeDot={{ r: 5, fill: 'hsl(var(--primary))', strokeWidth: 0 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
