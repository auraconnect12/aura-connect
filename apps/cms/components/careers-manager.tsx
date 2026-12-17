"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, Edit02Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import type { JobPostingRecord } from "@workspace/db";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { toast } from "@workspace/ui/components/toast";
import {
  CmsDeleteConfirmDialog,
  CmsFilterToolbar,
  CmsTableCard,
  CmsTableEmptyRow,
} from "@/components/cms-table-ui";
import { deleteJobAction } from "@/lib/actions";

export function CareersManager({ initialItems }: { initialItems: JobPostingRecord[] }) {
  const [items, setItems] = React.useState(initialItems);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [pendingDelete, setPendingDelete] = React.useState<JobPostingRecord | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((j) => {
      if (statusFilter !== "all" && j.status !== statusFilter) return false;
      if (!q) return true;
      return (
        j.title.toLowerCase().includes(q) ||
        j.department.toLowerCase().includes(q) ||
        j.hub.toLowerCase().includes(q)
      );
    });
  }, [items, query, statusFilter]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const res = await deleteJobAction(pendingDelete.id);
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Role Deleted" : "Delete Notice",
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-1">
            Open Positions
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
            Careers Board ({String(items.length).padStart(2, "0")})
          </h1>
        </div>

        <Link href="/careers/new">
          <Button className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5 text-xs sm:text-sm">
            <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
            <span>Post Role</span>
          </Button>
        </Link>
      </div>

      <CmsTableCard>
        <CmsFilterToolbar
          query={query}
          onQueryChange={setQuery}
          searchPlaceholder="Search roles, departments, regions..."
          activeFilter={statusFilter}
          onFilterChange={setStatusFilter}
          filters={[
            { value: "all", label: "All", count: items.length },
            { value: "published", label: "Published", count: items.filter((i) => i.status === "published").length },
            { value: "closed", label: "Closed", count: items.filter((i) => i.status === "closed").length },
          ]}
          totalCount={items.length}
          filteredCount={visible.length}
        />
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead className="w-16 pl-4">No.</TableHead>
              <TableHead>Role Title</TableHead>
              <TableHead className="hidden md:table-cell">Department</TableHead>
              <TableHead className="hidden sm:table-cell">Region / Model</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right pr-4">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.length === 0 ? (
              <CmsTableEmptyRow colSpan={6} />
            ) : (
              visible.map((job) => (
                <TableRow key={job.id}>
                  <TableCell className="pl-4 font-mono text-xs text-muted-foreground">
                    {job.number}
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/careers/${job.slug}`}
                      className="font-semibold text-sm hover:text-primary transition-colors"
                    >
                      {job.title}
                    </Link>
                    <div className="text-xs font-mono text-muted-foreground">
                      /careers/{job.slug}
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-xs">
                    {job.department}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-xs">
                    {job.hub} &middot; {job.workModel}
                  </TableCell>
                  <TableCell>
                    <Badge variant={job.status === "published" ? "default" : "outline"}>
                      {job.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-4 space-x-1">
                    <Link href={`/careers/${job.slug}`}>
                      <Button variant="ghost" size="sm" className="h-8 px-2.5 text-xs gap-1">
                        <HugeiconsIcon icon={Edit02Icon} className="size-3.5" />
                        <span>Open Editor</span>
                      </Button>
                    </Link>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setPendingDelete(job)}
                      className="h-8 px-2.5 text-xs text-destructive"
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
        title="Delete Job Posting"
        description={`Delete role "${pendingDelete?.title || ""}" from the live Careers board?`}
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
