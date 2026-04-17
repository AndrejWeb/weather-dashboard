import { useQuery } from '@tanstack/react-query';
import apiClient from '@/api/client';
import type {
  CurrentWeather,
  DayForecast,
  HourlyForecast,
  AirQuality,
  CityResult,
} from '@/types';

export function useCurrentWeather(city: string) {
  return useQuery<CurrentWeather>({
    queryKey: ['currentWeather', city],
    queryFn: async () => {
      const res = await apiClient.get('/weather/current', {
        params: { city },
      });
      return res.data.data;
    },
    enabled: city.length > 0,
  });
}

export function useForecast(city: string) {
  return useQuery<DayForecast[]>({
    queryKey: ['forecast', city],
    queryFn: async () => {
      const res = await apiClient.get('/weather/forecast', {
        params: { city },
      });
      return res.data.data;
    },
    enabled: city.length > 0,
  });
}

export function useHourlyForecast(city: string) {
  return useQuery<HourlyForecast[]>({
    queryKey: ['hourlyForecast', city],
    queryFn: async () => {
      const res = await apiClient.get('/weather/hourly', {
        params: { city },
      });
      return res.data.data;
    },
    enabled: city.length > 0,
  });
}

export function useAirQuality(city: string) {
  return useQuery<AirQuality>({
    queryKey: ['airQuality', city],
    queryFn: async () => {
      const res = await apiClient.get('/weather/air-quality', {
        params: { city },
      });
      return res.data.data;
    },
    enabled: city.length > 0,
  });
}

export function useCitySearch(query: string) {
  return useQuery<CityResult[]>({
    queryKey: ['citySearch', query],
    queryFn: async () => {
      const res = await apiClient.get('/weather/search', {
        params: { q: query },
      });
      return res.data.data;
    },
    enabled: query.length >= 2,
  });
}
