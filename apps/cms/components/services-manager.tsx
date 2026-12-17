"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, Edit02Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import type { BpoServiceRecord } from "@workspace/db";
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
import { deleteServiceAction } from "@/lib/actions";

export function ServicesManager({
  initialItems,
}: {
  initialItems: BpoServiceRecord[];
}) {
  const [items, setItems] = React.useState<BpoServiceRecord[]>(initialItems);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [pendingDelete, setPendingDelete] = React.useState<BpoServiceRecord | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((s) => {
      if (statusFilter === "published" && !s.published) return false;
      if (statusFilter === "hidden" && s.published) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.categoryLabel.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
      );
    });
  }, [items, query, statusFilter]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const res = await deleteServiceAction(pendingDelete.id);
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Service Removed" : "Delete Notice",
        description: res.message,
      });
      if (res.ok) {
        setItems((prev) => prev.filter((item) => item.id !== pendingDelete.id));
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
            BPO Practices Catalog
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
            Services ({String(items.length).padStart(2, "0")})
          </h1>
        </div>

        <Link href="/services/new">
          <Button className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5 text-xs sm:text-sm">
            <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
            <span>Add Service Practice</span>
          </Button>
        </Link>
      </div>

      <CmsTableCard>
        <CmsFilterToolbar
          query={query}
          onQueryChange={setQuery}
          searchPlaceholder="Search service title, category, slug..."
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
              <TableHead>Practice Title</TableHead>
              <TableHead className="hidden md:table-cell">Category</TableHead>
              <TableHead className="hidden sm:table-cell">Metric</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right pr-4">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.length === 0 ? (
              <CmsTableEmptyRow colSpan={6} />
            ) : (
              visible.map((svc) => (
                <TableRow key={svc.id}>
                  <TableCell className="pl-4 font-mono text-xs text-muted-foreground">
                    {svc.number}
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/services/${svc.id}`}
                      className="font-semibold text-sm hover:text-primary transition-colors"
                    >
                      {svc.title}
                    </Link>
                    <div className="text-xs text-muted-foreground font-mono">
                      /services/{svc.id}
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-xs">
                    {svc.categoryLabel}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-xs font-mono">
                    <span className="font-semibold text-primary">{svc.metricValue}</span>{" "}
                    <span className="text-muted-foreground">({svc.metricLabel})</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={svc.published ? "default" : "outline"}>
                      {svc.published ? "Published" : "Hidden"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-4 space-x-1">
                    <Link href={`/services/${svc.id}`}>
                      <Button variant="ghost" size="sm" className="h-8 px-2.5 text-xs gap-1">
                        <HugeiconsIcon icon={Edit02Icon} className="size-3.5" />
                        <span>Open Editor</span>
                      </Button>
                    </Link>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setPendingDelete(svc)}
                      className="h-8 px-2.5 text-xs text-destructive hover:text-destructive"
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
        title="Delete BPO Service Practice"
        description={`Delete "${pendingDelete?.title || ""}"? This removes it from the public Services catalog and detail route.`}
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
