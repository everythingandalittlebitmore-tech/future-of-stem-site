import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";

// Keep the existing release gate intact; retain a bounded, readable report even
// when Playwright exits before generating its own artifacts.
const startedAt = new Date().toISOString();
let tail = "";
const child = spawn("npm", ["run", "release:test"], { stdio: ["ignore", "pipe", "pipe"] });
function capture(chunk, stream) {
  stream.write(chunk);
  tail = (tail + chunk.toString()).slice(-160000);
}
child.stdout.on("data", (chunk) => capture(chunk, process.stdout));
child.stderr.on("data", (chunk) => capture(chunk, process.stderr));
const result = await new Promise((resolve) => {
  child.once("error", (error) => resolve({ code: 1, error: error.message }));
  child.once("exit", (code, signal) => resolve({ code: code ?? 1, signal }));
});
await mkdir(".ci-release", { recursive: true });
await writeFile(".ci-release/report.json", JSON.stringify({
  command: "npm run release:test", startedAt, finishedAt: new Date().toISOString(),
  testedCommit: process.env.GITHUB_SHA, ...result,
  output: tail.replace(/\u001b\[[0-9;]*m/g, ""),
}, null, 2) + "\n");
process.exitCode = result.code;
