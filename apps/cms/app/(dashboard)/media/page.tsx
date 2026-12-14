import { listMediaAssets } from "@workspace/db";
import { getCloudinaryConfig } from "@/lib/cloudinary";
import { MediaLibrary } from "@/components/media-library";

export const dynamic = "force-dynamic";

export default async function CmsMediaPage() {
  const items = await listMediaAssets();
  const cloudinary = getCloudinaryConfig();

  return (
    <MediaLibrary
      initialItems={items}
      cloudinaryConfigured={cloudinary.configured}
    />
  );
}
