import { expect, test, type APIResponse } from "@playwright/test";

function expectSharedSecurityHeaders(response: APIResponse) {
  const headers = response.headers();
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toContain("camera=()");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
}

test("production routes enforce scoped CSP and shared security headers", async ({ request }) => {
  test.skip(process.env.PLAYWRIGHT_PRODUCTION_SERVER !== "true", "Production CSP is validated against the production server.");
  const [home, contact, commandCenter] = await Promise.all([
    request.get("/"),
    request.get("/api/contact"),
    request.get("/tools/semester-command-center"),
  ]);

  expect(home.status()).toBe(200);
  expect(contact.status()).toBe(200);
  expect(commandCenter.status()).toBe(200);

  const homeCsp = home.headers()["content-security-policy"] ?? "";
  const contactCsp = contact.headers()["content-security-policy"] ?? "";
  const commandCenterCsp = commandCenter.headers()["content-security-policy"] ?? "";

  for (const publicCsp of [homeCsp, contactCsp]) {
    expect(publicCsp).toContain("object-src 'none'");
    expect(publicCsp).toContain("frame-ancestors 'none'");
    expect(publicCsp).toContain("script-src-attr 'none'");
    expect(publicCsp).not.toContain("'unsafe-eval'");
    expect(publicCsp).not.toContain("accounts.google.com");
    expect(publicCsp).not.toContain("blob:");
  }

  expect(commandCenterCsp).toContain("script-src 'self' 'unsafe-inline' https://accounts.google.com");
  expect(commandCenterCsp).toContain("worker-src 'self' blob:");
  expect(commandCenterCsp).toContain("connect-src 'self' https://accounts.google.com https://www.googleapis.com");
  expect(commandCenterCsp).toContain("frame-src https://accounts.google.com");
  expect(commandCenterCsp).not.toContain("'unsafe-eval'");

  expect(contact.headers()["cache-control"]).toBe("no-store");
  for (const response of [home, contact, commandCenter]) expectSharedSecurityHeaders(response);
});