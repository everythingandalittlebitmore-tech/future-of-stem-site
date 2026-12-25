import type { NextConfig } from "next";

/** Old addresses keep working. Printed links, bookmarks and search results land on the new page. */
const semesterSetup = "/tools/semester-setup";
const moved: [from: string, to: string][] = [
  ["/presentations", "/request"],
  ["/start", "/#chapters"],
  ["/schools/penn-state", "/#chapters"],
  ["/more", "/"],
  ["/mentor-prompt", "/ask"],
  ["/stem-majors/design-lab", "/majors"],
  ["/stem-majors/:slug", "/majors/clemson/:slug"],
  ["/stem-majors", "/majors"],
  ["/resources/majors", "/majors"],
  ["/resources/:path*", "/tools/class-help"],
  ...["/tools/semester-command-center", "/tools/upload", "/tools/file-drop", "/tools/course-toolkit", "/workspace/:path*", "/events/:path*", "/courses/:path*", "/command", "/schedule", "/setup/:path*", "/exports", "/semester", "/review-board"].map((from): [string, string] => [from, semesterSetup]),
];

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return [
      {
        source: "/stem-majors",
        has: [{ type: "query", key: "school", value: "(?<school>clemson|umass-lowell)" }, { type: "query", key: "major", value: "(?<major>[a-z0-9-]+)" }],
        destination: "/majors/:school/:major",
        permanent: true,
      },
      ...moved.map(([source, destination]) => ({ source, destination, permanent: true })),
      // The planners are saved on the archive/planners branch and may come back, so these aren't permanent.
      { source: "/tools/grade-planner", destination: "/tools", permanent: false },
      { source: "/tools/registration", destination: "/tools", permanent: false },
    ];
  },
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
        source: "/tools/semester-setup",
        headers: [{ key: "Content-Security-Policy", value: commandCenterCsp }],
      },
    ];
  },
};

export default nextConfig;
