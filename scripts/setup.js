const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const ROOT_DIR = path.resolve(__dirname, "..");
const SERVER_DIR = path.join(ROOT_DIR, "server");
const CLIENT_DIR = path.join(ROOT_DIR, "client");
const DB_DIR = path.join(ROOT_DIR, "database");
const ENV_EXAMPLE_PATH = path.join(SERVER_DIR, ".env.example");
const ENV_PATH = path.join(SERVER_DIR, ".env");

const RESET_DB = process.argv.includes("--reset-db");
const TOTAL_STEPS = 4;

function step(number, message) {
  console.log(`\n[${number}/${TOTAL_STEPS}] ${message}`);
}

function runCommand(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    shell: true,
  });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function parseEnvFile(filePath) {
  const env = {};
  if (!fs.existsSync(filePath)) return env;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
  return env;
}

function ensureEnvFile() {
  if (fs.existsSync(ENV_PATH)) {
    console.log("server/.env already exists — keeping your existing values.");
    return parseEnvFile(ENV_PATH);
  }

  if (!fs.existsSync(ENV_EXAMPLE_PATH)) {
    throw new Error("Missing server/.env.example template.");
  }

  let template = fs.readFileSync(ENV_EXAMPLE_PATH, "utf8");
  const generatedSecret = crypto.randomBytes(32).toString("hex");
  template = template.replace(
    /^JWT_SECRET=.*$/m,
    `JWT_SECRET=${generatedSecret}`,
  );
  fs.writeFileSync(ENV_PATH, template, "utf8");
  console.log("Created server/.env with a generated secure JWT_SECRET.");
  return parseEnvFile(ENV_PATH);
}

async function setupDatabase(env) {
  const host = env.DB_HOST || "127.0.0.1";
  const port = Number(env.DB_PORT || 3306);
  const user = env.DB_USER || "root";
  const password = env.DB_PASSWORD || "";
  const dbName = env.DB_NAME || "medivault";

  if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
    throw new Error(
      `Invalid DB_NAME "${dbName}". Use letters, numbers, and underscores only.`,
    );
  }

  const mysql = require(path.join(SERVER_DIR, "node_modules", "mysql2", "promise"));

  let connection;
  try {
    connection = await mysql.createConnection({
      host,
      port,
      user,
      password,
      multipleStatements: true,
    });
  } catch (err) {
    console.error("\nCould not connect to MySQL.");
    console.error(`  Host: ${host}:${port}  User: ${user}`);
    console.error(`  Reason: ${err.message || err.code}`);
    console.error(
      "\nMake sure XAMPP MySQL is running, verify DB_* values in server/.env, and re-run: npm run setup",
    );
    process.exit(1);
  }

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
    await connection.query(`USE \`${dbName}\``);

    let needsSchema = RESET_DB;
    if (!needsSchema) {
      const [tables] = await connection.query("SHOW TABLES LIKE 'medicines'");
      needsSchema = !Array.isArray(tables) || tables.length === 0;
    }

    if (needsSchema) {
      const schemaSql = fs.readFileSync(path.join(DB_DIR, "schema.sql"), "utf8");
      const seedSql = fs.readFileSync(path.join(DB_DIR, "seed.sql"), "utf8");
      console.log(
        RESET_DB
          ? `Resetting database "${dbName}" from schema.sql and seed.sql...`
          : `Initializing database "${dbName}" from schema.sql and seed.sql...`,
      );
      await connection.query(schemaSql);
      await connection.query(seedSql);
      console.log("Schema and sample data imported.");
    } else {
      console.log(
        `Database "${dbName}" already initialized — skipping schema/seed (use "npm run setup:reset-db" to reset).`,
      );
    }
  } finally {
    await connection.end();
  }
}

async function main() {
  const majorNode = Number(process.versions.node.split(".")[0]);
  if (majorNode < 20) {
    console.error(
      `Node.js v20+ is recommended (detected v${process.versions.node}).`,
    );
  }

  console.log("=== MediVault One-Command Environment Setup ===");

  step(1, "Installing dependencies (root, server, client)...");
  console.log("\n-> Root dependencies");
  runCommand("npm", ["install"], ROOT_DIR);
  console.log("\n-> Server dependencies");
  runCommand("npm", ["install"], SERVER_DIR);
  console.log("\n-> Client dependencies");
  runCommand("npm", ["install"], CLIENT_DIR);

  step(2, "Configuring server/.env...");
  const env = ensureEnvFile();

  step(3, "Setting up MySQL database and catalog seed...");
  await setupDatabase(env);

  step(4, "Seeding demo user accounts (idempotent)...");
  runCommand("npm", ["run", "seed:users"], SERVER_DIR);

  console.log("\n=== Setup Complete! ===");
  console.log("Run the project anytime from the root folder with:");
  console.log("  npm start");
  console.log("\nDemo accounts:");
  console.log("  Pharmacist (Admin): admin@medivault.local / Admin123!");
  console.log("  Customer (Student): student@medivault.local / Student123!");

  if (
    !env.CLOUDINARY_URL ||
    env.CLOUDINARY_URL.includes("YOUR_API_KEY") ||
    env.CLOUDINARY_URL.includes("YOUR_CLOUD_NAME")
  ) {
    console.log(
      "\nNote: Set your real CLOUDINARY_URL in server/.env to enable prescription and medicine image uploads.",
    );
  }
}

main().catch((err) => {
  console.error("\nSetup failed:", err.message || err);
  process.exit(1);
});
