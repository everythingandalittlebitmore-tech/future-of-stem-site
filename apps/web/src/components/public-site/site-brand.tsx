import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type SiteBrandProps = {
  className?: string;
  markClassName?: string;
  textClassName?: string;
};

export function SiteBrand({ className, markClassName, textClassName }: SiteBrandProps) {
  return (
    <Link
      href="/"
      aria-label="Future of STEM home"
      className={cn("flex min-w-0 items-center gap-3 text-sm font-semibold no-underline", className)}
    >
      <span
        className={cn(
          "flex h-10 w-[4.75rem] shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/30 ring-1 ring-fos-primary/15",
          markClassName,
        )}
      >
        <Image
          src="/fos-logo-mark.png"
          alt=""
          width={112}
          height={42}
          className="h-10 w-auto object-contain mix-blend-multiply"
          priority
        />
      </span>
      <span className={cn("truncate font-heading font-bold tracking-normal", textClassName)}>Future of STEM</span>
    </Link>
  );
}
