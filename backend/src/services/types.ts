export interface CurrentWeather {
  city: string;
  country: string;
  lat: number;
  lon: number;
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  humidity: number;
  pressure: number;
  wind_speed: number;
  wind_deg: number;
  visibility: number;
  uv_index: number;
  description: string;
  icon: string;
  clouds: number;
  sunrise: number;
  sunset: number;
  dt: number;
}

export interface DailyForecast {
  date: string;
  temp_min: number;
  temp_max: number;
  humidity: number;
  wind_speed: number;
  description: string;
  icon: string;
  precipitation_chance: number;
}

export interface HourlyForecast {
  time: string;
  temp: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  description: string;
  icon: string;
  precipitation_chance: number;
}

export interface AirQuality {
  aqi: number;
  pm25: number;
  pm10: number;
  o3: number;
  no2: number;
  so2: number;
  co: number;
  category: string;
}

export interface CityResult {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
}

export interface WeatherServiceInterface {
  getCurrentWeather(city: string): Promise<CurrentWeather>;
  getForecast(city: string): Promise<DailyForecast[]>;
  getHourlyForecast(city: string): Promise<HourlyForecast[]>;
  getAirQuality(city: string): Promise<AirQuality>;
  searchCities(query: string): Promise<CityResult[]>;
}
