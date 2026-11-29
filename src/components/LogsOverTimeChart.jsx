import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import EmptyState from './EmptyState';
import RangeSelector from './RangeSelector';
import { STATS_RANGES, describeBucket, formatBucket, formatClock, getClockTicks } from '../lib/logStats';
import { LEVELS, getSeverityStyles } from '../lib/severity';
import { cardClasses } from '../lib/ui';

const SEGMENT_GAP = 2;
const CORNER_RADIUS = 4;
const SKELETON_HEIGHTS = [35, 55, 40, 70, 50, 85, 60, 45, 65, 30, 75, 55, 40, 60, 50, 80, 45, 70, 35, 55];

// Recharts draws these elements itself, so theme them from the wrapper
const chartThemeClasses = [
  // Axis labels use currentColor (recharts sets their fill inline, so a fill class would lose)
  'text-xs tabular-nums text-zinc-500 dark:text-zinc-400',
  '[&_.recharts-cartesian-grid_line]:stroke-zinc-200 dark:[&_.recharts-cartesian-grid_line]:stroke-zinc-800',
  '[&_.recharts-tooltip-cursor]:fill-zinc-100 [&_.recharts-tooltip-cursor]:stroke-none dark:[&_.recharts-tooltip-cursor]:fill-zinc-800/60',
  '[&_.recharts-surface]:outline-none [&_.recharts-surface:focus-visible]:outline-2 [&_.recharts-surface:focus-visible]:outline-brand-500',
].join(' ');

const axisTick = { fill: 'currentColor' };

const hasLogs = (point) => LEVELS.some((level) => point[level] > 0);

// One stacked segment: separated from the one below, rounded only at the top of the stack
function Segment({ x, y, width, height, point, level }) {
  if (!point[level] || !(height > 0)) return null;

  const position = LEVELS.indexOf(level);
  const hasBelow = LEVELS.slice(0, position).some((other) => point[other] > 0);
  const isTop = LEVELS.slice(position + 1).every((other) => !point[other]);
  const visible = Math.max(height - (hasBelow ? SEGMENT_GAP : 0), 1);
  const radius = isTop ? Math.min(CORNER_RADIUS, width / 2, visible) : 0;

  return (
    <path
      className={getSeverityStyles(level).fill}
      d={`M${x},${y + visible}V${y + radius}Q${x},${y} ${x + radius},${y}H${x + width - radius}Q${x + width},${y} ${x + width},${y + radius}V${y + visible}Z`}
    />
  );
}

function ChartTooltip({ active, payload, bucketMinutes }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;

  return (
    <div className="min-w-32 rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs shadow-md dark:border-zinc-700 dark:bg-zinc-900">
      <p className="mb-1.5 font-medium text-zinc-500 dark:text-zinc-400">{formatBucket(point.time, bucketMinutes)}</p>
      <ul className="space-y-1">
        {LEVELS.map((level) => (
          <li key={level} className="flex items-center gap-2">
            <span aria-hidden="true" className={`h-0.5 w-3 rounded-full ${getSeverityStyles(level).dot}`} />
            <span className="min-w-6 font-semibold text-zinc-900 dark:text-white">{point[level]}</span>
            <span className="text-zinc-500 dark:text-zinc-400">{level}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ChartSkeleton() {
  return (
    <div role="status" className="flex h-full items-end gap-1.5">
      <span className="sr-only">Loading log activity…</span>
      {SKELETON_HEIGHTS.map((height, index) => (
        <span
          key={index}
          aria-hidden="true"
          style={{ height: `${height}%` }}
          className="flex-1 animate-pulse rounded-t bg-zinc-200/80 motion-reduce:animate-none dark:bg-zinc-800"
        />
      ))}
    </div>
  );
}

// The same numbers for screen readers, without needing the tooltip
function DataTable({ series, bucketMinutes }) {
  return (
    <div className="sr-only">
      <table>
        <caption>Log count per {describeBucket(bucketMinutes)} and level</caption>
        <thead>
          <tr>
            <th scope="col">Time</th>
            {LEVELS.map((level) => (
              <th key={level} scope="col">{level}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {series.filter(hasLogs).map((point) => (
            <tr key={point.time}>
              <th scope="row">{formatBucket(point.time, bucketMinutes)}</th>
              {LEVELS.map((level) => (
                <td key={level}>{point[level]}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ChartBody({ series, failed, range }) {
  if (series === null) {
    if (!failed) return <ChartSkeleton />;
    return (
      <EmptyState
        title="Couldn't load log activity"
        description="It will try again when the next alert arrives."
      />
    );
  }

  if (!series.some(hasLogs)) {
    return (
      <EmptyState
        title={`No logs in the last ${range.period}`}
        description="Activity will be charted here."
      />
    );
  }

  return (
    <>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={series} margin={{ top: 4, right: 4, bottom: 0, left: 0 }} barCategoryGap="20%">
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="time"
            ticks={getClockTicks(series, range.tickMinutes)}
            tickFormatter={formatClock}
            // On narrow screens, thins labels evenly instead of letting them collide
            interval="equidistantPreserveStart"
            minTickGap={24}
            tickMargin={8}
            tick={axisTick}
            tickLine={false}
            axisLine={false}
          />
          <YAxis allowDecimals={false} width="auto" tick={axisTick} tickLine={false} axisLine={false} />
          <Tooltip content={<ChartTooltip bucketMinutes={range.bucketMinutes} />} isAnimationActive={false} />
          {LEVELS.map((level) => (
            // No bar animation: the chart refetches often and should stay still
            <Bar
              key={level}
              dataKey={level}
              stackId="levels"
              maxBarSize={24}
              isAnimationActive={false}
              shape={({ x, y, width, height, payload }) => (
                <Segment x={x} y={y} width={width} height={height} point={payload} level={level} />
              )}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
      <DataTable series={series} bucketMinutes={range.bucketMinutes} />
    </>
  );
}

function LogsOverTimeChart({ series, failed, range, onRangeChange }) {
  return (
    <section aria-labelledby="logs-over-time-title" className={`${cardClasses} p-4`}>
      <div className="flex items-center justify-between gap-3">
        <h2 id="logs-over-time-title" className="text-sm font-semibold text-zinc-900 dark:text-white">
          Logs over time
        </h2>
        <RangeSelector ranges={STATS_RANGES} value={range} onChange={onRangeChange} />
      </div>
      {/* Stacked on narrow screens so the card keeps one height whatever the subtitle says */}
      <div className="mt-1 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Per {describeBucket(range.bucketMinutes)}, last {range.period}
        </p>
        <ul aria-label="Levels" className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
          {LEVELS.map((level) => (
            <li key={level} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`size-2 rounded-xs ${getSeverityStyles(level).dot}`} />
              {level}
            </li>
          ))}
        </ul>
      </div>

      <div className={`mt-4 h-60 ${chartThemeClasses}`}>
        <ChartBody series={series} failed={failed} range={range} />
      </div>
    </section>
  );
}

export default LogsOverTimeChart;
