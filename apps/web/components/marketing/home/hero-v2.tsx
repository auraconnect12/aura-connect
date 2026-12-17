"use client";

import type { HeroSectionContent } from "@/components/marketing/home/hero-section";
import { OrbitCardsHero } from "@/components/ui/orbit-cards-hero";

function splitHeadlineLines(headline?: string): [string, string] {
  const clean = (headline || "Scale your operations. Deliver world-class support.").trim();
  const sentenceParts = clean
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentenceParts.length >= 2) {
    return [sentenceParts[0]!, sentenceParts.slice(1).join(" ")];
  }

  const words = clean.split(/\s+/);
  if (words.length <= 2) return [clean, "Built for enterprise scale."];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

export function HeroV2Section({ content }: { content?: HeroSectionContent }) {
  const [line1, line2] = splitHeadlineLines(content?.headline);

  return (
    <OrbitCardsHero
      eyebrow={content?.eyebrow || "Enterprise BPO & Strategic Customer Operations"}
      titleLine1={line1}
      titleLine2={line2}
      subtitle={
        content?.subtext ||
        "Dedicated 24/7 customer care teams, certified technical support, and high-volume back-office execution aligned to your global timezones."
      }
      primaryCta={content?.ctaLabel || "Get a Proposal"}
      secondaryCta="Explore Services"
    />
  );
}

export default HeroV2Section;
