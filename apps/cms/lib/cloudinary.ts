import { createHash } from "node:crypto";
import { loadMonorepoEnv } from "@workspace/db/env";

export interface CloudinaryConfigStatus {
  configured: boolean;
  cloudName: string;
}

export interface UploadedCloudinaryAsset {
  publicId: string;
  url: string;
  secureUrl: string;
  resourceType: string;
  format: string;
  width: number | null;
  height: number | null;
  bytes: number;
  folder: string;
}

export function getCloudinaryConfig(): CloudinaryConfigStatus {
  loadMonorepoEnv();
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ||
    "";
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() || "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || "";
  return {
    configured: Boolean(cloudName && apiKey && apiSecret),
    cloudName,
  };
}

export async function uploadFileToCloudinary(
  file: File,
  folder = "aura/media"
): Promise<UploadedCloudinaryAsset> {
  loadMonorepoEnv();
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ||
    "";
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() || "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || "";

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary credentials are missing in .env (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = createHash("sha1").update(paramsToSign).digest("hex");

  const body = new FormData();
  body.append("file", file);
  body.append("api_key", apiKey);
  body.append("timestamp", String(timestamp));
  body.append("folder", folder);
  body.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
    {
      method: "POST",
      body,
    }
  );

  const data = (await response.json()) as {
    public_id?: string;
    url?: string;
    secure_url?: string;
    resource_type?: string;
    format?: string;
    width?: number;
    height?: number;
    bytes?: number;
    error?: { message?: string };
  };

  if (!response.ok || !data.secure_url || !data.public_id) {
    throw new Error(
      data.error?.message || "Cloudinary upload failed. Verify credentials."
    );
  }

  return {
    publicId: data.public_id,
    url: data.url || data.secure_url,
    secureUrl: data.secure_url,
    resourceType: data.resource_type || "image",
    format: data.format || "",
    width: typeof data.width === "number" ? data.width : null,
    height: typeof data.height === "number" ? data.height : null,
    bytes: typeof data.bytes === "number" ? data.bytes : file.size,
    folder,
  };
}
