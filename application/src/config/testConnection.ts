
import { pool } from "./database.js";

async function testConnection() {
  try {
    const connection = await pool.getConnection();

    console.log("SUCCESS: Connected to MySQL database!");

    const [rows] = await connection.query("SELECT DATABASE() AS databaseName");

    console.log(rows);

    connection.release();
  } catch (error) {
    console.error("Database connection failed:", error);
  } finally {
    await pool.end();
  }
}

testConnection();
