import type { MetadataRoute } from "next";
import { getMajorDirectoryHref, schoolMajorDirectory } from "@/content/school-major-directory";
import { team } from "@/lib/public-site/chapters";
import { absoluteUrl, publicPages } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...publicPages.map((page) => ({ url: absoluteUrl(page.path) })),
    ...team.map((person) => ({ url: absoluteUrl(person.href) })),
    ...schoolMajorDirectory.map((major) => ({ url: absoluteUrl(getMajorDirectoryHref(major)), lastModified: new Date(major.checkedAt) })),
  ];
}
