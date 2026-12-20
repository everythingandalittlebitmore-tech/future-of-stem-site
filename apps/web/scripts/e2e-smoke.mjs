import { spawn } from "node:child_process";
import http from "node:http";
import { chromium } from "@playwright/test";

const port = process.env.PORT ?? "3000";
const baseURL = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1", "--port", port], { cwd: process.cwd(), stdio: ["ignore", "pipe", "pipe"] });

function waitForServer() {
  const deadline = Date.now() + 45_000;
  return new Promise((resolve, reject) => {
    const tick = () => {
      const request = http.get(`${baseURL}/tools`, (response) => { response.resume(); if (response.statusCode === 200) resolve(); else retry(); });
      request.on("error", retry);
      request.setTimeout(2500, () => { request.destroy(); retry(); });
      function retry() { if (Date.now() > deadline) reject(new Error("Dev server did not become ready")); else setTimeout(tick, 500); }
    };
    tick();
  });
}

async function runSmoke() {
  await waitForServer();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    await page.goto(`${baseURL}/tools`);
    await page.getByRole("heading", { name: "Build your semester once." }).waitFor();
    await page.getByRole("link", { name: /Build My Semester/i }).click();
    await page.getByRole("heading", { name: "Semester Command Center" }).waitFor();
    await page.getByRole("button", { name: "Choose files" }).waitFor();
    const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
    await mobile.goto(`${baseURL}/tools/semester-command-center`);
    await mobile.getByRole("heading", { name: "Semester Command Center" }).waitFor();
    await mobile.getByRole("button", { name: "Choose files" }).waitFor();
    await mobile.close();
  } finally { await browser.close(); }
}

try { await runSmoke(); console.log("Semester Command Center smoke passed"); } finally { server.kill("SIGTERM"); }