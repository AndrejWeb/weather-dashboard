import { useState, useEffect, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import type { TempUnit } from '@/types';

export interface LayoutContext {
  city: string;
  tempUnit: TempUnit;
}

export default function Layout() {
  const [city, setCity] = useState('London');
  const [tempUnit, setTempUnit] = useState<TempUnit>(() => {
    const stored = localStorage.getItem('tempUnit');
    return stored === 'fahrenheit' ? 'fahrenheit' : 'celsius';
  });

  useEffect(() => {
    localStorage.setItem('tempUnit', tempUnit);
  }, [tempUnit]);

  const toggleUnit = useCallback(() => {
    setTempUnit((prev) => (prev === 'celsius' ? 'fahrenheit' : 'celsius'));
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Header onCitySelect={setCity} tempUnit={tempUnit} onToggleUnit={toggleUnit} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Outlet context={{ city, tempUnit } satisfies LayoutContext} />
      </main>
    </div>
  );
}
