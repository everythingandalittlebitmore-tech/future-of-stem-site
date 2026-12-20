import { spawn, spawnSync } from "node:child_process";
import http from "node:http";
import net from "node:net";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as delay } from "node:timers/promises";

const scriptPath = fileURLToPath(import.meta.url);
const cliPath = resolve("node_modules/@playwright/test/cli.js");
const requestedArgs = process.argv.slice(2);
const activeChildren = new Set();
let interrupted = false;

function stopProcessTree(child) {
  if (!child?.pid || child.exitCode !== null || child.signalCode !== null) return;
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    try { process.kill(-child.pid, "SIGTERM"); } catch { child.kill("SIGTERM"); }
  }
}

for (const [signal, code] of [["SIGINT", 130], ["SIGTERM", 143]]) {
  process.once(signal, () => {
    interrupted = true;
    process.exitCode = code;
    for (const child of activeChildren) stopProcessTree(child);
  });
}

// Windows WebKit sometimes exits before its network subprocess, leaving the
// inspector pipe open. Clean only a verified orphan created by this test run.
function watchWebKitShutdown(child) {
  let buffer = "";
  let browserPath;
  const launched = new Map();
  const timers = new Set();
  child.stderr.on("data", (chunk) => {
    process.stderr.write(chunk);
    buffer += chunk.toString();
    const lines = buffer.split("\n");
    buffer = lines.pop();
    for (const raw of lines) {
      const line = raw.replace(/\u001b\[[0-9;]*m/g, "");
      const pathMatch = line.match(/<launching> (.+[\\/]Playwright\.exe) --/);
      if (pathMatch) browserPath = pathMatch[1];
      const launch = line.match(/<launched> pid=(\d+)/);
      if (launch && browserPath) launched.set(launch[1], { path: browserPath, since: new Date(Date.now() - 2000).toISOString() });
      const close = line.match(/\[pid=(\d+)\] <gracefully close start>/);
      const browser = close && launched.get(close[1]);
      if (!browser) continue;
      const pid = Number(close[1]);
      const directory = browser.path.slice(0, browser.path.lastIndexOf("\\") + 1).replaceAll("'", "''");
      for (const waitMs of [2000, 5000, 10000]) {
        const timer = setTimeout(() => {
          timers.delete(timer);
          const script = [
            "$ErrorActionPreference = 'Stop'",
            "$rootPid = " + pid,
            "if (Get-Process -Id $rootPid -ErrorAction SilentlyContinue) { exit 0 }",
            "$earliest = [DateTimeOffset]::Parse('" + browser.since + "').UtcDateTime",
            "$directory = '" + directory + "'",
            "$orphans = Get-CimInstance Win32_Process -Filter (\"ParentProcessId = \" + $rootPid)",
            "foreach ($orphan in $orphans) {",
            " if ($orphan.Name -ne 'WebKitNetworkProcess.exe' -or $orphan.ExecutablePath -ne ($directory + 'WebKitNetworkProcess.exe') -or $orphan.CreationDate.ToUniversalTime() -lt $earliest) { continue }",
            " $current = Get-CimInstance Win32_Process -Filter (\"ProcessId = \" + $orphan.ProcessId)",
            " if ($current -and $current.ParentProcessId -eq $rootPid -and $current.CreationDate -eq $orphan.CreationDate -and $current.ExecutablePath -eq $orphan.ExecutablePath -and -not (Get-Process -Id $rootPid -ErrorAction SilentlyContinue)) {",
            "  $consoleChildren = Get-CimInstance Win32_Process -Filter (\"ParentProcessId = \" + $current.ProcessId)",
            "  foreach ($consoleChild in $consoleChildren) {",
            "   if ($consoleChild.Name -eq 'conhost.exe' -and $consoleChild.ExecutablePath -eq (Join-Path $env:WINDIR 'system32\\conhost.exe') -and $consoleChild.CreationDate -ge $current.CreationDate) {",
            "    Stop-Process -Id $consoleChild.ProcessId -Force -ErrorAction Stop",
            "    Write-Output '[e2e] Stopped the verified console child of our exited WebKit browser.'",
            "   }",
            "  }",
            "  Stop-Process -Id $current.ProcessId -Force -ErrorAction SilentlyContinue",
            " }",
            "}",
          ].join("\n");
          const cleanup = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-EncodedCommand", Buffer.from(script, "utf16le").toString("base64")], { encoding: "utf8", timeout: 8000, windowsHide: true });
          if (cleanup.stdout) process.stderr.write(cleanup.stdout);
          if (cleanup.error || cleanup.status !== 0) process.stderr.write("[e2e] WebKit orphan cleanup could not complete; the test timeout remains active.\n");
        }, waitMs);
        timers.add(timer);
      }
    }
  });
  return () => { for (const timer of timers) clearTimeout(timer); };
}

function runProcess(args, { env = process.env, timeoutMs, label, cleanupWebKit = false }) {
  return new Promise((resolveExit) => {
    const child = spawn(process.execPath, args, {
      cwd: process.cwd(), env, stdio: cleanupWebKit ? ["inherit", "inherit", "pipe"] : "inherit", detached: process.platform !== "win32",
    });
    activeChildren.add(child);
    const stopCleanup = cleanupWebKit ? watchWebKitShutdown(child) : () => {};
    let settled = false;
    const finish = (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      stopCleanup();
      activeChildren.delete(child);
      resolveExit(code);
    };
    const timer = setTimeout(() => {
      process.stderr.write("[e2e] " + label + " exceeded its time limit, including browser shutdown. This run failed.\n");
      stopProcessTree(child);
      finish(1);
    }, timeoutMs);
    child.once("error", (error) => {
      process.stderr.write("[e2e] " + label + ": " + error.message + "\n");
      finish(1);
    });
    child.once("exit", (code) => finish(code ?? 1));
  });
}

function withoutOption(args, name) {
  const result = [];
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] === name) { index += 1; continue; }
    if (!args[index].startsWith(name + "=")) result.push(args[index]);
  }
  return result;
}

