import type { Metadata, Viewport } from "next";
import { Anek_Latin, JetBrains_Mono } from "next/font/google";
import { Footer } from "@/components/chrome/Footer";
import { Header } from "@/components/chrome/Header";
import { Unfold } from "@/components/figures/Unfold";
import { site } from "@/lib/site";
import "./globals.css";

// By Ek Type, a Mumbai foundry. One family for the whole site, narrow for display.
const anek = Anek_Latin({
  variable: "--font-anek",
  subsets: ["latin"],
  axes: ["wdth"],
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
  themeColor: "#8c0f29",
};

// Marks that scripts run, so motion that needs them can wait for them; without JS everything shows at once.
const jsScript = `document.documentElement.classList.add('js')`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${anek.variable} ${jetbrains.variable}`}>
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
      </body>
    </html>
  );
}
