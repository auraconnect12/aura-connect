"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, Edit02Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import type { IndustryRecord } from "@workspace/db";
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
import { deleteIndustryAction } from "@/lib/actions";

export function IndustriesManager({
  initialItems,
}: {
  initialItems: IndustryRecord[];
}) {
  const [items, setItems] = React.useState(initialItems);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [pendingDelete, setPendingDelete] = React.useState<IndustryRecord | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      if (statusFilter === "published" && !i.published) return false;
      if (statusFilter === "hidden" && i.published) return false;
      if (!q) return true;
      return (
        i.title.toLowerCase().includes(q) ||
        i.tagline.toLowerCase().includes(q) ||
        i.slug.toLowerCase().includes(q)
      );
    });
  }, [items, query, statusFilter]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const res = await deleteIndustryAction(pendingDelete.id);
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Industry Deleted" : "Delete Notice",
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
            Vertical Blueprints
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
            Industries ({String(items.length).padStart(2, "0")})
          </h1>
        </div>

        <Link href="/industries/new">
          <Button className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5 text-xs sm:text-sm">
            <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
            <span>Add Industry</span>
          </Button>
        </Link>
      </div>

      <CmsTableCard>
        <CmsFilterToolbar
          query={query}
          onQueryChange={setQuery}
          searchPlaceholder="Search industries, slugs..."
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
              <TableHead className="w-16 pl-4">No.</TableHead>
              <TableHead>Vertical Name</TableHead>
              <TableHead className="hidden md:table-cell">Compliance</TableHead>
              <TableHead>Deployment</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right pr-4">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.length === 0 ? (
              <CmsTableEmptyRow colSpan={6} />
            ) : (
              visible.map((ind) => (
                <TableRow key={ind.id}>
                  <TableCell className="pl-4 font-mono text-xs text-muted-foreground">
                    {ind.number}
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/industries/${ind.slug}`}
                      className="font-semibold text-sm hover:text-primary transition-colors"
                    >
                      {ind.title}
                    </Link>
                    <div className="text-xs font-mono text-muted-foreground">
                      /industries/{ind.slug}
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {ind.complianceStandards.slice(0, 3).map((c) => (
                        <Badge key={c} variant="outline" className="text-[10px]">
                          {c}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs font-mono">
                    {ind.deploymentWindow}
                  </TableCell>
                  <TableCell>
                    <Badge variant={ind.published ? "default" : "outline"}>
                      {ind.published ? "Published" : "Hidden"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-4 space-x-1">
                    <Link href={`/industries/${ind.slug}`}>
                      <Button variant="ghost" size="sm" className="h-8 px-2.5 text-xs gap-1">
                        <HugeiconsIcon icon={Edit02Icon} className="size-3.5" />
                        <span>Open Editor</span>
                      </Button>
                    </Link>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setPendingDelete(ind)}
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
        title="Delete Industry Vertical"
        description={`Delete "${pendingDelete?.title || ""}"? This removes the industry page from the live site.`}
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
