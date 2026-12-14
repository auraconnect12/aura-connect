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
import type { BpoServiceRecord } from "@workspace/db";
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
import { deleteServiceAction } from "@/lib/actions";

export function ServicesManager({
  initialItems,
}: {
  initialItems: BpoServiceRecord[];
}) {
  const [items, setItems] = React.useState<BpoServiceRecord[]>(initialItems);
  const [query, setQuery] = React.useState("");

  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.categoryLabel.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
    );
  }, [items, query]);

  async function handleDelete(id: string) {
    const res = await deleteServiceAction(id);
    toast.add({
      type: res.ok ? "success" : "error",
      title: res.ok ? "Service Removed" : "Delete Notice",
      description: res.message,
    });
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-1">
            BPO Practices Catalog
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
            Services ({String(items.length).padStart(2, "0")})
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
              placeholder="Search services..."
              className="pl-9 h-9 text-xs bg-background"
            />
          </div>
          <Link href="/services/new">
            <Button className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5 text-xs sm:text-sm">
              <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
              <span>Add Service Practice</span>
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">No.</TableHead>
                <TableHead>Practice Title</TableHead>
                <TableHead className="hidden md:table-cell">Category</TableHead>
                <TableHead className="hidden sm:table-cell">Metric</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((svc) => (
                <TableRow key={svc.id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">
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
                  <TableCell className="text-right space-x-1">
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
                      onClick={() => handleDelete(svc.id)}
                      className="h-8 px-2.5 text-xs text-destructive hover:text-destructive"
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
