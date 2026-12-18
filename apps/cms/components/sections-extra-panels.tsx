"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  Delete02Icon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import type {
  ArchivesPagesPayload,
  CapacityPlannerPagePayload,
  CareersPagePayload,
  HomeEngagementPayload,
  HomeLogoCloudPayload,
  LegalDocumentPayload,
  LegalPagesPayload,
  RoiEstimatorPagePayload,
  StatusPagePayload,
} from "@workspace/db";
import { Badge } from "@workspace/ui/components/badge";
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
import { Textarea } from "@workspace/ui/components/textarea";
import { MediaPicker } from "@/components/media-picker";

type SaveFn = (
  key: string,
  label: string,
  category: string,
  payload: object
) => Promise<void>;

const LOGO_PRESET_OPTIONS = [
  { value: "none", label: "Wordmark Text / Uploaded Image" },
  { value: "logo01", label: "Vector Preset 01 — Apex" },
  { value: "logo02", label: "Vector Preset 02 — Vertex" },
  { value: "logo03", label: "Vector Preset 03 — Pulse" },
  { value: "logo04", label: "Vector Preset 04 — Lumina" },
  { value: "logo05", label: "Vector Preset 05 — Stratos" },
  { value: "logo06", label: "Vector Preset 06 — Echo" },
  { value: "logo07", label: "Vector Preset 07 — Solis" },
  { value: "logo08", label: "Vector Preset 08 — Kinetic" },
  { value: "logo09", label: "Vector Preset 09 — Nova" },
];

const PRACTICE_LABELS: Record<string, string> = {
  "customer-experience": "Customer Experience",
  "lead-generation": "Lead Generation",
  "technical-support": "Technical Support",
  "back-office-operations": "Back-Office Operations",
  "finance-operations": "Finance & Accounting Ops",
  "hr-business-support": "HR & Business Support",
  "digital-creative": "Digital & Creative Services",
  "uk-accountancy": "UK Accountancy",
};

