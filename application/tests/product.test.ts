
import { productSchema } from "../src/schemas/productSchema";
import { describe, it, expect, beforeAll } from "vitest";
import { generateToken } from "../src/config/jwt.js";
import request from "supertest";
import app from "../src/app.js";

describe("SecureCloud E-Commerce API", () => {
  let adminToken: string;
  let customerToken: string;

  beforeAll(async () => {
    adminToken = await generateToken(2);
    customerToken = await generateToken(3);
  });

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

  it("should complete the product CRUD lifecycle", async () => {
    const createResponse = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Test Security Mouse",
        description: "Temporary product for API testing",
        price: 29.99,
        category: "Testing",
        inStock: true
      });

    expect(createResponse.status).toBe(201);

    const productId = createResponse.body.data.id;
    expect(productId).toBeDefined();

    try {
      const getResponse = await request(app)
        .get(`/api/products/${productId}`);

      expect(getResponse.status).toBe(200);
      expect(getResponse.body.data.name).toBe("Test Security Mouse");

      const updateResponse = await request(app)
        .put(`/api/products/${productId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          name: "Updated Test Mouse",
          description: "Updated temporary test product",
          price: 34.99,
          category: "Testing",
          inStock: true
        });

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.data.name).toBe("Updated Test Mouse");
    } finally {
      await request(app)
        .delete(`/api/products/${productId}`)
        .set("Authorization", `Bearer ${adminToken}`);
    }
  });

  it("should reject invalid product data", async () => {
    const response = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "A",
        description: "Bad",
        price: -10,
        category: "X",
        inStock: "yes"
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should block customers from creating products", async () => {
    const response = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        name: "Unauthorized Customer Product",
        description: "Customer should not create products",
        price: 19.99,
        category: "Testing",
        inStock: true
      });

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });

  it("should block customers from updating products", async () => {
    const response = await request(app)
      .put("/api/products/25")
      .set("Authorization", `Bearer ${customerToken}`)
      .send({
        name: "Unauthorized Customer Update",
        description: "Customer should not update products",
        price: 39.99,
        category: "Testing",
        inStock: true
      });

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });

  it("should block product creation without authentication", async () => {
    const response = await request(app)
      .post("/api/products")
      .send({
        name: "Unauthenticated Product",
        description: "Request without a token",
        price: 19.99,
        category: "Testing",
        inStock: true
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it("should reject prices above 1,000,000", () => {
    const result = productSchema.safeParse({
      name: "Test Product",
      description: "A valid product description",
      price: 1000001,
      category: "Electronics",
      inStock: true
    });

    expect(result.success).toBe(false);
  });

  it("should reject unexpected product fields", async () => {
    const response = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Security Test Product",
        description: "Testing unexpected fields",
        price: 19.99,
        category: "Testing",
        inStock: true,
        admin: true
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should reject invalid product IDs", async () => {
    const response = await request(app)
      .get("/api/products/abc");

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should safely handle SQL injection attempts in product IDs", async () => {
    const response = await request(app)
      .get("/api/products/1 OR 1=1");

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should return 404 for a product that does not exist", async () => {
    const response = await request(app)
      .get("/api/products/999999");

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

  it("should enforce API rate limits", async () => {
    const responses = await Promise.all(
      Array.from({ length: 105 }, () =>
        request(app).get("/api/products")
      )
    );

    const rateLimitedResponses = responses.filter(
      (response) => response.status === 429
    );

    expect(rateLimitedResponses.length).toBeGreaterThan(0);
  });

  it("should include protective HTTP security headers", async () => {
    const response = await request(app).get("/health");

    expect(response.headers["x-content-type-options"]).toBe("nosniff");
    expect(response.headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(response.headers["content-security-policy"]).toBeDefined();
  });

  it("should block unapproved cross-origin requests", async () => {
    const response = await request(app)
      .get("/health")
      .set("Origin", "https://untrusted-example.com");

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
