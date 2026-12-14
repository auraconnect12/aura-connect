"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignIcon, Edit02Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import type { TeamMemberRecord } from "@workspace/db";
import { Button } from "@workspace/ui/components/button";
import { Card, CardContent } from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Switch } from "@workspace/ui/components/switch";
import { toast } from "@workspace/ui/components/toast";
import { CmsSheet } from "@/components/cms-sheet";
import { MediaPicker } from "@/components/media-picker";
import { upsertTeamMemberAction, deleteTeamMemberAction } from "@/lib/actions";

export function TeamManager({ initialItems }: { initialItems: TeamMemberRecord[] }) {
  const [items, setItems] = React.useState(initialItems);
  const [editing, setEditing] = React.useState<TeamMemberRecord | null>(null);
  const [saving, setSaving] = React.useState(false);

  function openCreate() {
    const id = `tm-${String(items.length + 1).padStart(2, "0")}-${Date.now().toString().slice(-3)}`;
    setEditing({
      id,
      name: "",
      role: "",
      specialty: "",
      image:
        "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80",
      linkedinUrl: "https://linkedin.com",
      xUrl: "https://x.com",
      githubUrl: "",
      email: "operations@auraops.io",
      sortOrder: items.length + 1,
      published: true,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await upsertTeamMemberAction(editing);
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Leader Saved" : "Save Notice",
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
    const res = await deleteTeamMemberAction(id);
    toast.add({
      type: res.ok ? "success" : "error",
      title: res.ok ? "Leader Deleted" : "Delete Notice",
      description: res.message,
    });
    if (res.ok) setItems((prev) => prev.filter((x) => x.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-1">
            Operations Leadership
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
            Leadership Team ({String(items.length).padStart(2, "0")})
          </h1>
        </div>
        <Button
          type="button"
          onClick={openCreate}
          className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5 text-xs sm:text-sm"
        >
          <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
          <span>Add Leader</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map((member) => (
          <Card key={member.id} className="overflow-hidden border-border/80">
            <div className="aspect-[4/4.3] bg-muted relative overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={member.image}
                alt={member.name}
                className="h-full w-full object-cover object-top"
              />
            </div>
            <CardContent className="p-4 space-y-2">
              <div>
                <h3 className="font-heading text-base font-medium">{member.name}</h3>
                <p className="text-xs text-primary font-semibold">{member.role}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{member.specialty}</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-border/50">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditing({ ...member })}
                  className="h-8 px-2 text-xs gap-1"
                >
                  <HugeiconsIcon icon={Edit02Icon} className="size-3.5" />
                  <span>Edit</span>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(member.id)}
                  className="h-8 px-2 text-xs text-destructive"
                >
                  <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <CmsSheet
        open={Boolean(editing)}
        onOpenChange={(o) => !o && setEditing(null)}
        eyebrow="Leadership Directory"
        title={editing?.name ? `Edit: ${editing.name}` : "Add Leadership Profile"}
        description="Executive profiles render across the Home and About leadership sections."
        size="lg"
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="team-sheet-form"
              disabled={saving}
              className="bg-primary text-primary-foreground hover:bg-primary-hover"
            >
              {saving ? "Saving..." : "Save Leader Profile"}
            </Button>
          </>
        }
      >
        {editing && (
          <form id="team-sheet-form" onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Role Title</Label>
                <Input
                  required
                  value={editing.role}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Specialty</Label>
                <Input
                  required
                  value={editing.specialty}
                  onChange={(e) => setEditing({ ...editing, specialty: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Contact Email</Label>
                <Input
                  type="email"
                  required
                  value={editing.email}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label>LinkedIn URL</Label>
                <Input
                  value={editing.linkedinUrl}
                  onChange={(e) => setEditing({ ...editing, linkedinUrl: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>X (Twitter) URL</Label>
                <Input
                  value={editing.xUrl}
                  onChange={(e) => setEditing({ ...editing, xUrl: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>GitHub URL</Label>
                <Input
                  value={editing.githubUrl}
                  onChange={(e) => setEditing({ ...editing, githubUrl: e.target.value })}
                />
              </div>
            </div>
            <MediaPicker
              label="Portrait Image"
              value={editing.image}
              onChange={(url) => setEditing({ ...editing, image: url })}
              folder="aura/team"
            />
            <div className="flex items-center gap-3 pt-2 border-t border-border/60">
              <Switch
                checked={editing.published}
                onCheckedChange={(checked) =>
                  setEditing({ ...editing, published: checked })
                }
              />
              <Label>Visible on Home &amp; About pages</Label>
            </div>
          </form>
        )}
      </CmsSheet>
    </div>
  );
}
