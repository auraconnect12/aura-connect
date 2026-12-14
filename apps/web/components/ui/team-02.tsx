"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Linkedin01Icon,
  NewTwitterIcon,
  Mail01Icon,
  GithubIcon,
} from "@hugeicons/core-free-icons";

export interface TeamMember {
  name: string;
  role: string;
  specialty: string;
  image: string;
  socials?: {
    icon: React.ReactNode;
    label: string;
    link: string;
  }[];
  linkedinUrl?: string;
  xUrl?: string;
  githubUrl?: string;
  email?: string;
}

type SocialKind = "x" | "github";

function resolveMemberSocials(member: TeamMember): NonNullable<TeamMember["socials"]> {
  if (member.socials && member.socials.length > 0) {
    return member.socials;
  }
  const items: NonNullable<TeamMember["socials"]> = [];
  if (member.linkedinUrl) {
    items.push({
      icon: <HugeiconsIcon icon={Linkedin01Icon} strokeWidth={2} className="size-4" />,
      label: `${member.name} on LinkedIn`,
      link: member.linkedinUrl,
    });
  }
  if (member.xUrl) {
    items.push({
      icon: <HugeiconsIcon icon={NewTwitterIcon} strokeWidth={2} className="size-4" />,
      label: `${member.name} on X`,
      link: member.xUrl,
    });
  }
  if (member.githubUrl) {
    items.push({
      icon: <HugeiconsIcon icon={GithubIcon} strokeWidth={2} className="size-4" />,
      label: `${member.name} on GitHub`,
      link: member.githubUrl,
    });
  }
  if (member.email) {
    items.push({
      icon: <HugeiconsIcon icon={Mail01Icon} strokeWidth={2} className="size-4" />,
      label: `Email ${member.name}`,
      link: `mailto:${member.email}`,
    });
  }
  return items;
}

function buildSocials(name: string, email: string, third: SocialKind): TeamMember["socials"] {
  return [
    {
      icon: <HugeiconsIcon icon={Linkedin01Icon} strokeWidth={2} className="size-4" />,
      label: `${name} on LinkedIn`,
      link: "https://linkedin.com",
    },
    third === "x"
      ? {
          icon: <HugeiconsIcon icon={NewTwitterIcon} strokeWidth={2} className="size-4" />,
          label: `${name} on X`,
          link: "https://x.com",
        }
      : {
          icon: <HugeiconsIcon icon={GithubIcon} strokeWidth={2} className="size-4" />,
          label: `${name} on GitHub`,
          link: "https://github.com",
        },
    {
      icon: <HugeiconsIcon icon={Mail01Icon} strokeWidth={2} className="size-4" />,
      label: `Email ${name}`,
      link: `mailto:${email}`,
    },
  ];
}

// Leadership identities are intentionally distinct from client testimonial
// authors so no person appears as both Aura staff and an external client.
export const DEFAULT_BPO_TEAM: TeamMember[] = [
  {
    name: "Daniel Whitmore",
    role: "Chief Operating Officer",
    specialty: "16 yrs Global CX Operations",
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80",
    socials: buildSocials("Daniel Whitmore", "daniel@aura.com", "x"),
  },
  {
    name: "Amara Okafor",
    role: "VP of Workforce & QA",
    specialty: "Specialized in 24/7 Elastic Capacity",
    image:
      "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=800&q=80",
    socials: buildSocials("Amara Okafor", "amara@aura.com", "x"),
  },
  {
    name: "Imran Siddiqui",
    role: "Head of SLA & Governance",
    specialty: "Fintech & Incident Triage Lead",
    image:
      "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?auto=format&fit=crop&w=800&q=80",
    socials: buildSocials("Imran Siddiqui", "imran@aura.com", "github"),
  },
  {
    name: "Nadia Laurent",
    role: "Director of Global Delivery",
    specialty: "Multilingual 24/7 Operations",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80",
    socials: buildSocials("Nadia Laurent", "nadia@aura.com", "x"),
  },
];


interface Team02Props {
  team?: TeamMember[];
  eyebrow?: string;
  headline?: string;
  subtext?: string;
  className?: string;
}

export function Team02({
  team = DEFAULT_BPO_TEAM,
  eyebrow,
  headline,
  subtext,
  className,
}: Team02Props) {
  return (
    <section
      id="team"
      className={`w-full py-20 sm:py-28 bg-background border-t border-border/40 scroll-mt-20 overflow-hidden ${
        className ?? ""
      }`}
    >
      <div className="mx-auto max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-12 sm:gap-16">
          {/* ── Top Header Section (Aligned with Site Design) ── */}
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true }}
            transition={{
              duration: 0.6,
              ease: [0.21, 0.47, 0.32, 0.98],
            }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-6"
          >
            <div className="max-w-2xl">
              <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface dark:text-primary font-mono mb-3 block">
                {eyebrow || "Executive Leadership"}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-[2.3rem] font-bold tracking-[-0.005em] text-foreground font-heading leading-[1.2]">
                {headline || "Engineered by veterans of enterprise scale."}
              </h2>
            </div>
            <p className="text-base sm:text-lg text-muted-foreground max-w-md leading-relaxed">
              {subtext ||
                "Our operations directors and QA architects bring decades of collective governance across high-stakes customer care and technical helpdesks."}
            </p>
          </motion.div>

          {/* ── 4-Column Responsive Executive Cards ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7 w-full">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ y: 32, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.08,
                  ease: [0.21, 0.47, 0.32, 0.98],
                }}
                className="group flex flex-col items-start"
              >
                {/* Image Container with Sophisticated Overlays */}
                <div className="relative w-full aspect-[4/5] sm:h-84 overflow-hidden rounded-2xl bg-muted border border-border/50 shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={member.image}
                    alt={member.name}
                    loading="lazy"
                    className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
                  />

                  {/* Gradient Hover Curtain */}
                  <div className="absolute inset-0 bg-gradient-to-t from-forest/90 via-forest/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-4 sm:p-5">
                    {/* Specialty Chip */}
                    <span className="text-[11px] font-mono text-white/90 bg-white/10 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/15 line-clamp-1 max-w-[55%]">
                      {member.specialty}
                    </span>

                    {/* Social Action Buttons */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {resolveMemberSocials(member).map((social, idx) => (
                        <a
                          key={idx}
                          href={social.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={social.label}
                          className="flex size-8 sm:size-8.5 items-center justify-center rounded-lg bg-white/95 dark:bg-forest-surface text-foreground hover:bg-primary hover:text-primary-foreground backdrop-blur-md transition-colors shadow-xs"
                        >
                          {social.icon}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Name, Role & Specialty Details */}
                <div className="flex flex-col mt-3.5 sm:mt-4 w-full">
                  <h3 className="text-base sm:text-lg font-medium text-foreground font-heading tracking-normal leading-snug group-hover:text-primary transition-colors">
                    {member.name}
                  </h3>
                  <p className="text-xs sm:text-[13px] font-mono font-medium text-forest-surface dark:text-primary mt-0.5">
                    {member.role}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                    {member.specialty}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Team02;
