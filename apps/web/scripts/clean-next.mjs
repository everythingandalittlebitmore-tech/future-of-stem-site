import { rm } from "node:fs/promises";
import { join } from "node:path";

const nextDir = join(process.cwd(), ".next");
const tsBuildInfo = join(process.cwd(), "tsconfig.tsbuildinfo");

await rm(nextDir, {
  force: true,
  maxRetries: 8,
  recursive: true,
  retryDelay: 250,
});

await rm(tsBuildInfo, {
  force: true,
  maxRetries: 8,
  retryDelay: 250,
});
