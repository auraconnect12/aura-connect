"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { PlusSignIcon, Edit02Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import type { TeamMemberRecord } from "@workspace/db";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Switch } from "@workspace/ui/components/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { toast } from "@workspace/ui/components/toast";
import { CmsSheet } from "@/components/cms-sheet";
import {
  CmsDeleteConfirmDialog,
  CmsFilterToolbar,
  CmsTableCard,
  CmsTableEmptyRow,
} from "@/components/cms-table-ui";
import { MediaPicker } from "@/components/media-picker";
import { upsertTeamMemberAction, deleteTeamMemberAction } from "@/lib/actions";

export function TeamManager({ initialItems }: { initialItems: TeamMemberRecord[] }) {
  const [items, setItems] = React.useState(initialItems);
  const [editing, setEditing] = React.useState<TeamMemberRecord | null>(null);
  const [pendingDelete, setPendingDelete] = React.useState<TeamMemberRecord | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((m) => {
      if (statusFilter === "published" && !m.published) return false;
      if (statusFilter === "hidden" && m.published) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.specialty.toLowerCase().includes(q)
      );
    });
  }, [items, query, statusFilter]);

  function openCreate() {
    const id = `tm-${String(items.length + 1).padStart(2, "0")}-${Date.now().toString().slice(-3)}`;
    setEditing({
      id,
      name: "",
      role: "",
      specialty: "",
      image:
        "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80",
      linkedinUrl: "",
      xUrl: "",
      githubUrl: "",
      email: "contact@auraconnectbpo.com",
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

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const res = await deleteTeamMemberAction(pendingDelete.id);
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Leader Deleted" : "Delete Notice",
        description: res.message,
      });
      if (res.ok) {
        setItems((prev) => prev.filter((x) => x.id !== pendingDelete.id));
        setPendingDelete(null);
      }
    } finally {
      setDeleting(false);
    }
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

      <CmsTableCard>
        <CmsFilterToolbar
          query={query}
          onQueryChange={setQuery}
          searchPlaceholder="Search leaders, roles, specialties..."
          activeFilter={statusFilter}
          onFilterChange={setStatusFilter}
          filters={[
            { value: "all", label: "All", count: items.length },
            { value: "published", label: "Published", count: items.filter((i) => i.published).length },
            { value: "hidden", label: "Hidden", count: items.filter((i) => !i.published).length },
          ]}
          totalCount={items.length}
          filteredCount={visible.length}
        />
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead className="w-16 pl-4">Order</TableHead>
              <TableHead>Leader</TableHead>
              <TableHead className="hidden md:table-cell">Role &amp; Specialty</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right pr-4">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.length === 0 ? (
              <CmsTableEmptyRow colSpan={5} />
            ) : (
              visible.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="pl-4 font-mono text-xs text-muted-foreground">
                    {String(member.sortOrder).padStart(2, "0")}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {member.image?.trim() ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={member.image}
                          alt={member.name}
                          className="size-9 rounded-full object-cover object-top border border-border/60 shrink-0"
                        />
                      ) : (
                        <div className="size-9 rounded-full bg-forest text-white flex items-center justify-center font-heading text-xs font-bold shrink-0">
                          {member.name.slice(0, 2).toUpperCase() || "AU"}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">
                          {member.name}
                        </p>
                        <p className="text-xs font-mono text-muted-foreground truncate">
                          {member.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <p className="text-xs font-semibold text-primary">{member.role}</p>
                    <p className="text-xs text-muted-foreground truncate max-w-xs">
                      {member.specialty}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge variant={member.published ? "default" : "outline"}>
                      {member.published ? "Published" : "Hidden"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-4 space-x-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditing({ ...member })}
                      className="h-8 px-2.5 text-xs gap-1"
                    >
                      <HugeiconsIcon icon={Edit02Icon} className="size-3.5" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setPendingDelete(member)}
                      className="h-8 px-2 text-xs text-destructive"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CmsTableCard>

      <CmsDeleteConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(o) => !o && setPendingDelete(null)}
        title="Remove Leadership Profile"
        description={`Remove "${pendingDelete?.name || ""}" from the leadership directory? This updates the public site immediately.`}
        loading={deleting}
        onConfirm={confirmDelete}
      />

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
