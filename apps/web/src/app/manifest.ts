import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return { name: "Future of STEM", short_name: "Future of STEM", description: "College STEM students who visit high schools.", start_url: "/", display: "browser", background_color: "#f6efe1", theme_color: "#fdf8ee", icons: [{ src: "/icon-512.png", sizes: "512x512", type: "image/png" }] };
}
