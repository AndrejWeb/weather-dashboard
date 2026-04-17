import { useOutletContext } from 'react-router-dom';
import type { LayoutContext } from '@/components/layout/Layout';
import {
  useCurrentWeather,
  useForecast,
  useHourlyForecast,
  useAirQuality,
} from '@/hooks/useWeather';
import CurrentWeatherCard from '@/components/weather/CurrentWeatherCard';
import WeatherDetails from '@/components/weather/WeatherDetails';
import HourlyChart from '@/components/weather/HourlyChart';
import ForecastCard from '@/components/weather/ForecastCard';
import TemperatureChart from '@/components/weather/TemperatureChart';
import AirQualityCard from '@/components/weather/AirQualityCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function DashboardPage() {
  const { city, tempUnit } = useOutletContext<LayoutContext>();

  const currentQuery = useCurrentWeather(city);
  const forecastQuery = useForecast(city);
  const hourlyQuery = useHourlyForecast(city);
  const airQuery = useAirQuality(city);

  const isLoading =
    currentQuery.isLoading ||
    forecastQuery.isLoading ||
    hourlyQuery.isLoading ||
    airQuery.isLoading;

  const hasError =
    currentQuery.isError &&
    forecastQuery.isError &&
    hourlyQuery.isError &&
    airQuery.isError;

  if (isLoading) return <LoadingSpinner />;

  if (hasError) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-20 text-gray-400">
        <p className="text-lg">Unable to load weather data.</p>
        <p className="text-sm">Please check your connection or try a different city.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Current weather */}
      {currentQuery.data && (
        <CurrentWeatherCard data={currentQuery.data} unit={tempUnit} />
      )}

      {/* Weather detail grid */}
      {currentQuery.data && (
        <WeatherDetails data={currentQuery.data} unit={tempUnit} />
      )}

      {/* Hourly chart */}
      {hourlyQuery.data && (
        <HourlyChart data={hourlyQuery.data} unit={tempUnit} />
      )}

      {/* 7-day forecast + temperature chart side-by-side on desktop */}
      <div className="grid gap-5 lg:grid-cols-2">
        {forecastQuery.data && (
          <ForecastCard data={forecastQuery.data} unit={tempUnit} />
        )}
        {forecastQuery.data && (
          <TemperatureChart data={forecastQuery.data} unit={tempUnit} />
        )}
      </div>

      {/* Air quality */}
      {airQuery.data && <AirQualityCard data={airQuery.data} />}
    </div>
  );
}
