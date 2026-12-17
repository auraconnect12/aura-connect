"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@workspace/ui/lib/utils";
import { InteractiveHalftoneCore } from "@/components/ui/halftone-core";

const VERIFIED_BPO_IMAGES = {
  floor:
    "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=700&q=80",
  briefing:
    "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=700&q=80",
};

const ORBIT_RING_CSS = `
.ohv2-bg-grid{background-image:radial-gradient(rgba(15,21,35,.07) 1px,transparent 1px);background-size:28px 28px;mask-image:radial-gradient(ellipse 80% 78% at 50% 56%,#000 35%,transparent 100%)}
.ohv2-scene{perspective:1850px;perspective-origin:50% 52%}
.ohv2-world{position:relative;width:100%;height:100%;transform-style:preserve-3d}
.ohv2-ringwrap{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d;pointer-events:none}
.ohv2-orb{position:absolute;left:0;top:0;transform-style:preserve-3d;transform:rotateX(14.5deg) rotateZ(-2.2deg)}
.ohv2-spin,.ohv2-pnl{position:absolute;left:0;top:0;transform-style:preserve-3d}
.ohv2-path{position:absolute;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(15,21,35,.12);clip-path:inset(0 0 48% 0)}
.ohv2-st{position:absolute;overflow:hidden;transition:opacity .45s}
.ohv2-pn{position:absolute;left:0;top:0;border-radius:13px;overflow:hidden}
.ohv2-pn.glass{background:linear-gradient(125deg,rgba(255,255,255,.97),rgba(244,248,252,.94) 55%,rgba(232,240,247,.95));box-shadow:inset 0 0 0 1px rgba(255,255,255,.95),inset 0 -8px 18px rgba(15,21,35,.04),0 12px 26px -12px rgba(15,21,35,.22)}
.ohv2-pn.tile{background:#182238 center/cover no-repeat;box-shadow:inset 0 0 0 1px rgba(255,255,255,.55)}
.ohv2-pn.drk{background:linear-gradient(120deg,var(--forest,#0F1523),var(--forest-surface,#182238) 68%,#263854);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}
.ohv2-pn .ct{position:absolute;inset:0;transition:opacity .35s}
.ohv2-bk .ohv2-pn .ct{opacity:0}
.ohv2-bk .ohv2-pn,.ohv2-bk .ohv2-pn.tile,.ohv2-bk .ohv2-pn.drk{background:rgba(239,243,248,.78)!important;box-shadow:inset 0 0 0 1px rgba(15,21,35,.06)}
.ohv2-pn i{position:absolute;left:15px;top:50%;width:26px;height:26px;margin-top:-13px;border-radius:7px;display:grid;place-items:center}
.ohv2-pn i svg{width:13px;height:13px}
.ohv2-pn b{position:absolute;left:50px;right:12px;font-family:var(--font-heading),sans-serif;font-size:13px;font-weight:700;letter-spacing:-.01em;color:var(--forest,#0F1523);line-height:17px;white-space:nowrap}
.ohv2-pn small{position:absolute;left:50px;right:12px;font-family:var(--font-sans),sans-serif;font-size:10.5px;font-weight:500;color:#52607A;white-space:nowrap}
.ohv2-pn.drk b{color:#ffffff}
.ohv2-pn.drk small{color:#a4b3c9}
.ohv2-ic-c{background:linear-gradient(145deg,#22c5d4,var(--primary,#17ACBA))}
.ohv2-ic-n{background:linear-gradient(145deg,#1e293b,#0F1523)}
.ohv2-ic-s{background:linear-gradient(145deg,#38bdf8,#0284c7)}
.ohv2-ic-e{background:linear-gradient(145deg,#2dd4bf,#0d9488)}

@keyframes ohv2-floatA{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-7px) rotate(-2deg)}}
@keyframes ohv2-floatB{0%,100%{transform:translateY(0) rotate(3deg)}50%{transform:translateY(-7px) rotate(2deg)}}
@keyframes ohv2-eq{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.45)}}
@keyframes ohv2-pulse{0%{stroke-dashoffset:28;opacity:0}12%{opacity:1}65%{opacity:1}80%,100%{stroke-dashoffset:-300;opacity:0}}
@keyframes ohv2-spin{to{transform:rotate(360deg)}}

.ohv2-floatL{animation:ohv2-floatA 6s ease-in-out infinite}
.ohv2-floatR{animation:ohv2-floatB 6.6s ease-in-out infinite}
.ohv2-wave b{width:2.5px;border-radius:2px;background:var(--primary,#17ACBA);animation:ohv2-eq 1.2s ease-in-out infinite}
.ohv2-wave b:nth-child(1){height:5px;animation-delay:-.2s}
.ohv2-wave b:nth-child(2){height:11px;animation-delay:-.5s}
.ohv2-wave b:nth-child(3){height:15px;animation-delay:-.1s}
.ohv2-wave b:nth-child(4){height:11px;animation-delay:-.7s}
.ohv2-wave b:nth-child(5){height:5px;animation-delay:-.35s}
.ohv2-spline-pulse{stroke:var(--primary,#17ACBA);stroke-width:1.7;stroke-linecap:round;stroke-dasharray:28 560;animation:ohv2-pulse 4.8s cubic-bezier(.45,0,.3,1) infinite}
.ohv2-seal{animation:ohv2-spin 24s linear infinite}
.ohv2-still *,.ohv2-still *::before{animation:none!important}
`;

