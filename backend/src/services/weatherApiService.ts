import type {
  CurrentWeather,
  DailyForecast,
  HourlyForecast,
  AirQuality,
  CityResult,
  WeatherServiceInterface,
} from "./types.js";

const BASE_URL = "https://api.openweathermap.org/data/2.5";
const GEO_URL = "https://api.openweathermap.org/geo/1.0";

interface OpenWeatherCoords {
  lat: number;
  lon: number;
}

async function geocode(city: string, apiKey: string): Promise<OpenWeatherCoords & { country: string }> {
  const res = await fetch(
    `${GEO_URL}/direct?q=${encodeURIComponent(city)}&limit=1&appid=${apiKey}`
  );
  if (!res.ok) throw new Error(`Geocoding failed: ${res.statusText}`);

  const data: Array<{ lat: number; lon: number; country: string }> = await res.json();
  if (!data.length) throw new Error(`City not found: ${city}`);

  return { lat: data[0].lat, lon: data[0].lon, country: data[0].country };
}

export function createWeatherApiService(apiKey: string): WeatherServiceInterface {
  return {
    async getCurrentWeather(city: string): Promise<CurrentWeather> {
      const geo = await geocode(city, apiKey);

      const [weatherRes, uvRes] = await Promise.all([
        fetch(`${BASE_URL}/weather?lat=${geo.lat}&lon=${geo.lon}&appid=${apiKey}`),
        fetch(`${BASE_URL}/uvi?lat=${geo.lat}&lon=${geo.lon}&appid=${apiKey}`).catch(() => null),
      ]);

      if (!weatherRes.ok) throw new Error(`Weather API error: ${weatherRes.statusText}`);
      const w = await weatherRes.json();

      let uvIndex = 0;
      if (uvRes?.ok) {
        const uvData = await uvRes.json();
        uvIndex = uvData.value ?? 0;
      }

      return {
        city: w.name ?? city,
        country: w.sys?.country ?? geo.country,
        lat: geo.lat,
        lon: geo.lon,
        temp: w.main.temp,
        feels_like: w.main.feels_like,
        temp_min: w.main.temp_min,
        temp_max: w.main.temp_max,
        humidity: w.main.humidity,
        pressure: w.main.pressure,
        wind_speed: w.wind?.speed ?? 0,
        wind_deg: w.wind?.deg ?? 0,
        visibility: w.visibility ?? 10000,
        uv_index: uvIndex,
        description: w.weather?.[0]?.description ?? "Unknown",
        icon: w.weather?.[0]?.icon ?? "01d",
        clouds: w.clouds?.all ?? 0,
        sunrise: w.sys?.sunrise ?? 0,
        sunset: w.sys?.sunset ?? 0,
        dt: w.dt,
      };
    },

    async getForecast(city: string): Promise<DailyForecast[]> {
      const geo = await geocode(city, apiKey);

      const res = await fetch(
        `${BASE_URL}/forecast?lat=${geo.lat}&lon=${geo.lon}&appid=${apiKey}`
      );
      if (!res.ok) throw new Error(`Forecast API error: ${res.statusText}`);
      const data = await res.json();

      // Group 3-hour intervals into daily forecasts
      const dailyMap = new Map<string, {
        temps: number[];
        humidities: number[];
        winds: number[];
        conditions: Array<{ description: string; icon: string }>;
        pops: number[];
      }>();

      for (const item of data.list) {
        const date = item.dt_txt.split(" ")[0] as string;
        if (!dailyMap.has(date)) {
          dailyMap.set(date, {
            temps: [], humidities: [], winds: [], conditions: [], pops: [],
          });
        }
        const day = dailyMap.get(date)!;
        day.temps.push(item.main.temp);
        day.humidities.push(item.main.humidity);
        day.winds.push(item.wind?.speed ?? 0);
        day.conditions.push({
          description: item.weather?.[0]?.description ?? "Unknown",
          icon: item.weather?.[0]?.icon ?? "01d",
        });
        day.pops.push((item.pop ?? 0) * 100);
      }

      const forecast: DailyForecast[] = [];
      for (const [date, day] of dailyMap) {
        if (forecast.length >= 7) break;
        const midCondition = day.conditions[Math.floor(day.conditions.length / 2)];
        forecast.push({
          date,
          temp_min: Math.min(...day.temps),
          temp_max: Math.max(...day.temps),
          humidity: Math.round(day.humidities.reduce((a, b) => a + b, 0) / day.humidities.length),
          wind_speed: Math.round(Math.max(...day.winds) * 10) / 10,
          description: midCondition.description,
          icon: midCondition.icon,
          precipitation_chance: Math.round(Math.max(...day.pops)),
        });
      }

      return forecast;
    },

    async getHourlyForecast(city: string): Promise<HourlyForecast[]> {
      const geo = await geocode(city, apiKey);

      const res = await fetch(
        `${BASE_URL}/forecast?lat=${geo.lat}&lon=${geo.lon}&appid=${apiKey}`
      );
      if (!res.ok) throw new Error(`Forecast API error: ${res.statusText}`);
      const data = await res.json();

      return data.list.slice(0, 24).map((item: Record<string, unknown>) => {
        const main = item.main as { temp: number; feels_like: number; humidity: number };
        const wind = item.wind as { speed: number } | undefined;
        const weather = (item.weather as Array<{ description: string; icon: string }>) ?? [];

        return {
          time: new Date((item.dt as number) * 1000).toISOString(),
          temp: main.temp,
          feels_like: main.feels_like,
          humidity: main.humidity,
          wind_speed: wind?.speed ?? 0,
          description: weather[0]?.description ?? "Unknown",
          icon: weather[0]?.icon ?? "01d",
          precipitation_chance: Math.round(((item.pop as number) ?? 0) * 100),
        };
      });
    },

    async getAirQuality(city: string): Promise<AirQuality> {
      const geo = await geocode(city, apiKey);

      const res = await fetch(
        `${BASE_URL}/air_pollution?lat=${geo.lat}&lon=${geo.lon}&appid=${apiKey}`
      );
      if (!res.ok) throw new Error(`Air quality API error: ${res.statusText}`);
      const data = await res.json();

      const item = data.list?.[0];
      if (!item) throw new Error("No air quality data available");

      const aqi: number = item.main?.aqi ?? 1;
      const c = item.components ?? {};

      const categories: Record<number, string> = {
        1: "Good",
        2: "Moderate",
        3: "Unhealthy for Sensitive Groups",
        4: "Unhealthy",
        5: "Very Unhealthy",
      };

      return {
        aqi,
        pm25: c.pm2_5 ?? 0,
        pm10: c.pm10 ?? 0,
        o3: c.o3 ?? 0,
        no2: c.no2 ?? 0,
        so2: c.so2 ?? 0,
        co: c.co ?? 0,
        category: categories[aqi] ?? "Unknown",
      };
    },

    async searchCities(query: string): Promise<CityResult[]> {
      const res = await fetch(
        `${GEO_URL}/direct?q=${encodeURIComponent(query)}&limit=10&appid=${apiKey}`
      );
      if (!res.ok) throw new Error(`Geocoding search failed: ${res.statusText}`);
      const data: Array<{ name: string; country: string; state?: string; lat: number; lon: number }> =
        await res.json();

      return data.map((item) => ({
        name: item.name,
        country: item.country,
        state: item.state,
        lat: item.lat,
        lon: item.lon,
      }));
    },
  };
}
