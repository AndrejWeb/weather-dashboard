import type {
  CurrentWeather,
  DailyForecast,
  HourlyForecast,
  AirQuality,
  CityResult,
  WeatherServiceInterface,
} from "./types.js";

// --- Deterministic hash from city name ---
function hashCity(city: string): number {
  const normalized = city.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 31 + normalized.charCodeAt(i)) & 0x7fffffff;
  }
  return hash;
}

// Seeded pseudo-random number generator for consistent results per city
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// --- Well-known cities with curated data ---
interface KnownCityData {
  country: string;
  lat: number;
  lon: number;
  baseTemp: number; // Kelvin
  humidity: number;
  condition: string;
  icon: string;
  timezone: number; // UTC offset in seconds
}

const knownCities: Record<string, KnownCityData> = {
  "new york": {
    country: "US", lat: 40.7128, lon: -74.006, baseTemp: 290,
    humidity: 62, condition: "Partly cloudy", icon: "02d", timezone: -18000,
  },
  london: {
    country: "GB", lat: 51.5074, lon: -0.1278, baseTemp: 284,
    humidity: 78, condition: "Overcast clouds", icon: "04d", timezone: 0,
  },
  tokyo: {
    country: "JP", lat: 35.6762, lon: 139.6503, baseTemp: 293,
    humidity: 65, condition: "Clear sky", icon: "01d", timezone: 32400,
  },
  paris: {
    country: "FR", lat: 48.8566, lon: 2.3522, baseTemp: 286,
    humidity: 72, condition: "Light rain", icon: "10d", timezone: 3600,
  },
  sydney: {
    country: "AU", lat: -33.8688, lon: 151.2093, baseTemp: 296,
    humidity: 58, condition: "Sunny", icon: "01d", timezone: 36000,
  },
  berlin: {
    country: "DE", lat: 52.52, lon: 13.405, baseTemp: 283,
    humidity: 74, condition: "Broken clouds", icon: "03d", timezone: 3600,
  },
  moscow: {
    country: "RU", lat: 55.7558, lon: 37.6173, baseTemp: 275,
    humidity: 80, condition: "Snow", icon: "13d", timezone: 10800,
  },
  dubai: {
    country: "AE", lat: 25.2048, lon: 55.2708, baseTemp: 310,
    humidity: 35, condition: "Clear sky", icon: "01d", timezone: 14400,
  },
  mumbai: {
    country: "IN", lat: 19.076, lon: 72.8777, baseTemp: 303,
    humidity: 75, condition: "Haze", icon: "50d", timezone: 19800,
  },
  beijing: {
    country: "CN", lat: 39.9042, lon: 116.4074, baseTemp: 289,
    humidity: 55, condition: "Fog", icon: "50d", timezone: 28800,
  },
  cairo: {
    country: "EG", lat: 30.0444, lon: 31.2357, baseTemp: 305,
    humidity: 30, condition: "Clear sky", icon: "01d", timezone: 7200,
  },
  "rio de janeiro": {
    country: "BR", lat: -22.9068, lon: -43.1729, baseTemp: 301,
    humidity: 70, condition: "Scattered clouds", icon: "03d", timezone: -10800,
  },
  toronto: {
    country: "CA", lat: 43.6532, lon: -79.3832, baseTemp: 285,
    humidity: 66, condition: "Partly cloudy", icon: "02d", timezone: -18000,
  },
  singapore: {
    country: "SG", lat: 1.3521, lon: 103.8198, baseTemp: 304,
    humidity: 82, condition: "Thunderstorm", icon: "11d", timezone: 28800,
  },
  "los angeles": {
    country: "US", lat: 34.0522, lon: -118.2437, baseTemp: 295,
    humidity: 45, condition: "Clear sky", icon: "01d", timezone: -28800,
  },
  chicago: {
    country: "US", lat: 41.8781, lon: -87.6298, baseTemp: 287,
    humidity: 68, condition: "Overcast clouds", icon: "04d", timezone: -21600,
  },
  rome: {
    country: "IT", lat: 41.9028, lon: 12.4964, baseTemp: 292,
    humidity: 60, condition: "Few clouds", icon: "02d", timezone: 3600,
  },
  seoul: {
    country: "KR", lat: 37.5665, lon: 126.978, baseTemp: 288,
    humidity: 63, condition: "Mist", icon: "50d", timezone: 32400,
  },
  istanbul: {
    country: "TR", lat: 41.0082, lon: 28.9784, baseTemp: 291,
    humidity: 67, condition: "Broken clouds", icon: "04d", timezone: 10800,
  },
  bangkok: {
    country: "TH", lat: 13.7563, lon: 100.5018, baseTemp: 306,
    humidity: 78, condition: "Thunderstorm", icon: "11d", timezone: 25200,
  },
};

