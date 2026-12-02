import type { Types } from "mongoose";
import { Notification } from "@/models/Notification";

interface NotifyInput {
  user: Types.ObjectId | string;
  type: string;
  message: string;
  link?: string;
}

export async function notify(input: NotifyInput | NotifyInput[]) {
  const list = Array.isArray(input) ? input : [input];
  if (list.length) await Notification.insertMany(list);
}
