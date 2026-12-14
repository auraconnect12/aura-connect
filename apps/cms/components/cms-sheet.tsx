"use client";

import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet";
import { cn } from "@workspace/ui/lib/utils";

const SIZE_CLASSES = {
  md: "w-full sm:max-w-xl md:max-w-2xl data-[side=right]:sm:max-w-xl data-[side=right]:md:max-w-2xl",
  lg: "w-full sm:max-w-2xl md:max-w-3xl data-[side=right]:sm:max-w-2xl data-[side=right]:md:max-w-3xl",
  xl: "w-full sm:max-w-3xl md:max-w-4xl lg:max-w-5xl data-[side=right]:sm:max-w-3xl data-[side=right]:md:max-w-4xl data-[side=right]:lg:max-w-5xl",
};

interface CmsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eyebrow?: string;
  title: string;
  description?: string;
  size?: "md" | "lg" | "xl";
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function CmsSheet({
  open,
  onOpenChange,
  eyebrow,
  title,
  description,
  size = "lg",
  footer,
  children,
}: CmsSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className={cn(
          SIZE_CLASSES[size],
          "p-0 flex flex-col gap-0 border-l border-border bg-background"
        )}
      >
        <SheetHeader className="px-6 py-5 border-b border-border/70 bg-muted/20 shrink-0 pr-12">
          {eyebrow ? (
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
              {eyebrow}
            </span>
          ) : null}
          <SheetTitle className="font-heading text-xl font-bold text-foreground">
            {title}
          </SheetTitle>
          {description ? (
            <SheetDescription className="text-xs text-muted-foreground mt-0.5">
              {description}
            </SheetDescription>
          ) : null}
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>

        {footer ? (
          <SheetFooter className="px-6 py-4 border-t border-border/70 bg-muted/20 flex-row items-center justify-end gap-3 shrink-0 mt-0">
            {footer}
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