export function LogoCloudPanel({
  data,
  onChange,
  onSave,
  saving,
}: {
  data: HomeLogoCloudPayload;
  onChange: (next: HomeLogoCloudPayload) => void;
  onSave: SaveFn;
  saving: boolean;
}) {
  const logos = data.logos || [];
  const activeCount = logos.filter((l) => l.active !== false).length;

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <CardTitle className="font-heading text-lg">
            Client Logo Cloud &amp; Proof Strip
          </CardTitle>
          <CardDescription className="text-xs">
            Controls Home Section #2 and the About page client strip. The grid automatically adapts to any logo count ({activeCount} active) without leaving empty gaps.
          </CardDescription>
        </div>
        <Badge variant="outline" className="font-mono text-[11px] shrink-0">
          {activeCount === 0
            ? "Banner Mode (0 Logos)"
            : `${activeCount} Active Logos · Adaptive Grid`}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Highlight Card Headline</Label>
            <Input
              value={data.cardHeadline || ""}
              onChange={(e) => onChange({ ...data, cardHeadline: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>About Page Strip Heading</Label>
            <Input
              value={data.aboutStripHeading || ""}
              onChange={(e) =>
                onChange({ ...data, aboutStripHeading: e.target.value })
              }
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Highlight Card Description</Label>
          <Textarea
            rows={2}
            value={data.cardDescription || ""}
            onChange={(e) =>
              onChange({ ...data, cardDescription: e.target.value })
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Button Label</Label>
            <Input
              value={data.cardCtaLabel || ""}
              onChange={(e) => onChange({ ...data, cardCtaLabel: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Button Destination Path</Label>
            <Input
              value={data.cardCtaHref || ""}
              onChange={(e) => onChange({ ...data, cardCtaHref: e.target.value })}
            />
          </div>
        </div>

        <div className="pt-4 border-t space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Client Logos ({logos.length})
            </Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                onChange({
                  ...data,
                  logos: [
                    ...logos,
                    {
                      id: `logo-${Date.now().toString().slice(-4)}`,
                      name: "New Partner",
                      imageUrl: "",
                      presetKey: "",
                      showOnAbout: true,
                      active: true,
                    },
                  ],
                })
              }
              className="h-8 text-xs gap-1.5"
            >
              <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
              <span>Add Client Logo</span>
            </Button>
          </div>

          {logos.length === 0 ? (
            <div className="rounded-xl border border-dashed p-6 text-center text-xs text-muted-foreground">
              No client logos configured. Section #2 will display as a sleek full-width banner card.
            </div>
          ) : (
            <div className="space-y-3">
              {logos.map((logo, idx) => (
                <div
                  key={logo.id || idx}
                  className="rounded-xl border p-4 space-y-3 bg-muted/15"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-muted-foreground">
                      #{String(idx + 1).padStart(2, "0")} &middot; {logo.name || "Partner"}
                    </span>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-1.5 text-xs">
                        <Switch
                          checked={logo.active !== false}
                          onCheckedChange={(checked) => {
                            const next = [...logos];
                            next[idx] = { ...logo, active: checked };
                            onChange({ ...data, logos: next });
                          }}
                        />
                        <span>Show Home</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 text-xs">
                        <Switch
                          checked={logo.showOnAbout !== false}
                          onCheckedChange={(checked) => {
                            const next = [...logos];
                            next[idx] = { ...logo, showOnAbout: checked };
                            onChange({ ...data, logos: next });
                          }}
                        />
                        <span>Show About</span>
                      </label>
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={idx === 0}
                          onClick={() => {
                            const next = [...logos];
                            const prev = next[idx - 1];
                            if (!prev) return;
                            next[idx - 1] = logo;
                            next[idx] = prev;
                            onChange({ ...data, logos: next });
                          }}
                          className="h-7 px-2"
                        >
                          <HugeiconsIcon icon={ArrowUp01Icon} className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={idx === logos.length - 1}
                          onClick={() => {
                            const next = [...logos];
                            const nxt = next[idx + 1];
                            if (!nxt) return;
                            next[idx + 1] = logo;
                            next[idx] = nxt;
                            onChange({ ...data, logos: next });
                          }}
                          className="h-7 px-2"
                        >
                          <HugeiconsIcon icon={ArrowDown01Icon} className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            onChange({
                              ...data,
                              logos: logos.filter((_, i) => i !== idx),
                            })
                          }
                          className="h-7 px-2 text-destructive"
                        >
                          <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs">Client Brand Name</Label>
                      <Input
                        value={logo.name}
                        onChange={(e) => {
                          const next = [...logos];
                          next[idx] = { ...logo, name: e.target.value };
                          onChange({ ...data, logos: next });
                        }}
                        className="bg-background"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Vector Style Preset (If No Uploaded File)</Label>
                      <Select
                        value={logo.presetKey || "none"}
                        onValueChange={(v) => {
                          const next = [...logos];
                          next[idx] = {
                            ...logo,
                            presetKey: v === "none" || !v ? "" : v,
                          };
                          onChange({ ...data, logos: next });
                        }}
                      >
                        <SelectTrigger className="w-full bg-background">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LOGO_PRESET_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <MediaPicker
                    label="Custom Logo Image (SVG / PNG / WebP)"
                    value={logo.imageUrl || ""}
                    onChange={(url) => {
                      const next = [...logos];
                      next[idx] = { ...logo, imageUrl: url };
                      onChange({ ...data, logos: next });
                    }}
                    folder="aura/clients"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <Button
          type="button"
          disabled={saving}
          onClick={() =>
            onSave("home.logoCloud", "Home Logo Cloud & Client Strip", "home", data)
          }
          className="bg-primary text-primary-foreground hover:bg-primary-hover"
        >
          {saving ? "Saving..." : "Save & Publish Logo Cloud"}
        </Button>
      </CardContent>
    </Card>
  );
}

export function EngagementModelsPanel({
  data,
  onChange,
  onSave,
  saving,
}: {
  data: HomeEngagementPayload;
  onChange: (next: HomeEngagementPayload) => void;
  onSave: SaveFn;
  saving: boolean;
}) {
  const models = data.models || [];
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-lg">
          Engagement Model Cards ({models.length})
        </CardTitle>
        <CardDescription className="text-xs">
          Edit Dedicated Teams, Shared Operations, and Project-Based cards on the Home page.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {models.map((m, idx) => (
          <div key={m.id} className="rounded-xl border p-4 space-y-3 bg-muted/15">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Badge</Label>
                <Input
                  value={m.badge}
                  onChange={(e) => {
                    const next = [...models];
                    next[idx] = { ...m, badge: e.target.value };
                    onChange({ ...data, models: next });
                  }}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Model Title</Label>
                <Input
                  value={m.title}
                  onChange={(e) => {
                    const next = [...models];
                    next[idx] = { ...m, title: e.target.value };
                    onChange({ ...data, models: next });
                  }}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">CTA Label</Label>
                <Input
                  value={m.ctaText}
                  onChange={(e) => {
                    const next = [...models];
                    next[idx] = { ...m, ctaText: e.target.value };
                    onChange({ ...data, models: next });
                  }}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Hook Line</Label>
              <Input
                value={m.hook}
                onChange={(e) => {
                  const next = [...models];
                  next[idx] = { ...m, hook: e.target.value };
                  onChange({ ...data, models: next });
                }}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Description</Label>
              <Textarea
                rows={2}
                value={m.description}
                onChange={(e) => {
                  const next = [...models];
                  next[idx] = { ...m, description: e.target.value };
                  onChange({ ...data, models: next });
                }}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
              {m.specs.map((sp, sIdx) => (
                <div key={sIdx} className="rounded-lg border bg-background p-2.5 space-y-1.5">
                  <Input
                    value={sp.label}
                    placeholder="Spec key"
                    className="h-7 text-[11px] font-mono"
                    onChange={(e) => {
                      const nextModels = [...models];
                      const nextSpecs = [...m.specs];
                      nextSpecs[sIdx] = { ...sp, label: e.target.value };
                      nextModels[idx] = { ...m, specs: nextSpecs };
                      onChange({ ...data, models: nextModels });
                    }}
                  />
                  <Input
                    value={sp.value}
                    placeholder="Spec value"
                    className="h-8 text-xs"
                    onChange={(e) => {
                      const nextModels = [...models];
                      const nextSpecs = [...m.specs];
                      nextSpecs[sIdx] = { ...sp, value: e.target.value };
                      nextModels[idx] = { ...m, specs: nextSpecs };
                      onChange({ ...data, models: nextModels });
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        <Button
          type="button"
          disabled={saving}
          onClick={() =>
            onSave("home.engagement", "Home Engagement Model Cards", "home", data)
          }
          className="bg-primary text-primary-foreground hover:bg-primary-hover"
        >
          {saving ? "Saving..." : "Save Engagement Models"}
        </Button>
      </CardContent>
    </Card>
  );
}

export function CareersPagePanel({
  data,
  onChange,
  onSave,
  saving,
}: {
  data: CareersPagePayload;
  onChange: (next: CareersPagePayload) => void;
  onSave: SaveFn;
  saving: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-lg">
          Careers Hero, Academy &amp; Hiring Standards
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label>Eyebrow</Label>
            <Input
              value={data.eyebrow || ""}
              onChange={(e) => onChange({ ...data, eyebrow: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Primary CTA</Label>
            <Input
              value={data.primaryCta || ""}
              onChange={(e) => onChange({ ...data, primaryCta: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Verified Email Domain</Label>
            <Input
              value={data.safetyDomain || ""}
              onChange={(e) => onChange({ ...data, safetyDomain: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Careers Hero Headline</Label>
          <Input
            value={data.headline || ""}
            onChange={(e) => onChange({ ...data, headline: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Careers Hero Subtext</Label>
          <Textarea
            rows={2}
            value={data.subtext || ""}
            onChange={(e) => onChange({ ...data, subtext: e.target.value })}
          />
        </div>
        <MediaPicker
          label="Careers Showcase Photo"
          value={data.heroImage || ""}
          onChange={(url) => onChange({ ...data, heroImage: url })}
          folder="aura/careers"
        />
        <div className="pt-3 border-t space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Academy Headline</Label>
              <Input
                value={data.academyHeadline || ""}
                onChange={(e) =>
                  onChange({ ...data, academyHeadline: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Standards Headline</Label>
              <Input
                value={data.standardsHeadline || ""}
                onChange={(e) =>
                  onChange({ ...data, standardsHeadline: e.target.value })
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(data.academyLevels || []).map((lvl, idx) => (
              <div key={idx} className="rounded-lg border p-3 space-y-2 bg-muted/15">
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    value={lvl.title}
                    onChange={(e) => {
                      const next = [...data.academyLevels];
                      next[idx] = { ...lvl, title: e.target.value };
                      onChange({ ...data, academyLevels: next });
                    }}
                  />
                  <Input
                    value={lvl.timeframe}
                    onChange={(e) => {
                      const next = [...data.academyLevels];
                      next[idx] = { ...lvl, timeframe: e.target.value };
                      onChange({ ...data, academyLevels: next });
                    }}
                  />
                </div>
                <Textarea
                  rows={2}
                  value={lvl.summary}
                  onChange={(e) => {
                    const next = [...data.academyLevels];
                    next[idx] = { ...lvl, summary: e.target.value };
                    onChange({ ...data, academyLevels: next });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
        <Button
          type="button"
          disabled={saving}
          onClick={() =>
            onSave("careers.page", "Careers Hero, Academy & Standards", "careers", data)
          }
          className="bg-primary text-primary-foreground hover:bg-primary-hover"
        >
          {saving ? "Saving..." : "Save Careers Page"}
        </Button>
      </CardContent>
    </Card>
  );
}

export function RoiEstimatorPanel({
  data,
  onChange,
  onSave,
  saving,
}: {
  data: RoiEstimatorPagePayload;
  onChange: (next: RoiEstimatorPagePayload) => void;
  onSave: SaveFn;
  saving: boolean;
}) {
  const rates = data.practiceRatesUsd || {};
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-lg">
          Cost &amp; ROI Calculator Benchmarks
        </CardTitle>
        <CardDescription className="text-xs">
          Configure Aura monthly USD FTE benchmarks per practice and default UK Accountancy GBP rate used on /services#roi-estimator.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Eyebrow</Label>
            <Input
              value={data.eyebrow || ""}
              onChange={(e) => onChange({ ...data, eyebrow: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Headline</Label>
            <Input
              value={data.headline || ""}
              onChange={(e) => onChange({ ...data, headline: e.target.value })}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Subtext</Label>
          <Textarea
            rows={2}
            value={data.subtext || ""}
            onChange={(e) => onChange({ ...data, subtext: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t">
          <div className="space-y-1.5">
            <Label>UK Accountancy Monthly Rate (£ GBP)</Label>
            <Input
              type="number"
              value={data.ukAccountancyRateGbp}
              onChange={(e) =>
                onChange({
                  ...data,
                  ukAccountancyRateGbp: Number(e.target.value) || 0,
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>UK Client Hourly Charge-Out Default (£ GBP)</Label>
            <Input
              type="number"
              value={data.ukAccountancyHourlyChargeOutGbp}
              onChange={(e) =>
                onChange({
                  ...data,
                  ukAccountancyHourlyChargeOutGbp: Number(e.target.value) || 0,
                })
              }
            />
          </div>
        </div>
        <div className="pt-2 border-t space-y-3">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Monthly USD Rate per Dedicated FTE ($)
          </Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {Object.entries(PRACTICE_LABELS).map(([key, label]) => (
              <div key={key} className="space-y-1">
                <Label className="text-xs">{label}</Label>
                <Input
                  type="number"
                  value={rates[key] ?? 0}
                  onChange={(e) =>
                    onChange({
                      ...data,
                      practiceRatesUsd: {
                        ...rates,
                        [key]: Number(e.target.value) || 0,
                      },
                    })
                  }
                />
              </div>
            ))}
          </div>
        </div>
        <Button
          type="button"
          disabled={saving}
          onClick={() =>
            onSave(
              "tools.roiEstimator",
              "ROI Cost Calculator & Practice Benchmarks",
              "tools",
              data
            )
          }
          className="bg-primary text-primary-foreground hover:bg-primary-hover"
        >
          {saving ? "Saving..." : "Save ROI Benchmarks"}
        </Button>
      </CardContent>
    </Card>
  );
}

export function CapacityPlannerPanel({
  data,
  onChange,
  onSave,
  saving,
}: {
  data: CapacityPlannerPagePayload;
  onChange: (next: CapacityPlannerPagePayload) => void;
  onSave: SaveFn;
  saving: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-lg">
          Erlang-C Capacity Planner Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label>Eyebrow</Label>
            <Input
              value={data.eyebrow || ""}
              onChange={(e) => onChange({ ...data, eyebrow: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Default Shrinkage (%)</Label>
            <Input
              type="number"
              value={data.defaultShrinkagePct}
              onChange={(e) =>
                onChange({
                  ...data,
                  defaultShrinkagePct: Number(e.target.value) || 0,
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Default Max Occupancy (%)</Label>
            <Input
              type="number"
              value={data.defaultMaxOccupancyPct}
              onChange={(e) =>
                onChange({
                  ...data,
                  defaultMaxOccupancyPct: Number(e.target.value) || 0,
                })
              }
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Headline</Label>
          <Input
            value={data.headline || ""}
            onChange={(e) => onChange({ ...data, headline: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Subtext</Label>
          <Textarea
            rows={2}
            value={data.subtext || ""}
            onChange={(e) => onChange({ ...data, subtext: e.target.value })}
          />
        </div>
        <div className="pt-2 border-t space-y-3">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Channel Presets ({data.channelPresets?.length || 0})
          </Label>
          {(data.channelPresets || []).map((p, idx) => (
            <div key={p.id} className="rounded-xl border p-3.5 space-y-2.5 bg-muted/15">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="space-y-1">
                  <Label className="text-[11px]">Preset Name</Label>
                  <Input
                    value={p.label}
                    onChange={(e) => {
                      const next = [...data.channelPresets];
                      next[idx] = { ...p, label: e.target.value };
                      onChange({ ...data, channelPresets: next });
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Handle (sec)</Label>
                  <Input
                    type="number"
                    value={p.handleSeconds}
                    onChange={(e) => {
                      const next = [...data.channelPresets];
                      next[idx] = { ...p, handleSeconds: Number(e.target.value) || 0 };
                      onChange({ ...data, channelPresets: next });
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Target SLA (%)</Label>
                  <Input
                    type="number"
                    value={p.targetSlaPct}
                    onChange={(e) => {
                      const next = [...data.channelPresets];
                      next[idx] = { ...p, targetSlaPct: Number(e.target.value) || 0 };
                      onChange({ ...data, channelPresets: next });
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px]">Daily Volume</Label>
                  <Input
                    type="number"
                    value={p.dailyVolume}
                    onChange={(e) => {
                      const next = [...data.channelPresets];
                      next[idx] = { ...p, dailyVolume: Number(e.target.value) || 0 };
                      onChange({ ...data, channelPresets: next });
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        <Button
          type="button"
          disabled={saving}
          onClick={() =>
            onSave(
              "tools.capacityPlanner",
              "Erlang-C Capacity Planner Config",
              "tools",
              data
            )
          }
          className="bg-primary text-primary-foreground hover:bg-primary-hover"
        >
          {saving ? "Saving..." : "Save Capacity Planner"}
        </Button>
      </CardContent>
    </Card>
  );
}

export function StatusPagePanel({
  data,
  onChange,
  onSave,
  saving,
}: {
  data: StatusPagePayload;
  onChange: (next: StatusPagePayload) => void;
  onSave: SaveFn;
  saving: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-lg">
          Operations &amp; SLA Status Page
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="space-y-1.5">
          <Label>Headline</Label>
          <Input
            value={data.headline || ""}
            onChange={(e) => onChange({ ...data, headline: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Subtext</Label>
          <Textarea
            rows={2}
            value={data.subtext || ""}
            onChange={(e) => onChange({ ...data, subtext: e.target.value })}
          />
        </div>
        <div className="pt-2 border-t space-y-3">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Infrastructure &amp; Delivery Pillars ({data.pillars?.length || 0})
          </Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(data.pillars || []).map((pillar, idx) => (
              <div key={idx} className="rounded-xl border p-3.5 space-y-2 bg-muted/15">
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    value={pillar.name}
                    onChange={(e) => {
                      const next = [...data.pillars];
                      next[idx] = { ...pillar, name: e.target.value };
                      onChange({ ...data, pillars: next });
                    }}
                  />
                  <Input
                    value={pillar.status}
                    onChange={(e) => {
                      const next = [...data.pillars];
                      next[idx] = { ...pillar, status: e.target.value };
                      onChange({ ...data, pillars: next });
                    }}
                  />
                </div>
                <Input
                  value={pillar.redundancy}
                  onChange={(e) => {
                    const next = [...data.pillars];
                    next[idx] = { ...pillar, redundancy: e.target.value };
                    onChange({ ...data, pillars: next });
                  }}
                />
                <Textarea
                  rows={2}
                  value={pillar.detail}
                  onChange={(e) => {
                    const next = [...data.pillars];
                    next[idx] = { ...pillar, detail: e.target.value };
                    onChange({ ...data, pillars: next });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="pt-2 border-t space-y-3">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Escalation SLAs (P1–P3)
          </Label>
          {(data.escalationTiers || []).map((tier, idx) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
              <Input
                value={tier.severity}
                onChange={(e) => {
                  const next = [...data.escalationTiers];
                  next[idx] = { ...tier, severity: e.target.value };
                  onChange({ ...data, escalationTiers: next });
                }}
              />
              <Input
                value={tier.ackSla}
                onChange={(e) => {
                  const next = [...data.escalationTiers];
                  next[idx] = { ...tier, ackSla: e.target.value };
                  onChange({ ...data, escalationTiers: next });
                }}
              />
              <Input
                className="md:col-span-2"
                value={tier.scope}
                onChange={(e) => {
                  const next = [...data.escalationTiers];
                  next[idx] = { ...tier, scope: e.target.value };
                  onChange({ ...data, escalationTiers: next });
                }}
              />
            </div>
          ))}
        </div>
        <Button
          type="button"
          disabled={saving}
          onClick={() =>
            onSave(
              "tools.status",
              "Operations Continuity & SLA Status",
              "tools",
              data
            )
          }
          className="bg-primary text-primary-foreground hover:bg-primary-hover"
        >
          {saving ? "Saving..." : "Save Status Page"}
        </Button>
      </CardContent>
    </Card>
  );
}

export function ArchivesPagesPanel({
  data,
  onChange,
  onSave,
  saving,
}: {
  data: ArchivesPagesPayload;
  onChange: (next: ArchivesPagesPayload) => void;
  onSave: SaveFn;
  saving: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-lg">
          Archive Hub Headers (/industries, /case-studies, /blog)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="rounded-xl border p-4 space-y-3">
          <Label className="font-mono text-xs uppercase text-primary">
            Industries Hub (/industries)
          </Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input
              value={data.industriesEyebrow}
              onChange={(e) =>
                onChange({ ...data, industriesEyebrow: e.target.value })
              }
            />
            <Input
              value={data.industriesHeadline}
              onChange={(e) =>
                onChange({ ...data, industriesHeadline: e.target.value })
              }
            />
          </div>
          <Textarea
            rows={2}
            value={data.industriesSubtext}
            onChange={(e) =>
              onChange({ ...data, industriesSubtext: e.target.value })
            }
          />
        </div>

        <div className="rounded-xl border p-4 space-y-3">
          <Label className="font-mono text-xs uppercase text-primary">
            Case Studies Hub (/case-studies)
          </Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input
              value={data.caseStudiesEyebrow}
              onChange={(e) =>
                onChange({ ...data, caseStudiesEyebrow: e.target.value })
              }
            />
            <Input
              value={data.caseStudiesHeadline}
              onChange={(e) =>
                onChange({ ...data, caseStudiesHeadline: e.target.value })
              }
            />
          </div>
          <Textarea
            rows={2}
            value={data.caseStudiesSubtext}
            onChange={(e) =>
              onChange({ ...data, caseStudiesSubtext: e.target.value })
            }
          />
        </div>

        <div className="rounded-xl border p-4 space-y-3">
          <Label className="font-mono text-xs uppercase text-primary">
            Blog &amp; Insights Archive (/blog)
          </Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Input
              value={data.blogEyebrow}
              onChange={(e) => onChange({ ...data, blogEyebrow: e.target.value })}
            />
            <Input
              value={data.blogHeadline}
              onChange={(e) =>
                onChange({ ...data, blogHeadline: e.target.value })
              }
            />
          </div>
          <Textarea
            rows={2}
            value={data.blogSubtext}
            onChange={(e) => onChange({ ...data, blogSubtext: e.target.value })}
          />
        </div>

        <Button
          type="button"
          disabled={saving}
          onClick={() =>
            onSave(
              "archives.pages",
              "Industries, Case Studies & Blog Headers",
              "archives",
              data
            )
          }
          className="bg-primary text-primary-foreground hover:bg-primary-hover"
        >
          {saving ? "Saving..." : "Save Archive Headers"}
        </Button>
      </CardContent>
    </Card>
  );
}

export function LegalPagesPanel({
  data,
  onChange,
  onSave,
  saving,
}: {
  data: LegalPagesPayload;
  onChange: (next: LegalPagesPayload) => void;
  onSave: SaveFn;
  saving: boolean;
}) {
  const [activeDoc, setActiveDoc] = React.useState<"privacy" | "terms" | "cookies">("privacy");
  const current: LegalDocumentPayload = data[activeDoc];

  function updateDoc(patch: Partial<LegalDocumentPayload>) {
    onChange({
      ...data,
      [activeDoc]: { ...current, ...patch },
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-lg">
          Legal Pages Studio (Privacy, Terms &amp; Cookies)
        </CardTitle>
        <CardDescription className="text-xs">
          Edit Privacy Policy (/privacy), Terms &amp; Conditions (/terms), and Cookie Policy (/cookies). Toggle visibility anytime under Site Settings.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-wrap gap-2 pb-2 border-b">
          {(
            [
              { key: "privacy", label: "Privacy Policy (/privacy)" },
              { key: "terms", label: "Terms & Conditions (/terms)" },
              { key: "cookies", label: "Cookie Policy (/cookies)" },
            ] as const
          ).map((tab) => (
            <Button
              key={tab.key}
              type="button"
              size="sm"
              variant={activeDoc === tab.key ? "default" : "outline"}
              onClick={() => setActiveDoc(tab.key)}
              className="text-xs"
            >
              {tab.label}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Eyebrow</Label>
            <Input
              value={current.eyebrow || ""}
              onChange={(e) => updateDoc({ eyebrow: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Page Title</Label>
            <Input
              value={current.title || ""}
              onChange={(e) => updateDoc({ title: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Effective Date</Label>
            <Input
              value={current.effectiveDate || ""}
              onChange={(e) => updateDoc({ effectiveDate: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Last Updated</Label>
            <Input
              value={current.lastUpdated || ""}
              onChange={(e) => updateDoc({ lastUpdated: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Executive Summary</Label>
          <Textarea
            rows={3}
            value={current.summary || ""}
            onChange={(e) => updateDoc({ summary: e.target.value })}
          />
        </div>

        <div className="space-y-3 pt-2 border-t">
          <div className="flex items-center justify-between gap-2">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Clauses &amp; Sections ({current.sections?.length || 0})
            </Label>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                updateDoc({
                  sections: [
                    ...(current.sections || []),
                    {
                      heading: `${(current.sections?.length || 0) + 1}. New Legal Clause`,
                      body: ["Add policy paragraph here..."],
                    },
                  ],
                })
              }
            >
              <HugeiconsIcon icon={PlusSignIcon} className="size-3.5 mr-1.5" />
              Add Clause
            </Button>
          </div>

          {(current.sections || []).map((sec, idx) => (
            <div key={idx} className="rounded-xl border p-4 space-y-3 bg-muted/15">
              <div className="flex items-center gap-2">
                <Input
                  value={sec.heading}
                  onChange={(e) => {
                    const next = [...current.sections];
                    next[idx] = { ...sec, heading: e.target.value };
                    updateDoc({ sections: next });
                  }}
                  placeholder="Section heading"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="text-destructive shrink-0"
                  onClick={() =>
                    updateDoc({
                      sections: current.sections.filter((_, i) => i !== idx),
                    })
                  }
                >
                  <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                </Button>
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">
                  Paragraphs (separate paragraphs with a blank line)
                </Label>
                <Textarea
                  rows={4}
                  value={(sec.body || []).join("\n\n")}
                  onChange={(e) => {
                    const next = [...current.sections];
                    next[idx] = {
                      ...sec,
                      body: e.target.value
                        .split(/\n\s*\n/)
                        .map((p) => p.trim())
                        .filter(Boolean),
                    };
                    updateDoc({ sections: next });
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <Button
          type="button"
          disabled={saving}
          onClick={() =>
            onSave(
              "legal.pages",
              "Legal Pages (Privacy Policy, Terms & Conditions, Cookie Policy)",
              "legal",
              data
            )
          }
          className="bg-primary text-primary-foreground hover:bg-primary-hover"
        >
          {saving ? "Saving..." : "Save Legal Pages"}
        </Button>
      </CardContent>
    </Card>
  );
}
