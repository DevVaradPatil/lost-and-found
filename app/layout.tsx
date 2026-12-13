import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import Link from "next/link";
import { REPO_URL, SITE_URL } from "@/lib/site";
import "./globals.css";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

const description = "An open-source library of creative 404 pages. Preview them live, copy the code, ship it in HTML, React or Next.js.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Lost & Found: 404 pages worth getting lost on", template: "%s · Lost & Found" },
  description,
  openGraph: { siteName: "Lost & Found", type: "website", images: "/og.jpg" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col bg-ink font-sans text-paper">
        <header className="sticky top-0 z-40 border-b border-line bg-ink/80 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5 sm:px-8">
            <Link href="/" className="group flex items-center gap-2.5">
              <span className="grid h-6 place-items-center rounded-md border border-dashed border-line-strong px-1.5 font-mono text-[10px] text-muted transition group-hover:border-accent group-hover:text-accent">
                404
              </span>
              <span className="font-serif text-xl leading-none">Lost &amp; Found</span>
            </Link>
            <nav className="flex items-center gap-4 text-sm text-muted sm:gap-6">
              <Link href="/#gallery" className="transition hover:text-paper">Browse</Link>
              <Link href="/docs" className="transition hover:text-paper">Docs</Link>
              <Link href="/contribute" className="transition hover:text-paper">Contribute</Link>
              {REPO_URL ? (
                <a href={REPO_URL} className="hidden transition hover:text-paper sm:inline">GitHub</a>
              ) : (
                <span className="hidden font-mono text-xs md:inline">MIT · open source</span>
              )}
            </nav>
          </div>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <p>Lost &amp; Found. Open-source 404 pages, MIT licensed.</p>
            <p className="font-mono text-xs">Every page here is hand-built. Ideas from the web, code from scratch.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