function discoverBatches(args) {
  const listing = spawnSync(
    process.execPath,
    [cliPath, "test", ...withoutOption(args, "--reporter"), "--list", "--reporter=json"],
    {
      cwd: process.cwd(), encoding: "utf8", timeout: 60_000, maxBuffer: 20 * 1024 * 1024,
      env: { ...process.env, PLAYWRIGHT_EXTERNAL_SERVER: "true", FOS_E2E_SPEC_FILE: "", PLAYWRIGHT_JSON_OUTPUT_FILE: "", PLAYWRIGHT_JSON_OUTPUT_DIR: "", PLAYWRIGHT_JSON_OUTPUT_NAME: "" },
    },
  );
  if (listing.status !== 0) throw new Error(listing.error?.message || listing.stderr || listing.stdout || "Could not discover browser tests.");
  const report = JSON.parse(listing.stdout);
  if (report.errors?.length) throw new Error("Playwright reported errors during test discovery.");
  const selected = new Map();
  function visit(suite, ancestors = []) {
    const titles = [...ancestors, suite.title];
    for (const spec of suite.specs || []) {
      for (const test of spec.tests || []) {
        const project = report.config.projects.find((candidate) => candidate.name === test.projectName);
        if (!project) throw new Error("Unknown project in test discovery.");
        const file = resolve(project.testDir, spec.file).replaceAll("\\", "/");
        const files = selected.get(project.name) || new Map();
        const selection = files.get(file) || { count: 0, titles: [] };
        selection.count += 1;
        selection.titles.push([...titles, spec.title].join(" "));
        files.set(file, selection);
        selected.set(project.name, files);
      }
    }
    for (const child of suite.suites || []) visit(child, titles);
  }
  for (const suite of report.suites || []) visit(suite);
  const batches = [];
  for (const project of report.config.projects) {
    const files = selected.get(project.name);
    if (!files) continue;
    if (project.name === "webkit") {
      for (const [file, selection] of files) {
        // Windows WebKit can hang when closing a browser reused across tests.
        // Give each selected test its own browser process; keep every assertion.
        if (process.platform === "win32") {
          for (const title of selection.titles) {
            const escapedTitle = RegExp.escape(title);
            batches.push({ project: project.name, file, count: 1, grep: escapedTitle + "$" });
          }
        } else batches.push({ project: project.name, file, count: selection.count });
      }
    } else {
      batches.push({ project: project.name, count: [...files.values()].reduce((sum, selection) => sum + selection.count, 0) });
    }
  }
  if (!batches.length) throw new Error("No browser tests matched the requested filters.");
  return batches;
}

