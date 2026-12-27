
import { Request, Response, NextFunction } from "express";
import { RowDataPacket } from "mysql2";
import { pool } from "../config/database.js";
import { verifyToken } from "../config/jwt.js";

interface AuthenticatedUser extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  role: "customer" | "admin";
}

export interface AuthRequest extends Request {
  user?: {
    id: number;
    name: string;
    email: string;
    role: "customer" | "admin";
  };
}

export async function authenticateToken(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token required"
      });
    }

    const token = authHeader.slice(7);

    const payload = await verifyToken(token);

    if (!payload.sub || !/^\d+$/.test(payload.sub)) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token"
      });
    }

    const [rows] = await pool.execute<AuthenticatedUser[]>(
      `SELECT id, name, email, role
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [Number(payload.sub)]
    );

    const user = rows[0];

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token"
      });
    }

    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token"
    });
  }
}

export function requireRole(role: "customer" | "admin") {
  return (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource"
      });
    }

    next();
  };
}
