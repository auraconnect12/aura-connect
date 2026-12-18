"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, PlusSignIcon, RefreshIcon } from "@hugeicons/core-free-icons";
import type {
  DynamicContactEntry,
  DynamicSocialEntry,
  SiteSettingsPayload,
  SocialPlatform,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Switch } from "@workspace/ui/components/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { Textarea } from "@workspace/ui/components/textarea";
import { toast } from "@workspace/ui/components/toast";
import { DynamicSelectInput } from "@/components/dynamic-select-input";
import { MediaPicker, resolveMediaPreviewUrl } from "@/components/media-picker";
import { saveSiteSectionAction } from "@/lib/actions";

const DEFAULT_PALETTE = {
  forestColor: "#0F1523",
  forestSurfaceColor: "#182238",
  primaryColor: "#17ACBA",
  primaryHoverColor: "#149DA9",
  backgroundColor: "#FFFFFF",
};

const SOCIAL_PLATFORMS: { value: SocialPlatform; label: string }[] = [
  { value: "linkedin", label: "LinkedIn" },
  { value: "x", label: "X (Twitter)" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "youtube", label: "YouTube" },
  { value: "tiktok", label: "TikTok" },
  { value: "github", label: "GitHub" },
  { value: "whatsapp", label: "WhatsApp" },
];

