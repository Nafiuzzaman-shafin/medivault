import "dotenv/config";
import bcrypt from "bcryptjs";
import { pool } from "./config/db";

async function seedUsers() {
  const adminHash = await bcrypt.hash("Admin123!", 10);
  const customerHash = await bcrypt.hash("Student123!", 10);

  await pool.execute(
    `INSERT INTO users (name, email, password_hash, role, phone)
     VALUES (?, ?, ?, 'admin', ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = 'admin'`,
    [
      "Dr. Rahman (Pharmacist)",
      "admin@medivault.local",
      adminHash,
      "01700000001",
    ],
  );

  await pool.execute(
    `INSERT INTO users (name, email, password_hash, role, phone)
     VALUES (?, ?, ?, 'customer', ?)
     ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash), role = 'customer'`,
    ["Test Student", "student@medivault.local", customerHash, "01700000002"],
  );

  console.log("Seeded demo accounts:");
  console.log("  Admin:    admin@medivault.local / Admin123!");
  console.log("  Customer: student@medivault.local / Student123!");
  await pool.end();
}

seedUsers().catch((err) => {
  console.error("User seeding failed:", err);
  process.exit(1);
});
