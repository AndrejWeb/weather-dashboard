import type { Request, Response, NextFunction } from "express";
import { getWeatherService } from "../services/weatherService.js";

const weatherService = getWeatherService();
const MAX_QUERY_LENGTH = 100;

function getMissingParamResponse(paramName: string) {
  return { error: `Missing required query parameter: ${paramName}` };
}

function sanitizeQuery(value: string): string {
  return value.slice(0, MAX_QUERY_LENGTH).replace(/<[^>]*>/g, "").trim();
}

export async function getCurrentWeather(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawCity = req.query.city as string | undefined;
    if (!rawCity) {
      res.status(400).json(getMissingParamResponse("city"));
      return;
    }
    const city = sanitizeQuery(rawCity);
    if (!city) {
      res.status(400).json({ error: "Invalid city name" });
      return;
    }
    const data = await weatherService.getCurrentWeather(city);
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getForecast(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawCity = req.query.city as string | undefined;
    if (!rawCity) {
      res.status(400).json(getMissingParamResponse("city"));
      return;
    }
    const city = sanitizeQuery(rawCity);
    if (!city) {
      res.status(400).json({ error: "Invalid city name" });
      return;
    }
    const data = await weatherService.getForecast(city);
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getHourlyForecast(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawCity = req.query.city as string | undefined;
    if (!rawCity) {
      res.status(400).json(getMissingParamResponse("city"));
      return;
    }
    const city = sanitizeQuery(rawCity);
    if (!city) {
      res.status(400).json({ error: "Invalid city name" });
      return;
    }
    const data = await weatherService.getHourlyForecast(city);
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

export async function getAirQuality(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawCity = req.query.city as string | undefined;
    if (!rawCity) {
      res.status(400).json(getMissingParamResponse("city"));
      return;
    }
    const city = sanitizeQuery(rawCity);
    if (!city) {
      res.status(400).json({ error: "Invalid city name" });
      return;
    }
    const data = await weatherService.getAirQuality(city);
    res.json({ data });
  } catch (err) {
    next(err);
  }
}

export async function searchCities(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawQuery = req.query.q as string | undefined;
    if (!rawQuery) {
      res.status(400).json(getMissingParamResponse("q"));
      return;
    }
    const query = sanitizeQuery(rawQuery);
    if (!query) {
      res.status(400).json({ error: "Invalid search query" });
      return;
    }
    const data = await weatherService.searchCities(query);
    res.json({ data });
  } catch (err) {
    next(err);
  }
}
