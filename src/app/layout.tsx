import type { Metadata } from "next";
import { Barlow_Condensed, Barlow_Semi_Condensed, Geist_Mono } from "next/font/google";

import { InspectorSlot } from "@/components/layout/slots";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Providers } from "@/components/providers";
import { getPublicOctapEnv } from "@/lib/env";

import "./globals.css";

// Narrow faces with Vietnamese: the body in the semi-condensed cut, headings in the condensed one.
const bodyFace = Barlow_Semi_Condensed({
  variable: "--font-sans",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const headingFace = Barlow_Condensed({
  variable: "--font-heading-face",
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Thread & Co. | OctaP store demo",
  description: "A demo clothing store that earns and redeems OctaP loyalty points.",
};

/**
 * Root layout. Stable slots (see `@/components/layout/slots`):
 * - header balance chip + account controls: inside <SiteHeader /> (OCT-385)
 * - Inspector drawer: <InspectorSlot /> at the end of <body> (OCT-386)
 * Client providers (auth context) go in <Providers /> (OCT-385).
 */
// Rendered per request, so the OctaP organization ID and Core URL are read at run time
// (`getPublicOctapEnv`): changing them in Cloudflare needs no rebuild.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${bodyFace.variable} ${headingFace.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Providers octap={getPublicOctapEnv()}>
          <SiteHeader />
          <main className="w-full flex-1">{children}</main>
          <SiteFooter />
          <InspectorSlot />
        </Providers>
      </body>
    </html>
  );
}
