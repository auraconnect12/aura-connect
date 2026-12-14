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
import type { BlogCategory, BlogPostItemRecord, PostStatus } from "@workspace/db";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { Textarea } from "@workspace/ui/components/textarea";
import { toast } from "@workspace/ui/components/toast";
import { MediaPicker } from "@/components/media-picker";
import { deleteBlogPostAction, upsertBlogPostAction } from "@/lib/actions";

export function BlogPostEditor({
  initialPost,
  isNew,
  webAppUrl,
}: {
  initialPost: BlogPostItemRecord;
  isNew: boolean;
  webAppUrl: string;
}) {
  const router = useRouter();
  const [form, setForm] = React.useState<BlogPostItemRecord>(initialPost);
  const [saving, setSaving] = React.useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: BlogPostItemRecord = {
        ...form,
        slug: form.slug.trim(),
        keyTakeaways: form.keyTakeaways.map((s) => s.trim()).filter(Boolean),
        sections: form.sections.map((sec) => ({
          heading: sec.heading.trim() || "Section",
          paragraphs: sec.paragraphs.map((p) => p.trim()).filter(Boolean),
        })),
      };
      const res = await upsertBlogPostAction(payload);
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Article Published" : "Save Notice",
        description: res.message,
      });
      if (res.ok && isNew) {
        router.push(`/blog/${payload.slug}`);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (isNew) {
      router.push("/blog");
      return;
    }
    const res = await deleteBlogPostAction(form.id);
    toast.add({
      type: res.ok ? "success" : "error",
      title: res.ok ? "Article Deleted" : "Delete Notice",
      description: res.message,
    });
    if (res.ok) {
      router.push("/blog");
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border/70">
        <div className="space-y-1.5">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-muted-foreground hover:text-foreground"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3.5" />
            <span>Back to Blog &amp; Insights</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
              {isNew ? "New Operational Playbook" : form.title || form.slug}
            </h1>
            <Badge variant={form.status === "published" ? "default" : "outline"}>
              {form.status}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isNew && (
            <a
              href={`${webAppUrl}/blog/${form.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-xs font-semibold hover:bg-muted"
            >
              <span>Preview Live Post</span>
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
            {saving ? "Publishing..." : "Save & Publish Post"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="content" className="w-full">
        <TabsList className="w-full sm:w-auto flex-wrap h-auto p-1 mb-6">
          <TabsTrigger value="content">Article Sections &amp; Takeaways</TabsTrigger>
          <TabsTrigger value="meta">Metadata, Author &amp; Cover Image</TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-base">Headline &amp; Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Article Headline</Label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Excerpt Summary</Label>
                <Textarea
                  rows={2}
                  required
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-heading text-base">
                  Article Sections ({form.sections.length})
                </CardTitle>
                <CardDescription className="text-xs">
                  Each section renders cleanly with a structured subheading and paragraphs.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setForm({
                    ...form,
                    sections: [...form.sections, { heading: "", paragraphs: [""] }],
                  })
                }
                className="text-xs gap-1"
              >
                <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                <span>Add Section</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {form.sections.map((sec, idx) => (
                <div key={idx} className="rounded-xl border p-4 space-y-3 bg-muted/20">
                  <div className="flex items-center justify-between gap-2">
                    <Input
                      value={sec.heading}
                      placeholder="Section Subheading"
                      onChange={(e) => {
                        const next = [...form.sections];
                        next[idx] = { ...sec, heading: e.target.value };
                        setForm({ ...form, sections: next });
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setForm({
                          ...form,
                          sections: form.sections.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-destructive"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-4" />
                    </Button>
                  </div>
                  <Textarea
                    rows={5}
                    placeholder="Write section paragraphs separated by a blank line..."
                    value={sec.paragraphs.join("\n\n")}
                    onChange={(e) => {
                      const next = [...form.sections];
                      next[idx] = {
                        ...sec,
                        paragraphs: e.target.value.split(/\n\s*\n/),
                      };
                      setForm({ ...form, sections: next });
                    }}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-heading text-base">
                Key Takeaways ({form.keyTakeaways.length})
              </CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setForm({ ...form, keyTakeaways: [...form.keyTakeaways, ""] })
                }
                className="text-xs gap-1"
              >
                <HugeiconsIcon icon={PlusSignIcon} className="size-3.5" />
                <span>Add Takeaway</span>
              </Button>
            </CardHeader>
            <CardContent className="space-y-2">
              {form.keyTakeaways.map((kt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Input
                    value={kt}
                    onChange={(e) => {
                      const next = [...form.keyTakeaways];
                      next[idx] = e.target.value;
                      setForm({ ...form, keyTakeaways: next });
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setForm({
                        ...form,
                        keyTakeaways: form.keyTakeaways.filter((_, i) => i !== idx),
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

        <TabsContent value="meta">
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-base">Publishing &amp; Attribution</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label>URL Slug</Label>
                  <Input
                    required
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="font-mono text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select
                    value={form.category}
                    onValueChange={(v) =>
                      v && setForm({ ...form, category: v as BlogCategory })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CX Strategy">CX Strategy</SelectItem>
                      <SelectItem value="Workforce & QA">Workforce &amp; QA</SelectItem>
                      <SelectItem value="Compliance">Compliance</SelectItem>
                      <SelectItem value="BPO Economics">BPO Economics</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Visibility Status</Label>
                  <Select
                    value={form.status}
                    onValueChange={(v) =>
                      v && setForm({ ...form, status: v as PostStatus })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <Label>Author Name</Label>
                  <Input
                    value={form.authorName}
                    onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Author Role</Label>
                  <Input
                    value={form.authorRole}
                    onChange={(e) => setForm({ ...form, authorRole: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Published Date</Label>
                  <Input
                    value={form.publishedAt}
                    onChange={(e) => setForm({ ...form, publishedAt: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Read Time (min)</Label>
                  <Input
                    type="number"
                    min={1}
                    value={form.readTimeMinutes}
                    onChange={(e) =>
                      setForm({ ...form, readTimeMinutes: Number(e.target.value) || 5 })
                    }
                  />
                </div>
              </div>

              <MediaPicker
                label="Article Cover Photography"
                value={form.coverImage}
                onChange={(url) => setForm({ ...form, coverImage: url })}
                folder="aura/blog"
              />

              <div className="flex items-center gap-3 pt-2 border-t">
                <Switch
                  checked={form.featured}
                  onCheckedChange={(checked) => setForm({ ...form, featured: checked })}
                />
                <Label>Featured hero playbook at top of /blog</Label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </form>
  );
}
