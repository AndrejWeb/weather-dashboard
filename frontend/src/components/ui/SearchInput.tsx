import { useState, useEffect, useRef } from 'react';
import { Search } from 'lucide-react';
import { useCitySearch } from '@/hooks/useWeather';
import type { CityResult } from '@/types';

interface SearchInputProps {
  onSelect: (city: string) => void;
}

export default function SearchInput({ onSelect }: SearchInputProps) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const { data: results } = useCitySearch(debouncedQuery);

  function handleSelect(city: CityResult) {
    onSelect(city.name);
    setQuery('');
    setDebouncedQuery('');
    setIsOpen(false);
  }

  return (
    <div ref={wrapperRef} className="relative w-full max-w-sm">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search city..."
          className="w-full rounded-lg border border-gray-700 bg-gray-800 py-2 pl-10 pr-4 text-sm text-white placeholder-gray-500 outline-none transition focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
        />
      </div>

      {isOpen && results && results.length > 0 && (
        <ul className="absolute z-50 mt-1 w-full overflow-hidden rounded-lg border border-gray-700 bg-gray-800 shadow-xl">
          {results.map((city, idx) => (
            <li key={`${city.name}-${city.country}-${idx}`}>
              <button
                onClick={() => handleSelect(city)}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-gray-200 transition hover:bg-gray-700"
              >
                <span className="font-medium">{city.name}</span>
                <span className="text-gray-500">{city.country}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
