import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import multer from "multer";
import { pool } from "./config/db";
import { verifyCsrf } from "./middleware/csrf";
import { requireAuth, requireRole } from "./middleware/auth";
import authRoutes from "./routes/authRoutes";
import medicineRoutes from "./routes/medicineRoutes";
import symptomRoutes from "./routes/symptomRoutes";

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

// Session 1 Routes: Auth + Public Catalog & Symptoms
app.use("/api/auth", authRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/symptoms", symptomRoutes);

// Role protection verification endpoint
app.get("/api/admin/ping", requireAuth, requireRole("admin"), (req, res) => {
  res.json({ success: true, message: `Hello Pharmacist ${req.user?.name}` });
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
