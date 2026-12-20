"use client";

import { useEffect, useRef } from "react";
import { mountSemesterSetup } from "./controller";
import { semesterSetupMarkup } from "./markup";
import "./semester-setup.css";

export function SemesterSetupApp({ schoolId, tool }: { schoolId?: string; tool?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!root.current) return;
    const query = new URLSearchParams();
    if (schoolId) query.set("school", schoolId);
    if (tool) query.set("tool", tool);
    return mountSemesterSetup(root.current, query.toString());
  }, [schoolId, tool]);

  // Only the fixed, reviewed markup is inserted. The controller uses textContent
  // and input values for settings, never HTML interpolation or uploaded content.
  return <div ref={root} className="fos-semester-setup" dangerouslySetInnerHTML={{ __html: semesterSetupMarkup }} />;
}
