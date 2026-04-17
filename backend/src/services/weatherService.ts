import { config } from "../config/index.js";
import { mockWeatherService } from "./mockWeatherService.js";
import { createWeatherApiService } from "./weatherApiService.js";
import type { WeatherServiceInterface } from "./types.js";

export function getWeatherService(): WeatherServiceInterface {
  if (config.useMockData || !config.openWeatherApiKey) {
    return mockWeatherService;
  }
  return createWeatherApiService(config.openWeatherApiKey);
}
