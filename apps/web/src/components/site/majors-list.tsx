import Link from "next/link";
import type { CSSProperties } from "react";
import { subjectColors } from "@/components/majors/colors";
import type { PickedMajor } from "@/content/all-majors";

/** Major names set large, each with its subject's dot. Phones show the first eight as rows that are easy to tap. */
export function MajorsList({ majors, all }: { majors: readonly PickedMajor[]; all: { label: string; href: string } }) {
  return (
    <ul className="majors">
      {majors.map((major) => <li key={major.name} style={{ "--k": subjectColors[major.category] } as CSSProperties}><Link href={major.href}><i aria-hidden="true" />{major.name}</Link></li>)}
      <li className="all"><Link href={all.href}>{all.label}</Link></li>
    </ul>
  );
}
