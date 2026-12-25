"use client";

import { useEffect, useRef } from "react";
import { mountSemesterSetup } from "./controller";
import { semesterSetupMarkup } from "./markup";

export function SemesterSetupApp() {
  const root = useRef<HTMLDivElement>(null);
  // Links can pick a school or a file to make: ?school=uml&tool=calendar
  useEffect(() => (root.current ? mountSemesterSetup(root.current, window.location.search) : undefined), []);

  // Only the fixed, reviewed markup is inserted. The controller uses textContent
  // and input values for settings, never HTML interpolation or uploaded content.
  return <div ref={root} className="fos-semester-setup" dangerouslySetInnerHTML={{ __html: semesterSetupMarkup }} />;
}
