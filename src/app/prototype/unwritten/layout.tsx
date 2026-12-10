import { Newsreader } from "next/font/google";

// The chamber prototype keeps the face it was built in; the rest of the site moved to Archivo.
const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  display: "swap",
});

export default function UnwrittenLayout({ children }: LayoutProps<"/prototype/unwritten">) {
  return <div className={newsreader.variable}>{children}</div>;
}
