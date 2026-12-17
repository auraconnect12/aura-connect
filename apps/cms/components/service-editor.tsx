"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowUpRight01Icon,
  Delete02Icon,
  PlusSignIcon,
} from "@hugeicons/core-free-icons";
import type { BpoServiceRecord, ServiceCategory } from "@workspace/db";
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
import { Switch } from "@workspace/ui/components/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { Textarea } from "@workspace/ui/components/textarea";
import { toast } from "@workspace/ui/components/toast";
import { DynamicSelectInput } from "@/components/dynamic-select-input";
import { MediaPicker } from "@/components/media-picker";
import { deleteServiceAction, upsertServiceAction } from "@/lib/actions";

const CATEGORY_MAP: Record<string, string> = {
  "front-office": "Front-Office & Growth",
  "technical-data": "Technical & Data",
  "corporate-creative": "Corporate & Creative",
};

export function ServiceEditor({
  initialService,
  isNew,
  webAppUrl,
  existingCategories = [],
}: {
  initialService: BpoServiceRecord;
  isNew: boolean;
  webAppUrl: string;
  existingCategories?: { value: string; label: string }[];
}) {
  const router = useRouter();
  const [form, setForm] = React.useState<BpoServiceRecord>(initialService);
  const [saving, setSaving] = React.useState(false);

  const categoryOptions = React.useMemo(() => {
    const base = [
      { value: "front-office", label: "Front-Office & Growth" },
      { value: "technical-data", label: "Technical & Data" },
      { value: "corporate-creative", label: "Corporate & Creative" },
      ...existingCategories,
    ];
    return base;
  }, [existingCategories]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const slug = form.id.trim();
      const catKey =
        form.category.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "-") ||
        "front-office";
      const payload: BpoServiceRecord = {
        ...form,
        id: slug,
        category: catKey as ServiceCategory,
        categoryLabel:
          form.categoryLabel.trim() ||
          CATEGORY_MAP[catKey] ||
          form.category,
        link: form.link.trim() || `/services/${slug}`,
        contactHref: form.contactHref.trim() || `/contact?service=${slug}`,
        deliverables: form.deliverables.map((s) => s.trim()).filter(Boolean),
      };
      const res = await upsertServiceAction(payload);
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Service Practice Saved" : "Save Notice",
        description: res.message,
      });
      if (res.ok && isNew) {
        router.push(`/services/${slug}`);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (isNew) {
      router.push("/services");
      return;
    }
    const res = await deleteServiceAction(form.id);
    toast.add({
      type: res.ok ? "success" : "error",
      title: res.ok ? "Service Removed" : "Delete Notice",
      description: res.message,
    });
    if (res.ok) {
      router.push("/services");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border/70">
        <div className="space-y-1.5">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3.5" />
            <span>Back to Services Directory</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
              {isNew ? "New BPO Service Practice" : `${form.number} — ${form.title || form.id}`}
            </h1>
            <Badge variant={form.published ? "default" : "outline"}>
              {form.published ? "Published" : "Draft"}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isNew && (
            <a
              href={`${webAppUrl}/services/${form.id}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-xs font-semibold hover:bg-muted"
            >
              <span>Preview Live Page</span>
              <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
            </a>
          )}
          {!isNew && (
            <Button
              type="button"
              variant="outline"
              onClick={handleDelete}
              className="text-destructive hover:text-destructive text-xs gap-1.5"
            >
              <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
              <span>Delete</span>
            </Button>
          )}
          <Button
            type="submit"
            disabled={saving}
            className="bg-primary text-primary-foreground hover:bg-primary-hover text-xs sm:text-sm"
          >
            {saving ? "Publishing..." : "Save & Publish Service"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="w-full sm:w-auto flex-wrap h-auto p-1 mb-6">
          <TabsTrigger value="overview">Core Overview &amp; Media</TabsTrigger>
          <TabsTrigger value="deliverables">Deliverables ({form.deliverables.length})</TabsTrigger>
          <TabsTrigger value="workflows">Workflows &amp; Team Roles</TabsTrigger>
          <TabsTrigger value="metrics-faqs">Impact Metrics &amp; FAQs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-base">Practice Identity &amp; Copy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label>Practice Slug (ID)</Label>
                  <Input
                    required
                    value={form.id}
                    disabled={!isNew}
                    onChange={(e) => setForm({ ...form, id: e.target.value })}
                    className="font-mono text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Number</Label>
                  <Input
                    required
                    value={form.number}
                    onChange={(e) => setForm({ ...form, number: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Category Key</Label>
                  <DynamicSelectInput
                    value={form.category}
                    onChange={(v) => {
                      const matched = categoryOptions.find((o) => o.value === v);
                      setForm({
                        ...form,
                        category: v as ServiceCategory,
                        categoryLabel: matched?.label || CATEGORY_MAP[v] || form.categoryLabel || v,
                      });
                    }}
                    options={categoryOptions}
                    placeholder="e.g. compliance-audit"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Category Display Label</Label>
                  <Input
                    value={form.categoryLabel}
                    onChange={(e) =>
                      setForm({ ...form, categoryLabel: e.target.value })
                    }
                    placeholder="e.g. Compliance & Audit"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Service Title</Label>
                  <Input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Tagline / Badge</Label>
                  <Input
                    value={form.tag}
                    onChange={(e) => setForm({ ...form, tag: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Catalog Card Summary</Label>
                <Textarea
                  rows={2}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Detail Page Headline</Label>
                <Input
                  required
                  value={form.detailHeadline}
                  onChange={(e) => setForm({ ...form, detailHeadline: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <Label>Detailed Narrative Overview</Label>
                <Textarea
                  rows={4}
                  required
                  value={form.longDescription}
                  onChange={(e) => setForm({ ...form, longDescription: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label>Metric Label</Label>
                  <Input
                    value={form.metricLabel}
                    onChange={(e) => setForm({ ...form, metricLabel: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Metric Value</Label>
                  <Input
                    value={form.metricValue}
                    onChange={(e) => setForm({ ...form, metricValue: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Deployment Window</Label>
                  <Input
                    value={form.deploymentWindow}
                    onChange={(e) => setForm({ ...form, deploymentWindow: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Coverage Window</Label>
                  <Input
                    value={form.coverageWindow}
                    onChange={(e) => setForm({ ...form, coverageWindow: e.target.value })}
                  />
                </div>
              </div>

              <MediaPicker
                label="Service Showcase Image"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
                folder="aura/services"
              />

              <div className="flex items-center gap-3 pt-3 border-t">
                <Switch
                  checked={form.published}
                  onCheckedChange={(checked) => setForm({ ...form, published: checked })}
                />
                <Label>Published on Home &amp; Services Catalog</Label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="deliverables">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-heading text-base">Scope Deliverables</CardTitle>
                <CardDescription className="text-xs">
                  Bullet highlights displayed inside the service card and detail specification.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setForm({ ...form, deliverables: [...form.deliverables, ""] })
                }
                className="gap-1 text-xs"
              >
                <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                <span>Add Deliverable</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {form.deliverables.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    value={item}
                    onChange={(e) => {
                      const next = [...form.deliverables];
                      next[idx] = e.target.value;
                      setForm({ ...form, deliverables: next });
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setForm({
                        ...form,
                        deliverables: form.deliverables.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-destructive"
                  >
                    <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workflows" className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-heading text-base">
                Operational Workflows ({form.workflows.length})
              </CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setForm({
                    ...form,
                    workflows: [
                      ...form.workflows,
                      {
                        number: String(form.workflows.length + 1).padStart(2, "0"),
                        title: "",
                        description: "",
                        slaTarget: "",
                      },
                    ],
                  })
                }
                className="text-xs gap-1"
              >
                <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                <span>Add Workflow</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {form.workflows.map((wf, idx) => (
                <div key={idx} className="rounded-xl border p-4 space-y-2.5 bg-muted/20">
                  <div className="flex items-center justify-between gap-2">
                    <div className="grid grid-cols-3 gap-2 flex-1">
                      <Input
                        value={wf.number}
                        placeholder="01"
                        onChange={(e) => {
                          const next = [...form.workflows];
                          next[idx] = { ...wf, number: e.target.value };
                          setForm({ ...form, workflows: next });
                        }}
                      />
                      <Input
                        className="col-span-2"
                        value={wf.slaTarget}
                        placeholder="SLA Target"
                        onChange={(e) => {
                          const next = [...form.workflows];
                          next[idx] = { ...wf, slaTarget: e.target.value };
                          setForm({ ...form, workflows: next });
                        }}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setForm({
                          ...form,
                          workflows: form.workflows.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-destructive"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                    </Button>
                  </div>
                  <Input
                    value={wf.title}
                    placeholder="Workflow title"
                    onChange={(e) => {
                      const next = [...form.workflows];
                      next[idx] = { ...wf, title: e.target.value };
                      setForm({ ...form, workflows: next });
                    }}
                  />
                  <Textarea
                    rows={2}
                    value={wf.description}
                    placeholder="Workflow description"
                    onChange={(e) => {
                      const next = [...form.workflows];
                      next[idx] = { ...wf, description: e.target.value };
                      setForm({ ...form, workflows: next });
                    }}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-heading text-base">
                Dedicated Team Roles ({form.podRoles.length})
              </CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setForm({
                    ...form,
                    podRoles: [
                      ...form.podRoles,
                      {
                        code: `0${form.podRoles.length + 1} // ROLE`,
                        role: "",
                        focus: "",
                      },
                    ],
                  })
                }
                className="text-xs gap-1"
              >
                <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                <span>Add Role</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {form.podRoles.map((pr, idx) => (
                <div key={idx} className="rounded-xl border p-4 space-y-2.5 bg-muted/20">
                  <div className="flex items-center justify-between gap-2">
                    <Input
                      value={pr.code}
                      placeholder="01 // EXECUTION"
                      onChange={(e) => {
                        const next = [...form.podRoles];
                        next[idx] = { ...pr, code: e.target.value };
                        setForm({ ...form, podRoles: next });
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setForm({
                          ...form,
                          podRoles: form.podRoles.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-destructive"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                    </Button>
                  </div>
                  <Input
                    value={pr.role}
                    placeholder="Role Title"
                    onChange={(e) => {
                      const next = [...form.podRoles];
                      next[idx] = { ...pr, role: e.target.value };
                      setForm({ ...form, podRoles: next });
                    }}
                  />
                  <Textarea
                    rows={2}
                    value={pr.focus}
                    placeholder="Responsibility focus"
                    onChange={(e) => {
                      const next = [...form.podRoles];
                      next[idx] = { ...pr, focus: e.target.value };
                      setForm({ ...form, podRoles: next });
                    }}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="metrics-faqs" className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-heading text-base">
                Before vs. With Aura Impact Metrics
              </CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setForm({
                    ...form,
                    impactMetrics: [
                      ...form.impactMetrics,
                      { label: "", baseline: "", withAura: "" },
                    ],
                  })
                }
                className="text-xs gap-1"
              >
                <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                <span>Add Metric</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {form.impactMetrics.map((m, idx) => (
                <div key={idx} className="rounded-xl border p-4 space-y-2 bg-muted/20">
                  <div className="flex items-center justify-between gap-2">
                    <Input
                      value={m.label}
                      placeholder="Metric Label"
                      onChange={(e) => {
                        const next = [...form.impactMetrics];
                        next[idx] = { ...m, label: e.target.value };
                        setForm({ ...form, impactMetrics: next });
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setForm({
                          ...form,
                          impactMetrics: form.impactMetrics.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-destructive"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      value={m.baseline}
                      placeholder="Industry Baseline"
                      onChange={(e) => {
                        const next = [...form.impactMetrics];
                        next[idx] = { ...m, baseline: e.target.value };
                        setForm({ ...form, impactMetrics: next });
                      }}
                    />
                    <Input
                      value={m.withAura}
                      placeholder="With Aura"
                      onChange={(e) => {
                        const next = [...form.impactMetrics];
                        next[idx] = { ...m, withAura: e.target.value };
                        setForm({ ...form, impactMetrics: next });
                      }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-heading text-base">Practice FAQs</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setForm({
                    ...form,
                    faqs: [...form.faqs, { question: "", answer: "" }],
                  })
                }
                className="text-xs gap-1"
              >
                <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                <span>Add FAQ</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {form.faqs.map((f, idx) => (
                <div key={idx} className="rounded-xl border p-4 space-y-2 bg-muted/20">
                  <div className="flex items-center justify-between gap-2">
                    <Input
                      value={f.question}
                      placeholder="Question"
                      onChange={(e) => {
                        const next = [...form.faqs];
                        next[idx] = { ...f, question: e.target.value };
                        setForm({ ...form, faqs: next });
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setForm({
                          ...form,
                          faqs: form.faqs.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-destructive"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                    </Button>
                  </div>
                  <Textarea
                    rows={2}
                    value={f.answer}
                    placeholder="Answer"
                    onChange={(e) => {
                      const next = [...form.faqs];
                      next[idx] = { ...f, answer: e.target.value };
                      setForm({ ...form, faqs: next });
                    }}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </form>
  );
}
