"use client";

import * as React from "react";
import { cn } from "@workspace/ui/lib/utils";

export function resolveWebLogoUrl(raw?: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  if (trimmed.includes("res.cloudinary.com") && trimmed.toLowerCase().endsWith(".pdf")) {
    return trimmed
      .replace("/upload/", "/upload/f_png,pg_1/")
      .replace(/\.pdf$/i, ".png");
  }
  return trimmed;
}

export function BrandLogo({
  logoUrl,
  alt = "Aura",
  brandName = "aura",
  heightPx = 32,
  textClassName,
}: {
  logoUrl?: string;
  alt?: string;
  brandName?: string;
  heightPx?: number;
  textClassName?: string;
}) {
  const [failed, setFailed] = React.useState(false);
  const src = React.useMemo(() => resolveWebLogoUrl(logoUrl), [logoUrl]);

  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        style={{ height: `${Math.min(Math.max(heightPx, 20), 64)}px` }}
        className="block w-auto max-w-[230px] object-contain shrink-0"
      />
    );
  }

  return (
    <span
      className={cn(
        "text-xl sm:text-2xl font-bold tracking-[0.015em] font-heading lowercase",
        textClassName
      )}
    >
      {brandName.toLowerCase()}
    </span>
  );
}
