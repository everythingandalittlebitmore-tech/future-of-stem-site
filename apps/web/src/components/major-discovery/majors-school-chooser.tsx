import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteFooter } from "@/components/public-site/site-footer";
import { SiteHeader } from "@/components/public-site/site-header";
import {
  getSchoolDirectoryHref,
  schoolDirectoryDefinitions,
  schoolMajorDirectoryBySchool,
} from "@/content/school-major-directory";
import type { SchoolId } from "@/content/school-major-directory-types";
import { chapters } from "@/lib/public-site/chapters";
import { hierarchyForPath } from "@/lib/site-hierarchy";

const schoolIds = Object.keys(schoolDirectoryDefinitions) as SchoolId[];

export function MajorsSchoolChooser() {
  const listed = new Set<string>(schoolIds);
  const notListed = chapters.filter((chapter) => !listed.has(chapter.id)).map((chapter) => chapter.name);

  return (
    <main className="flex min-h-screen flex-col overflow-x-hidden bg-fos-paper text-fos-ink">
      <SiteHeader breadcrumbs={hierarchyForPath("/stem-majors")} />
      <section className="relative flex-1">
        <div className="pointer-events-none absolute inset-0 h-[430px] fos-graph-paper fos-graph-paper-fade" aria-hidden="true" />
        <div className="relative mx-auto max-w-[1248px] px-5 pb-16 pt-9 md:px-8 md:pt-12">
          <h1 className="text-[clamp(2.35rem,6vw,3.9rem)] font-extrabold leading-[0.95] tracking-tight">Major Discovery</h1>
          <p className="mt-3 max-w-2xl border-l-4 border-fos-gold pl-4 text-base font-medium leading-7 text-fos-ink/70">
            Compare verified undergraduate STEM, health, and environmental programs. Choose a school to start.
          </p>

          <nav aria-label="Choose a school" className="mt-10 max-w-3xl">
            <ul className="m-0 list-none border-t-2 border-fos-ink p-0">
              {schoolIds.map((id) => {
                const school = schoolDirectoryDefinitions[id];
                const count = schoolMajorDirectoryBySchool[id].length;
                return (
                  <li key={id} className="border-b border-fos-ink/20">
                    <Link
                      href={getSchoolDirectoryHref(id)}
                      className="group flex min-h-20 items-center justify-between gap-6 py-4 text-fos-ink no-underline"
                    >
                      <span>
                        <span className="block text-2xl font-extrabold tracking-tight group-hover:text-fos-primary md:text-3xl">{school.name}</span>
                        <span className="mt-1 block text-base text-fos-ink/70">{count} majors</span>
                      </span>
                      <ArrowRight className="h-5 w-5 shrink-0 text-fos-primary transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {notListed.length ? (
            <p className="mt-6 max-w-3xl text-base leading-7 text-fos-ink/70">
              Majors for {notListed.join(" and ")} aren&apos;t listed yet.
            </p>
          ) : null}
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
