import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "@workspace/ui/globals.css";
import { TooltipProvider } from "@workspace/ui/components/tooltip";
import { Toaster } from "@workspace/ui/components/toast";
import { cn } from "@workspace/ui/lib/utils";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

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

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Aura CMS | Enterprise Content & Operations Portal",
  description:
    "Manage services, industries, case studies, insights, careers, candidate applications, leads, and media assets with instant live publishing.",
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
      className={cn(
        "antialiased light",
        plusJakartaSans.variable,
        lemonMilk.variable,
        fontMono.variable,
        "font-sans"
      )}
      style={{ colorScheme: "light" }}
    >
      <body className="min-h-screen bg-muted/30 text-foreground font-sans">
        <TooltipProvider>
          <Toaster>{children}</Toaster>
        </TooltipProvider>
      </body>
    </html>
  );
}
