import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Aura Lounge | Tactile Interactive Studio",
  description:
    "Step out of the boardroom into Aura Lounge — a quiet, precision-built interactive studio featuring RELAY, PULSE, and CADENCE.",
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
