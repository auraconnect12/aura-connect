"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignIcon, Edit02Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import type { TestimonialRecord } from "@workspace/db";
import { Button } from "@workspace/ui/components/button";
import { Badge } from "@workspace/ui/components/badge";
import { Card, CardContent } from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Textarea } from "@workspace/ui/components/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Switch } from "@workspace/ui/components/switch";
import { toast } from "@workspace/ui/components/toast";
import { CmsSheet } from "@/components/cms-sheet";
import { MediaPicker } from "@/components/media-picker";
import { upsertTestimonialAction, deleteTestimonialAction } from "@/lib/actions";

export function TestimonialsManager({
  initialItems,
}: {
  initialItems: TestimonialRecord[];
}) {
  const [items, setItems] = React.useState(initialItems);
  const [editing, setEditing] = React.useState<TestimonialRecord | null>(null);
  const [saving, setSaving] = React.useState(false);

  function openCreate() {
    setEditing({
      id: `t-${items.length + 1}-${Date.now().toString().slice(-3)}`,
      rowGroup: 1,
      quote: "",
      author: "",
      role: "",
      company: "",
      avatar:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&h=200&q=80",
      sortOrder: items.length + 1,
      published: true,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await upsertTestimonialAction(editing);
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Testimonial Saved" : "Save Notice",
        description: res.message,
      });
      if (res.ok) {
        setItems((prev) =>
          prev.some((x) => x.id === editing.id)
            ? prev.map((x) => (x.id === editing.id ? editing : x))
            : [...prev, editing]
        );
        setEditing(null);
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await deleteTestimonialAction(id);
    toast.add({
      type: res.ok ? "success" : "error",
      title: res.ok ? "Testimonial Deleted" : "Delete Notice",
      description: res.message,
    });
    if (res.ok) setItems((prev) => prev.filter((x) => x.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-1">
            Client Endorsements
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
            Testimonials ({String(items.length).padStart(2, "0")})
          </h1>
        </div>
        <Button
          type="button"
          onClick={openCreate}
          className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5 text-xs sm:text-sm"
        >
          <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
          <span>Add Quote</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((item) => (
          <Card key={item.id} className="flex flex-col justify-between">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="font-mono text-[10px]">
                  Row {item.rowGroup}
                </Badge>
                <div className="space-x-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Edit testimonial"
                    onClick={() => setEditing({ ...item })}
                    className="h-7 px-2 text-xs"
                  >
                    <HugeiconsIcon icon={Edit02Icon} className="size-3.5" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(item.id)}
                    className="h-7 px-2 text-xs text-destructive"
                  >
                    <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
                  </Button>
                </div>
              </div>
              <p className="text-xs text-foreground/90 leading-relaxed line-clamp-4">
                &ldquo;{item.quote}&rdquo;
              </p>
              <div className="flex items-center gap-3 pt-2 border-t border-border/50">
                {item.avatar.trim() ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.avatar}
                    alt={item.author}
                    className="size-9 rounded-full object-cover shrink-0"
                  />
                ) : (
                  <div className="size-9 rounded-full bg-forest text-white flex items-center justify-center font-heading text-xs font-bold shrink-0">
                    {item.author
                      .split(" ")
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase() || "AU"}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{item.author}</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {item.role} &middot; {item.company}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <CmsSheet
        open={Boolean(editing)}
        onOpenChange={(o) => !o && setEditing(null)}
        eyebrow="Social Proof & Marquee"
        title={editing?.author ? `Edit Quote: ${editing.author}` : "Add Testimonial"}
        description="Assign this quote to Row 1 or Row 2 of the dual-track client marquee."
        size="lg"
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="testimonial-sheet-form"
              disabled={saving}
              className="bg-primary text-primary-foreground hover:bg-primary-hover"
            >
              {saving ? "Saving..." : "Save Testimonial"}
            </Button>
          </>
        }
      >
        {editing && (
          <form id="testimonial-sheet-form" onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Author Name</Label>
                <Input
                  required
                  value={editing.author}
                  onChange={(e) => setEditing({ ...editing, author: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Marquee Row</Label>
                <Select
                  value={String(editing.rowGroup)}
                  onValueChange={(v) =>
                    setEditing({ ...editing, rowGroup: Number(v) || 1 })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Row 1 (Top Track)</SelectItem>
                    <SelectItem value="2">Row 2 (Bottom Track)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Role</Label>
                <Input
                  required
                  value={editing.role}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Company</Label>
                <Input
                  required
                  value={editing.company}
                  onChange={(e) => setEditing({ ...editing, company: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Client Quote</Label>
              <Textarea
                rows={4}
                required
                value={editing.quote}
                onChange={(e) => setEditing({ ...editing, quote: e.target.value })}
              />
            </div>
            <MediaPicker
              label="Avatar Image (Optional)"
              value={editing.avatar}
              onChange={(url) => setEditing({ ...editing, avatar: url })}
              folder="aura/testimonials"
              allowClear
              emptyText="No photo (shows initials)"
            />
            <div className="flex items-center gap-3 pt-2 border-t border-border/60">
              <Switch
                checked={editing.published}
                onCheckedChange={(checked) =>
                  setEditing({ ...editing, published: checked })
                }
              />
              <Label>Published on Home &amp; About Marquee</Label>
            </div>
          </form>
        )}
      </CmsSheet>
    </div>
  );
}
