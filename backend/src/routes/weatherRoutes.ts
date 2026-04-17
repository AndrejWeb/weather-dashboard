import { Router } from "express";
import {
  getCurrentWeather,
  getForecast,
  getHourlyForecast,
  getAirQuality,
  searchCities,
} from "../controllers/weatherController.js";

const router = Router();

router.get("/current", getCurrentWeather);
router.get("/forecast", getForecast);
router.get("/hourly", getHourlyForecast);
router.get("/air-quality", getAirQuality);
router.get("/search", searchCities);

export default router;
