/* eslint-disable @typescript-eslint/no-require-imports -- Keep the existing CommonJS desktop entry point. */
const axios = require("axios");
const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

const apiUrl = process.env.TRACKER_API_URL || "http://localhost:3000/api/status";
const secret = process.env.STATUS_API_SECRET;
const idleThresholdSeconds = 60;

if (!secret?.trim()) {
  console.error("Status tracker cannot start without authentication configuration.");
  process.exit(1);
}

let idle;
try {
  idle = require("desktop-idle");
} catch {
  console.error("Status tracker cannot load the optional desktop-idle module.");
  process.exit(1);
}

async function updateStatus() {
  try {
    const idleTime = idle.getIdleTime();
    const status = idleTime < idleThresholdSeconds ? "online" : "offline";
    await axios.post(apiUrl, { status, secret }, {
      timeout: 10_000,
      maxRedirects: 0,
    });
    console.log(`Status tracker reported ${status}.`);
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    if (Number.isInteger(status)) {
      console.error(`Status tracker update failed (HTTP ${status}).`);
    } else {
      console.error("Status tracker update failed.");
    }
  }
}

console.log("Status tracker started.");
void updateStatus();
setInterval(updateStatus, 30_000);
