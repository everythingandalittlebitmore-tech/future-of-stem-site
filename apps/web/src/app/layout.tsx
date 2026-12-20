import type { Metadata, Viewport } from "next";
import { TooltipProvider } from "@/components/ui/tooltip";
import { metadataFor } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  ...metadataFor("/"),
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fdf8ee",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <a className="fos-skip-link" href="#main-content">Skip to main content</a>
        <TooltipProvider><div id="main-content" tabIndex={-1}>{children}</div></TooltipProvider>
      </body>
    </html>
  );
}
