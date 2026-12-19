import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { RowDataPacket } from "mysql2";
import { pool } from "../config/db";
import { AuthUser, UserRole } from "../../../../client/src/types/auth";

export const AUTH_COOKIE_NAME = "medivault_token";

interface JwtPayload {
  userId: number;
  role: UserRole;
}

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_SECRET must be configured in server/.env");
  }
  return secret;
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (!token) {
    res
      .status(401)
      .json({ success: false, message: "Please log in to continue." });
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as JwtPayload;
    const [rows] = await pool.execute<(AuthUser & RowDataPacket)[]>(
      "SELECT id, name, email, role, phone FROM users WHERE id = ? LIMIT 1",
      [decoded.userId],
    );

    if (rows.length === 0) {
      res.clearCookie(AUTH_COOKIE_NAME, { path: "/" });
      res.status(401).json({
        success: false,
        message: "Session invalid. Please log in again.",
      });
      return;
    }

    req.user = rows[0];
    next();
  } catch {
    res.clearCookie(AUTH_COOKIE_NAME, { path: "/" });
    res.status(401).json({
      success: false,
      message: "Session expired. Please log in again.",
    });
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      res
        .status(401)
        .json({ success: false, message: "Authentication required." });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: "Forbidden: insufficient permissions.",
      });
      return;
    }

    next();
  };
}