const weatherConditions: Array<{ description: string; icon: string }> = [
  { description: "Clear sky", icon: "01d" },
  { description: "Few clouds", icon: "02d" },
  { description: "Scattered clouds", icon: "03d" },
  { description: "Broken clouds", icon: "04d" },
  { description: "Overcast clouds", icon: "04d" },
  { description: "Light rain", icon: "10d" },
  { description: "Moderate rain", icon: "10d" },
  { description: "Heavy rain", icon: "09d" },
  { description: "Thunderstorm", icon: "11d" },
  { description: "Snow", icon: "13d" },
  { description: "Light snow", icon: "13d" },
  { description: "Fog", icon: "50d" },
  { description: "Mist", icon: "50d" },
  { description: "Haze", icon: "50d" },
  { description: "Drizzle", icon: "09d" },
  { description: "Partly cloudy", icon: "02d" },
];

// Full city database for search
const cityDatabase: CityResult[] = [
  { name: "New York", country: "US", state: "New York", lat: 40.7128, lon: -74.006 },
  { name: "London", country: "GB", lat: 51.5074, lon: -0.1278 },
  { name: "Tokyo", country: "JP", lat: 35.6762, lon: 139.6503 },
  { name: "Paris", country: "FR", lat: 48.8566, lon: 2.3522 },
  { name: "Sydney", country: "AU", state: "New South Wales", lat: -33.8688, lon: 151.2093 },
  { name: "Berlin", country: "DE", lat: 52.52, lon: 13.405 },
  { name: "Moscow", country: "RU", lat: 55.7558, lon: 37.6173 },
  { name: "Dubai", country: "AE", lat: 25.2048, lon: 55.2708 },
  { name: "Mumbai", country: "IN", state: "Maharashtra", lat: 19.076, lon: 72.8777 },
  { name: "Beijing", country: "CN", lat: 39.9042, lon: 116.4074 },
  { name: "Cairo", country: "EG", lat: 30.0444, lon: 31.2357 },
  { name: "Rio de Janeiro", country: "BR", lat: -22.9068, lon: -43.1729 },
  { name: "Toronto", country: "CA", state: "Ontario", lat: 43.6532, lon: -79.3832 },
  { name: "Singapore", country: "SG", lat: 1.3521, lon: 103.8198 },
  { name: "Los Angeles", country: "US", state: "California", lat: 34.0522, lon: -118.2437 },
  { name: "Chicago", country: "US", state: "Illinois", lat: 41.8781, lon: -87.6298 },
  { name: "Rome", country: "IT", lat: 41.9028, lon: 12.4964 },
  { name: "Seoul", country: "KR", lat: 37.5665, lon: 126.978 },
  { name: "Istanbul", country: "TR", lat: 41.0082, lon: 28.9784 },
  { name: "Bangkok", country: "TH", lat: 13.7563, lon: 100.5018 },
  { name: "Mexico City", country: "MX", lat: 19.4326, lon: -99.1332 },
  { name: "Buenos Aires", country: "AR", lat: -34.6037, lon: -58.3816 },
  { name: "Lagos", country: "NG", lat: 6.5244, lon: 3.3792 },
  { name: "Nairobi", country: "KE", lat: -1.2921, lon: 36.8219 },
  { name: "Cape Town", country: "ZA", lat: -33.9249, lon: 18.4241 },
  { name: "Lima", country: "PE", lat: -12.0464, lon: -77.0428 },
  { name: "Santiago", country: "CL", lat: -33.4489, lon: -70.6693 },
  { name: "Bogota", country: "CO", lat: 4.711, lon: -74.0721 },
  { name: "Jakarta", country: "ID", lat: -6.2088, lon: 106.8456 },
  { name: "Manila", country: "PH", lat: 14.5995, lon: 120.9842 },
  { name: "Kuala Lumpur", country: "MY", lat: 3.139, lon: 101.6869 },
  { name: "Ho Chi Minh City", country: "VN", lat: 10.8231, lon: 106.6297 },
  { name: "Taipei", country: "TW", lat: 25.033, lon: 121.5654 },
  { name: "Hong Kong", country: "HK", lat: 22.3193, lon: 114.1694 },
  { name: "Shanghai", country: "CN", lat: 31.2304, lon: 121.4737 },
  { name: "Osaka", country: "JP", lat: 34.6937, lon: 135.5023 },
  { name: "Delhi", country: "IN", lat: 28.7041, lon: 77.1025 },
  { name: "Bangalore", country: "IN", state: "Karnataka", lat: 12.9716, lon: 77.5946 },
  { name: "Kolkata", country: "IN", state: "West Bengal", lat: 22.5726, lon: 88.3639 },
  { name: "Karachi", country: "PK", lat: 24.8607, lon: 67.0011 },
  { name: "Tehran", country: "IR", lat: 35.6892, lon: 51.389 },
  { name: "Baghdad", country: "IQ", lat: 33.3152, lon: 44.3661 },
  { name: "Riyadh", country: "SA", lat: 24.7136, lon: 46.6753 },
  { name: "Doha", country: "QA", lat: 25.2854, lon: 51.531 },
  { name: "Amsterdam", country: "NL", lat: 52.3676, lon: 4.9041 },
  { name: "Brussels", country: "BE", lat: 50.8503, lon: 4.3517 },
  { name: "Vienna", country: "AT", lat: 48.2082, lon: 16.3738 },
  { name: "Zurich", country: "CH", lat: 47.3769, lon: 8.5417 },
  { name: "Madrid", country: "ES", lat: 40.4168, lon: -3.7038 },
  { name: "Barcelona", country: "ES", lat: 41.3874, lon: 2.1686 },
  { name: "Lisbon", country: "PT", lat: 38.7223, lon: -9.1393 },
  { name: "Athens", country: "GR", lat: 37.9838, lon: 23.7275 },
  { name: "Prague", country: "CZ", lat: 50.0755, lon: 14.4378 },
  { name: "Warsaw", country: "PL", lat: 52.2297, lon: 21.0122 },
  { name: "Budapest", country: "HU", lat: 47.4979, lon: 19.0402 },
  { name: "Bucharest", country: "RO", lat: 44.4268, lon: 26.1025 },
  { name: "Stockholm", country: "SE", lat: 59.3293, lon: 18.0686 },
  { name: "Oslo", country: "NO", lat: 59.9139, lon: 10.7522 },
  { name: "Copenhagen", country: "DK", lat: 55.6761, lon: 12.5683 },
  { name: "Helsinki", country: "FI", lat: 60.1699, lon: 24.9384 },
  { name: "Dublin", country: "IE", lat: 53.3498, lon: -6.2603 },
  { name: "Edinburgh", country: "GB", state: "Scotland", lat: 55.9533, lon: -3.1883 },
  { name: "San Francisco", country: "US", state: "California", lat: 37.7749, lon: -122.4194 },
  { name: "Seattle", country: "US", state: "Washington", lat: 47.6062, lon: -122.3321 },
  { name: "Miami", country: "US", state: "Florida", lat: 25.7617, lon: -80.1918 },
  { name: "Denver", country: "US", state: "Colorado", lat: 39.7392, lon: -104.9903 },
  { name: "Vancouver", country: "CA", state: "British Columbia", lat: 49.2827, lon: -123.1207 },
  { name: "Montreal", country: "CA", state: "Quebec", lat: 45.5017, lon: -73.5673 },
  { name: "Johannesburg", country: "ZA", lat: -26.2041, lon: 28.0473 },
  { name: "Casablanca", country: "MA", lat: 33.5731, lon: -7.5898 },
  { name: "Accra", country: "GH", lat: 5.6037, lon: -0.187 },
  { name: "Addis Ababa", country: "ET", lat: 9.025, lon: 38.7469 },
];

