import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Compass,
  FileText,
  type LucideIcon,
} from "lucide-react";
import { SiteBrand } from "@/components/public-site/site-brand";

export type ResourceHubCard = {
  title: string;
  line: string;
  href: string;
  mark: string;
  eyebrow: string;
  icon: LucideIcon;
  imageClass: string;
  markClass: string;
};

const navItems = [
  { label: "Start", href: "/start" },
  { label: "Tools", href: "/tools" },
  { label: "Majors", href: "/stem-majors" },
  { label: "Classes", href: "/resources/classes" },
  { label: "Clemson", href: "/schools/clemson" },
  { label: "Chapters", href: "/chapters/new" },
] as const;

const resourceCards: ResourceHubCard[] = [
  {
    title: "Major Discovery",
    line: "Explore STEM degrees, classes, careers, and fit.",
    href: "/stem-majors",
    mark: "MAJ",
    eyebrow: "STEM paths",
    icon: Compass,
    imageClass:
      "bg-[radial-gradient(circle_at_78%_24%,rgba(255,255,255,0.72),transparent_20%),linear-gradient(135deg,rgba(0,107,99,0.96),rgba(215,162,58,0.72)),linear-gradient(90deg,#006b63,#83d7cf)]",
    markClass: "bg-[#f56600] text-white",
  },
  {
    title: "Class resources",
    line: "Course guides, practice links, and official support resources.",
    href: "/resources/classes",
    mark: "CLS",
    eyebrow: "Course help",
    icon: BookOpen,
    imageClass:
      "bg-[radial-gradient(circle_at_28%_24%,rgba(255,255,255,0.68),transparent_20%),linear-gradient(135deg,rgba(82,45,128,0.94),rgba(245,102,0,0.74)),linear-gradient(90deg,#522d80,#f56600)]",
    markClass: "bg-[#522d80] text-white",
  },
  {
    title: "Clemson Resources",
    line: "Official links, academic support, and student tools.",
    href: "/schools/clemson",
    mark: "CU",
    eyebrow: "School links",
    icon: Building2,
    imageClass:
      "bg-[radial-gradient(circle_at_20%_26%,rgba(255,255,255,0.74),transparent_21%),linear-gradient(135deg,rgba(245,102,0,0.94),rgba(82,45,128,0.78)),linear-gradient(90deg,#f56600,#522d80)]",
    markClass: "bg-[#006b63] text-white",
  },
  {
    title: "Student tools",
    line: "Semester planning, grade planning, and registration tools.",
    href: "/tools",
    mark: "TLS",
    eyebrow: "Planning",
    icon: FileText,
    imageClass:
      "bg-[radial-gradient(circle_at_68%_22%,rgba(255,255,255,0.7),transparent_20%),linear-gradient(135deg,rgba(217,0,27,0.9),rgba(0,107,99,0.78)),linear-gradient(90deg,#d9001b,#d7a23a)]",
    markClass: "bg-[#fff9ef] text-[#006b63]",
  },
];

export function ResourcesHubPage() {
  return (
    <main className="fos-mlh-page min-h-screen bg-[#fafafa] text-[#242425]">
      <header className="bg-[#fafafa]">
        <div className="mx-auto flex h-12 max-w-[1320px] items-center justify-between px-5 md:px-8">
          <SiteBrand
            markClassName="h-10 w-[5.85rem] bg-transparent ring-0"
            textClassName="hidden md:inline fos-mlh-page text-[0.68rem] font-bold"
            className="shrink-0"
          />
          <nav aria-label="Resources navigation" className="hidden items-center gap-7 text-[0.68rem] md:flex">
            {navItems.map((item) => (
              <Link key={item.label} href={item.href} className="no-underline transition hover:text-[#006b63]">
                {item.label}
              </Link>
            ))}
          </nav>
          <Link href="/" className="text-[0.68rem] no-underline transition hover:text-[#006b63]">
            Home
          </Link>
        </div>
      </header>

      <section className="px-5 pb-12 pt-8 text-center md:px-8">
        <div className="mx-auto max-w-[700px]">
          <h1 className="fos-mlh-banner text-[1.65rem] font-bold leading-tight">Resources</h1>
          <p className="mx-auto mt-3 max-w-3xl text-[0.82rem] font-semibold leading-6 text-[#525252]">
            Browse STEM majors, class help, Clemson links, and student planning tools.
          </p>
        </div>

        <div className="mx-auto mt-7 grid max-w-[980px] justify-items-center gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {resourceCards.map((card) => (
            <ResourceCard key={card.title} card={card} />
          ))}
        </div>
      </section>
    </main>
  );
}

export function ResourceCard({ card }: { card: ResourceHubCard }) {
  const Icon = card.icon;
  const isExternal = card.href.startsWith("http");

  return (
    <Link
      href={card.href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noreferrer" : undefined}
      aria-label={`Open ${card.title}`}
      className="group block h-[252px] w-full max-w-[230px] overflow-hidden rounded-[6px] border border-[#e5e5e5] bg-[#fafafa] text-left no-underline shadow-none transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_46px_rgba(18,28,27,0.12)] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/45"
    >
      <div className="relative h-[92px] overflow-hidden rounded-t-[6px]">
        <div className={`absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-110 ${card.imageClass}`} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.02),rgba(0,0,0,0.08))]" />
        <Icon className="absolute right-4 top-4 h-6 w-6 text-white/86" aria-hidden="true" />
      </div>

      <div className="relative flex h-[160px] flex-col px-4 pb-4 pt-[42px]">
        <div
          className={`fos-mlh-banner absolute left-1/2 top-0 flex h-[3.8rem] w-[3.8rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[6px] border-[3px] border-[#fafafa] text-[1.04rem] font-bold shadow-[0_8px_22px_rgba(18,28,27,0.18)] transition-transform duration-300 group-hover:scale-105 ${card.markClass}`}
        >
          {card.mark}
        </div>

        <p className="text-[0.58rem] font-bold uppercase text-[#006b63]">{card.eyebrow}</p>
        <h3 className="fos-mlh-banner mt-1 text-[0.98rem] font-bold leading-tight text-[#242425] transition-colors group-hover:text-[#006b63]">
          {card.title}
        </h3>
        <p className="mt-2 text-[0.62rem] font-semibold leading-4 text-[#525252]">{card.line}</p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="text-[0.58rem] font-bold uppercase text-[#242425]">Open</span>
          <ArrowRight className="h-4 w-4 shrink-0 text-[#006b63] transition group-hover:translate-x-0.5" aria-hidden="true" />
        </div>
      </div>
    </Link>
  );
}
