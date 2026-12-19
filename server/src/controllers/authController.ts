import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { z } from "zod";
import { pool } from "../config/db";
import { AUTH_COOKIE_NAME, getJwtSecret } from "../middleware/auth";
import { issueCsrfToken } from "../middleware/csrf";
import { AuthUser } from "../middleware/auth";
export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(100),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .max(150),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password is too long."),
  phone: z
    .string()
    .trim()
    .max(25)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

function setAuthCookie(res: Response, user: Pick<AuthUser, "id" | "role">) {
  const token = jwt.sign({ userId: user.id, role: user.role }, getJwtSecret(), {
    expiresIn: "7d",
  });

  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function getCsrfToken(req: Request, res: Response) {
  const csrfToken = issueCsrfToken(req, res);
  res.json({ success: true, csrfToken });
}

export async function register(req: Request, res: Response) {
  const { name, email, password, phone } = req.body as z.infer<
    typeof registerSchema
  >;

  const [existing] = await pool.execute<RowDataPacket[]>(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    [email],
  );

  if (existing.length > 0) {
    res.status(409).json({
      success: false,
      message: "An account with this email already exists.",
    });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);

  // Always force role = 'customer' on public signup
  const [result] = await pool.execute<ResultSetHeader>(
    "INSERT INTO users (name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, ?)",
    [name, email, passwordHash, "customer", phone ?? null],
  );

  const user: AuthUser = {
    id: result.insertId,
    name,
    email,
    role: "customer",
    phone: phone ?? null,
  };

  setAuthCookie(res, user);
  issueCsrfToken(req, res);

  res.status(201).json({
    success: true,
    message: "Account created successfully.",
    data: { user },
  });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body as z.infer<typeof loginSchema>;

  const [rows] = await pool.execute<
    (AuthUser & { password_hash: string } & RowDataPacket)[]
  >(
    "SELECT id, name, email, role, phone, password_hash FROM users WHERE email = ? LIMIT 1",
    [email],
  );

  if (rows.length === 0) {
    res
      .status(401)
      .json({ success: false, message: "Invalid email or password." });
    return;
  }

  const row = rows[0];
  const valid = await bcrypt.compare(password, row.password_hash);

  if (!valid) {
    res
      .status(401)
      .json({ success: false, message: "Invalid email or password." });
    return;
  }

  const user: AuthUser = {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    phone: row.phone,
  };

  setAuthCookie(res, user);
  issueCsrfToken(req, res);

  res.json({
    success: true,
    message: `Welcome back, ${user.name}!`,
    data: { user },
  });
}

export function logout(_req: Request, res: Response) {
  res.clearCookie(AUTH_COOKIE_NAME, { path: "/" });
  res.json({ success: true, message: "Logged out successfully." });
}

export function me(req: Request, res: Response) {
  res.json({ success: true, data: { user: req.user } });
}
