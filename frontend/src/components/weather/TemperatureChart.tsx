import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { DayForecast, TempUnit } from '@/types';
import { convertTemp } from '@/utils/weather';

interface Props {
  data: DayForecast[];
  unit: TempUnit;
}

export default function TemperatureChart({ data, unit }: Props) {
  const symbol = unit === 'celsius' ? '°C' : '°F';

  const chartData = data.map((d) => {
    const date = new Date(d.date);
    return {
      day: date.toLocaleDateString(undefined, { weekday: 'short' }),
      min: Math.round(convertTemp(d.temp_min, unit)),
      max: Math.round(convertTemp(d.temp_max, unit)),
    };
  });

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-400">
        Temperature Range (7-Day)
      </h3>
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="maxGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="minGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="day" tick={{ fill: '#9ca3af', fontSize: 12 }} />
          <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} tickFormatter={(v: number) => `${v}${symbol}`} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: 8,
              color: '#fff',
            }}
          />
          <Area
            type="monotone"
            dataKey="max"
            stroke="#f59e0b"
            strokeWidth={2}
            fill="url(#maxGrad)"
            name="Max"
          />
          <Area
            type="monotone"
            dataKey="min"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="url(#minGrad)"
            name="Min"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
