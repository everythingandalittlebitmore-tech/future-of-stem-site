import "server-only";

export function assertPreviewFlagsSafe() {
  if (
    process.env.NODE_ENV === "production" &&
    (process.env.FOS_ADMIN_PREVIEW_ENABLED === "true" || process.env.FOS_ASK_PREVIEW_ENABLED === "true")
  ) {
    throw new Error("Preview data flags must be disabled in production.");
  }
}

export function adminPreviewEnabled() {
  assertPreviewFlagsSafe();
  return process.env.FOS_ADMIN_PREVIEW_ENABLED === "true" && process.env.FOS_ADMIN_PREVIEW_SECRET === "local-admin-preview";
}

export function askPreviewStorageEnabled() {
  assertPreviewFlagsSafe();
  return process.env.FOS_ASK_PREVIEW_ENABLED === "true";
}
