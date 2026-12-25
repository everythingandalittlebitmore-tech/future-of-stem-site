import Link from "next/link";

/** Major names set large. Phones show the first eight as rows that are easy to tap. */
export function MajorsList({ majors, all }: { majors: readonly { name: string; href: string }[]; all: { label: string; href: string } }) {
  return (
    <ul className="majors">
      {majors.map((major) => <li key={major.name}><Link href={major.href}>{major.name}</Link></li>)}
      <li className="all"><Link href={all.href}>{all.label}</Link></li>
    </ul>
  );
}
