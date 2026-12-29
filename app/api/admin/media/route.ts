import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { apiError, requireAdmin, requestOriginAllowed } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    if (!requestOriginAllowed(request)) return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    await requireAdmin();
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json({ error: "Media storage is not configured yet. Add the Cloudinary environment variables to the hosting project." }, { status: 503 });
    }
    const form = await request.formData();
    const file = form.get("file");
    const kind = form.get("kind") === "video" ? "video" : "image";
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
    const validImage = ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type);
    const validVideo = ["video/mp4", "video/webm", "video/quicktime"].includes(file.type);
    if (kind === "image" && !validImage) return NextResponse.json({ error: "Use a JPG, PNG, WEBP or AVIF image." }, { status: 400 });
    if (kind === "video" && !validVideo) return NextResponse.json({ error: "Use an MP4, WEBM or MOV video." }, { status: 400 });
    const maxBytes = kind === "video" ? 50 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxBytes) return NextResponse.json({ error: kind === "video" ? "Video must be 50 MB or smaller." : "Image must be 10 MB or smaller." }, { status: 400 });

    const timestamp = Math.floor(Date.now() / 1000).toString();
    const folder = "angel-luxe-homepage";
    const signatureBase = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = createHash("sha1").update(signatureBase).digest("hex");
    const upload = new FormData();
    upload.append("file", file);
    upload.append("api_key", apiKey);
    upload.append("timestamp", timestamp);
    upload.append("folder", folder);
    upload.append("signature", signature);
    const resourceType = kind === "video" ? "video" : "image";
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`, { method: "POST", body: upload });
    const result = await response.json();
    if (!response.ok || !result.secure_url) {
      console.error("Cloudinary upload failed", result);
      return NextResponse.json({ error: "The media upload failed. Please try again." }, { status: 502 });
    }
    return NextResponse.json({ url: result.secure_url, resourceType, bytes: result.bytes });
  } catch (error) { return apiError(error); }
}
