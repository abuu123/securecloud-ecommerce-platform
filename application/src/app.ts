
import productRoutes from "./routes/productRoutes.js";
import express from "express";
import { rateLimit } from "express-rate-limit";const app = express();

// Global API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // Maximum 100 requests per IP
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later."
  }
});

app.use(express.json());

// Apply rate limiting to product API routes
app.use("/api", apiLimiter);

app.use("/api/products", productRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    application: "SecureCloud E-Commerce Platform",
    version: "1.0.0",
    message: "Welcome to the e-commerce API",
    documentation: "API documentation coming soon"
  });
});

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    message: "SecureCloud E-Commerce API is running",
    timestamp: new Date().toISOString()
  });
});

export default app;
