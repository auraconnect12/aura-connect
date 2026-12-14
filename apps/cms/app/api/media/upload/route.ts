import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getDb, mediaAssets } from "@workspace/db";
import { getAdminSession } from "@/lib/auth";
import { uploadFileToCloudinary } from "@/lib/cloudinary";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const entry = formData.get("file");
    const file = entry instanceof File ? entry : null;
    const folder = String(formData.get("folder") ?? "aura/media").trim() || "aura/media";
    const title = String(formData.get("title") ?? file?.name ?? "Uploaded Asset").trim();
    const altText = String(formData.get("altText") ?? title).trim();

    if (!file || file.size === 0) {
      return NextResponse.json({ error: "Please attach a file." }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Maximum upload size is 10 MB." },
        { status: 400 }
      );
    }

    const uploaded = await uploadFileToCloudinary(file, folder);
    const id = `med_${randomUUID().slice(0, 12)}`;

    const db = getDb();
    if (db) {
      await db.insert(mediaAssets).values({
        id,
        publicId: uploaded.publicId,
        url: uploaded.url,
        secureUrl: uploaded.secureUrl,
        resourceType: uploaded.resourceType,
        format: uploaded.format,
        width: uploaded.width,
        height: uploaded.height,
        bytes: uploaded.bytes,
        folder: uploaded.folder,
        title,
        altText,
      });
    }

    return NextResponse.json({
      ok: true,
      asset: {
        id,
        ...uploaded,
        title,
        altText,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Media upload failed.",
      },
      { status: 500 }
    );
  }
}
