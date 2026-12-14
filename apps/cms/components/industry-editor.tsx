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
import type { IndustryRecord } from "@workspace/db";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Switch } from "@workspace/ui/components/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { Textarea } from "@workspace/ui/components/textarea";
import { toast } from "@workspace/ui/components/toast";
import { deleteIndustryAction, upsertIndustryAction } from "@/lib/actions";

export function IndustryEditor({
  initialIndustry,
  isNew,
  webAppUrl,
}: {
  initialIndustry: IndustryRecord;
  isNew: boolean;
  webAppUrl: string;
}) {
  const router = useRouter();
  const [form, setForm] = React.useState<IndustryRecord>(initialIndustry);
  const [saving, setSaving] = React.useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: IndustryRecord = {
        ...form,
        slug: form.slug.trim(),
        complianceStandards: form.complianceStandards.map((s) => s.trim()).filter(Boolean),
        recommendedServices: form.recommendedServices.map((s) => s.trim()).filter(Boolean),
      };
      const res = await upsertIndustryAction(payload);
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Industry Blueprint Saved" : "Save Notice",
        description: res.message,
      });
      if (res.ok && isNew) {
        router.push(`/industries/${payload.slug}`);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (isNew) {
      router.push("/industries");
      return;
    }
    const res = await deleteIndustryAction(form.id);
    toast.add({
      type: res.ok ? "success" : "error",
      title: res.ok ? "Industry Removed" : "Delete Notice",
      description: res.message,
    });
    if (res.ok) {
      router.push("/industries");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border/70">
        <div className="space-y-1.5">
          <Link
            href="/industries"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3.5" />
            <span>Back to Industries Directory</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
              {isNew ? "New Industry Blueprint" : `${form.number} — ${form.title || form.slug}`}
            </h1>
            <Badge variant={form.published ? "default" : "outline"}>
              {form.published ? "Published" : "Hidden"}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isNew && (
            <a
              href={`${webAppUrl}/industries/${form.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-xs font-semibold hover:bg-muted"
            >
              <span>Preview Vertical</span>
              <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
            </a>
          )}
          {!isNew && (
            <Button
              type="button"
              variant="outline"
              onClick={handleDelete}
              className="text-destructive text-xs gap-1.5"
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
            {saving ? "Publishing..." : "Save & Publish Industry"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="copy" className="w-full">
        <TabsList className="w-full sm:w-auto flex-wrap h-auto p-1 mb-6">
          <TabsTrigger value="copy">Overview &amp; Compliance</TabsTrigger>
          <TabsTrigger value="metrics-workflows">Key Metrics &amp; Workflows</TabsTrigger>
        </TabsList>

        <TabsContent value="copy">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-base">Sector Identity &amp; Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label>Vertical Title</Label>
                  <Input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Slug</Label>
                  <Input
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="font-mono text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Deployment Window</Label>
                  <Input
                    value={form.deploymentWindow}
                    onChange={(e) =>
                      setForm({ ...form, deploymentWindow: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Short Tagline</Label>
                <Input
                  required
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Hero Headline</Label>
                <Input
                  required
                  value={form.heroHeadline}
                  onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Overview Narrative</Label>
                <Textarea
                  rows={4}
                  required
                  value={form.overview}
                  onChange={(e) => setForm({ ...form, overview: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Compliance Standards (comma-separated)</Label>
                  <Input
                    value={form.complianceStandards.join(", ")}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        complianceStandards: e.target.value.split(",").map((s) => s.trim()),
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Recommended Service IDs (comma-separated)</Label>
                  <Input
                    value={form.recommendedServices.join(", ")}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        recommendedServices: e.target.value.split(",").map((s) => s.trim()),
                      })
                    }
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 pt-2 border-t">
                <Switch
                  checked={form.published}
                  onCheckedChange={(checked) => setForm({ ...form, published: checked })}
                />
                <Label>Published on /industries directory</Label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="metrics-workflows" className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-heading text-base">
                Sector Proof Metrics ({form.keyMetrics.length})
              </CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setForm({
                    ...form,
                    keyMetrics: [...form.keyMetrics, { value: "", label: "" }],
                  })
                }
                className="text-xs gap-1"
              >
                <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                <span>Add Metric</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {form.keyMetrics.map((m, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    className="w-32"
                    value={m.value}
                    placeholder="99.4%"
                    onChange={(e) => {
                      const next = [...form.keyMetrics];
                      next[idx] = { ...m, value: e.target.value };
                      setForm({ ...form, keyMetrics: next });
                    }}
                  />
                  <Input
                    value={m.label}
                    placeholder="QA accuracy rate"
                    onChange={(e) => {
                      const next = [...form.keyMetrics];
                      next[idx] = { ...m, label: e.target.value };
                      setForm({ ...form, keyMetrics: next });
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setForm({
                        ...form,
                        keyMetrics: form.keyMetrics.filter((_, i) => i !== idx),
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

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-heading text-base">
                Sector Workflows ({form.workflows.length})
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
                      { title: "", detail: "", slaTarget: "" },
                    ],
                  })
                }
                className="text-xs gap-1"
              >
                <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                <span>Add Workflow</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {form.workflows.map((wf, idx) => (
                <div key={idx} className="rounded-xl border p-3.5 space-y-2 bg-muted/20">
                  <div className="flex items-center gap-2">
                    <Input
                      value={wf.title}
                      placeholder="Workflow Title"
                      onChange={(e) => {
                        const next = [...form.workflows];
                        next[idx] = { ...wf, title: e.target.value };
                        setForm({ ...form, workflows: next });
                      }}
                    />
                    <Input
                      className="w-36"
                      value={wf.slaTarget}
                      placeholder="SLA Target"
                      onChange={(e) => {
                        const next = [...form.workflows];
                        next[idx] = { ...wf, slaTarget: e.target.value };
                        setForm({ ...form, workflows: next });
                      }}
                    />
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
                  <Textarea
                    rows={2}
                    value={wf.detail}
                    placeholder="Operational scope detail"
                    onChange={(e) => {
                      const next = [...form.workflows];
                      next[idx] = { ...wf, detail: e.target.value };
                      setForm({ ...form, workflows: next });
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
