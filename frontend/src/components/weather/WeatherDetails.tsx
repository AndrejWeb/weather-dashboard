import {
  Wind,
  Droplets,
  Gauge,
  Eye,
  Sun,
  Cloud,
} from 'lucide-react';
import type { CurrentWeather, TempUnit } from '@/types';
import { formatTemp, getWindDirection } from '@/utils/weather';

interface Props {
  data: CurrentWeather;
  unit: TempUnit;
}

interface DetailItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function DetailItem({ icon, label, value }: DetailItemProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-gray-800 bg-gray-900 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-800">
        {icon}
      </div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-semibold text-white">{value}</p>
      </div>
    </div>
  );
}

export default function WeatherDetails({ data, unit }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <DetailItem
        icon={<Wind className="h-5 w-5 text-teal-400" />}
        label="Wind"
        value={`${data.wind_speed} m/s ${getWindDirection(data.wind_deg)}`}
      />
      <DetailItem
        icon={<Droplets className="h-5 w-5 text-blue-400" />}
        label="Humidity"
        value={`${data.humidity}%`}
      />
      <DetailItem
        icon={<Gauge className="h-5 w-5 text-purple-400" />}
        label="Pressure"
        value={`${data.pressure} hPa`}
      />
      <DetailItem
        icon={<Eye className="h-5 w-5 text-gray-400" />}
        label="Visibility"
        value={`${(data.visibility / 1000).toFixed(1)} km`}
      />
      <DetailItem
        icon={<Sun className="h-5 w-5 text-amber-400" />}
        label="UV Index"
        value={String(data.uv_index)}
      />
      <DetailItem
        icon={<Cloud className="h-5 w-5 text-gray-400" />}
        label="Clouds"
        value={`${data.clouds}%`}
      />
      <DetailItem
        icon={<Wind className="h-5 w-5 text-amber-300" />}
        label="Feels Like"
        value={formatTemp(data.feels_like, unit)}
      />
    </div>
  );
}
