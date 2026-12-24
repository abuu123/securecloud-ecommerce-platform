import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("SecureCloud E-Commerce API", () => {
  it("should return a healthy status", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("healthy");
  });

  it("should return the application welcome message", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.body.application).toBe(
      "SecureCloud E-Commerce Platform"
    );
  });
});