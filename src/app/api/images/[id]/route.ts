import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import { UploadedImage } from "@/models/UploadedImage";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isValidObjectId(id)) return new Response("Not found", { status: 404 });
  await connectDB();
  const img = await UploadedImage.findById(id).select("data contentType").lean();
  if (!img) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(img.data as unknown as Buffer), {
    headers: {
      "Content-Type": img.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
