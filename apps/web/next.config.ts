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
  ["/majors/clemson", "/majors"],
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
      // A school's own list, from the live site's address and from the one earlier previews used.
      ...["/stem-majors", "/majors"].map((source) => ({
        source,
        has: [{ type: "query" as const, key: "school", value: "(?<school>mcphs|umass-lowell|cu-boulder)" }],
        destination: "/majors/:school",
        permanent: true,
      })),
      ...moved.map(([source, destination]) => ({ source, destination, permanent: true })),
      // The planners are saved on the archive/planners branch and may come back, so these aren't permanent.
      { source: "/tools/grade-planner", destination: "/tools", permanent: false },
      { source: "/tools/registration", destination: "/tools", permanent: false },
    ];
  },
  async headers() {
    const developmentEval = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
    const csp = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${developmentEval}`,
      "script-src-attr 'none'",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self' data:",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "worker-src 'self'",
      "img-src 'self' data:",
      "connect-src 'self'",
      "frame-src 'none'",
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
        headers: [{ key: "Content-Security-Policy", value: csp }, ...sharedHeaders],
      },
    ];
  },
};

export default nextConfig;
