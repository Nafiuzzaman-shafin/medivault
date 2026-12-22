const fs = require("fs");
const http = require("http");
const path = require("path");

function getServerPort() {
  if (process.env.PORT) return Number(process.env.PORT);
  try {
    const envPath = path.join(__dirname, "..", "server", ".env");
    const content = fs.readFileSync(envPath, "utf8");
    const match = content.match(/^PORT\s*=\s*(\d+)/m);
    if (match) return Number(match[1]);
  } catch {
    // Fallback to default port if server/.env is absent
  }
  return 5000;
}

const PORT = getServerPort();
const HEALTH_URL = `http://127.0.0.1:${PORT}/api/health`;
const TIMEOUT_MS = 60_000;
const INTERVAL_MS = 500;
const startTime = Date.now();

function check() {
  const req = http.get(HEALTH_URL, (res) => {
    res.resume();
    if (res.statusCode === 200) {
      console.log(`Backend is ready at http://localhost:${PORT} — starting frontend...`);
      process.exit(0);
      return;
    }
    retry();
  });

  req.on("error", retry);
  req.setTimeout(1500, () => {
    req.destroy();
    retry();
  });
}

function retry() {
  if (Date.now() - startTime >= TIMEOUT_MS) {
    console.error(
      `Timed out waiting for backend at ${HEALTH_URL}. Make sure XAMPP MySQL is running and the server started without errors.`,
    );
    process.exit(1);
    return;
  }
  setTimeout(check, INTERVAL_MS);
}

console.log(`Waiting for backend at http://localhost:${PORT}...`);
check();
