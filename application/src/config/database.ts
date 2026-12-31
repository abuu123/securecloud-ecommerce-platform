
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { createPool } from "mysql2/promise";
import {
  SecretsManagerClient,
  GetSecretValueCommand,
} from "@aws-sdk/client-secrets-manager";

const requiredEnv = (name: string): string => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
};

interface DatabaseCredentials {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
}

const loadDatabaseCredentials = async (): Promise<DatabaseCredentials> => {
  const secretArn = process.env.DB_SECRET_ARN;

  // AWS environment: retrieve credentials from Secrets Manager.
  if (secretArn) {
    const client = new SecretsManagerClient({
      region: requiredEnv("AWS_REGION"),
    });

    const result = await client.send(
      new GetSecretValueCommand({ SecretId: secretArn })
    );

    if (!result.SecretString) {
      throw new Error("Database secret has no readable value.");
    }

    const secret = JSON.parse(result.SecretString) as Partial<DatabaseCredentials>;

    if (
      !secret.host ||
      !secret.username ||
      !secret.password ||
      !secret.database
    ) {
      throw new Error("Database secret is missing required fields.");
    }

    return {
      host: secret.host,
      port: Number(secret.port || 3306),
      username: secret.username,
      password: secret.password,
      database: secret.database,
    };
  }

  // Local development: continue using environment variables.
  return {
    host: requiredEnv("DB_HOST"),
    port: Number(process.env.DB_PORT || 3306),
    username: requiredEnv("DB_USER"),
    password: requiredEnv("DB_PASSWORD"),
    database: requiredEnv("DB_NAME"),
  };
};

const credentials = await loadDatabaseCredentials();

const caPath = process.env.DB_CA_PATH
  ? path.resolve(process.env.DB_CA_PATH)
  : path.resolve(import.meta.dirname, "../../certs/mysql-ca.pem");

export const pool = createPool({
  host: credentials.host,
  port: credentials.port,
  user: credentials.username,
  password: credentials.password,
  database: credentials.database,

    ...(process.env.DB_SSL === "false"
    ? {}
    : {
        ssl: {
          ca: fs.readFileSync(caPath),
          rejectUnauthorized: true,
        },
      }),

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
