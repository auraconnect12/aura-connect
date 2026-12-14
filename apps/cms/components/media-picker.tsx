"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  Folder01Icon,
  Image01Icon,
  Link01Icon,
  Upload01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { toast } from "@workspace/ui/components/toast";
import { CmsSheet } from "@/components/cms-sheet";

interface LibraryAssetItem {
  id: string;
  secureUrl: string;
  title: string;
  format?: string;
}

const BUILTIN_WEB_ASSETS: LibraryAssetItem[] = [
  { id: "builtin-hero", secureUrl: "/hero-6.png", title: "Default Home Hero Visual", format: "png" },
  {
    id: "builtin-ring",
    secureUrl: "/how-it-works-ring-tight.png",
    title: "How It Works Ring Visual",
    format: "png",
  },
];

export function resolveMediaPreviewUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("/")) {
    const base =
      process.env.NEXT_PUBLIC_WEB_URL?.replace(/\/$/, "") || "http://localhost:3000";
    return `${base}${trimmed}`;
  }
  // If a Cloudinary PDF asset is selected as a logo/visual, render page 1 as PNG preview
  if (trimmed.includes("res.cloudinary.com") && trimmed.toLowerCase().endsWith(".pdf")) {
    return trimmed
      .replace("/upload/", "/upload/f_png,pg_1/")
      .replace(/\.pdf$/i, ".png");
  }
  return trimmed;
}

interface MediaPickerProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  accept?: string;
  allowClear?: boolean;
  emptyText?: string;
  helperText?: string;
  previewFit?: "cover" | "contain";
}

export function MediaPicker({
  label,
  value,
  onChange,
  folder = "aura/cms",
  accept = "image/*,.svg,.pdf",
  allowClear = false,
  emptyText = "No image selected",
  helperText,
  previewFit = "cover",
}: MediaPickerProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [showUrlInput, setShowUrlInput] = React.useState(false);
  const [libraryOpen, setLibraryOpen] = React.useState(false);
  const [libraryItems, setLibraryItems] = React.useState<LibraryAssetItem[]>([]);
  const [loadingLibrary, setLoadingLibrary] = React.useState(false);
  const [imgFailed, setImgFailed] = React.useState(false);

  const previewSrc = React.useMemo(() => resolveMediaPreviewUrl(value), [value]);

  React.useEffect(() => {
    setImgFailed(false);
  }, [previewSrc]);

  async function openLibrary() {
    setLibraryOpen(true);
    setLoadingLibrary(true);
    try {
      const res = await fetch("/api/media");
      const json = (await res.json()) as { assets?: LibraryAssetItem[] };
      setLibraryItems([...(json.assets || []), ...BUILTIN_WEB_ASSETS]);
    } catch {
      setLibraryItems(BUILTIN_WEB_ASSETS);
    } finally {
      setLoadingLibrary(false);
    }
  }

  async function uploadFile(file: File) {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", folder);
      form.append("title", file.name);

      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: form,
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        asset?: { secureUrl: string };
      };

      if (!res.ok || !json.asset?.secureUrl) {
        toast.add({
          type: "error",
          title: "Upload Failed",
          description: json.error || "Unable to upload file right now.",
        });
        return;
      }

      onChange(json.asset.secureUrl);
      toast.add({
        type: "success",
        title: "File Uploaded",
        description: "Asset uploaded and saved to Media Library.",
      });
    } catch {
      toast.add({
        type: "error",
        title: "Upload Error",
        description: "Could not upload asset.",
      });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <Label>{label}</Label>
        <div className="flex items-center gap-1.5">
          {allowClear && value ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange("")}
              className="h-7 px-2 text-xs text-destructive hover:text-destructive gap-1"
            >
              <HugeiconsIcon icon={Cancel01Icon} className="size-3" />
              <span>Remove</span>
            </Button>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowUrlInput((prev) => !prev)}
            className="h-7 px-2 text-[11px] text-muted-foreground gap-1"
          >
            <HugeiconsIcon icon={Link01Icon} className="size-3" />
            <span>{showUrlInput ? "Hide URL" : "Paste URL"}</span>
          </Button>
        </div>
      </div>

      {helperText ? (
        <p className="text-[11px] text-muted-foreground">{helperText}</p>
      ) : null}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void uploadFile(f);
        }}
        className="hidden"
      />

      {/* Interactive Upload / Preview Frame */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 rounded-xl border border-border/80 bg-muted/20 p-3.5">
        <div className="relative h-24 w-40 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-muted/60 flex items-center justify-center">
          {previewSrc && !imgFailed ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={previewSrc}
              alt={label}
              onError={() => setImgFailed(true)}
              className={
                previewFit === "contain"
                  ? "max-h-full max-w-full object-contain p-2"
                  : "h-full w-full object-cover"
              }
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-1 text-[11px] text-muted-foreground px-2 text-center">
              <HugeiconsIcon icon={Image01Icon} className="size-4" />
              <span>{emptyText}</span>
            </div>
          )}
        </div>

        <div className="flex-1 space-y-2.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="gap-1.5 text-xs bg-background"
            >
              <HugeiconsIcon icon={Upload01Icon} className="size-3.5" />
              <span>{uploading ? "Uploading..." : "Upload File"}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openLibrary}
              className="gap-1.5 text-xs bg-background"
            >
              <HugeiconsIcon icon={Folder01Icon} className="size-3.5" />
              <span>Choose from Library</span>
            </Button>
          </div>

          {value ? (
            <p className="text-[11px] font-mono text-muted-foreground truncate">
              {value}
            </p>
          ) : (
            <p className="text-[11px] text-muted-foreground">
              Supports PNG, JPG, SVG, WEBP, or PDF files up to 10 MB.
            </p>
          )}
        </div>
      </div>

      {showUrlInput && (
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... or /hero-6.png"
          className="font-mono text-xs bg-background"
        />
      )}

      {/* Media Library Drawer */}
      <CmsSheet
        open={libraryOpen}
        onOpenChange={setLibraryOpen}
        eyebrow="Media Library"
        title="Select Asset"
        description="Click any previously uploaded file or built-in asset to insert it."
        size="lg"
      >
        {loadingLibrary ? (
          <p className="text-xs text-muted-foreground py-8 text-center">
            Loading library assets...
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {libraryItems.map((asset) => {
              const thumb = resolveMediaPreviewUrl(asset.secureUrl);
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => {
                    onChange(asset.secureUrl);
                    setLibraryOpen(false);
                  }}
                  className="group text-left rounded-xl border border-border overflow-hidden hover:border-primary transition-colors cursor-pointer bg-card"
                >
                  <div className="aspect-[16/10] bg-muted overflow-hidden flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumb}
                      alt={asset.title}
                      className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform"
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-semibold truncate">{asset.title}</p>
                    <p className="text-[10px] font-mono text-muted-foreground uppercase mt-0.5">
                      {asset.format || "asset"}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </CmsSheet>
    </div>
  );
}
