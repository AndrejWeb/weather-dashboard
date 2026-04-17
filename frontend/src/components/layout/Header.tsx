import { CloudSun } from 'lucide-react';
import SearchInput from '@/components/ui/SearchInput';
import type { TempUnit } from '@/types';

interface HeaderProps {
  onCitySelect: (city: string) => void;
  tempUnit: TempUnit;
  onToggleUnit: () => void;
}

export default function Header({ onCitySelect, tempUnit, onToggleUnit }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-800 bg-gray-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <CloudSun className="h-7 w-7 text-blue-400" />
          <h1 className="text-lg font-bold text-white sm:text-xl">WeatherView</h1>
        </div>

        <SearchInput onSelect={onCitySelect} />

        <button
          onClick={onToggleUnit}
          className="shrink-0 rounded-lg border border-gray-700 bg-gray-800 px-3 py-1.5 text-sm font-medium text-gray-300 transition hover:border-blue-400 hover:text-white"
        >
          {tempUnit === 'celsius' ? '°C' : '°F'}
        </button>
      </div>
    </header>
  );
}