async function coordinate() {
  if (requestedArgs.includes("--help") || requestedArgs.includes("--list")) {
    return runProcess([cliPath, "test", ...requestedArgs], { timeoutMs: 60_000, label: "Test listing" });
  }
  const args = requestedArgs.filter((arg) => arg !== "--list-batches");
  const batches = discoverBatches(args);
  if (requestedArgs.includes("--list-batches")) {
    process.stdout.write(JSON.stringify(batches, null, 2) + "\n");
    return 0;
  }
  const commonArgs = withoutOption(args, "--project");
  for (const [index, batch] of batches.entries()) {
    if (interrupted) return process.exitCode || 1;
    const label = batch.project + (batch.file ? " / " + batch.file.split("/").at(-1) : "") + (batch.grep ? " / single test" : "");
    process.stdout.write("\n[e2e] Production batch " + (index + 1) + "/" + batches.length + ": " + label + " (" + batch.count + " tests)\n");
    const code = await runProcess(
      [scriptPath, ...(batch.grep ? withoutOption(commonArgs, "--grep") : commonArgs), ...(batch.grep ? ["--grep=" + batch.grep] : []), "--project=" + batch.project, ...(batch.project === "webkit" ? ["--workers=1"] : [])],
      {
        env: { ...process.env, FOS_E2E_CHILD: "1", FOS_E2E_SPEC_FILE: batch.file || "" },
        timeoutMs: batch.file ? 240_000 : 660_000, label,
      },
    );
    if (code !== 0) return code;
  }
  return 0;
}

async function isPortAvailable(port) {
  return new Promise((resolveAvailable) => {
    const server = net.createServer();
    server.once("error", () => resolveAvailable(false));
    server.once("listening", () => server.close(() => resolveAvailable(true)));
    server.listen(Number(port), "127.0.0.1");
  });
}

async function resolvePort() {
  if (process.env.PORT) {
    if (await isPortAvailable(process.env.PORT)) return process.env.PORT;
    throw new Error("The requested local test port is already in use.");
  }
  for (let port = 3001; port < 3021; port += 1) {
    if (await isPortAvailable(port)) return String(port);
  }
  throw new Error("No open localhost test port found.");
}

function respondsOk(url) {
  return new Promise((resolveReady) => {
    const request = http.get(url, { agent: false }, (response) => {
      response.resume();
      resolveReady(response.statusCode === 200);
    });
    request.once("error", () => resolveReady(false));
    request.setTimeout(2500, () => request.destroy());
  });
}

async function runWorker() {
  const port = await resolvePort();
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", port], {
    cwd: process.cwd(), stdio: ["ignore", "inherit", "inherit"], detached: process.platform !== "win32",
    // Automated local tests must never send real mail, even if an env file is present.
    env: { ...process.env, RESEND_API_KEY: "", FOS_GMAIL_APP_PASSWORD: "" },
  });
  activeChildren.add(server);
  let serverError;
  server.once("error", (error) => { serverError = error; });
  try {
    const deadline = Date.now() + 45_000;
    while (!(await respondsOk("http://127.0.0.1:" + port + "/"))) {
      if (interrupted) return process.exitCode || 1;
      if (serverError || server.exitCode !== null || server.signalCode !== null) throw new Error("The production test server exited before becoming ready.");
      if (Date.now() >= deadline) throw new Error("The production test server did not become ready. Run npm run build first.");
      await delay(400);
    }
    const args = requestedArgs.some((arg) => arg === "--reporter" || arg.startsWith("--reporter="))
      ? requestedArgs : [...requestedArgs, "--reporter=list"];
    const cleanupWebKit = process.platform === "win32" && args.includes("--project=webkit");
    return await runProcess([cliPath, "test", ...args], {
      env: { ...process.env, ...(cleanupWebKit ? { DEBUG: [process.env.DEBUG, "pw:browser"].filter(Boolean).join(",") } : {}), PORT: port, PLAYWRIGHT_EXTERNAL_SERVER: "true", PLAYWRIGHT_PRODUCTION_SERVER: "true" },
      cleanupWebKit,
      timeoutMs: process.env.FOS_E2E_SPEC_FILE ? 180_000 : 600_000,
      label: "Playwright" + (process.env.FOS_E2E_SPEC_FILE ? " / " + process.env.FOS_E2E_SPEC_FILE.split("/").at(-1) : ""),
    });
  } finally {
    stopProcessTree(server);
    activeChildren.delete(server);
    // Wait for port/process teardown before the coordinator starts its next batch.
    if (server.exitCode === null && server.signalCode === null) {
      await Promise.race([new Promise((done) => server.once("exit", done)), delay(5000, undefined, { ref: false })]);
    }
  }
}

try {
  process.exitCode = process.env.FOS_E2E_CHILD === "1" ? await runWorker() : await coordinate();
} catch (error) {
  process.stderr.write("[e2e] " + (error instanceof Error ? error.message : String(error)) + "\n");
  process.exitCode = 1;
} finally {
  for (const child of activeChildren) stopProcessTree(child);
}