const ICON_PULSE =
  '<svg viewBox="0 0 14 14" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 7h2.4l1.7-4 2.4 8 1.7-4h2.8"/></svg>';
const ICON_SHIELD =
  '<svg viewBox="0 0 14 14" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 1.3L12 3.3v3.5c0 2.9-2.1 5.1-5 5.9-2.9-.8-5-3-5-5.9V3.3L7 1.3z"/><path d="M4.8 7.1l1.5 1.5 3-3.1"/></svg>';
const ICON_GLOBE =
  '<svg viewBox="0 0 14 14" fill="none" stroke="#fff" strokeWidth="1.4"><circle cx="7" cy="7" r="5.3"/><path d="M1.9 7h10.2M7 1.7c1.6 1.5 2.4 3.3 2.4 5.3s-.8 3.8-2.4 5.3c-1.6-1.5-2.4-3.3-2.4-5.3S5.4 3.2 7 1.7z"/></svg>';

type OrbitPanel = [
  number,
  number,
  number,
  number,
  "card" | "drkCard" | "tile" | "glass",
  [string, string, string, string] | string
];

// Spread out cleanly for R=348px orbiting around 390px Interactive Halftone Core
const ORBIT_PANELS: OrbitPanel[] = [
  [-18, 34, -40, 72, "card", ["ohv2-ic-c", "98.4% CSAT", "Omnichannel Care", ICON_PULSE]],
  [-4, 33, 66, 68, "card", ["ohv2-ic-n", "45s Response", "Tier-2 Tech Desk", ICON_SHIELD]],
  [46, 35, 18, 70, "card", ["ohv2-ic-e", "14-Day Launch", "Dedicated Teams", ICON_GLOBE]],
  [-48, 25, 56, 74, "tile", "floor"],
  [44, 25, 118, 66, "tile", "briefing"],
  [-98, 33, -28, 72, "card", ["ohv2-ic-s", "SOC-2 & ISO", "Verified Security", ICON_SHIELD]],
  [104, 33, -24, 70, "drkCard", ["ohv2-ic-c", "40% Savings", "Scalable Teams", ICON_PULSE]],
  [-110, 22, 66, 66, "tile", "briefing"],
  [-136, 17, 42, 62, "glass", ""],
  [124, 33, 84, 68, "card", ["ohv2-ic-n", "24/7/365", "Follow-the-Sun", ICON_GLOBE]],
  [158, 32, -20, 72, "card", ["ohv2-ic-e", "99.4% SLA", "Weekly QA Audits", ICON_SHIELD]],
  [182, 24, 56, 70, "tile", "floor"],
  [-158, 20, -20, 74, "glass", ""],
  [-176, 18, 110, 50, "glass", ""],
];

const MOBILE_ORBIT_CARDS = [
  { metric: "98.4% CSAT", detail: "Omnichannel Voice & Chat" },
  { metric: "45s Response", detail: "Tier-2 Tech Triage" },
  { metric: "14-Day Launch", detail: "Dedicated Brand Teams" },
  { metric: "SOC-2 & ISO", detail: "Zero Local Data Risk" },
  { metric: "40% Savings", detail: "Flexible Team Retainers" },
  { metric: "99.4% SLA", detail: "Weekly QA Calibration" },
];

