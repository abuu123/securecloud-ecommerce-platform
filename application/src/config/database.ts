
import "dotenv/config";
import { createPool } from "mysql2/promise";

// Read database settings from the .env file
const requiredEnv = (name: string): string => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
};

// Create a reusable MySQL connection pool
export const pool = createPool({
  host: requiredEnv("DB_HOST"),
  port: Number(process.env.DB_PORT || 3306),
  user: requiredEnv("DB_USER"),
  password: requiredEnv("DB_PASSWORD"),
  database: requiredEnv("DB_NAME"),

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});
