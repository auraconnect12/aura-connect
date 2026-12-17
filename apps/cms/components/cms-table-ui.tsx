"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog";
import { Card, CardContent } from "@workspace/ui/components/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty";
import { Input } from "@workspace/ui/components/input";
import { TableCell, TableRow } from "@workspace/ui/components/table";

export function CmsFilterToolbar({
  query,
  onQueryChange,
  searchPlaceholder = "Search...",
  filters,
  activeFilter,
  onFilterChange,
  totalCount,
  filteredCount,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  searchPlaceholder?: string;
  filters?: { value: string; label: string; count?: number }[];
  activeFilter?: string;
  onFilterChange?: (value: string) => void;
  totalCount: number;
  filteredCount: number;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-b border-border/70 bg-muted/20">
      <div className="flex flex-wrap items-center gap-1.5">
        {filters && filters.length > 0 && onFilterChange ? (
          filters.map((f) => {
            const active = activeFilter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => onFilterChange(f.value)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-forest text-white"
                    : "bg-background border border-border/70 text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
              >
                <span>{f.label}</span>
                {typeof f.count === "number" && (
                  <span
                    className={`font-mono text-[10px] ${
                      active ? "text-primary" : "text-muted-foreground/80"
                    }`}
                  >
                    {f.count}
                  </span>
                )}
              </button>
            );
          })
        ) : (
          <span className="font-mono text-[11px] text-muted-foreground">
            Showing {filteredCount} of {totalCount} records
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        {filters && filters.length > 0 && (
          <span className="hidden md:inline font-mono text-[11px] text-muted-foreground">
            {filteredCount}/{totalCount}
          </span>
        )}
        <div className="relative w-full sm:w-64">
          <HugeiconsIcon
            icon={Search01Icon}
            className="size-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <Input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="pl-8.5 h-8.5 text-xs bg-background"
          />
        </div>
      </div>
    </div>
  );
}

export function CmsTableCard({ children }: { children: React.ReactNode }) {
  return (
    <Card className="overflow-hidden border-border/80">
      <CardContent className="p-0">{children}</CardContent>
    </Card>
  );
}

export function CmsTableEmptyRow({
  colSpan,
  title = "No matching records found",
  description = "Adjust your search or filter selection, or add a new item.",
}: {
  colSpan: number;
  title?: string;
  description?: string;
}) {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell colSpan={colSpan} className="p-8">
        <Empty className="border-0 p-2">
          <EmptyHeader>
            <EmptyTitle>{title}</EmptyTitle>
            <EmptyDescription>{description}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </TableCell>
    </TableRow>
  );
}

export function CmsDeleteConfirmDialog({
  open,
  onOpenChange,
  title = "Confirm Deletion",
  description,
  confirmLabel = "Delete Record",
  loading = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description: string;
  confirmLabel?: string;
  loading?: boolean;
  onConfirm: () => Promise<void> | void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={loading}
            onClick={onConfirm}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            {loading ? "Deleting..." : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
