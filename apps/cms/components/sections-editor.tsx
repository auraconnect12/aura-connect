"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  ArrowUpRight01Icon,
  Delete02Icon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import type {
  AboutHeroPayload,
  AboutStoryPayload,
  ArchivesPagesPayload,
  CapacityPlannerPagePayload,
  CareersPagePayload,
  HomeAboutPayload,
  HomeCtaPayload,
  HomeEngagementPayload,
  HomeExtrasPayload,
  HomeFaqsPayload,
  HomeHeroPayload,
  HomeHowItWorksPayload,
  HomeLogoCloudPayload,
  LegalPagesPayload,
  RoiEstimatorPagePayload,
  SecurityPagePayload,
  ServicesPagePayload,
  SiteGlobalPayload,
  StatusPagePayload,
} from "@workspace/db";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Textarea } from "@workspace/ui/components/textarea";
import { toast } from "@workspace/ui/components/toast";
import { cn } from "@workspace/ui/lib/utils";
import { MediaPicker } from "@/components/media-picker";
import {
  ArchivesPagesPanel,
  CapacityPlannerPanel,
  CareersPagePanel,
  EngagementModelsPanel,
  LegalPagesPanel,
  LogoCloudPanel,
  RoiEstimatorPanel,
  StatusPagePanel,
} from "@/components/sections-extra-panels";
import { saveSiteSectionAction } from "@/lib/actions";

interface SectionRow {
  key: string;
  label: string;
  category: string;
  payload: Record<string, unknown>;
}

const SECTION_NAV = [
  { key: "home.hero", group: "Home Page", label: "Hero Banner", previewPath: "/" },
  { key: "home.logoCloud", group: "Home Page", label: "Client Logo Cloud", previewPath: "/#clients" },
  { key: "home.about", group: "Home Page", label: "Who We Are", previewPath: "/#about" },
  { key: "home.howItWorks", group: "Home Page", label: "How It Works", previewPath: "/#how-it-works" },
  { key: "home.engagement", group: "Home Page", label: "Engagement Models", previewPath: "/#engagement-models" },
  { key: "home.extras", group: "Home Page", label: "Section Headings", previewPath: "/#services" },
  { key: "home.faqs", group: "Home Page", label: "Home FAQs", previewPath: "/#faqs" },
  { key: "home.cta", group: "Home Page", label: "Global Bottom CTA", previewPath: "/" },
  { key: "about.hero", group: "About Page", label: "About Hero & Card", previewPath: "/about" },
  { key: "about.story", group: "About Page", label: "Story, Ledger & Values", previewPath: "/about" },
  { key: "services.page", group: "Services & Careers", label: "Services Page Copy", previewPath: "/services" },
  { key: "careers.page", group: "Services & Careers", label: "Careers Hero & Academy", previewPath: "/careers" },
  { key: "archives.pages", group: "Services & Careers", label: "Archive Hub Headers", previewPath: "/industries" },
  { key: "tools.roiEstimator", group: "Calculators & Trust", label: "ROI Calculator Rates", previewPath: "/services#roi-estimator" },
  { key: "tools.capacityPlanner", group: "Calculators & Trust", label: "Erlang-C Planner", previewPath: "/capacity-planner" },
  { key: "tools.status", group: "Calculators & Trust", label: "SLA Status & Pillars", previewPath: "/status" },
  { key: "security.page", group: "Calculators & Trust", label: "Security & Compliance", previewPath: "/security" },
  { key: "legal.pages", group: "Legal & Compliance", label: "Privacy, Terms & Cookies", previewPath: "/privacy" },
  { key: "site.global", group: "Global Brand", label: "Footer & System Status", previewPath: "/" },
] as const;

