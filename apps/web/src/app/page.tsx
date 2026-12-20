import { PublicHome } from "@/components/public-site/public-home";
import { siteUrl } from "@/lib/site";

const homeStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Future of STEM",
      url: siteUrl,
      description: "An independent student-led STEM project.",
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "Future of STEM",
      url: siteUrl,
      publisher: { "@id": `${siteUrl}/#organization` },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(homeStructuredData).replaceAll("<", "\\u003c")}</script>
      <PublicHome />
    </>
  );
}
