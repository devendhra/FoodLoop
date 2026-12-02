import { handler, ok } from "@/lib/api";
import { platformImpact, type PlatformImpact } from "@/lib/impact";

let cache: { at: number; data: PlatformImpact } | null = null;
const TTL_MS = 60_000;

/** Public platform-wide impact figures (cached for a minute). */
export const GET = handler(async () => {
  if (!cache || Date.now() - cache.at > TTL_MS) cache = { at: Date.now(), data: await platformImpact() };
  return ok(cache.data);
});
