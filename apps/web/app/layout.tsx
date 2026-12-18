import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";

import "@workspace/ui/globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SITE_FEATURES } from "@/lib/site-config";
import { cn } from "@workspace/ui/lib/utils";

// ── Typography Setup for Aura BPO ──────────────────────────────────
// Primary UI & Body: Plus Jakarta Sans — razor-sharp enterprise clarity
const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

// Headings & Display: LEMON MILK (testing preview — easy swap back to Outfit)
const lemonMilk = localFont({
  src: [
    { path: "./fonts/lemon-milk-light.woff", weight: "300", style: "normal" },
    { path: "./fonts/lemon-milk-regular.woff", weight: "400", style: "normal" },
    { path: "./fonts/lemon-milk-medium.woff", weight: "500", style: "normal" },
    { path: "./fonts/lemon-milk-medium.woff", weight: "600", style: "normal" },
    { path: "./fonts/lemon-milk-bold.woff", weight: "700", style: "normal" },
  ],
  variable: "--font-heading",
  display: "swap",
});

// Monospace: Geist Mono — for numbers, telemetry & badges
const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: {
    default: "Aura Connect BPO | Global Customer Support, Finance & Operations",
    template: "%s | Aura Connect BPO",
  },
  description:
    "Scale global customer support, technical helpdesks, finance & accountancy, and back-office operations with dedicated full-time teams built around your tools.",
  keywords: [
    "global BPO outsourcing",
    "dedicated customer support teams",
    "24/7 omnichannel customer experience",
    "back-office operations outsourcing",
    "technical support outsourcing",
    "finance and accountancy outsourcing",
    "Aura Connect BPO",
  ],
  icons: {
    icon: "/logo/logo-icon.svg",
    shortcut: "/logo/logo-icon.svg",
    apple: "/logo/logo-icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      style={SITE_FEATURES.enableDarkMode ? undefined : { colorScheme: "light" }}
      className={cn(
        "antialiased",
        !SITE_FEATURES.enableDarkMode && "light",
        plusJakartaSans.variable,
        lemonMilk.variable,
        fontMono.variable,
        "font-sans"
      )}
    >
      <body className="min-h-screen bg-background text-foreground font-sans">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
