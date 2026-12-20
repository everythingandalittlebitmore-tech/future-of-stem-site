// Preview release gates run where the real Next.js dependencies are installed.
// Production builds keep the normal build command; only tested previews are promoted.
import { spawnSync } from "node:child_process";

function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit", env: process.env });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (process.env.VERCEL_ENV === "preview") {
  run("npm", ["run", "lint"]);
  run("npm", ["run", "test"]);
}
run("npm", ["run", "build"]);
if (process.env.VERCEL_ENV === "preview") {
  run("npm", ["run", "typecheck"]);
  run("npx", ["playwright", "install", "chromium"]);
  run("npm", ["run", "e2e:prod", "--", "e2e/semester-setup.spec.ts", "e2e/semester-command-center.spec.ts", "e2e/accessibility.spec.ts", "--project=chromium", "--project=mobile"]);
}
