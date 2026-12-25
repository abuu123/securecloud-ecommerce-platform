
import express from "express";
import helmet from "helmet";
import cors from "cors";
import { rateLimit } from "express-rate-limit";
import productRoutes from "./routes/productRoutes.js";

const app = express();

// Apply HTTP security headers
app.use(helmet());
// Restrict cross-origin requests to approved frontend origins
app.use(cors({
  origin: process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(",").map(origin => origin.trim())
    : [],
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: false
}));

// Global API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later."
  }
});

// Parse JSON request bodies
app.use(express.json());

// Apply rate limiting to API routes
app.use("/api", apiLimiter);

// Product API routes
app.use("/api/products", productRoutes);

// Welcome endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    application: "SecureCloud E-Commerce Platform",
    version: "1.0.0",
    message: "Welcome to the e-commerce API",
    documentation: "API documentation coming soon"
  });
});

// Health endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    message: "SecureCloud E-Commerce API is running",
    timestamp: new Date().toISOString()
  });
});

export default app;
