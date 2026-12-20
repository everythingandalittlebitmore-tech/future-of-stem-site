import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return { name: "Future of STEM", short_name: "Future of STEM", description: "Student-led campus tools, STEM guidance, and a local-first semester planner.", start_url: "/", display: "standalone", background_color: "#f7f2e7", theme_color: "#006b63", icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }] };
}
