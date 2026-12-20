import { spawn, spawnSync } from "node:child_process";
import http from "node:http";
import net from "node:net";

async function isPortAvailable(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => {
      server.close(() => resolve(true));
    });
    server.listen(Number(port), "127.0.0.1");
  });
}

async function resolvePort(defaultPort) {
  if (process.env.PORT) return process.env.PORT;

  for (let port = Number(defaultPort); port < Number(defaultPort) + 20; port += 1) {
    if (await isPortAvailable(String(port))) return String(port);
  }

  throw new Error(`No open localhost port found near ${defaultPort}`);
}

const port = await resolvePort("3000");
const baseURL = `http://127.0.0.1:${port}`;

const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1", "--port", port],
  {
    cwd: process.cwd(),
    stdio: ["ignore", "inherit", "inherit"],
  },
);

let activePlaywright;
let stopping = false;

function stopProcessTree(child) {
  if (!child?.pid) return;
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    return;
  }
  child.kill("SIGTERM");
}

function stopServer() {
  if (stopping) return;
  stopping = true;
  stopProcessTree(activePlaywright);
  stopProcessTree(server);
}

function waitForServer() {
  const deadline = Date.now() + 120_000;
  let serverExited = false;

  server.once("exit", () => {
    serverExited = true;
  });

  return new Promise((resolve, reject) => {
    const tick = () => {
      if (serverExited) {
        reject(new Error("Dev server exited before it became ready"));
        return;
      }

      const request = http.get(`${baseURL}/`, (response) => {
        response.resume();
        if (response.statusCode === 200) {
          resolve();
          return;
        }
        retry();
      });

      request.on("error", retry);
      request.setTimeout(2500, () => {
        request.destroy();
        retry();
      });

      function retry() {
        if (Date.now() > deadline) {
          reject(new Error("Dev server did not become ready"));
          return;
        }
        setTimeout(tick, 500);
      }
    };

    tick();
  });
}

function runPlaywright(args) {
  activePlaywright = spawn(process.execPath, ["node_modules/@playwright/test/cli.js", "test", ...args], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      PORT: port,
      PLAYWRIGHT_EXTERNAL_SERVER: "true",
    },
    stdio: "inherit",
  });

  return new Promise((resolve) => {
    activePlaywright.on("exit", (code) => {
      activePlaywright = undefined;
      resolve(code ?? 1);
    });
  });
}

async function runRequestedProjects() {
  const requestedArgs = process.argv.slice(2);
  const args = requestedArgs.some((argument) => argument === "--reporter" || argument.startsWith("--reporter="))
    ? requestedArgs
    : [...requestedArgs, "--reporter=line"];
  const hasExplicitProject = args.some(
    (argument) => argument === "--project" || argument.startsWith("--project="),
  );

  if (hasExplicitProject) return runPlaywright(args);

  for (const project of ["chromium", "mobile", "firefox", "webkit"]) {
    const batches = project === "webkit"
      ? [
          ["e2e/accessibility.spec.ts", "e2e/course-toolkit.spec.ts", "e2e/security-headers.spec.ts", "e2e/site-integrity.spec.ts"],
          ["e2e/semester-command-center.spec.ts"],
        ]
      : [[]];

    for (const [batchIndex, batchFiles] of batches.entries()) {
      const batchLabel = batches.length > 1 ? ` batch ${batchIndex + 1}/${batches.length}` : "";
      process.stdout.write(`\n[e2e] Running ${project}${batchLabel}\n`);
      const projectArgs = [
        ...batchFiles,
        ...args,
        "--project",
        project,
        ...(project === "webkit" ? ["--workers=1"] : []),
      ];
      const code = await runPlaywright(projectArgs);
      process.stdout.write(`[e2e] ${project}${batchLabel} exited with code ${code}\n`);
      if (code !== 0) return code;
    }
  }

  return 0;
}

process.once("SIGINT", () => {
  process.exitCode = 130;
  stopServer();
});
process.once("SIGTERM", () => {
  process.exitCode = 143;
  stopServer();
});

try {
  await waitForServer();
  const code = await runRequestedProjects();
  process.exitCode = code;
} finally {
  stopServer();
}
