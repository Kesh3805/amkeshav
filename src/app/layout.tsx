import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, JetBrains_Mono, Newsreader } from "next/font/google";
import { Footer } from "@/components/chrome/Footer";
import { Header } from "@/components/chrome/Header";
import { Unfold } from "@/components/figures/Unfold";
import { site } from "@/lib/site";
import "./globals.css";

// Newsreader survives only inside the exp-009 nomogram and the archived chamber's folio.
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  display: "swap",
});

// The engineering folio's type (docs/homepage/BRIEF.md): Plex Sans for the voice, JetBrains Mono for annotation.
const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f1e8" },
    { media: "(prefers-color-scheme: dark)", color: "#161512" },
  ],
};

// Runs before first paint so the stored theme never flashes.
const themeScript = `(function(){document.documentElement.classList.add('js');try{var s=localStorage.getItem('theme');var t=s||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='light'}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${newsreader.variable} ${plex.variable} ${jetbrains.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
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
