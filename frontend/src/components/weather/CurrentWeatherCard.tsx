import {
  Thermometer,
  Droplets,
  Wind,
  Eye,
  Gauge,
  Cloud,
  Sunrise,
  Sunset,
} from 'lucide-react';
import type { CurrentWeather, TempUnit } from '@/types';
import {
  formatTemp,
  getWeatherIcon,
  getWindDirection,
  formatTime,
} from '@/utils/weather';

interface Props {
  data: CurrentWeather;
  unit: TempUnit;
}

export default function CurrentWeatherCard({ data, unit }: Props) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        {/* Left — City & Temp */}
        <div className="flex flex-col gap-1">
          <p className="text-sm text-gray-400">
            {data.city}, {data.country}
          </p>
          <div className="flex items-center gap-3">
            <span className="text-6xl">{getWeatherIcon(data.icon)}</span>
            <span className="text-5xl font-bold tracking-tight text-white">
              {formatTemp(data.temp, unit)}
            </span>
          </div>
          <p className="mt-1 capitalize text-gray-300">{data.description}</p>
        </div>

        {/* Right — Extra info */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
          <Stat icon={<Thermometer className="h-4 w-4 text-amber-400" />} label="Feels like" value={formatTemp(data.feels_like, unit)} />
          <Stat icon={<Droplets className="h-4 w-4 text-blue-400" />} label="Humidity" value={`${data.humidity}%`} />
          <Stat icon={<Wind className="h-4 w-4 text-teal-400" />} label="Wind" value={`${data.wind_speed} m/s ${getWindDirection(data.wind_deg)}`} />
          <Stat icon={<Gauge className="h-4 w-4 text-purple-400" />} label="Pressure" value={`${data.pressure} hPa`} />
          <Stat icon={<Eye className="h-4 w-4 text-gray-400" />} label="Visibility" value={`${(data.visibility / 1000).toFixed(1)} km`} />
          <Stat icon={<Cloud className="h-4 w-4 text-gray-400" />} label="Clouds" value={`${data.clouds}%`} />
        </div>
      </div>

      {/* Sunrise / Sunset */}
      <div className="mt-5 flex items-center gap-6 border-t border-gray-800 pt-4 text-sm text-gray-400">
        <span className="flex items-center gap-1.5">
          <Sunrise className="h-4 w-4 text-amber-400" />
          {formatTime(data.sunrise)}
        </span>
        <span className="flex items-center gap-1.5">
          <Sunset className="h-4 w-4 text-orange-400" />
          {formatTime(data.sunset)}
        </span>
        <span className="ml-auto">UV Index: <strong className="text-white">{data.uv_index}</strong></span>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <div>
        <p className="text-gray-500">{label}</p>
        <p className="font-medium text-white">{value}</p>
      </div>
    </div>
  );
}
