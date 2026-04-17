import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { config } from "./config/index.js";
import weatherRoutes from "./routes/weatherRoutes.js";
import { errorHandler } from "./middleware/index.js";

const app = express();

// Security & parsing middleware
app.use(helmet());
app.use(
  cors({
    origin: "http://localhost",
    methods: ["GET"],
  })
);
app.use(express.json());

// Rate limiting: 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
});
app.use(limiter);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    mockMode: config.useMockData,
  });
});

// Weather routes
app.use("/api/weather", weatherRoutes);

// Global error handler (must be last)
app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`⛅ Weather Dashboard API running on port ${config.port}`);
  console.log(`   Mode: ${config.useMockData ? "Mock Data" : "Live API"}`);
  console.log(`   Health: http://localhost:${config.port}/api/health`);
});

export default app;