function renderPanelInner(
  kind: OrbitPanel[4],
  extra: OrbitPanel[5],
  widthPx: string,
  heightPx: number
) {
  if (kind === "card" || kind === "drkCard") {
    const [icClass, title, sub, iconSvg] = extra as [string, string, string, string];
    const cls = kind === "drkCard" ? "ohv2-pn drk" : "ohv2-pn glass";
    return `<div class="${cls}" style="width:${widthPx}px;height:${heightPx}px;"><div class="ct"><i class="${icClass}">${iconSvg}</i><b style="top:${heightPx / 2 - 18}px">${title}</b><small style="top:${heightPx / 2 + 2}px">${sub}</small></div></div>`;
  }
  if (kind === "tile") {
    const url =
      VERIFIED_BPO_IMAGES[extra as keyof typeof VERIFIED_BPO_IMAGES] ||
      VERIFIED_BPO_IMAGES.floor;
    return `<div class="ohv2-pn tile" style="width:${widthPx}px;height:${heightPx}px;background-image:linear-gradient(135deg,rgba(15,21,35,0.26),rgba(23,172,186,0.16)),url(${url});background-position:50% 42%"></div>`;
  }
  return `<div class="ohv2-pn glass" style="width:${widthPx}px;height:${heightPx}px"></div>`;
}

export interface OrbitHeroProps {
  eyebrow?: string;
  titleLine1?: string;
  titleLine2?: string;
  subtitle?: string;
  primaryCta?: string;
  secondaryCta?: string;
  ringSeconds?: number;
  className?: string;
}