function VisibilityGroupCard({
  title,
  description,
  items,
  values,
  onToggle,
}: {
  title: string;
  description: string;
  items: { key: string; label: string }[];
  values: Record<string, boolean>;
  onToggle: (key: string, checked: boolean) => void;
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="font-heading text-base">{title}</CardTitle>
        <CardDescription className="text-xs">{description}</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((item) => {
          const checked = values[item.key] !== false;
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 rounded-xl border border-border/70 px-3.5 py-2.5 bg-muted/15"
            >
              <span className="text-xs font-medium text-foreground">{item.label}</span>
              <Switch
                checked={checked}
                onCheckedChange={(val) => onToggle(item.key, val)}
              />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export function SettingsStudio({
  initialSettings,
}: {
  initialSettings: SiteSettingsPayload;
}) {
  const [settings, setSettings] = React.useState<SiteSettingsPayload>(initialSettings);
  const [saving, setSaving] = React.useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      const cleaned: SiteSettingsPayload = {
        ...settings,
        contacts: settings.contacts.filter((c) => c.label.trim() && c.value.trim()),
        socials: settings.socials.filter((s) => s.url.trim()),
      };
      const res = await saveSiteSectionAction({
        key: "site.settings",
        label: "Site Visibility, Logo, Theme, Contacts & WhatsApp",
        category: "global",
        payload: cleaned as unknown as Record<string, unknown>,
      });
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Site Settings Published" : "Save Notice",
        description: res.message,
      });
    } finally {
      setSaving(false);
    }
  }

  function updateContact(idx: number, patch: Partial<DynamicContactEntry>) {
    const next = [...settings.contacts];
    next[idx] = { ...next[idx]!, ...patch };
    setSettings({ ...settings, contacts: next });
  }

  function updateSocial(idx: number, patch: Partial<DynamicSocialEntry>) {
    const next = [...settings.socials];
    next[idx] = { ...next[idx]!, ...patch };
    setSettings({ ...settings, socials: next });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-1">
            Global Control &amp; Configuration
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
            Site Settings &amp; Visibility
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Manage brand logos, color theme, WhatsApp widget, contact info, social icons, and page/section visibility across the site.
          </p>
        </div>

        <Button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="bg-primary text-primary-foreground hover:bg-primary-hover text-xs sm:text-sm shrink-0"
        >
          {saving ? "Saving Changes..." : "Save & Publish Settings"}
        </Button>
      </div>

      <Tabs defaultValue="branding" className="w-full">
        <TabsList className="w-full sm:w-auto flex-wrap h-auto p-1 mb-6">
          <TabsTrigger value="branding">Brand Logo &amp; Alignment</TabsTrigger>
          <TabsTrigger value="visibility">Pages &amp; Sections Visibility</TabsTrigger>
          <TabsTrigger value="contacts">WhatsApp, Contacts &amp; Socials</TabsTrigger>
          <TabsTrigger value="theme">Brand Theme Colors</TabsTrigger>
        </TabsList>

        {/* 1. Brand Logo & Responsive Sizing */}
        <TabsContent value="branding" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-base">Header &amp; Light Surface Logo</CardTitle>
                <CardDescription className="text-xs">
                  Upload SVG, PNG, JPG, or PDF. Logos automatically scale proportionally with zero cropping.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <MediaPicker
                  label="Header Logo (Light Background)"
                  value={settings.branding.logoLightUrl}
                  onChange={(url) =>
                    setSettings({
                      ...settings,
                      branding: { ...settings.branding, logoLightUrl: url },
                    })
                  }
                  folder="aura/branding"
                  accept="image/*,.svg,.pdf"
                  allowClear
                  previewFit="contain"
                  emptyText="Uses /logo/logo-primary.svg"
                />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Header Logo Height (px)</Label>
                    <DynamicSelectInput
                      value={String(settings.branding.headerLogoHeightPx)}
                      onChange={(v) =>
                        setSettings({
                          ...settings,
                          branding: {
                            ...settings.branding,
                            headerLogoHeightPx: Math.max(16, Number(v.replace(/[^\d]/g, "")) || 32),
                          },
                        })
                      }
                      options={[
                        { value: "24", label: "Compact (24px)" },
                        { value: "32", label: "Standard (32px)" },
                        { value: "40", label: "Medium (40px)" },
                        { value: "48", label: "Large (48px)" },
                        { value: "56", label: "Extra Large (56px)" },
                      ]}
                      placeholder="e.g. 44"
                      normalizeValue={(raw) => raw.replace(/[^\d]/g, "")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Header Alignment</Label>
                    <Select
                      value={settings.branding.headerLogoAlign}
                      onValueChange={(v) =>
                        v &&
                        setSettings({
                          ...settings,
                          branding: {
                            ...settings.branding,
                            headerLogoAlign: v as "left" | "center",
                          },
                        })
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="left">Left Aligned</SelectItem>
                        <SelectItem value="center">Centered</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="font-heading text-base">Footer &amp; Dark Surface Logo</CardTitle>
                <CardDescription className="text-xs">
                  Optional white/light logo for dark footer sections. Falls back cleanly if blank.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <MediaPicker
                  label="Footer Logo (Dark Background)"
                  value={settings.branding.logoDarkUrl}
                  onChange={(url) =>
                    setSettings({
                      ...settings,
                      branding: { ...settings.branding, logoDarkUrl: url },
                    })
                  }
                  folder="aura/branding"
                  accept="image/*,.svg,.pdf"
                  allowClear
                  previewFit="contain"
                  emptyText="Uses /logo/logo-light.svg"
                />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Footer Logo Height (px)</Label>
                    <DynamicSelectInput
                      value={String(settings.branding.footerLogoHeightPx)}
                      onChange={(v) =>
                        setSettings({
                          ...settings,
                          branding: {
                            ...settings.branding,
                            footerLogoHeightPx: Math.max(16, Number(v.replace(/[^\d]/g, "")) || 34),
                          },
                        })
                      }
                      options={[
                        { value: "26", label: "Compact (26px)" },
                        { value: "34", label: "Standard (34px)" },
                        { value: "44", label: "Medium (44px)" },
                        { value: "54", label: "Large (54px)" },
                        { value: "64", label: "Extra Large (64px)" },
                      ]}
                      placeholder="e.g. 48"
                      normalizeValue={(raw) => raw.replace(/[^\d]/g, "")}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Logo Alt Text</Label>
                    <Input
                      value={settings.branding.logoAlt}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          branding: { ...settings.branding, logoAlt: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Live Header & Footer Logo Preview Strip */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-sm">Logo Fit Preview</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border p-5 bg-white text-[#0F1523] flex items-center justify-between">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveMediaPreviewUrl(
                    settings.branding.logoLightUrl || "/logo/logo-primary.svg"
                  )}
                  alt={settings.branding.logoAlt}
                  style={{ height: `${settings.branding.headerLogoHeightPx}px` }}
                  className="w-auto max-w-[220px] object-contain"
                />
                <span className="text-[11px] font-mono text-slate-400">Header Preview</span>
              </div>
              <div className="rounded-xl border p-5 bg-[#0F1523] text-white flex items-center justify-between">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveMediaPreviewUrl(
                    settings.branding.logoDarkUrl || "/logo/logo-light.svg"
                  )}
                  alt={settings.branding.logoAlt}
                  style={{ height: `${settings.branding.footerLogoHeightPx}px` }}
                  className="w-auto max-w-[220px] object-contain"
                />
                <span className="text-[11px] font-mono text-slate-400">Footer Preview</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 2. Pages & Section Visibility Toggles */}
        <TabsContent value="visibility" className="space-y-6">
          <VisibilityGroupCard
            title="Public Website Pages"
            description="Turn entire pages on or off across navigation menus, footer links, and public access."
            values={settings.visibility.pages}
            onToggle={(key, checked) =>
              setSettings({
                ...settings,
                visibility: {
                  ...settings.visibility,
                  pages: { ...settings.visibility.pages, [key]: checked },
                },
              })
            }
            items={[
              { key: "about", label: "About Us (/about)" },
              { key: "services", label: "Services (/services)" },
              { key: "industries", label: "Industries (/industries)" },
              { key: "caseStudies", label: "Case Studies (/case-studies)" },
              { key: "blog", label: "Blog & Insights (/blog)" },
              { key: "careers", label: "Careers (/careers)" },
              { key: "security", label: "Security & Trust (/security)" },
              { key: "capacityPlanner", label: "Capacity Planner (/capacity-planner)" },
              { key: "status", label: "Operations & SLA Status (/status)" },
              { key: "contact", label: "Contact Us (/contact)" },
              { key: "play", label: "Aura Play Lounge (/play)" },
              { key: "privacy", label: "Privacy Policy (/privacy)" },
              { key: "terms", label: "Terms & Conditions (/terms)" },
              { key: "cookies", label: "Cookie Policy (/cookies)" },
            ]}
          />

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base">Home Hero Layout Version</CardTitle>
              <CardDescription className="text-xs">
                Switch between the classic Photography &amp; Live Chat Hero (V1) and the interactive Halftone Core &amp; Orbiting Cards Hero (V2).
              </CardDescription>
            </CardHeader>
            <CardContent className="max-w-md space-y-2">
              <Label className="text-xs">Active Hero Design</Label>
              <Select
                value={settings.visibility.heroVariant || "v1"}
                onValueChange={(v) =>
                  setSettings({
                    ...settings,
                    visibility: {
                      ...settings.visibility,
                      heroVariant: v === "v2" ? "v2" : "v1",
                    },
                  })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="v1">
                    Version 1 — Full-Bleed Photography &amp; Live Chat
                  </SelectItem>
                  <SelectItem value="v2">
                    Version 2 — Interactive Halftone Core &amp; Orbiting Cards
                  </SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <VisibilityGroupCard
            title="Home Page Sections"
            description="Show or hide individual sections on the main landing page."
            values={settings.visibility.homeSections}
            onToggle={(key, checked) =>
              setSettings({
                ...settings,
                visibility: {
                  ...settings.visibility,
                  homeSections: { ...settings.visibility.homeSections, [key]: checked },
                },
              })
            }
            items={[
              { key: "hero", label: "Hero Banner" },
              { key: "logoCloud", label: "Client Logo Cloud" },
              { key: "about", label: "Who We Are" },
              { key: "services", label: "Services Carousel" },
              { key: "howItWorks", label: "How It Works Timeline" },
              { key: "industries", label: "Industries Section" },
              { key: "engagementModels", label: "Engagement Models" },
              { key: "team", label: "Leadership Team" },
              { key: "testimonials", label: "Client Testimonials" },
              { key: "faqs", label: "Home FAQs Section" },
              { key: "cta", label: "Bottom CTA Banner" },
            ]}
          />

          <VisibilityGroupCard
            title="About Page Sections"
            description="Control individual blocks displayed on /about."
            values={settings.visibility.aboutSections}
            onToggle={(key, checked) =>
              setSettings({
                ...settings,
                visibility: {
                  ...settings.visibility,
                  aboutSections: { ...settings.visibility.aboutSections, [key]: checked },
                },
              })
            }
            items={[
              { key: "hero", label: "About Hero" },
              { key: "clients", label: "Client Logos Strip" },
              { key: "mission", label: "Our Story & Model" },
              { key: "metrics", label: "Operational Ledger" },
              { key: "delivery", label: "Delivery & Academy" },
              { key: "principles", label: "Operating Principles" },
              { key: "team", label: "Leadership Team" },
              { key: "testimonials", label: "Testimonials" },
              { key: "faqs", label: "FAQs Section" },
              { key: "cta", label: "Bottom CTA Banner" },
            ]}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <VisibilityGroupCard
              title="Services Page Sections"
              description="Toggle blocks on /services."
              values={settings.visibility.servicesSections}
              onToggle={(key, checked) =>
                setSettings({
                  ...settings,
                  visibility: {
                    ...settings.visibility,
                    servicesSections: {
                      ...settings.visibility.servicesSections,
                      [key]: checked,
                    },
                  },
                })
              }
              items={[
                { key: "hero", label: "Services Hero" },
                { key: "catalog", label: "Practices Catalog" },
                { key: "delivery", label: "Operational Governance" },
                { key: "deployment", label: "14-Day Cadence" },
                { key: "faq", label: "Procurement FAQ" },
                { key: "estimator", label: "Team & ROI Estimator" },
                { key: "cta", label: "Bottom CTA" },
              ]}
            />

            <VisibilityGroupCard
              title="Careers Page Sections"
              description="Toggle blocks on /careers."
              values={settings.visibility.careersSections}
              onToggle={(key, checked) =>
                setSettings({
                  ...settings,
                  visibility: {
                    ...settings.visibility,
                    careersSections: {
                      ...settings.visibility.careersSections,
                      [key]: checked,
                    },
                  },
                })
              }
              items={[
                { key: "hero", label: "Careers Hero" },
                { key: "jobBoard", label: "Live Job Board" },
                { key: "academy", label: "Aura Academy Ladder" },
                { key: "standards", label: "Benefits & Hiring Process" },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <VisibilityGroupCard
              title="Status &amp; SLA Calculator (/status)"
              description="Toggle continuity pillars, the interactive SLA Downtime Calculator, and 24/7 shift panels."
              values={
                settings.visibility.statusSections || {
                  pillars: true,
                  slaCalculator: true,
                  shiftsAndEscalation: true,
                }
              }
              onToggle={(key, checked) =>
                setSettings({
                  ...settings,
                  visibility: {
                    ...settings.visibility,
                    statusSections: {
                      pillars: true,
                      slaCalculator: true,
                      shiftsAndEscalation: true,
                      ...settings.visibility.statusSections,
                      [key]: checked,
                    },
                  },
                })
              }
              items={[
                { key: "pillars", label: "Continuity Pillars" },
                { key: "slaCalculator", label: "SLA Downtime Calculator" },
                { key: "shiftsAndEscalation", label: "24/7 Shifts & Escalation Tiers" },
              ]}
            />

            <VisibilityGroupCard
              title="Security &amp; Trust Center (/security)"
              description="Toggle compliance frameworks, the Interactive Trust Self-Audit tool, controls, and FAQs."
              values={
                settings.visibility.securitySections || {
                  frameworks: true,
                  trustAudit: true,
                  controls: true,
                  faqs: true,
                }
              }
              onToggle={(key, checked) =>
                setSettings({
                  ...settings,
                  visibility: {
                    ...settings.visibility,
                    securitySections: {
                      frameworks: true,
                      trustAudit: true,
                      controls: true,
                      faqs: true,
                      ...settings.visibility.securitySections,
                      [key]: checked,
                    },
                  },
                })
              }
              items={[
                { key: "frameworks", label: "Security Frameworks Ledger" },
                { key: "trustAudit", label: "Interactive Trust Self-Audit" },
                { key: "controls", label: "Physical & Endpoint Controls" },
                { key: "faqs", label: "Procurement Security FAQs" },
              ]}
            />
          </div>
        </TabsContent>

        {/* 3. WhatsApp Float, Dynamic Contacts & Social Media */}
        <TabsContent value="contacts" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="font-heading text-base">
                    Floating WhatsApp Button
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Displays a direct WhatsApp chat button floating in the left or right bottom corner across public pages.
                  </CardDescription>
                </div>
                <Switch
                  checked={settings.whatsapp.enabled}
                  onCheckedChange={(checked) =>
                    setSettings({
                      ...settings,
                      whatsapp: { ...settings.whatsapp, enabled: checked },
                    })
                  }
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label>WhatsApp Number (with Country Code)</Label>
                  <Input
                    value={settings.whatsapp.phoneNumber}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        whatsapp: { ...settings.whatsapp, phoneNumber: e.target.value },
                      })
                    }
                    placeholder="Add WhatsApp number when available"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Screen Position</Label>
                  <Select
                    value={settings.whatsapp.position}
                    onValueChange={(v) =>
                      v &&
                      setSettings({
                        ...settings,
                        whatsapp: {
                          ...settings.whatsapp,
                          position: v as "left" | "right",
                        },
                      })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="right">Bottom Right</SelectItem>
                      <SelectItem value="left">Bottom Left</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Button Tooltip Label</Label>
                  <Input
                    value={settings.whatsapp.tooltipLabel}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        whatsapp: { ...settings.whatsapp, tooltipLabel: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Pre-filled Chat Message</Label>
                <Textarea
                  rows={2}
                  value={settings.whatsapp.prefillMessage}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      whatsapp: { ...settings.whatsapp, prefillMessage: e.target.value },
                    })
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-heading text-base">
                  Contact Information (Phones, Emails &amp; Addresses)
                </CardTitle>
                <CardDescription className="text-xs">
                  Add key/value contact rows — automatically synced across Header Drawer, Footer &amp; Contact page.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setSettings({
                    ...settings,
                    contacts: [
                      ...settings.contacts,
                      {
                        id: `c-${Date.now().toString().slice(-4)}`,
                        kind: "phone",
                        label: "",
                        value: "",
                      },
                    ],
                  })
                }
                className="text-xs gap-1"
              >
                <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                <span>Add Contact Info</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {settings.contacts.length === 0 && (
                <p className="text-xs text-muted-foreground rounded-lg border border-dashed p-4">
                  No contact rows configured yet. Click &ldquo;Add Contact Info&rdquo; to add an email, office address, SLA, or phone number.
                </p>
              )}
              {settings.contacts.map((c, idx) => (
                <div
                  key={c.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center rounded-xl border p-3 bg-muted/15"
                >
                  <div className="md:col-span-3">
                    <Select
                      value={c.kind}
                      onValueChange={(v) =>
                        v &&
                        updateContact(idx, {
                          kind: v as DynamicContactEntry["kind"],
                        })
                      }
                    >
                      <SelectTrigger className="w-full bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="phone">Phone Number</SelectItem>
                        <SelectItem value="email">Email Address</SelectItem>
                        <SelectItem value="address">Office Address</SelectItem>
                        <SelectItem value="hours">SLA / Hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="md:col-span-4">
                    <Input
                      value={c.label}
                      placeholder="Label / Key (e.g. Support Line)"
                      onChange={(e) => updateContact(idx, { label: e.target.value })}
                      className="bg-background"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <Input
                      value={c.value}
                      placeholder="Value (number, email, or address)"
                      onChange={(e) => updateContact(idx, { value: e.target.value })}
                      className="bg-background"
                    />
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          contacts: settings.contacts.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-destructive"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-heading text-base">
                  Social Media Profiles
                </CardTitle>
                <CardDescription className="text-xs">
                  Select platform from dropdown to automatically attach matching social icons in Footer &amp; Menu.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setSettings({
                    ...settings,
                    socials: [
                      ...settings.socials,
                      {
                        id: `s-${Date.now().toString().slice(-4)}`,
                        platform: "linkedin",
                        label: "LinkedIn",
                        url: "",
                      },
                    ],
                  })
                }
                className="text-xs gap-1"
              >
                <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                <span>Add Social Link</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {settings.socials.length === 0 && (
                <p className="text-xs text-muted-foreground rounded-lg border border-dashed p-4">
                  No social media profiles added yet. Click &ldquo;Add Social Link&rdquo; whenever HR is ready to add LinkedIn, Instagram, or other channels.
                </p>
              )}
              {settings.socials.map((soc, idx) => (
                <div
                  key={soc.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center rounded-xl border p-3 bg-muted/15"
                >
                  <div className="md:col-span-4">
                    <Select
                      value={soc.platform}
                      onValueChange={(v) => {
                        if (!v) return;
                        const found = SOCIAL_PLATFORMS.find((p) => p.value === v);
                        updateSocial(idx, {
                          platform: v as SocialPlatform,
                          label: found?.label || soc.label,
                        });
                      }}
                    >
                      <SelectTrigger className="w-full bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SOCIAL_PLATFORMS.map((p) => (
                          <SelectItem key={p.value} value={p.value}>
                            {p.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="md:col-span-7">
                    <Input
                      type="url"
                      value={soc.url}
                      placeholder="https://..."
                      onChange={(e) => updateSocial(idx, { url: e.target.value })}
                      className="bg-background"
                    />
                  </div>
                  <div className="md:col-span-1 flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          socials: settings.socials.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-destructive"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 4. Theme Colors */}
        <TabsContent value="theme" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-heading text-base">
                  Global Color Palette
                </CardTitle>
                <CardDescription className="text-xs">
                  Customize primary brand accent, hover shade, dark navy sections, and light surface background.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSettings({ ...settings, theme: DEFAULT_PALETTE })}
                className="text-xs gap-1.5"
              >
                <HugeiconsIcon icon={RefreshIcon} className="size-3.5" />
                <span>Reset Default Aura Theme</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {[
                  {
                    key: "forestColor" as const,
                    label: "Dark Navy Base",
                    hint: "Hero dark accents, dark sections, and footer",
                  },
                  {
                    key: "forestSurfaceColor" as const,
                    label: "Elevated Navy Shade",
                    hint: "Cards, borders, and surface contrast inside dark sections",
                  },
                  {
                    key: "primaryColor" as const,
                    label: "Primary Accent (CTA)",
                    hint: "Main buttons, highlights, icons, and active badges",
                  },
                  {
                    key: "primaryHoverColor" as const,
                    label: "Accent Hover Shade",
                    hint: "Hover state for primary CTA buttons",
                  },
                  {
                    key: "backgroundColor" as const,
                    label: "Light Base Canvas",
                    hint: "Page light background canvas",
                  },
                ].map((colorField) => (
                  <div key={colorField.key} className="rounded-xl border p-4 space-y-2.5">
                    <Label className="text-xs font-semibold">{colorField.label}</Label>
                    <div className="flex items-center gap-2.5">
                      <input
                        type="color"
                        value={settings.theme[colorField.key]}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            theme: {
                              ...settings.theme,
                              [colorField.key]: e.target.value,
                            },
                          })
                        }
                        className="h-10 w-12 rounded-md border border-border cursor-pointer bg-transparent p-0.5"
                      />
                      <Input
                        value={settings.theme[colorField.key]}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            theme: {
                              ...settings.theme,
                              [colorField.key]: e.target.value,
                            },
                          })
                        }
                        className="font-mono text-xs uppercase"
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground">{colorField.hint}</p>
                  </div>
                ))}
              </div>

              {/* Live Swatch Preview */}
              <div
                className="rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border"
                style={{ backgroundColor: settings.theme.forestColor, color: "#FFFFFF" }}
              >
                <div>
                  <span
                    className="font-mono text-[11px] font-bold uppercase tracking-widest block mb-1"
                    style={{ color: settings.theme.primaryColor }}
                  >
                    Live Theme Preview
                  </span>
                  <p className="font-heading text-lg font-bold">
                    Scale your operations with consistent brand styling.
                  </p>
                </div>
                <span
                  className="inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-xs font-semibold text-white shrink-0"
                  style={{ backgroundColor: settings.theme.primaryColor }}
                >
                  Primary CTA Button
                </span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