function getCityData(city: string): { data: KnownCityData; hash: number } {
  const normalized = city.trim().toLowerCase();
  const hash = hashCity(city);
  const rand = seededRandom(hash);

  if (knownCities[normalized]) {
    return { data: knownCities[normalized], hash };
  }

  // Find in city database
  const found = cityDatabase.find(
    (c) => c.name.toLowerCase() === normalized
  );

  const conditionIndex = Math.floor(rand() * weatherConditions.length);
  const condition = weatherConditions[conditionIndex];

  // Generate plausible data from hash
  const baseTemp = 265 + Math.floor(rand() * 45); // 265K to 310K
  const data: KnownCityData = {
    country: found?.country ?? "XX",
    lat: found?.lat ?? -90 + rand() * 180,
    lon: found?.lon ?? -180 + rand() * 360,
    baseTemp,
    humidity: 25 + Math.floor(rand() * 60),
    condition: condition.description,
    icon: condition.icon,
    timezone: Math.floor((rand() - 0.5) * 24) * 3600,
  };

  return { data, hash };
}

function getAqiCategory(aqi: number): string {
  switch (aqi) {
    case 1: return "Good";
    case 2: return "Moderate";
    case 3: return "Unhealthy for Sensitive Groups";
    case 4: return "Unhealthy";
    case 5: return "Very Unhealthy";
    default: return "Unknown";
  }
}