export function OrbitCardsHero({
  eyebrow = "Enterprise BPO & Strategic Operations",
  titleLine1 = "Scale your operations.",
  titleLine2 = "Deliver world-class support.",
  subtitle = "Dedicated 24/7 customer care teams, certified technical support, and high-volume back-office execution aligned to your global timezones.",
  primaryCta = "Get a Proposal",
  secondaryCta = "Explore Services",
  ringSeconds = 42,
  className,
}: OrbitHeroProps) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const spinRef = React.useRef<HTMLDivElement>(null);

  React.useLayoutEffect(() => {
    const rootEl = stageRef.current;
    const spin = spinRef.current;
    if (!rootEl || !spin) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || (typeof location !== "undefined" && /[?&]still/.test(location.search))) {
      rootEl.classList.add("ohv2-still");
    }

    const R = 348;
    const MAXSTEP = 3.4;
    const SPEED = 360 / ringSeconds;

    spin.innerHTML = "";
    spin.parentNode?.querySelector(".ohv2-path")?.remove();

    const path = document.createElement("div");
    path.className = "ohv2-path";
    path.style.cssText = `width:${2 * (R + 3)}px;height:${2 * (R + 3)}px;left:${-(R + 3)}px;top:${-(R + 3)}px;transform:translateY(-42px) rotateX(90deg)`;
    spin.parentNode?.insertBefore(path, spin);

    const panels = ORBIT_PANELS.map((p) => {
      const [phi, arc, y, H, kind, extra] = p;
      const n = Math.ceil(arc / MAXSTEP);
      const d = arc / n;
      const rad = Math.PI / 180;
      const W = R * arc * rad;
      const slice = W / n;
      const chord = 2 * R * Math.sin((d * rad) / 2) + 1.2;
      const el = document.createElement("div");
      el.className = "ohv2-pnl";

      let html = "";
      for (let i = 0; i < n; i++) {
        const a = phi - arc / 2 + d * (i + 0.5);
        html += `<div class="ohv2-st" style="width:${chord.toFixed(2)}px;height:${H}px;left:${(-chord / 2).toFixed(2)}px;top:${y - H / 2}px;transform:rotateY(${a.toFixed(3)}deg) translateZ(${(R * Math.cos((d * rad) / 2)).toFixed(2)}px)"><div style="position:absolute;top:0;left:${(-(i * slice) - (chord - slice) / 2).toFixed(2)}px">${renderPanelInner(kind, extra, W.toFixed(1), H)}</div></div>`;
      }
      el.innerHTML = html;
      spin.appendChild(el);
      return { el, phi, back: null as boolean | null };
    });

    const place = (a: number) => {
      spin.style.transform = `rotateY(${a.toFixed(2)}deg)`;
      panels.forEach((p) => {
        const b = Math.cos(((p.phi + a) * Math.PI) / 180) < 0.02;
        if (b !== p.back) {
          p.back = b;
          p.el.classList.toggle("ohv2-bk", b);
        }
      });
    };

    place(0);
    if (rootEl.classList.contains("ohv2-still")) return () => path.remove();

    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      place(((now - t0) / 1000) * SPEED);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      path.remove();
    };
  }, [ringSeconds]);

  return (
    <section
      aria-label="Aura Global BPO Operations Hero"
      className={cn(
        "relative w-full min-h-[620px] md:min-h-[max(700px,calc(100dvh-5rem))] flex flex-col justify-between bg-gradient-to-b from-background via-background to-muted/20 border-b border-border/50 overflow-hidden",
        className
      )}
    >
      <style>{ORBIT_RING_CSS}</style>

      {/* Architectural Full-Height Dotted Matrix + Subtle Concentric Rings Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 ohv2-bg-grid"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:flex items-center justify-center absolute inset-x-0 bottom-[-40px] h-[680px] z-0"
      >
        <div className="size-[520px] xl:size-[580px] rounded-full border border-border/45" />
        <div className="absolute size-[780px] xl:size-[860px] rounded-full border border-border/30" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl xl:max-w-[1480px] px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 lg:pt-10 pb-5 sm:pb-6 flex-1 flex flex-col justify-between">
        {/* ── 1. Controlled Centered Copy Matching Aura Site Proportions ── */}
        <div className="relative z-20 flex flex-col items-center text-center max-w-4xl mx-auto">
          <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-forest-surface font-mono mb-3 block">
            {eyebrow}
          </span>

          <h1 className="text-3xl sm:text-4xl lg:text-[2.7rem] xl:text-[2.95rem] font-bold font-heading tracking-[-0.005em] leading-[1.15] text-foreground">
            <span className="block">{titleLine1}</span>
            <span className="block text-primary mt-0.5">{titleLine2}</span>
          </h1>

          <p className="mt-3.5 text-sm sm:text-base lg:text-lg text-muted-foreground leading-relaxed max-w-2xl font-normal">
            {subtitle}
          </p>

          {/* Standard Aura Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5 w-full sm:w-auto">
            <Link
              href="/contact"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm sm:text-base font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover active:translate-y-px"
            >
              <span>{primaryCta}</span>
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                strokeWidth={2}
                className="size-4"
              />
            </Link>
            <Link
              href="/services"
              className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg border border-border bg-background px-6 py-3 text-sm sm:text-base font-medium text-foreground transition-colors hover:bg-muted active:translate-y-px"
            >
              {secondaryCta}
            </Link>
          </div>
        </div>

        {/* ── 2. Desktop / Tablet Expanded Full-Height Halftone Spring Core + 3D Orbiting Cards ── */}
        <div
          ref={stageRef}
          className="hidden md:flex flex-1 flex-col justify-center relative mt-2 min-h-[410px] w-full"
        >
          {/* Rotating BPO Stamp positioned gracefully top-right inside desktop stage */}
          <div
            aria-hidden="true"
            className="hidden xl:flex items-center justify-center absolute right-10 -top-12 size-24 pointer-events-none"
          >
            <svg className="size-24 ohv2-seal" viewBox="0 0 96 96">
              <defs>
                <path
                  id="ohv2-circ"
                  d="M48 48m-37 0a37 37 0 1 1 74 0a37 37 0 1 1 -74 0"
                />
              </defs>
              <text
                fill="currentColor"
                className="text-foreground font-mono text-[7.5px] font-bold tracking-[0.17em]"
              >
                <textPath href="#ohv2-circ" startOffset="0" textLength="224">
                  AURA BPO • 24/7 GLOBAL OPS •
                </textPath>
              </text>
            </svg>
            <svg className="absolute size-6" viewBox="-15 -15 30 30">
              <path
                d="M0-15C1-4 3-1.6 13 0C3 1.6 1 4 0 15C-1 4-3 1.6-13 0C-3-1.6-1-4 0-15Z"
                fill="var(--primary,#17ACBA)"
              />
            </svg>
          </div>

          {/* Wide Animated Spline Connectors linking Side Floating Cards into the Orbit */}
          <svg
            className="pointer-events-none hidden lg:block absolute inset-0 w-full h-full z-0"
            viewBox="0 0 1400 500"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M150 205 C175 315 265 360 390 350"
              fill="none"
              stroke="rgba(15,21,35,0.12)"
              strokeWidth="1.2"
            />
            <path
              className="ohv2-spline-pulse"
              d="M150 205 C175 315 265 360 390 350"
              fill="none"
            />
            <path
              d="M1250 220 C1225 320 1135 360 1010 350"
              fill="none"
              stroke="rgba(15,21,35,0.12)"
              strokeWidth="1.2"
            />
            <path
              className="ohv2-spline-pulse"
              style={{ animationDelay: "2.2s" }}
              d="M1250 220 C1225 320 1135 360 1010 350"
              fill="none"
            />
          </svg>

          {/* Left Floating BPO Card */}
          <div className="hidden lg:block absolute left-0 xl:left-4 top-4 xl:top-6 z-10 w-[232px] xl:w-[248px] rounded-2xl border border-border/80 bg-background/95 backdrop-blur-xs p-5 shadow-md ohv2-floatL">
            <div className="mb-3 flex size-9 items-center justify-center gap-0.5 rounded-lg bg-primary/10 border border-primary/20 ohv2-wave">
              <b />
              <b />
              <b />
              <b />
              <b />
            </div>
            <h4 className="font-heading text-xs sm:text-[13px] font-bold uppercase tracking-[-0.005em] text-foreground">
              24/7 Voice &amp; Care Teams
            </h4>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              Dedicated specialists calibrated to your brand tone across voice, chat, and email.
            </p>
          </div>

          {/* Right Floating BPO Card */}
          <div className="hidden lg:block absolute right-0 xl:right-4 top-8 xl:top-10 z-10 w-[232px] xl:w-[248px] rounded-2xl border border-border/80 bg-background/95 backdrop-blur-xs p-5 shadow-md ohv2-floatR">
            <div className="mb-3 flex items-center -space-x-1.5">
              {["NY", "LDN", "SG"].map((hub) => (
                <span
                  key={hub}
                  className="inline-flex size-7 items-center justify-center rounded-full bg-forest text-white font-mono text-[9px] font-bold border border-background"
                >
                  {hub}
                </span>
              ))}
              <span className="inline-flex size-7 items-center justify-center rounded-full bg-primary text-white font-mono text-[9px] font-bold border border-background">
                4+
              </span>
            </div>
            <h4 className="font-heading text-xs sm:text-[13px] font-bold uppercase tracking-[-0.005em] text-foreground">
              Seamless SOP Sync
            </h4>
            <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
              Native workflow integration with zero disruption and weekly QA calibration.
            </p>
          </div>

          {/* Center 3D Scene: Larger 390px Interactive Halftone Core + Wider R=348px Orbiting Cards */}
          <div className="ohv2-scene absolute inset-0 flex items-center justify-center pointer-events-none pb-5">
            <div className="ohv2-world flex items-center justify-center">
              <div
                className="relative pointer-events-auto flex items-center justify-center"
                style={{ transform: "translateZ(0px)" }}
              >
                <InteractiveHalftoneCore size={390} dotGap={8} radius={96} />
              </div>

              <div className="ohv2-ringwrap">
                <div className="ohv2-orb">
                  <div className="ohv2-spin" ref={spinRef} />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Corners inside Expanded Full-Height Canvas */}
          <div className="hidden xl:flex flex-col gap-1.5 absolute left-4 bottom-0 z-10">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Audited Global Controls
            </span>
            <div className="flex items-center gap-1.5">
              {["SOC-2", "ISO 27001", "HIPAA", "PCI-DSS"].map((cert) => (
                <span
                  key={cert}
                  className="rounded-md border border-border/80 bg-background/90 px-2.5 py-1 font-mono text-[10px] font-bold text-foreground shadow-2xs"
                >
                  {cert}
                </span>
              ))}
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-2.5 absolute left-1/2 -translate-x-1/2 bottom-0 z-10 whitespace-nowrap rounded-full border border-border/60 bg-background/85 backdrop-blur-xs px-3.5 py-1">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
              99.4% SLA Adherence
            </span>
            <span className="text-border">&middot;</span>
            <span className="text-[11px] text-muted-foreground">
              Hover or click halftone core to interact
            </span>
          </div>
        </div>

        {/* ── 3. Mobile Responsive Layout (< 768px) ───────────────────────────── */}
        <div className="md:hidden mt-8 space-y-6">
          <div className="flex flex-col items-center">
            <InteractiveHalftoneCore size={270} dotGap={8} radius={72} />
            <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
              Tap or swipe halftone core
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-left">
            {MOBILE_ORBIT_CARDS.map((card) => (
              <div
                key={card.metric}
                className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-1"
              >
                <p className="font-heading text-xs font-bold text-foreground">
                  {card.metric}
                </p>
                <p className="text-[11px] text-muted-foreground leading-snug">
                  {card.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default OrbitCardsHero;
