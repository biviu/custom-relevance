import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import { OnboardingDialog } from "@/components/onboarding-dialog";
import { OnboardingProvider } from "@/components/onboarding-provider";
import { SiteHeader } from "@/components/site-header";
import { MAPS_URL } from "@/lib/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"], weight: ["400", "500"] });
// The wordmark only, the same file biviu.com uses.
const caveat = localFont({ src: "./fonts/caveat-700.woff2", weight: "700", variable: "--font-caveat" });

export const metadata: Metadata = {
  metadataBase: new URL(MAPS_URL),
  // Same pattern as biviu.com: "Biviu | <page>", no colons.
  title: { default: "Biviu | World map of any factor", template: "Biviu | %s" },
  description: "Type any factor and Biviu scores every country in the world on it. Free, no sign-up.",
  openGraph: { type: "website", siteName: "Biviu" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f8f8f8" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${mono.variable} ${caveat.variable} antialiased`}>
      <body>
        <OnboardingProvider>
          <SiteHeader />
          {children}
          <OnboardingDialog />
        </OnboardingProvider>
      </body>
    </html>
  );
}
