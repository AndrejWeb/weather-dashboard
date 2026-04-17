import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "4000", 10),
  openWeatherApiKey: process.env.OPENWEATHER_API_KEY || "",
  useMockData: (process.env.USE_MOCK_DATA || "true").toLowerCase() === "true",
} as const;
