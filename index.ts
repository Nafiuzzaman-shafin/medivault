import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import multer from "multer";
import { pool } from "./server/src/config/db";
import { verifyCsrf } from "./server/src/middleware/csrf";
import { requireAuth, requireRole } from "./server/src/middleware/auth";
import authRoutes from "./server/src/routes/authRoutes";

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// Health check
app.get("/api/health", async (_req, res) => {
  await pool.query("SELECT 1");
  res.json({ success: true, message: "MediVault API and MySQL are healthy." });
});

// Enforce CSRF on all state-changing /api requests
app.use("/api", verifyCsrf);

// Routes
app.use("/api/auth", authRoutes);

// Temporary test endpoint to verify direct admin role protection
app.get("/api/admin/ping", requireAuth, requireRole("admin"), (req, res) => {
  const user = (req as Request & { user?: { name?: string } }).user;
  res.json({ success: true, message: `Hello Pharmacist ${user?.name}` });
});

// 404 for unknown API routes
app.use("/api", (_req, res) => {
  res.status(404).json({ success: false, message: "API route not found." });
});

// Global Error Handler (Express 5 forwards async errors here automatically)
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image must be smaller than 5 MB."
        : err.message;
    res.status(400).json({ success: false, message });
    return;
  }

  if (err.message === "Only JPG, PNG, and WebP images are allowed.") {
    res.status(400).json({ success: false, message: err.message });
    return;
  }

  console.error("[Server Error]", err);
  res.status(500).json({
    success: false,
    message: "Something went wrong on the server. Please try again.",
  });
});

async function start() {
  try {
    await pool.query("SELECT 1");
    console.log("MySQL connected successfully.");
    app.listen(PORT, () => {
      console.log(`MediVault server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to connect to MySQL. Is XAMPP MySQL running?", err);
    process.exit(1);
  }
}

start();
