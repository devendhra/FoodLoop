import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { ApiError, clientKey, handler, ok, rateLimit, requireUser } from "@/lib/api";

export const runtime = "nodejs";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

interface CloudinaryConfig {
  apiKey: string;
  apiSecret: string;
  cloud: string;
}

/** Parses CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>. */
function cloudinaryConfig(): CloudinaryConfig | null {
  const url = process.env.CLOUDINARY_URL;
  if (!url) return null;
  const m = url.match(/^cloudinary:\/\/([^:]+):([^@]+)@([\w-]+)$/);
  return m ? { apiKey: m[1], apiSecret: m[2], cloud: m[3] } : null;
}

/** Signed upload to Cloudinary — required on Vercel where the filesystem is read-only. */
async function uploadToCloudinary(file: File, cfg: CloudinaryConfig) {
  const params: Record<string, string> = { folder: "foodloop", timestamp: String(Math.floor(Date.now() / 1000)) };
  const toSign =
    Object.keys(params)
      .sort()
      .map((k) => `${k}=${params[k]}`)
      .join("&") + cfg.apiSecret;
  const signature = createHash("sha1").update(toSign).digest("hex");

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", cfg.apiKey);
  for (const [k, v] of Object.entries(params)) form.append(k, v);
  form.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cfg.cloud}/image/upload`, { method: "POST", body: form });
  if (!res.ok) throw new ApiError("Image upload failed — try again", 502);
  const json = (await res.json()) as { secure_url?: string };
  if (!json.secure_url) throw new ApiError("Image upload failed — try again", 502);
  return json.secure_url;
}

/** Local storage under /public/uploads for dev. On Vercel set CLOUDINARY_URL — serverless disks are read-only. */
export const POST = handler(async (req: Request) => {
  const user = await requireUser();
  rateLimit(clientKey(req, "upload", user.id), 30);

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) throw new ApiError("No file provided", 400);
  const ext = TYPES[file.type];
  if (!ext) throw new ApiError("Only JPG, PNG or WEBP images are allowed", 415);
  if (file.size > MAX_BYTES) throw new ApiError("Image must be under 5 MB", 413);

  const cloudinary = cloudinaryConfig();
  if (cloudinary) return ok({ url: await uploadToCloudinary(file, cloudinary) }, 201);

  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return ok({ url: `/uploads/${name}` }, 201);
});
