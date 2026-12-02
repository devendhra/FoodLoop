import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { ApiError, clientKey, handler, ok, rateLimit, requireUser } from "@/lib/api";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

/** Dev-friendly local storage under /public/uploads. Swap for Cloudinary or S3 in production (serverless disks are read-only). */
export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  rateLimit(clientKey(req, "upload", user.id), 30);

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) throw new ApiError("No file provided", 400);
  const ext = TYPES[file.type];
  if (!ext) throw new ApiError("Only JPG, PNG or WEBP images are allowed", 415);
  if (file.size > MAX_BYTES) throw new ApiError("Image must be under 5 MB", 413);

  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return ok({ url: `/uploads/${name}` }, 201);
});
