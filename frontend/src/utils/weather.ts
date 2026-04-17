import type { TempUnit } from '@/types';

export function kelvinToCelsius(k: number): number {
  return k - 273.15;
}

export function kelvinToFahrenheit(k: number): number {
  return (k - 273.15) * 9 / 5 + 32;
}

export function convertTemp(k: number, unit: TempUnit): number {
  return unit === 'celsius' ? kelvinToCelsius(k) : kelvinToFahrenheit(k);
}

export function formatTemp(k: number, unit: TempUnit): string {
  const value = convertTemp(k, unit);
  const symbol = unit === 'celsius' ? '°C' : '°F';
  return `${Math.round(value)}${symbol}`;
}

export function getWeatherIcon(icon: string): string {
  const iconMap: Record<string, string> = {
    '01d': '☀️',
    '01n': '🌙',
    '02d': '🌤️',
    '02n': '☁️',
    '03d': '⛅',
    '03n': '⛅',
    '04d': '☁️',
    '04n': '☁️',
    '09d': '🌧️',
    '09n': '🌧️',
    '10d': '🌦️',
    '10n': '🌧️',
    '11d': '⛈️',
    '11n': '⛈️',
    '13d': '🌨️',
    '13n': '🌨️',
    '50d': '🌫️',
    '50n': '🌫️',
  };
  return iconMap[icon] ?? '🌡️';
}

export function getWindDirection(deg: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(deg / 45) % 8;
  return directions[index] ?? 'N';
}

export function getAqiColor(aqi: number): string {
  if (aqi <= 50) return 'text-green-400';
  if (aqi <= 100) return 'text-yellow-400';
  if (aqi <= 150) return 'text-orange-400';
  if (aqi <= 200) return 'text-red-400';
  if (aqi <= 300) return 'text-purple-400';
  return 'text-rose-600';
}

export function getAqiBgColor(aqi: number): string {
  if (aqi <= 50) return 'bg-green-400/20';
  if (aqi <= 100) return 'bg-yellow-400/20';
  if (aqi <= 150) return 'bg-orange-400/20';
  if (aqi <= 200) return 'bg-red-400/20';
  if (aqi <= 300) return 'bg-purple-400/20';
  return 'bg-rose-600/20';
}

export function getAqiLabel(aqi: number): string {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for Sensitive';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very Unhealthy';
  return 'Hazardous';
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp * 1000).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}
