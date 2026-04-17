# 🌦️ Weather Dashboard

An interactive weather dashboard displaying current conditions, 7-day forecasts, hourly temperature charts, air quality index, and city search. Features a modern dark-themed UI with responsive design and data visualization. Works out-of-the-box with built-in mock data - no API key required.

## 🛠️ Technologies

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-22B5BF?style=for-the-badge&logo=recharts&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white)

--
![](screenshots/01.png)
![](screenshots/02.png)
--

## ✨ Features

- **Current Weather** - Temperature, feels-like, humidity, wind speed & direction, pressure, visibility, UV index, cloud cover
- **7-Day Forecast** - Daily high/low temperatures, precipitation chance, weather conditions
- **Hourly Chart** - 24-hour temperature curve with precipitation overlay (Recharts)
- **Temperature Range Chart** - 7-day min/max temperature visualization
- **Air Quality Index** - AQI rating with individual pollutant values (PM2.5, PM10, O3, NO2, SO2, CO)
- **City Search** - Autocomplete search across 70+ cities worldwide
- **Unit Toggle** - Switch between °C and °F (persisted in localStorage)
- **Mock Data Mode** - Fully functional demo without any external API key
- **Real API Support** - Optional OpenWeatherMap API integration
- **Dark Theme** - Modern dark UI with responsive design
- **Sunrise/Sunset** - Displayed for the current location

## 📋 Prerequisites

- **Docker** and **Docker Compose** installed on your machine
- **Node.js 20+** (only needed for local development without Docker)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd weather-dashboard
```

### 2. Start with Docker

```bash
docker compose up -d --build
```

This starts 2 services:

| Service  | URL                      | Description                  |
| -------- | ------------------------ | ---------------------------- |
| Frontend | http://localhost:3010     | React SPA (Nginx)            |
| Backend  | (internal only)          | Express weather API           |

> The backend is only accessible through the frontend Nginx proxy at `/api/*`. It is not exposed to the host directly.

### 3. Open the App

Navigate to **http://localhost:3010** - the dashboard loads immediately with London weather data.

### 4. (Optional) Use Real API

To use real weather data from OpenWeatherMap:

1. Get a free API key at [openweathermap.org](https://openweathermap.org/api)
2. Create a `.env` file in the project root:
   ```
   OPENWEATHER_API_KEY=your_api_key_here
   USE_MOCK_DATA=false
   ```
3. Restart: `docker compose up -d --build`

## 🏗️ Architecture

```
weather-dashboard/
├── backend/                     # Express 5 + TypeScript API
│   ├── src/
│   │   ├── config/              # Environment configuration
│   │   ├── controllers/         # Request handlers
│   │   ├── middleware/          # Error handling
│   │   ├── routes/             # API route definitions
│   │   ├── services/           # Weather data services
│   │   │   ├── types.ts        # Shared interfaces
│   │   │   ├── mockWeatherService.ts   # Mock data (70+ cities)
│   │   │   ├── weatherApiService.ts    # OpenWeatherMap proxy
│   │   │   └── weatherService.ts       # Service factory
│   │   └── index.ts            # App entry point
│   └── Dockerfile              # Multi-stage Node.js build
├── frontend/                    # React 18 + Vite SPA
│   ├── src/
│   │   ├── api/                # Axios client
│   │   ├── components/
│   │   │   ├── layout/         # Header (search + unit toggle), Layout
│   │   │   ├── weather/        # CurrentWeatherCard, ForecastCard,
│   │   │   │                   # HourlyChart, TemperatureChart,
│   │   │   │                   # AirQualityCard, WeatherDetails
│   │   │   └── ui/             # LoadingSpinner, SearchInput
│   │   ├── hooks/              # React Query hooks
│   │   ├── pages/              # DashboardPage
│   │   ├── router/             # React Router config
│   │   ├── types/              # TypeScript interfaces
│   │   └── utils/              # Temp conversion, weather icons, AQI helpers
│   ├── nginx.conf              # Nginx config with API proxy
│   └── Dockerfile              # Multi-stage build (Vite → Nginx)
├── docker-compose.yml          # 2-service orchestration
├── LICENSE                     # MIT + Attribution
└── README.md
```

## 📡 API Endpoints

| Method | Endpoint                        | Description                    |
| ------ | ------------------------------- | ------------------------------ |
| GET    | `/api/health`                   | Health check                   |
| GET    | `/api/weather/current?city=`    | Current weather conditions     |
| GET    | `/api/weather/forecast?city=`   | 7-day daily forecast           |
| GET    | `/api/weather/hourly?city=`     | 24-hour hourly forecast        |
| GET    | `/api/weather/air-quality?city=`| Air quality index & pollutants |
| GET    | `/api/weather/search?q=`        | City search (autocomplete)     |

## 🛑 Stopping the Application

```bash
docker compose down
```

## 🔒 Security

- **CORS** — Restricted to `http://localhost`; cross-origin requests from other domains are blocked
- **Helmet** — Adds security headers (CSP, HSTS, X-Content-Type-Options) on the API layer
- **Nginx Security Headers** — X-Frame-Options DENY, X-Content-Type-Options nosniff, CSP, Referrer-Policy on the frontend
- **Server Version Hidden** — Nginx `server_tokens off` hides the exact version
- **Rate Limiting** — 100 requests per 15 minutes per IP address
- **Input Validation** — Query parameters are length-limited (100 chars) and HTML tags are stripped
- **Backend Not Exposed** — The API container is only accessible through the Nginx reverse proxy, not directly from the host
- **No Secrets in Code** — API keys are loaded from environment variables; `.gitignore` excludes `.env` files

## 📝 License

MIT License with Attribution Clause

Copyright (c) 2026

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

1. The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

2. **Attribution Clause for Commercial Use**: If this software, or any derivative work based on it, is used for commercial purposes, the following conditions must be met:
   - A visible link to [https://aaweb.tech](https://aaweb.tech) must be included in the product, website, or application (e.g., in the footer, about page, or credits section).
   - The link must be accompanied by the text: **"Built upon an original idea and codebase from [aaweb.tech](https://aaweb.tech)"** or similar attribution that clearly credits the original source.
   - This attribution is greatly appreciated and helps support the continued development of open-source projects.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
