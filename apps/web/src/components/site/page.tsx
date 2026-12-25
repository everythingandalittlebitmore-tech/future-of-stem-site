import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { requestHref, type ChapterId } from "@/lib/public-site/chapters";

/** Every page: header, one main area with its own class for page styles, footer. `college` is a chapter page's own, so its "Request a talk" links know it. */
export function SitePage({ className, cta, waitForHero, college, children }: { className: string; cta?: boolean | "quiet"; waitForHero?: boolean; college?: ChapterId; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader cta={cta} waitForHero={waitForHero} request={requestHref(college)} />
      <main id="main" tabIndex={-1} className={className}>{children}</main>
      <SiteFooter request={requestHref(college)} />
    </>
  );
}
