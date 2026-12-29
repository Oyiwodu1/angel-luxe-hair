import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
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
    const body = await request.json();
    const kind = body.kind === "video" ? "video" : "image";
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const requestedFolder = typeof body.folder === "string" ? body.folder : "homepage";
    const folder = requestedFolder === "products" ? "angel-luxe-products" : "angel-luxe-homepage";
    const signatureBase = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = createHash("sha1").update(signatureBase).digest("hex");
    return NextResponse.json({ cloudName, apiKey, timestamp, folder, signature, resourceType: kind });
  } catch (error) { return apiError(error); }
}
