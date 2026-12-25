"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Arrow } from "@/components/site/icons";

/** Where the reader opened a guide from, so "All Clemson majors" can go back to the same spot with the same filters. */
export const trail = { list: "", guide: "" };

export function BackToList({ href, children }: { href: string; children: React.ReactNode }) {
  const router = useRouter();
  const back = (event: React.MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (trail.guide === window.location.pathname) {
      event.preventDefault();
      router.back();
    } else if (trail.list.split("?")[0] === href) {
      event.preventDefault();
      router.push(trail.list);
    }
  };
  return <Link className="crumb" href={href} onClick={back}><Arrow size={18} back /> {children}</Link>;
}
