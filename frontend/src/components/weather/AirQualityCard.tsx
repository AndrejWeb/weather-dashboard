import type { AirQuality } from '@/types';
import { getAqiColor, getAqiBgColor, getAqiLabel } from '@/utils/weather';
import { Wind } from 'lucide-react';

interface Props {
  data: AirQuality;
}

function PollutantItem({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="flex flex-col items-center rounded-lg bg-gray-800/60 p-2.5">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-sm font-semibold text-white">{value}</span>
      <span className="text-[10px] text-gray-500">{unit}</span>
    </div>
  );
}

export default function AirQualityCard({ data }: Props) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-400">
        Air Quality
      </h3>

      <div className="mb-4 flex items-center gap-3">
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-full ${getAqiBgColor(data.aqi)}`}
        >
          <Wind className={`h-6 w-6 ${getAqiColor(data.aqi)}`} />
        </div>
        <div>
          <p className={`text-2xl font-bold ${getAqiColor(data.aqi)}`}>{data.aqi}</p>
          <p className="text-sm text-gray-400">{data.category || getAqiLabel(data.aqi)}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        <PollutantItem label="PM2.5" value={data.pm25} unit="μg/m³" />
        <PollutantItem label="PM10" value={data.pm10} unit="μg/m³" />
        <PollutantItem label="O₃" value={data.o3} unit="μg/m³" />
        <PollutantItem label="NO₂" value={data.no2} unit="μg/m³" />
        <PollutantItem label="SO₂" value={data.so2} unit="μg/m³" />
        <PollutantItem label="CO" value={data.co} unit="mg/m³" />
      </div>
    </div>
  );
}
