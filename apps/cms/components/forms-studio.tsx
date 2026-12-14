"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  Delete02Icon,
  Mail01Icon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import type { ContactFormPayload, ContactPagePayload } from "@workspace/db";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { Textarea } from "@workspace/ui/components/textarea";
import { toast } from "@workspace/ui/components/toast";
import { saveSiteSectionAction } from "@/lib/actions";

interface FormsStudioProps {
  formConfig: ContactFormPayload;
  contactPage: ContactPagePayload;
  defaultRecipientEmail: string;
  leadsCount: number;
  applicationsCount: number;
  webAppUrl: string;
}

function StringListEditor({
  label,
  items,
  onChange,
  placeholder,
}: {
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-semibold">{label}</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...items, ""])}
          className="h-7 px-2.5 text-xs gap-1"
        >
          <HugeiconsIcon icon={PlusSignIcon} className="size-3" />
          <span>Add Option</span>
        </Button>
      </div>
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <Input
              value={item}
              placeholder={placeholder}
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                onChange(next);
              }}
              className="text-xs"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="h-9 px-2 text-destructive shrink-0"
            >
              <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FormsStudio({
  formConfig: initialFormConfig,
  contactPage: initialContactPage,
  defaultRecipientEmail,
  leadsCount,
  applicationsCount,
  webAppUrl,
}: FormsStudioProps) {
  const [formCfg, setFormCfg] = React.useState<ContactFormPayload>(initialFormConfig);
  const [pageCfg, setPageCfg] = React.useState<ContactPagePayload>(initialContactPage);
  const [savingKey, setSavingKey] = React.useState<string | null>(null);

  async function saveFormConfig() {
    setSavingKey("contact.form");
    try {
      const cleaned: ContactFormPayload = {
        ...formCfg,
        seatTiers: formCfg.seatTiers.map((s) => s.trim()).filter(Boolean),
        coverageModes: formCfg.coverageModes.map((s) => s.trim()).filter(Boolean),
        careerHubs: formCfg.careerHubs.map((s) => s.trim()).filter(Boolean),
        careerRoles: formCfg.careerRoles.map((s) => s.trim()).filter(Boolean),
        generalTopics: formCfg.generalTopics.map((s) => s.trim()).filter(Boolean),
      };
      const res = await saveSiteSectionAction({
        key: "contact.form",
        label: "Contact Form Config & Confirmation Email",
        category: "contact",
        payload: cleaned as unknown as Record<string, unknown>,
      });
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Form & Email Settings Saved" : "Save Notice",
        description: res.message,
      });
    } finally {
      setSavingKey(null);
    }
  }

  async function saveContactPage() {
    setSavingKey("contact.page");
    try {
      const res = await saveSiteSectionAction({
        key: "contact.page",
        label: "Contact Hero, SLA Desk & Hubs",
        category: "contact",
        payload: pageCfg as unknown as Record<string, unknown>,
      });
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Contact Page Saved" : "Save Notice",
        description: res.message,
      });
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-1">
            Lead Routing &amp; Confirmations
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
            Forms &amp; Email Studio
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Customize public contact forms, recipient routing, delivery hubs, and automated confirmation emails.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/leads">
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <HugeiconsIcon icon={Mail01Icon} className="size-3.5" />
              <span>Contact Leads ({String(leadsCount).padStart(2, "0")})</span>
            </Button>
          </Link>
          <Link href="/applications">
            <Button variant="outline" size="sm" className="text-xs gap-1.5">
              <span>Applications ({String(applicationsCount).padStart(2, "0")})</span>
            </Button>
          </Link>
          <a href={`${webAppUrl}/contact`} target="_blank" rel="noreferrer">
            <Button
              size="sm"
              className="bg-primary text-primary-foreground hover:bg-primary-hover text-xs gap-1.5"
            >
              <span>View /contact Live</span>
              <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
            </Button>
          </a>
        </div>
      </div>

      <Tabs defaultValue="email-template" className="w-full">
        <TabsList className="w-full sm:w-auto flex-wrap h-auto p-1 mb-6">
          <TabsTrigger value="email-template">Confirmation Email &amp; Routing</TabsTrigger>
          <TabsTrigger value="form-options">Form Tabs &amp; Dropdowns</TabsTrigger>
          <TabsTrigger value="contact-page">Contact Hero &amp; Office Hubs</TabsTrigger>
        </TabsList>

        <TabsContent
          value="email-template"
          className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start"
        >
          <Card className="xl:col-span-6">
            <CardHeader>
              <CardTitle className="font-heading text-base">
                Confirmation &amp; Notification Copy
              </CardTitle>
              <CardDescription className="text-xs">
                Automatically sent to every visitor who submits an inquiry, while routing a full brief to your team inbox.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Notification Recipient Email</Label>
                <Input
                  type="email"
                  value={formCfg.notifyRecipientOverride || ""}
                  onChange={(e) =>
                    setFormCfg({ ...formCfg, notifyRecipientOverride: e.target.value })
                  }
                  placeholder={defaultRecipientEmail || "operations@yourcompany.com"}
                />
                <p className="text-[11px] text-muted-foreground">
                  Leave empty to use your primary configured inbox address.
                </p>
              </div>
              <div className="space-y-1.5">
                <Label>Thank-You Email Subject</Label>
                <Input
                  value={formCfg.thankYouEmailSubject || ""}
                  onChange={(e) =>
                    setFormCfg({ ...formCfg, thankYouEmailSubject: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Confirmation Headline (UI Receipt + Email Heading)</Label>
                <Input
                  value={formCfg.thankYouTitle || ""}
                  onChange={(e) =>
                    setFormCfg({ ...formCfg, thankYouTitle: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>Thank-You Message Body</Label>
                <Textarea
                  rows={4}
                  value={formCfg.thankYouMessage || ""}
                  onChange={(e) =>
                    setFormCfg({ ...formCfg, thankYouMessage: e.target.value })
                  }
                />
              </div>
              <Button
                type="button"
                disabled={savingKey === "contact.form"}
                onClick={saveFormConfig}
                className="bg-primary text-primary-foreground hover:bg-primary-hover"
              >
                {savingKey === "contact.form" ? "Saving..." : "Save & Sync Email Copy"}
              </Button>
            </CardContent>
          </Card>

          {/* Clean Plain Email Preview */}
          <Card className="xl:col-span-6">
            <CardHeader>
              <CardTitle className="font-heading text-base">
                Plain Email Template Preview
              </CardTitle>
              <CardDescription className="text-xs">
                Clean white editorial email layout with subtle dividers and logo header.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl border border-border overflow-hidden bg-white text-[#0F1523]">
                <div className="h-[3px] w-full bg-[#17ACBA]" />
                <div className="p-6 sm:p-8 space-y-5">
                  <div className="pb-4 border-b border-slate-200 flex items-baseline gap-2.5">
                    <span className="font-heading text-base font-extrabold tracking-[0.08em] uppercase text-[#0F1523]">
                      AURA
                    </span>
                    <span className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#17ACBA]">
                      CONFIRMATION
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[#0F1523]">
                    {formCfg.thankYouTitle || "We have received your operations inquiry."}
                  </h3>
                  <p className="text-sm text-slate-600">Hi Alex Morgan,</p>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {formCfg.thankYouMessage ||
                      "Thank you for reaching out to Aura. A solutions director is reviewing your scope."}
                  </p>

                  <div className="border-t border-slate-200 divide-y divide-slate-200 text-xs">
                    <div className="py-2.5 flex justify-between">
                      <span className="uppercase tracking-wider font-semibold text-slate-400">
                        Reference ID
                      </span>
                      <span className="font-mono text-[#0F1523]">AURA-LEAD-4821</span>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <span className="uppercase tracking-wider font-semibold text-slate-400">
                        Scope / Topic
                      </span>
                      <span className="text-[#0F1523]">Customer Experience</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">
                    Please keep your Reference ID for quick follow-up. Reply directly to this email to share additional details.
                  </p>
                  <div className="pt-3 border-t border-slate-200 text-[11px] text-slate-400">
                    Aura Strategic Customer Operations &bull; New York &bull; London &bull; Singapore &bull; Manila
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="form-options">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-base">
                Contact Form Dropdowns, Tabs &amp; Labels
              </CardTitle>
              <CardDescription className="text-xs">
                Every dropdown choice on the public Contact form syncs directly from here.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label>Tab 1 (Proposal)</Label>
                  <Input
                    value={formCfg.proposalTabLabel}
                    onChange={(e) =>
                      setFormCfg({ ...formCfg, proposalTabLabel: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Tab 2 (Careers)</Label>
                  <Input
                    value={formCfg.careersTabLabel}
                    onChange={(e) =>
                      setFormCfg({ ...formCfg, careersTabLabel: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Tab 3 (General)</Label>
                  <Input
                    value={formCfg.generalTabLabel}
                    onChange={(e) =>
                      setFormCfg({ ...formCfg, generalTabLabel: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Submit Button Text</Label>
                  <Input
                    value={formCfg.submitButtonLabel}
                    onChange={(e) =>
                      setFormCfg({ ...formCfg, submitButtonLabel: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-4 border-t">
                <StringListEditor
                  label="Seat Volume Tiers"
                  items={formCfg.seatTiers}
                  onChange={(seatTiers) => setFormCfg({ ...formCfg, seatTiers })}
                  placeholder="6–15 FTE"
                />
                <StringListEditor
                  label="Coverage Window Options"
                  items={formCfg.coverageModes}
                  onChange={(coverageModes) => setFormCfg({ ...formCfg, coverageModes })}
                  placeholder="24/7 Follow-the-Sun"
                />
                <StringListEditor
                  label="General Inquiry Topics"
                  items={formCfg.generalTopics}
                  onChange={(generalTopics) => setFormCfg({ ...formCfg, generalTopics })}
                  placeholder="Executive Briefing"
                />
                <StringListEditor
                  label="Career Hubs"
                  items={formCfg.careerHubs}
                  onChange={(careerHubs) => setFormCfg({ ...formCfg, careerHubs })}
                  placeholder="London EMEA"
                />
                <StringListEditor
                  label="Career Roles (Contact Tab)"
                  items={formCfg.careerRoles}
                  onChange={(careerRoles) => setFormCfg({ ...formCfg, careerRoles })}
                  placeholder="Customer Experience Specialist"
                />
              </div>

              <Button
                type="button"
                disabled={savingKey === "contact.form"}
                onClick={saveFormConfig}
                className="bg-primary text-primary-foreground hover:bg-primary-hover"
              >
                {savingKey === "contact.form" ? "Saving..." : "Save & Sync Contact Form"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact-page" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-base">
                Contact Hero &amp; Direct Operations Desk
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label>Eyebrow Label</Label>
                  <Input
                    value={pageCfg.eyebrow}
                    onChange={(e) => setPageCfg({ ...pageCfg, eyebrow: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Enterprise Desk Phone</Label>
                  <Input
                    value={pageCfg.phoneDisplay}
                    onChange={(e) =>
                      setPageCfg({ ...pageCfg, phoneDisplay: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Enterprise Desk Email</Label>
                  <Input
                    value={pageCfg.emailDisplay}
                    onChange={(e) =>
                      setPageCfg({ ...pageCfg, emailDisplay: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Hero Headline</Label>
                  <Input
                    value={pageCfg.headline}
                    onChange={(e) => setPageCfg({ ...pageCfg, headline: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>SLA Target Line</Label>
                  <Input
                    value={pageCfg.slaTargetText}
                    onChange={(e) =>
                      setPageCfg({ ...pageCfg, slaTargetText: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Hero Subtext</Label>
                <Textarea
                  rows={2}
                  value={pageCfg.subtext}
                  onChange={(e) => setPageCfg({ ...pageCfg, subtext: e.target.value })}
                />
              </div>

              <div className="pt-4 border-t space-y-3">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Global Delivery Hubs ({pageCfg.hubs.length})
                </Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {pageCfg.hubs.map((hub, idx) => (
                    <div key={idx} className="rounded-xl border p-4 space-y-2.5 bg-muted/20">
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          value={hub.city}
                          placeholder="City"
                          onChange={(e) => {
                            const next = [...pageCfg.hubs];
                            next[idx] = { ...hub, city: e.target.value };
                            setPageCfg({ ...pageCfg, hubs: next });
                          }}
                        />
                        <Input
                          value={hub.timezone}
                          placeholder="Timezone"
                          onChange={(e) => {
                            const next = [...pageCfg.hubs];
                            next[idx] = { ...hub, timezone: e.target.value };
                            setPageCfg({ ...pageCfg, hubs: next });
                          }}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          value={hub.role}
                          placeholder="Hub Role"
                          onChange={(e) => {
                            const next = [...pageCfg.hubs];
                            next[idx] = { ...hub, role: e.target.value };
                            setPageCfg({ ...pageCfg, hubs: next });
                          }}
                        />
                        <Input
                          value={hub.address}
                          placeholder="Address"
                          onChange={(e) => {
                            const next = [...pageCfg.hubs];
                            next[idx] = { ...hub, address: e.target.value };
                            setPageCfg({ ...pageCfg, hubs: next });
                          }}
                        />
                      </div>
                      <Textarea
                        rows={2}
                        value={hub.focus}
                        onChange={(e) => {
                          const next = [...pageCfg.hubs];
                          next[idx] = { ...hub, focus: e.target.value };
                          setPageCfg({ ...pageCfg, hubs: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <Button
                type="button"
                disabled={savingKey === "contact.page"}
                onClick={saveContactPage}
                className="bg-primary text-primary-foreground hover:bg-primary-hover"
              >
                {savingKey === "contact.page" ? "Saving..." : "Save & Publish Contact Page"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
