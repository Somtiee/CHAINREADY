import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { ThemeProvider } from "@/components/theme-provider";
import { SITE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "ChainReady — Ship with confidence. Prove your readiness.",
    template: "%s — ChainReady",
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: "ChainReady" }],
  creator: "ChainReady",
  keywords: [
    "QIE",
    "QIE blockchain",
    "smart contract readiness",
    "Solidity static analysis",
    "deployment checklist",
    "Web3 developer tooling",
    "contract verification",
    "Hardhat",
    "Foundry",
  ],
  category: "developer tools",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE.url,
    siteName: SITE.name,
    title: "ChainReady — Ship with confidence. Prove your readiness.",
    description: SITE.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "ChainReady — Ship with confidence. Prove your readiness.",
    description: SITE.description,
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: ["/icon.svg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f3eb" },
    { media: "(prefers-color-scheme: dark)", color: "#111512" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
    >
      <body className="min-h-dvh font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
