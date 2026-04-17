import {
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Bar,
  ComposedChart,
} from 'recharts';
import type { HourlyForecast, TempUnit } from '@/types';
import { convertTemp } from '@/utils/weather';

interface Props {
  data: HourlyForecast[];
  unit: TempUnit;
}

export default function HourlyChart({ data, unit }: Props) {
  const symbol = unit === 'celsius' ? '°C' : '°F';

  const chartData = data.map((h) => ({
    time: h.time.slice(11, 16), // HH:MM
    temp: Math.round(convertTemp(h.temp, unit)),
    precip: h.precipitation_chance,
  }));

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-400">
        Hourly Forecast
      </h3>
      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="time" tick={{ fill: '#9ca3af', fontSize: 12 }} />
          <YAxis
            yAxisId="temp"
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            tickFormatter={(v: number) => `${v}${symbol}`}
          />
          <YAxis
            yAxisId="precip"
            orientation="right"
            domain={[0, 100]}
            tick={{ fill: '#9ca3af', fontSize: 12 }}
            tickFormatter={(v: number) => `${v}%`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1f2937',
              border: '1px solid #374151',
              borderRadius: 8,
              color: '#fff',
            }}
          />
          <Bar
            yAxisId="precip"
            dataKey="precip"
            fill="#3b82f6"
            opacity={0.25}
            barSize={14}
            name="Precipitation"
          />
          <Area
            yAxisId="temp"
            type="monotone"
            dataKey="temp"
            stroke="#f59e0b"
            strokeWidth={2}
            fill="url(#tempGrad)"
            name="Temperature"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
