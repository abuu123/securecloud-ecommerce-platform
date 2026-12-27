import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { createPool } from "mysql2/promise";

const requiredEnv = (name: string): string => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
};

const caPath = path.resolve(import.meta.dirname, "../../certs/mysql-ca.pem");

export const pool = createPool({
  host: requiredEnv("DB_HOST"),
  port: Number(process.env.DB_PORT || 3306),
  user: requiredEnv("DB_USER"),
  password: requiredEnv("DB_PASSWORD"),
  database: requiredEnv("DB_NAME"),

  ssl: {
    ca: fs.readFileSync(caPath),
    rejectUnauthorized: true
  },

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});