import type { Metadata, Viewport } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Purity Matters | Anonymous questions, pastoral answers",
    template: "%s | Purity Matters",
  },
  description:
    "Ask about sexual purity, habits, guilt and emotional healing without giving your name. Read answers from a pastoral care team, grounded in Scripture.",
  keywords: [
    "Purity Matters",
    "Anonymous Pastoral Counseling",
    "Christian Purity",
    "Freedom from Addiction",
    "Biblical Counseling",
    "Emotional Healing",
  ],
  openGraph: {
    title: "Purity Matters",
    description: "Ask without giving your name. Read answers from a pastoral care team.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F4F3EF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Browser extensions (screen recorders, translators) add attributes to <html> before React loads.
    <html
      lang="en"
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col bg-canvas font-sans text-ink selection:bg-ink selection:text-gold">
        <a
          href="#main"
          className="sr-only z-50 rounded-full bg-ink px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
