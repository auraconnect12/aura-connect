import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aura Lounge | AURA DASH Studio",
  description:
    "Step out of the boardroom into Aura Lounge — a quiet, precision-built interactive geometric rhythm runner studio.",
};

export default function PlayLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden select-none">
      {children}
    </div>
  );
}
