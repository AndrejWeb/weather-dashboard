import type { DayForecast, TempUnit } from '@/types';
import { formatTemp, getWeatherIcon } from '@/utils/weather';
import { Droplets } from 'lucide-react';

interface Props {
  data: DayForecast[];
  unit: TempUnit;
}

function dayName(dateStr: string): string {
  const d = new Date(dateStr);
  const today = new Date();
  if (d.toDateString() === today.toDateString()) return 'Today';
  return d.toLocaleDateString(undefined, { weekday: 'short' });
}

export default function ForecastCard({ data, unit }: Props) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-400">
        7-Day Forecast
      </h3>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {data.map((day) => (
          <div
            key={day.date}
            className="flex min-w-[100px] shrink-0 flex-col items-center gap-2 rounded-lg border border-gray-800 bg-gray-800/50 p-3"
          >
            <span className="text-xs font-medium text-gray-400">
              {dayName(day.date)}
            </span>
            <span className="text-2xl">{getWeatherIcon(day.icon)}</span>
            <div className="text-center text-sm">
              <span className="font-semibold text-white">
                {formatTemp(day.temp_max, unit)}
              </span>
              <span className="mx-1 text-gray-600">/</span>
              <span className="text-gray-400">
                {formatTemp(day.temp_min, unit)}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs text-blue-400">
              <Droplets className="h-3 w-3" />
              {day.precipitation_chance}%
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
