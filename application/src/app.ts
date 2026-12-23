import productRoutes from "./routes/productRoutes.js";
import express from "express";

const app = express();

app.use(express.json());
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