export function SectionsEditor({
  sections,
  webAppUrl = "http://localhost:3000",
}: {
  sections: SectionRow[];
  webAppUrl?: string;
}) {
  const map = React.useMemo(() => {
    const out: Record<string, Record<string, unknown>> = {};
    for (const s of sections) out[s.key] = s.payload;
    return out;
  }, [sections]);

  const [activeKey, setActiveKey] = React.useState<string>("home.hero");
  const [hero, setHero] = React.useState<HomeHeroPayload>(
    () => map["home.hero"] as unknown as HomeHeroPayload
  );
  const [logoCloud, setLogoCloud] = React.useState<HomeLogoCloudPayload>(
    () => map["home.logoCloud"] as unknown as HomeLogoCloudPayload
  );
  const [about, setAbout] = React.useState<HomeAboutPayload>(
    () => map["home.about"] as unknown as HomeAboutPayload
  );
  const [hiw, setHiw] = React.useState<HomeHowItWorksPayload>(
    () => map["home.howItWorks"] as unknown as HomeHowItWorksPayload
  );
  const [engagement, setEngagement] = React.useState<HomeEngagementPayload>(
    () => map["home.engagement"] as unknown as HomeEngagementPayload
  );
  const [extras, setExtras] = React.useState<HomeExtrasPayload>(
    () => map["home.extras"] as unknown as HomeExtrasPayload
  );
  const [faqs, setFaqs] = React.useState<HomeFaqsPayload>(
    () => map["home.faqs"] as unknown as HomeFaqsPayload
  );
  const [cta, setCta] = React.useState<HomeCtaPayload>(
    () => map["home.cta"] as unknown as HomeCtaPayload
  );
  const [aboutHero, setAboutHero] = React.useState<AboutHeroPayload>(
    () => map["about.hero"] as unknown as AboutHeroPayload
  );
  const [aboutStory, setAboutStory] = React.useState<AboutStoryPayload>(
    () => map["about.story"] as unknown as AboutStoryPayload
  );
  const [servicesPage, setServicesPage] = React.useState<ServicesPagePayload>(
    () => map["services.page"] as unknown as ServicesPagePayload
  );
  const [careersPage, setCareersPage] = React.useState<CareersPagePayload>(
    () => map["careers.page"] as unknown as CareersPagePayload
  );
  const [archivesPages, setArchivesPages] = React.useState<ArchivesPagesPayload>(
    () => map["archives.pages"] as unknown as ArchivesPagesPayload
  );
  const [roiEstimator, setRoiEstimator] = React.useState<RoiEstimatorPagePayload>(
    () => map["tools.roiEstimator"] as unknown as RoiEstimatorPagePayload
  );
  const [capacityPlanner, setCapacityPlanner] =
    React.useState<CapacityPlannerPagePayload>(
      () => map["tools.capacityPlanner"] as unknown as CapacityPlannerPagePayload
    );
  const [statusPage, setStatusPage] = React.useState<StatusPagePayload>(
    () => map["tools.status"] as unknown as StatusPagePayload
  );
  const [securityPage, setSecurityPage] = React.useState<SecurityPagePayload>(
    () => map["security.page"] as unknown as SecurityPagePayload
  );
  const [legalPages, setLegalPages] = React.useState<LegalPagesPayload>(
    () => map["legal.pages"] as unknown as LegalPagesPayload
  );
  const [globalBrand, setGlobalBrand] = React.useState<SiteGlobalPayload>(
    () => map["site.global"] as unknown as SiteGlobalPayload
  );
  const [savingKey, setSavingKey] = React.useState<string | null>(null);

  async function saveSection(
    key: string,
    label: string,
    category: string,
    payload: object
  ) {
    setSavingKey(key);
    try {
      const res = await saveSiteSectionAction({
        key,
        label,
        category,
        payload: payload as Record<string, unknown>,
      });
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Section Published" : "Save Notice",
        description: res.message,
      });
    } finally {
      setSavingKey(null);
    }
  }

  const groups = Array.from(new Set(SECTION_NAV.map((n) => n.group)));
  const activeNav = SECTION_NAV.find((n) => n.key === activeKey) ?? SECTION_NAV[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-1">
            Full-Site Copy &amp; Visuals Studio
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
            Page Sections &amp; Headlines
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Manage copy across Home, About, Services, Security, and Footer. Need Contact Forms &amp; Confirmation Email?{" "}
            <Link href="/forms" className="text-primary underline font-medium">
              Open Forms Studio
            </Link>
            .
          </p>
        </div>
        <a
          href={`${webAppUrl.replace(/\/$/, "")}${activeNav.previewPath}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-xs font-semibold hover:bg-muted self-start sm:self-auto"
        >
          <span>Preview {activeNav.previewPath}</span>
          <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Grouped Section Navigation Rail */}
        <Card className="lg:col-span-3">
          <CardContent className="p-3 space-y-4">
            {groups.map((group) => (
              <div key={group} className="space-y-1">
                <div className="px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                  {group}
                </div>
                {SECTION_NAV.filter((n) => n.group === group).map((item) => {
                  const selected = activeKey === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setActiveKey(item.key)}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                        selected
                          ? "bg-primary text-primary-foreground font-semibold"
                          : "text-foreground/80 hover:bg-muted"
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Generous Editor Canvas */}
        <div className="lg:col-span-9 space-y-6">
          {activeKey === "home.hero" && (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">Home Hero Banner</CardTitle>
                <CardDescription className="text-xs">
                  Above-the-fold headline, subtext, proof bar, and hero photography.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Eyebrow Label</Label>
                    <Input
                      value={hero.eyebrow || ""}
                      onChange={(e) => setHero({ ...hero, eyebrow: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Primary Button Label</Label>
                    <Input
                      value={hero.ctaLabel || ""}
                      onChange={(e) => setHero({ ...hero, ctaLabel: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Hero Headline</Label>
                  <Input
                    value={hero.headline || ""}
                    onChange={(e) => setHero({ ...hero, headline: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Hero Subtext</Label>
                  <Textarea
                    rows={3}
                    value={hero.subtext || ""}
                    onChange={(e) => setHero({ ...hero, subtext: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Trust Proof Line</Label>
                  <Input
                    value={hero.trustLine || ""}
                    onChange={(e) => setHero({ ...hero, trustLine: e.target.value })}
                  />
                </div>
                <MediaPicker
                  label="Hero Background Image"
                  value={hero.backgroundImage || ""}
                  onChange={(url) => setHero({ ...hero, backgroundImage: url })}
                  folder="aura/hero"
                />
                <Button
                  type="button"
                  disabled={savingKey === "home.hero"}
                  onClick={() => saveSection("home.hero", "Home Hero Banner", "home", hero)}
                  className="bg-primary text-primary-foreground hover:bg-primary-hover"
                >
                  {savingKey === "home.hero" ? "Saving..." : "Save & Publish Hero"}
                </Button>
              </CardContent>
            </Card>
          )}

          {activeKey === "home.logoCloud" && (
            <LogoCloudPanel
              data={logoCloud}
              onChange={setLogoCloud}
              onSave={saveSection}
              saving={savingKey === "home.logoCloud"}
            />
          )}

          {activeKey === "home.engagement" && (
            <EngagementModelsPanel
              data={engagement}
              onChange={setEngagement}
              onSave={saveSection}
              saving={savingKey === "home.engagement"}
            />
          )}

          {activeKey === "home.about" && (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">Who We Are (Home)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Eyebrow Label</Label>
                    <Input
                      value={about.eyebrow || ""}
                      onChange={(e) => setAbout({ ...about, eyebrow: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Highlight KPI Stat (e.g. 40%)</Label>
                    <Input
                      value={about.statValue || ""}
                      onChange={(e) => setAbout({ ...about, statValue: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Section Headline</Label>
                  <Input
                    value={about.headline || ""}
                    onChange={(e) => setAbout({ ...about, headline: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Narrative Body</Label>
                  <Textarea
                    rows={3}
                    value={about.description || ""}
                    onChange={(e) => setAbout({ ...about, description: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>KPI Stat Caption</Label>
                    <Input
                      value={about.statDescription || ""}
                      onChange={(e) =>
                        setAbout({ ...about, statDescription: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Bottom Summary Line</Label>
                    <Input
                      value={about.bottomSummary || ""}
                      onChange={(e) =>
                        setAbout({ ...about, bottomSummary: e.target.value })
                      }
                    />
                  </div>
                </div>
                <MediaPicker
                  label="Who We Are Workspace Image"
                  value={about.imageUrl || ""}
                  onChange={(url) => setAbout({ ...about, imageUrl: url })}
                  folder="aura/about"
                />
                <Button
                  type="button"
                  disabled={savingKey === "home.about"}
                  onClick={() =>
                    saveSection("home.about", "Home Who We Are Section", "home", about)
                  }
                  className="bg-primary text-primary-foreground hover:bg-primary-hover"
                >
                  {savingKey === "home.about" ? "Saving..." : "Save & Publish About"}
                </Button>
              </CardContent>
            </Card>
          )}

          {activeKey === "home.howItWorks" && (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">How It Works Timeline</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Eyebrow</Label>
                    <Input
                      value={hiw.eyebrow || ""}
                      onChange={(e) => setHiw({ ...hiw, eyebrow: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>CTA Label</Label>
                    <Input
                      value={hiw.ctaLabel || ""}
                      onChange={(e) => setHiw({ ...hiw, ctaLabel: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Headline</Label>
                  <Input
                    value={hiw.headline || ""}
                    onChange={(e) => setHiw({ ...hiw, headline: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Subtext</Label>
                  <Textarea
                    rows={2}
                    value={hiw.subtext || ""}
                    onChange={(e) => setHiw({ ...hiw, subtext: e.target.value })}
                  />
                </div>
                <div className="space-y-3 pt-2 border-t">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Onboarding Steps ({hiw.steps?.length || 0})
                  </Label>
                  {(hiw.steps || []).map((st, idx) => (
                    <div key={idx} className="rounded-xl border p-4 space-y-2.5 bg-muted/20">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <Input
                          value={st.step}
                          onChange={(e) => {
                            const next = [...hiw.steps];
                            next[idx] = { ...st, step: e.target.value };
                            setHiw({ ...hiw, steps: next });
                          }}
                        />
                        <Input
                          className="md:col-span-3"
                          value={st.title}
                          onChange={(e) => {
                            const next = [...hiw.steps];
                            next[idx] = { ...st, title: e.target.value };
                            setHiw({ ...hiw, steps: next });
                          }}
                        />
                      </div>
                      <Textarea
                        rows={2}
                        value={st.description}
                        onChange={(e) => {
                          const next = [...hiw.steps];
                          next[idx] = { ...st, description: e.target.value };
                          setHiw({ ...hiw, steps: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  disabled={savingKey === "home.howItWorks"}
                  onClick={() =>
                    saveSection("home.howItWorks", "Home How It Works Timeline", "home", hiw)
                  }
                  className="bg-primary text-primary-foreground hover:bg-primary-hover"
                >
                  {savingKey === "home.howItWorks" ? "Saving..." : "Save & Publish Timeline"}
                </Button>
              </CardContent>
            </Card>
          )}

          {activeKey === "home.extras" && (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">
                  Home Section Headings (Services, Industries, Engagement, Team &amp; Reviews)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="rounded-xl border p-4 space-y-3">
                  <Label className="font-mono text-xs uppercase text-primary">
                    Services Carousel Header
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      value={extras.servicesEyebrow || ""}
                      onChange={(e) =>
                        setExtras({ ...extras, servicesEyebrow: e.target.value })
                      }
                      placeholder="Eyebrow"
                    />
                    <Input
                      value={extras.servicesHeadline || ""}
                      onChange={(e) =>
                        setExtras({ ...extras, servicesHeadline: e.target.value })
                      }
                      placeholder="Headline"
                    />
                  </div>
                  <Textarea
                    rows={2}
                    value={extras.servicesSubtext || ""}
                    onChange={(e) =>
                      setExtras({ ...extras, servicesSubtext: e.target.value })
                    }
                    placeholder="Optional subtext"
                  />
                </div>

                <div className="rounded-xl border p-4 space-y-3">
                  <Label className="font-mono text-xs uppercase text-primary">
                    Industries Tree Header
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <Input
                      value={extras.industriesEyebrow || ""}
                      onChange={(e) =>
                        setExtras({ ...extras, industriesEyebrow: e.target.value })
                      }
                      placeholder="Eyebrow"
                    />
                    <Input
                      value={extras.industriesHeadline || ""}
                      onChange={(e) =>
                        setExtras({ ...extras, industriesHeadline: e.target.value })
                      }
                      placeholder="Headline"
                    />
                    <Input
                      value={extras.industriesCommandLabel || ""}
                      onChange={(e) =>
                        setExtras({
                          ...extras,
                          industriesCommandLabel: e.target.value,
                        })
                      }
                      placeholder="Root Node Pill"
                    />
                  </div>
                  <Textarea
                    rows={2}
                    value={extras.industriesSubtext || ""}
                    onChange={(e) =>
                      setExtras({ ...extras, industriesSubtext: e.target.value })
                    }
                  />
                </div>

                <div className="rounded-xl border p-4 space-y-3">
                  <Label className="font-mono text-xs uppercase text-primary">
                    Engagement Models Header
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      value={extras.engagementEyebrow}
                      onChange={(e) =>
                        setExtras({ ...extras, engagementEyebrow: e.target.value })
                      }
                      placeholder="Eyebrow"
                    />
                    <Input
                      value={extras.engagementHeadline}
                      onChange={(e) =>
                        setExtras({ ...extras, engagementHeadline: e.target.value })
                      }
                      placeholder="Headline"
                    />
                  </div>
                  <Textarea
                    rows={2}
                    value={extras.engagementSubtext}
                    onChange={(e) =>
                      setExtras({ ...extras, engagementSubtext: e.target.value })
                    }
                  />
                </div>

                <div className="rounded-xl border p-4 space-y-3">
                  <Label className="font-mono text-xs uppercase text-primary">
                    Leadership Team Header
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      value={extras.teamEyebrow}
                      onChange={(e) =>
                        setExtras({ ...extras, teamEyebrow: e.target.value })
                      }
                    />
                    <Input
                      value={extras.teamHeadline}
                      onChange={(e) =>
                        setExtras({ ...extras, teamHeadline: e.target.value })
                      }
                    />
                  </div>
                  <Textarea
                    rows={2}
                    value={extras.teamSubtext}
                    onChange={(e) =>
                      setExtras({ ...extras, teamSubtext: e.target.value })
                    }
                  />
                </div>

                <div className="rounded-xl border p-4 space-y-3">
                  <Label className="font-mono text-xs uppercase text-primary">
                    Testimonials Marquee Header
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input
                      value={extras.testimonialsEyebrow}
                      onChange={(e) =>
                        setExtras({ ...extras, testimonialsEyebrow: e.target.value })
                      }
                    />
                    <Input
                      value={extras.testimonialsHeadline}
                      onChange={(e) =>
                        setExtras({ ...extras, testimonialsHeadline: e.target.value })
                      }
                    />
                  </div>
                  <Textarea
                    rows={2}
                    value={extras.testimonialsSubtext}
                    onChange={(e) =>
                      setExtras({ ...extras, testimonialsSubtext: e.target.value })
                    }
                  />
                </div>

                <Button
                  type="button"
                  disabled={savingKey === "home.extras"}
                  onClick={() =>
                    saveSection(
                      "home.extras",
                      "Home Section Headings (Engagement, Team & Reviews)",
                      "home",
                      extras
                    )
                  }
                  className="bg-primary text-primary-foreground hover:bg-primary-hover"
                >
                  {savingKey === "home.extras" ? "Saving..." : "Save Headings"}
                </Button>
              </CardContent>
            </Card>
          )}

          {activeKey === "home.faqs" && (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">Home FAQs Section</CardTitle>
                <CardDescription>
                  Manage section intro copy, topic categories, and questions shown on the landing page above the CTA banner.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Eyebrow Label</Label>
                    <Input
                      value={faqs?.eyebrow || ""}
                      onChange={(e) => setFaqs({ ...faqs, eyebrow: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Headline</Label>
                    <Input
                      value={faqs?.headline || ""}
                      onChange={(e) => setFaqs({ ...faqs, headline: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Subtext</Label>
                  <Textarea
                    rows={2}
                    value={faqs?.subtext || ""}
                    onChange={(e) => setFaqs({ ...faqs, subtext: e.target.value })}
                  />
                </div>

                <div className="rounded-xl border p-4 space-y-3 bg-muted/15">
                  <Label className="font-mono text-xs uppercase text-primary block">
                    Sticky Solutions Callout Card
                  </Label>
                  <div className="space-y-1.5">
                    <Label>Callout Title</Label>
                    <Input
                      value={faqs?.ctaCardTitle || ""}
                      onChange={(e) => setFaqs({ ...faqs, ctaCardTitle: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Callout Description</Label>
                    <Textarea
                      rows={2}
                      value={faqs?.ctaCardDescription || ""}
                      onChange={(e) =>
                        setFaqs({ ...faqs, ctaCardDescription: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Primary CTA Label</Label>
                      <Input
                        value={faqs?.ctaPrimaryLabel || ""}
                        onChange={(e) =>
                          setFaqs({ ...faqs, ctaPrimaryLabel: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Secondary Link Label</Label>
                      <Input
                        value={faqs?.ctaSecondaryLabel || ""}
                        onChange={(e) =>
                          setFaqs({ ...faqs, ctaSecondaryLabel: e.target.value })
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t">
                  <div className="flex items-center justify-between gap-3">
                    <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      FAQ Questions &amp; Answers ({faqs?.items?.length || 0})
                    </Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setFaqs({
                          ...faqs,
                          items: [
                            ...(faqs?.items || []),
                            {
                              id: `faq-${Date.now().toString().slice(-5)}`,
                              category: "Operations",
                              question: "",
                              answer: "",
                            },
                          ],
                        })
                      }
                      className="h-8 gap-1.5 text-xs"
                    >
                      <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                      <span>Add FAQ Item</span>
                    </Button>
                  </div>

                  {(faqs?.items || []).map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="rounded-xl border p-4 space-y-3 bg-muted/20"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          #{String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={idx === 0}
                            aria-label="Move FAQ up"
                            onClick={() => {
                              const next = [...faqs.items];
                              const current = next[idx];
                              const prev = next[idx - 1];
                              if (!current || !prev) return;
                              next[idx - 1] = current;
                              next[idx] = prev;
                              setFaqs({ ...faqs, items: next });
                            }}
                            className="h-7 px-2"
                          >
                            <HugeiconsIcon icon={ArrowUp01Icon} className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={idx === faqs.items.length - 1}
                            aria-label="Move FAQ down"
                            onClick={() => {
                              const next = [...faqs.items];
                              const current = next[idx];
                              const nxt = next[idx + 1];
                              if (!current || !nxt) return;
                              next[idx + 1] = current;
                              next[idx] = nxt;
                              setFaqs({ ...faqs, items: next });
                            }}
                            className="h-7 px-2"
                          >
                            <HugeiconsIcon icon={ArrowDown01Icon} className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            aria-label="Delete FAQ"
                            onClick={() =>
                              setFaqs({
                                ...faqs,
                                items: faqs.items.filter((_, i) => i !== idx),
                              })
                            }
                            className="h-7 px-2 text-destructive"
                          >
                            <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="space-y-1">
                          <Label className="text-[11px]">Topic / Category</Label>
                          <Input
                            value={item.category}
                            placeholder="Onboarding"
                            onChange={(e) => {
                              const next = [...faqs.items];
                              next[idx] = { ...item, category: e.target.value };
                              setFaqs({ ...faqs, items: next });
                            }}
                          />
                        </div>
                        <div className="space-y-1 md:col-span-3">
                          <Label className="text-[11px]">Question</Label>
                          <Input
                            value={item.question}
                            placeholder="Enter question..."
                            onChange={(e) => {
                              const next = [...faqs.items];
                              next[idx] = { ...item, question: e.target.value };
                              setFaqs({ ...faqs, items: next });
                            }}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-[11px]">Answer</Label>
                        <Textarea
                          rows={3}
                          value={item.answer}
                          placeholder="Enter clear, concise answer..."
                          onChange={(e) => {
                            const next = [...faqs.items];
                            next[idx] = { ...item, answer: e.target.value };
                            setFaqs({ ...faqs, items: next });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <Button
                  type="button"
                  disabled={savingKey === "home.faqs"}
                  onClick={() =>
                    saveSection("home.faqs", "Home FAQs & Answers", "home", {
                      ...faqs,
                      items: (faqs?.items || []).filter(
                        (x) => x.question.trim() && x.answer.trim()
                      ),
                    })
                  }
                  className="bg-primary text-primary-foreground hover:bg-primary-hover"
                >
                  {savingKey === "home.faqs" ? "Saving..." : "Save & Publish FAQs"}
                </Button>
              </CardContent>
            </Card>
          )}

          {activeKey === "home.cta" && (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">Global Bottom CTA Card</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label>CTA Headline</Label>
                  <Input
                    value={cta.headline || ""}
                    onChange={(e) => setCta({ ...cta, headline: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>CTA Subtext</Label>
                  <Textarea
                    rows={2}
                    value={cta.subtext || ""}
                    onChange={(e) => setCta({ ...cta, subtext: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Primary Button Label</Label>
                    <Input
                      value={cta.primaryLabel || ""}
                      onChange={(e) => setCta({ ...cta, primaryLabel: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Secondary Button Label</Label>
                    <Input
                      value={cta.secondaryLabel || ""}
                      onChange={(e) =>
                        setCta({ ...cta, secondaryLabel: e.target.value })
                      }
                    />
                  </div>
                </div>
                <Button
                  type="button"
                  disabled={savingKey === "home.cta"}
                  onClick={() =>
                    saveSection("home.cta", "Global Bottom CTA Banner", "home", cta)
                  }
                  className="bg-primary text-primary-foreground hover:bg-primary-hover"
                >
                  {savingKey === "home.cta" ? "Saving..." : "Save & Publish CTA"}
                </Button>
              </CardContent>
            </Card>
          )}

          {activeKey === "about.hero" && (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">About Page Hero</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label>Pill Label</Label>
                    <Input
                      value={aboutHero.pillLabel || ""}
                      onChange={(e) =>
                        setAboutHero({ ...aboutHero, pillLabel: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Primary CTA</Label>
                    <Input
                      value={aboutHero.primaryCta || ""}
                      onChange={(e) =>
                        setAboutHero({ ...aboutHero, primaryCta: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Secondary CTA</Label>
                    <Input
                      value={aboutHero.secondaryCta || ""}
                      onChange={(e) =>
                        setAboutHero({ ...aboutHero, secondaryCta: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>About Headline</Label>
                  <Input
                    value={aboutHero.headline || ""}
                    onChange={(e) =>
                      setAboutHero({ ...aboutHero, headline: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>About Description</Label>
                  <Textarea
                    rows={3}
                    value={aboutHero.subtext || ""}
                    onChange={(e) =>
                      setAboutHero({ ...aboutHero, subtext: e.target.value })
                    }
                  />
                </div>
                <MediaPicker
                  label="About Hero Visual"
                  value={aboutHero.imageUrl || ""}
                  onChange={(url) => setAboutHero({ ...aboutHero, imageUrl: url })}
                  folder="aura/about"
                />
                <Button
                  type="button"
                  disabled={savingKey === "about.hero"}
                  onClick={() =>
                    saveSection("about.hero", "About Page Hero", "about", aboutHero)
                  }
                  className="bg-primary text-primary-foreground hover:bg-primary-hover"
                >
                  {savingKey === "about.hero" ? "Saving..." : "Save About Hero"}
                </Button>
              </CardContent>
            </Card>
          )}

          {activeKey === "about.story" && (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">
                  About Story, Operational Ledger &amp; Core Values
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Story Eyebrow</Label>
                    <Input
                      value={aboutStory.storyEyebrow}
                      onChange={(e) =>
                        setAboutStory({ ...aboutStory, storyEyebrow: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Story Headline</Label>
                    <Input
                      value={aboutStory.storyHeadline}
                      onChange={(e) =>
                        setAboutStory({ ...aboutStory, storyHeadline: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Origin Narrative</Label>
                  <Textarea
                    rows={3}
                    value={aboutStory.storyParagraph}
                    onChange={(e) =>
                      setAboutStory({ ...aboutStory, storyParagraph: e.target.value })
                    }
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <MediaPicker
                    label="Mission Workshop Image"
                    value={aboutStory.storyImage}
                    onChange={(url) => setAboutStory({ ...aboutStory, storyImage: url })}
                    folder="aura/about"
                  />
                  <MediaPicker
                    label="Principles Workshop Image"
                    value={aboutStory.valuesImage}
                    onChange={(url) => setAboutStory({ ...aboutStory, valuesImage: url })}
                    folder="aura/about"
                  />
                </div>
                <div className="pt-3 border-t space-y-3">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Operational Ledger Figures (4 Metrics)
                  </Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {aboutStory.ledgerMetrics.map((m, idx) => (
                      <div key={idx} className="rounded-lg border p-3 space-y-2 bg-muted/20">
                        <Input
                          value={m.value}
                          onChange={(e) => {
                            const next = [...aboutStory.ledgerMetrics];
                            next[idx] = { ...m, value: e.target.value };
                            setAboutStory({ ...aboutStory, ledgerMetrics: next });
                          }}
                        />
                        <Input
                          value={m.label}
                          onChange={(e) => {
                            const next = [...aboutStory.ledgerMetrics];
                            next[idx] = { ...m, label: e.target.value };
                            setAboutStory({ ...aboutStory, ledgerMetrics: next });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  type="button"
                  disabled={savingKey === "about.story"}
                  onClick={() =>
                    saveSection(
                      "about.story",
                      "About Mission, Metrics & Principles",
                      "about",
                      aboutStory
                    )
                  }
                  className="bg-primary text-primary-foreground hover:bg-primary-hover"
                >
                  {savingKey === "about.story" ? "Saving..." : "Save About Sections"}
                </Button>
              </CardContent>
            </Card>
          )}

          {activeKey === "services.page" && (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">
                  Services Hero, Governance &amp; 14-Day Cadence
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label>Hero Eyebrow</Label>
                    <Input
                      value={servicesPage.eyebrow}
                      onChange={(e) =>
                        setServicesPage({ ...servicesPage, eyebrow: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Primary CTA</Label>
                    <Input
                      value={servicesPage.primaryCta}
                      onChange={(e) =>
                        setServicesPage({ ...servicesPage, primaryCta: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Secondary CTA</Label>
                    <Input
                      value={servicesPage.secondaryCta}
                      onChange={(e) =>
                        setServicesPage({ ...servicesPage, secondaryCta: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Services Hero Headline</Label>
                  <Input
                    value={servicesPage.headline}
                    onChange={(e) =>
                      setServicesPage({ ...servicesPage, headline: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Services Hero Subtext</Label>
                  <Textarea
                    rows={2}
                    value={servicesPage.subtext}
                    onChange={(e) =>
                      setServicesPage({ ...servicesPage, subtext: e.target.value })
                    }
                  />
                </div>
                <MediaPicker
                  label="Services Hero Showcase Photo"
                  value={servicesPage.heroImage}
                  onChange={(url) =>
                    setServicesPage({ ...servicesPage, heroImage: url })
                  }
                  folder="aura/services"
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t">
                  <div className="space-y-1.5">
                    <Label>Governance Headline</Label>
                    <Input
                      value={servicesPage.governanceHeadline}
                      onChange={(e) =>
                        setServicesPage({
                          ...servicesPage,
                          governanceHeadline: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Deployment Cadence Headline</Label>
                    <Input
                      value={servicesPage.deploymentHeadline}
                      onChange={(e) =>
                        setServicesPage({
                          ...servicesPage,
                          deploymentHeadline: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  disabled={savingKey === "services.page"}
                  onClick={() =>
                    saveSection(
                      "services.page",
                      "Services Page Hero, Governance & Cadence",
                      "services",
                      servicesPage
                    )
                  }
                  className="bg-primary text-primary-foreground hover:bg-primary-hover"
                >
                  {savingKey === "services.page" ? "Saving..." : "Save Services Page"}
                </Button>
              </CardContent>
            </Card>
          )}

          {activeKey === "security.page" && (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">
                  Security, Compliance &amp; Trust Posture
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Security Eyebrow</Label>
                    <Input
                      value={securityPage.eyebrow}
                      onChange={(e) =>
                        setSecurityPage({ ...securityPage, eyebrow: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Primary CTA Label</Label>
                    <Input
                      value={securityPage.primaryCta}
                      onChange={(e) =>
                        setSecurityPage({ ...securityPage, primaryCta: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Security Headline</Label>
                  <Input
                    value={securityPage.headline}
                    onChange={(e) =>
                      setSecurityPage({ ...securityPage, headline: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Security Subtext</Label>
                  <Textarea
                    rows={2}
                    value={securityPage.subtext}
                    onChange={(e) =>
                      setSecurityPage({ ...securityPage, subtext: e.target.value })
                    }
                  />
                </div>
                <div className="pt-3 border-t space-y-3">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Compliance Certifications ({securityPage.certifications.length})
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {securityPage.certifications.map((cert, idx) => (
                      <div key={idx} className="rounded-lg border p-3.5 space-y-2 bg-muted/20">
                        <Input
                          value={cert.code}
                          onChange={(e) => {
                            const next = [...securityPage.certifications];
                            next[idx] = { ...cert, code: e.target.value };
                            setSecurityPage({ ...securityPage, certifications: next });
                          }}
                        />
                        <Input
                          value={cert.scope}
                          onChange={(e) => {
                            const next = [...securityPage.certifications];
                            next[idx] = { ...cert, scope: e.target.value };
                            setSecurityPage({ ...securityPage, certifications: next });
                          }}
                        />
                        <Textarea
                          rows={2}
                          value={cert.detail}
                          onChange={(e) => {
                            const next = [...securityPage.certifications];
                            next[idx] = { ...cert, detail: e.target.value };
                            setSecurityPage({ ...securityPage, certifications: next });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="pt-3 border-t space-y-3">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Security Control Layers ({securityPage.controls.length})
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {securityPage.controls.map((ctrl, idx) => (
                      <div key={idx} className="rounded-lg border p-3.5 space-y-2 bg-muted/20">
                        <Input
                          value={ctrl.number}
                          onChange={(e) => {
                            const next = [...securityPage.controls];
                            next[idx] = { ...ctrl, number: e.target.value };
                            setSecurityPage({ ...securityPage, controls: next });
                          }}
                        />
                        <Input
                          value={ctrl.title}
                          onChange={(e) => {
                            const next = [...securityPage.controls];
                            next[idx] = { ...ctrl, title: e.target.value };
                            setSecurityPage({ ...securityPage, controls: next });
                          }}
                        />
                        <Textarea
                          rows={2}
                          value={ctrl.detail}
                          onChange={(e) => {
                            const next = [...securityPage.controls];
                            next[idx] = { ...ctrl, detail: e.target.value };
                            setSecurityPage({ ...securityPage, controls: next });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <div className="pt-3 border-t space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Procurement Security FAQs ({(securityPage.procurementFaqs || []).length})
                    </Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setSecurityPage({
                          ...securityPage,
                          procurementFaqs: [
                            ...(securityPage.procurementFaqs || []),
                            { q: "", a: "" },
                          ],
                        })
                      }
                      className="h-8 gap-1.5 text-xs"
                    >
                      <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                      <span>Add Security FAQ</span>
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {(securityPage.procurementFaqs || []).map((faq, idx) => (
                      <div key={idx} className="rounded-lg border p-3.5 space-y-2 bg-muted/15">
                        <div className="flex items-center justify-between gap-2">
                          <Input
                            value={faq.q}
                            placeholder="Security FAQ question..."
                            onChange={(e) => {
                              const next = [...(securityPage.procurementFaqs || [])];
                              next[idx] = { ...faq, q: e.target.value };
                              setSecurityPage({ ...securityPage, procurementFaqs: next });
                            }}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setSecurityPage({
                                ...securityPage,
                                procurementFaqs: (securityPage.procurementFaqs || []).filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            className="text-destructive shrink-0"
                          >
                            <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                          </Button>
                        </div>
                        <Textarea
                          rows={2}
                          value={faq.a}
                          placeholder="Verified answer..."
                          onChange={(e) => {
                            const next = [...(securityPage.procurementFaqs || [])];
                            next[idx] = { ...faq, a: e.target.value };
                            setSecurityPage({ ...securityPage, procurementFaqs: next });
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <Button
                  type="button"
                  disabled={savingKey === "security.page"}
                  onClick={() =>
                    saveSection(
                      "security.page",
                      "Security & Compliance Page",
                      "security",
                      securityPage
                    )
                  }
                  className="bg-primary text-primary-foreground hover:bg-primary-hover"
                >
                  {savingKey === "security.page" ? "Saving..." : "Save Security Page"}
                </Button>
              </CardContent>
            </Card>
          )}

          {activeKey === "careers.page" && (
            <CareersPagePanel
              data={careersPage}
              onChange={setCareersPage}
              onSave={saveSection}
              saving={savingKey === "careers.page"}
            />
          )}

          {activeKey === "archives.pages" && (
            <ArchivesPagesPanel
              data={archivesPages}
              onChange={setArchivesPages}
              onSave={saveSection}
              saving={savingKey === "archives.pages"}
            />
          )}

          {activeKey === "tools.roiEstimator" && (
            <RoiEstimatorPanel
              data={roiEstimator}
              onChange={setRoiEstimator}
              onSave={saveSection}
              saving={savingKey === "tools.roiEstimator"}
            />
          )}

          {activeKey === "tools.capacityPlanner" && (
            <CapacityPlannerPanel
              data={capacityPlanner}
              onChange={setCapacityPlanner}
              onSave={saveSection}
              saving={savingKey === "tools.capacityPlanner"}
            />
          )}

          {activeKey === "tools.status" && (
            <StatusPagePanel
              data={statusPage}
              onChange={setStatusPage}
              onSave={saveSection}
              saving={savingKey === "tools.status"}
            />
          )}

          {activeKey === "legal.pages" && legalPages && (
            <LegalPagesPanel
              data={legalPages}
              onChange={setLegalPages}
              onSave={saveSection}
              saving={savingKey === "legal.pages"}
            />
          )}

          {activeKey === "site.global" && (
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-lg">
                  Global Brand &amp; Footer Bar
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label>Wordmark Brand Name</Label>
                    <Input
                      value={globalBrand.brandName || ""}
                      onChange={(e) =>
                        setGlobalBrand({ ...globalBrand, brandName: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>System SLA Status Pill</Label>
                    <Input
                      value={globalBrand.systemStatusText || ""}
                      onChange={(e) =>
                        setGlobalBrand({
                          ...globalBrand,
                          systemStatusText: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Primary Contact Email</Label>
                    <Input
                      value={globalBrand.contactEmail || ""}
                      onChange={(e) =>
                        setGlobalBrand({
                          ...globalBrand,
                          contactEmail: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Brand Tagline</Label>
                  <Input
                    value={globalBrand.tagline || ""}
                    onChange={(e) =>
                      setGlobalBrand({ ...globalBrand, tagline: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Footer Summary Paragraph</Label>
                  <Textarea
                    rows={3}
                    value={globalBrand.footerSummary || ""}
                    onChange={(e) =>
                      setGlobalBrand({ ...globalBrand, footerSummary: e.target.value })
                    }
                  />
                </div>
                <Button
                  type="button"
                  disabled={savingKey === "site.global"}
                  onClick={() =>
                    saveSection(
                      "site.global",
                      "Global Brand & Footer Settings",
                      "global",
                      globalBrand
                    )
                  }
                  className="bg-primary text-primary-foreground hover:bg-primary-hover"
                >
                  {savingKey === "site.global" ? "Saving..." : "Save Global Settings"}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
