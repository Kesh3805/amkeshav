import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { Footer } from "@/components/chrome/Footer";
import { Header } from "@/components/chrome/Header";
import { Unfold } from "@/components/figures/Unfold";
import { SiteMotion } from "@/components/motion/SiteMotion";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Grain } from "@/components/bits/Grain";
import { TargetCursor } from "@/components/bits/TargetCursor";
import { site } from "@/lib/site";
import "./globals.css";

// The exhibition's one family: Archivo, with its width axis, so the wide cut can be the vinyl lettering.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  style: ["normal", "italic"],
  display: "swap",
});

// Code only.
const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  // Absolute URLs for previews (og:image). Next appends the base path, so a GitHub Pages preview build
  // (BASE_PATH=/<repo>) passes its own origin; production on the site's domain has no base path.
  metadataBase: new URL(process.env.SITE_ORIGIN || site.url),
  title: { default: site.title, template: "%s — Keshav" },
  description: site.description,
  openGraph: { title: site.title, description: site.description, url: site.url, siteName: "Keshav", type: "website" },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
};

// Marks that scripts run, so motion that needs them can wait for them; without JS everything shows at once.
const jsScript = `document.documentElement.classList.add('js')`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${archivo.variable} ${jetbrains.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsScript }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Unfold />
        <SiteMotion />
        <SmoothScroll />
        <TargetCursor />
        <Grain />
      </body>
    </html>
  );
}
