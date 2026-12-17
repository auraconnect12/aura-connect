"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon, Edit02Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import type { BlogPostItemRecord } from "@workspace/db";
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
import { deleteBlogPostAction } from "@/lib/actions";

export function BlogManager({ initialItems }: { initialItems: BlogPostItemRecord[] }) {
  const [items, setItems] = React.useState(initialItems);
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [pendingDelete, setPendingDelete] = React.useState<BlogPostItemRecord | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q)
      );
    });
  }, [items, query, statusFilter]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      const res = await deleteBlogPostAction(pendingDelete.id);
      toast.add({
        type: res.ok ? "success" : "error",
        title: res.ok ? "Article Deleted" : "Delete Notice",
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
            Editorial Playbooks
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
            Blog &amp; Insights ({String(items.length).padStart(2, "0")})
          </h1>
        </div>
        <Link href="/blog/new">
          <Button className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5 text-xs sm:text-sm">
            <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
            <span>Write Article</span>
          </Button>
        </Link>
      </div>

      <CmsTableCard>
        <CmsFilterToolbar
          query={query}
          onQueryChange={setQuery}
          searchPlaceholder="Search articles, authors, categories..."
          activeFilter={statusFilter}
          onFilterChange={setStatusFilter}
          filters={[
            { value: "all", label: "All", count: items.length },
            { value: "published", label: "Published", count: items.filter((i) => i.status === "published").length },
            { value: "draft", label: "Draft", count: items.filter((i) => i.status === "draft").length },
          ]}
          totalCount={items.length}
          filteredCount={visible.length}
        />
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 hover:bg-muted/30">
              <TableHead className="pl-4">Article Title</TableHead>
              <TableHead className="hidden md:table-cell">Category</TableHead>
              <TableHead className="hidden sm:table-cell">Author</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right pr-4">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.length === 0 ? (
              <CmsTableEmptyRow colSpan={5} />
            ) : (
              visible.map((post) => (
                <TableRow key={post.id}>
                  <TableCell className="pl-4">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="font-semibold text-sm hover:text-primary transition-colors"
                    >
                      {post.title}
                    </Link>
                    <div className="text-xs font-mono text-muted-foreground">
                      /blog/{post.slug}
                    </div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-xs">
                    {post.category}
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-xs text-muted-foreground">
                    {post.authorName}
                  </TableCell>
                  <TableCell>
                    <Badge variant={post.status === "published" ? "default" : "outline"}>
                      {post.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right pr-4 space-x-1">
                    <Link href={`/blog/${post.slug}`}>
                      <Button variant="ghost" size="sm" className="h-8 px-2.5 text-xs gap-1">
                        <HugeiconsIcon icon={Edit02Icon} className="size-3.5" />
                        <span>Open Editor</span>
                      </Button>
                    </Link>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setPendingDelete(post)}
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
        title="Delete Blog Article"
        description={`Delete "${pendingDelete?.title || ""}"? This action cannot be undone.`}
        loading={deleting}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
