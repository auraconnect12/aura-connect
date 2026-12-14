"use client";

import * as React from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Delete02Icon,
  Edit02Icon,
  PlusSignIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import type { BlogPostItemRecord } from "@workspace/db";
import { Badge } from "@workspace/ui/components/badge";
import { Button } from "@workspace/ui/components/button";
import { Card, CardContent } from "@workspace/ui/components/card";
import { Input } from "@workspace/ui/components/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { toast } from "@workspace/ui/components/toast";
import { deleteBlogPostAction } from "@/lib/actions";

export function BlogManager({ initialItems }: { initialItems: BlogPostItemRecord[] }) {
  const [items, setItems] = React.useState(initialItems);
  const [query, setQuery] = React.useState("");

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q)
    );
  }, [items, query]);

  async function handleDelete(id: string) {
    const res = await deleteBlogPostAction(id);
    toast.add({
      type: res.ok ? "success" : "error",
      title: res.ok ? "Article Deleted" : "Delete Notice",
      description: res.message,
    });
    if (res.ok) setItems((prev) => prev.filter((x) => x.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-1">
            Editorial Playbooks
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
            Blog &amp; Insights ({String(items.length).padStart(2, "0")})
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64">
            <HugeiconsIcon
              icon={Search01Icon}
              className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles..."
              className="pl-9 h-9 text-xs bg-background"
            />
          </div>
          <Link href="/blog/new">
            <Button className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5 text-xs sm:text-sm">
              <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
              <span>Write Article</span>
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Article Title</TableHead>
                <TableHead className="hidden md:table-cell">Category</TableHead>
                <TableHead className="hidden sm:table-cell">Author</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((post) => (
                <TableRow key={post.id}>
                  <TableCell>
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
                  <TableCell className="text-right space-x-1">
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
                      onClick={() => handleDelete(post.id)}
                      className="h-8 px-2.5 text-xs text-destructive"
                    >
                      <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
