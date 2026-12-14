"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Upload01Icon, Delete02Icon, Copy01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@workspace/ui/components/button";
import { Badge } from "@workspace/ui/components/badge";
import { Card, CardContent } from "@workspace/ui/components/card";
import { toast } from "@workspace/ui/components/toast";
import { deleteMediaAssetAction } from "@/lib/actions";

export interface MediaAssetRow {
  id: string;
  publicId: string;
  url: string;
  secureUrl: string;
  resourceType: string;
  format: string;
  width: number | null;
  height: number | null;
  bytes: number;
  folder: string;
  title: string;
  altText: string;
}

export function MediaLibrary({
  initialItems,
  cloudinaryConfigured,
}: {
  initialItems: MediaAssetRow[];
  cloudinaryConfigured: boolean;
}) {
  const [items, setItems] = React.useState(initialItems);
  const [uploading, setUploading] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("folder", "aura/library");
      form.append("title", file.name);
      const res = await fetch("/api/media/upload", { method: "POST", body: form });
      const json = (await res.json()) as {
        error?: string;
        asset?: MediaAssetRow;
      };
      if (!res.ok || !json.asset) {
        toast.add({
          type: "error",
          title: "Upload Failed",
          description: json.error || "Unable to upload media asset.",
        });
        return;
      }
      setItems((prev) => [json.asset!, ...prev]);
      toast.add({
        type: "success",
        title: "Media Uploaded",
        description: `${json.asset.title} is now available across all sections and pages.`,
      });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function copyUrl(url: string) {
    await navigator.clipboard.writeText(url);
    toast.add({
      type: "success",
      title: "Link Copied",
      description: "Asset link copied to clipboard.",
    });
  }

  async function handleDelete(id: string) {
    const res = await deleteMediaAssetAction(id);
    if (res.ok) {
      setItems((prev) => prev.filter((x) => x.id !== id));
      toast.add({ type: "success", title: "Deleted", description: res.message });
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-primary block mb-1">
            Asset Storage
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-heading tracking-[-0.005em]">
            Media Library ({String(items.length).padStart(2, "0")})
          </h1>
        </div>
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*,.svg,.pdf"
            onChange={handleUpload}
            className="hidden"
          />
          <Button
            type="button"
            disabled={uploading || !cloudinaryConfigured}
            onClick={() => fileRef.current?.click()}
            className="bg-primary text-primary-foreground hover:bg-primary-hover gap-1.5 text-xs sm:text-sm"
          >
            <HugeiconsIcon icon={Upload01Icon} className="size-4" />
            <span>{uploading ? "Uploading..." : "Upload Asset"}</span>
          </Button>
        </div>
      </div>

      {!cloudinaryConfigured && (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardContent className="p-4 text-xs text-amber-800">
            Asset storage service is currently unavailable. Please contact your system administrator.
          </CardContent>
        </Card>
      )}

      {items.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="p-12 text-center text-xs text-muted-foreground">
            No uploaded media assets tracked yet. Upload images here or directly inside Hero, Service, Blog, and Settings editors.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((asset) => (
            <Card key={asset.id} className="overflow-hidden">
              <div className="aspect-video bg-muted relative overflow-hidden">
                {asset.resourceType === "image" ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={asset.secureUrl}
                    alt={asset.altText || asset.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-mono text-xs uppercase text-muted-foreground">
                    {asset.format || "FILE"}
                  </div>
                )}
              </div>
              <CardContent className="p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold truncate">{asset.title}</p>
                  <Badge variant="outline" className="font-mono text-[10px] shrink-0">
                    {asset.format || asset.resourceType}
                  </Badge>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => copyUrl(asset.secureUrl)}
                    className="h-7 px-2 text-[11px] gap-1"
                  >
                    <HugeiconsIcon icon={Copy01Icon} className="size-3" />
                    <span>Copy URL</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(asset.id)}
                    className="h-7 px-2 text-[11px] text-destructive"
                  >
                    <HugeiconsIcon icon={Delete02Icon} className="size-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
