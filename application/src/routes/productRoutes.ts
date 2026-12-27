
import { Router, Request, Response } from "express";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../config/database.js";
import { productSchema } from "../schemas/productSchema.js";
import {
  authenticateToken,
  requireRole
} from "../middleware/authMiddleware.js";
const router = Router();

// Define the structure returned by MySQL
interface ProductRow extends RowDataPacket {
  id: number;
  name: string;
  description: string;
  price: string;
  category: string;
  in_stock: number;
}

// Convert MySQL rows into the API product format
const formatProduct = (row: ProductRow) => ({
  id: row.id,
  name: row.name,
  description: row.description,
  price: Number(row.price),
  category: row.category,
  inStock: Boolean(row.in_stock)
});

// GET all products
router.get("/", async (req: Request, res: Response): Promise<void> => {
  try {
    const [rows] = await pool.query<ProductRow[]>(
      "SELECT id, name, description, price, category, in_stock FROM products ORDER BY id"
    );

    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows.map(formatProduct)
    });
  } catch (error) {
    console.error("Error retrieving products:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve products"
    });
  }
});

// GET one product by ID
router.get("/:id", async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({
      success: false,
      message: "Invalid product ID"
    });
    return;
  }

  try {
    const [rows] = await pool.execute<ProductRow[]>(
      "SELECT id, name, description, price, category, in_stock FROM products WHERE id = ?",
      [id]
    );

    if (rows.length === 0) {
      res.status(404).json({
        success: false,
        message: "Product not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: formatProduct(rows[0])
    });
  } catch (error) {
    console.error("Error retrieving product:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve product"
    });
  }
});

// POST create a product
router.post(
  "/",
  authenticateToken,
  requireRole("admin"),
  async (req: Request, res: Response): Promise<void> => {

 const validation = productSchema.safeParse(req.body);

if (!validation.success) {
  res.status(400).json({
    success: false,
    message: "Invalid product data",
    errors: validation.error.issues.map(issue => ({
      field: issue.path.join("."),
      message: issue.message
    }))
  });
  return;
}

  try {
    const { name, description, price, category, inStock } = validation.data;

    const [result] = await pool.execute<ResultSetHeader>(
      `INSERT INTO products
       (name, description, price, category, in_stock)
       VALUES (?, ?, ?, ?, ?)`,
      [name, description, price, category, inStock]
    );

    const [rows] = await pool.execute<ProductRow[]>(
      "SELECT id, name, description, price, category, in_stock FROM products WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: formatProduct(rows[0])
    });
  } catch (error) {
    console.error("Error creating product:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create product"
    });
  }
});
 
// PUT update an existing product
router.put(
  "/:id",
  authenticateToken,
  requireRole("admin"),
  async (req: Request, res: Response): Promise<void> => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
      return;
    }

  const validation = productSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid product data",
      errors: validation.error.issues.map(issue => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    });
    return;
  }

  try {
    const { name, description, price, category, inStock } = validation.data;

    const [result] = await pool.execute<ResultSetHeader>(
      `UPDATE products
       SET name = ?, description = ?, price = ?, category = ?, in_stock = ?
       WHERE id = ?`,
      [name, description, price, category, inStock, id]
    );

    if (result.affectedRows === 0) {
      res.status(404).json({
        success: false,
        message: "Product not found"
      });
      return;
    }

    const [rows] = await pool.execute<ProductRow[]>(
      "SELECT id, name, description, price, category, in_stock FROM products WHERE id = ?",
      [id]
    );

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: formatProduct(rows[0])
    });
  } catch (error) {
    console.error("Error updating product:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update product"
    });
  }
});


// DELETE an existing product
router.delete(
  "/:id",
  authenticateToken,
  requireRole("admin"),
  async (req: Request, res: Response): Promise<void> => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
      return;
    }
  try {
    const [result] = await pool.execute<ResultSetHeader>(
      "DELETE FROM products WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      res.status(404).json({
        success: false,
        message: "Product not found"
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting product:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete product"
    });
  }
});


export default router;
