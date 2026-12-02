import { z } from "zod";
import { clientKey, handler, ok, parseBody, rateLimit, requireUser } from "@/lib/api";
import { Notification } from "@/models/Notification";
import type { NotificationDTO } from "@/types";

export const GET = handler(async () => {
  const user = await requireUser();
  const [docs, unread] = await Promise.all([
    Notification.find({ user: user.id }).sort({ createdAt: -1 }).limit(20),
    Notification.countDocuments({ user: user.id, read: false }),
  ]);
  const items: NotificationDTO[] = docs.map((n) => ({
    id: n.id,
    type: n.type,
    message: n.message,
    read: n.read,
    link: n.link ?? undefined,
    createdAt: n.createdAt.toISOString(),
  }));
  return ok({ items, unread });
});

const markSchema = z.object({ ids: z.array(z.string().regex(/^[a-f\d]{24}$/i)).max(50).optional() });

/** Marks the given notifications (or all when no ids are passed) as read. */
export const PATCH = handler(async (req: Request) => {
  const user = await requireUser();
  rateLimit(clientKey(req, "notifications", user.id), 60);
  const { ids } = await parseBody(req, markSchema);
  await Notification.updateMany({ user: user.id, read: false, ...(ids ? { _id: { $in: ids } } : {}) }, { $set: { read: true } });
  return ok({ updated: true });
});