export const mockWeatherService: WeatherServiceInterface = {
  async getCurrentWeather(city: string): Promise<CurrentWeather> {
    const { data, hash } = getCityData(city);
    const rand = seededRandom(hash);

    const now = Math.floor(Date.now() / 1000);
    const tempVariation = (rand() - 0.5) * 6;
    const temp = data.baseTemp + tempVariation;

    return {
      city: city.trim(),
      country: data.country,
      lat: data.lat,
      lon: data.lon,
      temp: Math.round(temp * 100) / 100,
      feels_like: Math.round((temp + (rand() - 0.5) * 4) * 100) / 100,
      temp_min: Math.round((temp - 2 - rand() * 3) * 100) / 100,
      temp_max: Math.round((temp + 2 + rand() * 3) * 100) / 100,
      humidity: data.humidity + Math.floor((rand() - 0.5) * 10),
      pressure: 1005 + Math.floor(rand() * 30),
      wind_speed: Math.round((1 + rand() * 15) * 10) / 10,
      wind_deg: Math.floor(rand() * 360),
      visibility: 5000 + Math.floor(rand() * 5000),
      uv_index: Math.round(rand() * 11 * 10) / 10,
      description: data.condition,
      icon: data.icon,
      clouds: Math.floor(rand() * 100),
      sunrise: now - (now % 86400) + 6 * 3600 + Math.floor(rand() * 3600),
      sunset: now - (now % 86400) + 18 * 3600 + Math.floor(rand() * 3600),
      dt: now,
    };
  },

  async getForecast(city: string): Promise<DailyForecast[]> {
    const { data, hash } = getCityData(city);
    const rand = seededRandom(hash + 1000);
    const today = new Date();
    const forecast: DailyForecast[] = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);

      const dayVariation = (rand() - 0.5) * 10;
      const baseTemp = data.baseTemp + dayVariation;
      const conditionIdx = Math.floor(rand() * weatherConditions.length);
      const condition = weatherConditions[conditionIdx];

      forecast.push({
        date: date.toISOString().split("T")[0],
        temp_min: Math.round((baseTemp - 3 - rand() * 3) * 100) / 100,
        temp_max: Math.round((baseTemp + 3 + rand() * 3) * 100) / 100,
        humidity: Math.max(10, Math.min(100, data.humidity + Math.floor((rand() - 0.5) * 20))),
        wind_speed: Math.round((1 + rand() * 12) * 10) / 10,
        description: condition.description,
        icon: condition.icon,
        precipitation_chance: Math.round(rand() * 100),
      });
    }

    return forecast;
  },

  async getHourlyForecast(city: string): Promise<HourlyForecast[]> {
    const { data, hash } = getCityData(city);
    const rand = seededRandom(hash + 2000);
    const now = new Date();
    const hourly: HourlyForecast[] = [];

    // Start from the current hour
    const startHour = new Date(now);
    startHour.setMinutes(0, 0, 0);

    for (let i = 0; i < 24; i++) {
      const time = new Date(startHour);
      time.setHours(startHour.getHours() + i);

      // Simulate temperature curve (cooler at night, warmer midday)
      const hour = time.getHours();
      const hourFactor = -Math.cos(((hour - 3) / 24) * 2 * Math.PI) * 4;
      const temp = data.baseTemp + hourFactor + (rand() - 0.5) * 3;

      const conditionIdx = Math.floor(rand() * weatherConditions.length);
      const condition = weatherConditions[conditionIdx];

      hourly.push({
        time: time.toISOString(),
        temp: Math.round(temp * 100) / 100,
        feels_like: Math.round((temp + (rand() - 0.5) * 3) * 100) / 100,
        humidity: Math.max(10, Math.min(100, data.humidity + Math.floor((rand() - 0.5) * 15))),
        wind_speed: Math.round((0.5 + rand() * 10) * 10) / 10,
        description: condition.description,
        icon: hour >= 6 && hour < 20 ? condition.icon : condition.icon.replace("d", "n"),
        precipitation_chance: Math.round(rand() * 100),
      });
    }

    return hourly;
  },

  async getAirQuality(city: string): Promise<AirQuality> {
    const { hash } = getCityData(city);
    const rand = seededRandom(hash + 3000);

    const aqi = (Math.floor(rand() * 5) + 1) as 1 | 2 | 3 | 4 | 5;

    // Scale pollutant values relative to AQI
    const scaleFactor = aqi / 3;

    return {
      aqi,
      pm25: Math.round(rand() * 50 * scaleFactor * 10) / 10,
      pm10: Math.round(rand() * 80 * scaleFactor * 10) / 10,
      o3: Math.round(rand() * 120 * scaleFactor * 10) / 10,
      no2: Math.round(rand() * 60 * scaleFactor * 10) / 10,
      so2: Math.round(rand() * 20 * scaleFactor * 10) / 10,
      co: Math.round(rand() * 1000 * scaleFactor * 10) / 10,
      category: getAqiCategory(aqi),
    };
  },

  async searchCities(query: string): Promise<CityResult[]> {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    return cityDatabase.filter((city) => {
      const nameMatch = city.name.toLowerCase().includes(q);
      const countryMatch = city.country.toLowerCase().includes(q);
      const stateMatch = city.state?.toLowerCase().includes(q) ?? false;
      return nameMatch || countryMatch || stateMatch;
    }).slice(0, 10);
  },
};
