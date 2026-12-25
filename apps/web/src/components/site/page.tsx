import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";

/** Every page: header, one main area with its own class for page styles, footer. */
export function SitePage({ className, cta, waitForHero, children }: { className: string; cta?: boolean | "quiet"; waitForHero?: boolean; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader cta={cta} waitForHero={waitForHero} />
      <main id="main" tabIndex={-1} className={className}>{children}</main>
      <SiteFooter />
    </>
  );
}
