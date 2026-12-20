import { describe, expect, it } from "vitest";
import {
  SITE_HIERARCHY_BY_PATH,
  hierarchyForPath,
  majorGuideParentHierarchy,
  schoolHubParentHierarchy,
  schoolParentHierarchy,
} from "@/lib/site-hierarchy";

describe("site hierarchy", () => {
  it("maps every canonical nested page to explicit parent destinations", () => {
    expect(Object.keys(SITE_HIERARCHY_BY_PATH)).toEqual([
      "/schools/clemson",
      "/chapters/new",
      "/presentations",
      "/stem-majors",
      "/ask",
      "/resources/classes",
      "/tools/semester-command-center",
      "/tools/grade-planner",
      "/tools/registration",
      "/privacy",
    ]);
    expect(hierarchyForPath("/ask")).toEqual([
      { label: "Home", href: "/" },
      { label: "Find your campus", href: "/start" },
      { label: "Clemson", href: "/schools/clemson" },
    ]);
    expect(hierarchyForPath("/tools/grade-planner").at(-1)).toEqual({
      label: "Student Tools",
      href: "/tools",
    });
  });

  it("keeps campus development routes hierarchical without making them public links", () => {
    expect(schoolHubParentHierarchy()).toEqual([
      { label: "Home", href: "/" },
      { label: "Find your campus", href: "/start" },
    ]);
    expect(schoolParentHierarchy("mcphs", "MCPHS Boston").at(-1)).toEqual({
      label: "MCPHS Boston",
      href: "/schools/mcphs",
    });
  });

  it("preserves the selected school in Major Discovery parent links", () => {
    expect(
      majorGuideParentHierarchy(
        "clemson",
        "Clemson",
        "/stem-majors?school=clemson",
      ).at(-1),
    ).toEqual({
      label: "Major Discovery",
      href: "/stem-majors?school=clemson",
    });
  });
});
