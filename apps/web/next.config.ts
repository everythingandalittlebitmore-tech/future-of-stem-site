import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    const developmentEval = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
    const commonDirectives = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${developmentEval}`,
      "script-src-attr 'none'",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self' data:",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ];
    const publicCsp = [
      ...commonDirectives,
      "worker-src 'self'",
      "img-src 'self' data:",
      "connect-src 'self'",
      "frame-src 'none'",
    ].join("; ");
    const commandCenterCsp = [
      ...commonDirectives.map((directive) => directive.startsWith("script-src ")
        ? `${directive} https://accounts.google.com`
        : directive),
      "worker-src 'self' blob:",
      "img-src 'self' data: blob:",
      "connect-src 'self' https://accounts.google.com https://www.googleapis.com",
      "frame-src https://accounts.google.com",
    ].join("; ");
    const sharedHeaders = [
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
    ];

    return [
      {
        source: "/:path*",
        headers: [{ key: "Content-Security-Policy", value: publicCsp }, ...sharedHeaders],
      },
      {
        source: "/tools/semester-command-center/:path*",
        headers: [{ key: "Content-Security-Policy", value: commandCenterCsp }],
      },
    ];
  },
};

export default nextConfig;
