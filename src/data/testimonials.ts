import { Building2, HeartHandshake, Store, type LucideIcon } from "lucide-react";

export interface Testimonial {
  icon: LucideIcon;
  quote: string;
  role: string;
}

/**
 * Landing-page quotes. Replace these with real partner/donor quotes before public launch —
 * invented testimonials misrepresent the platform.
 */
export const TESTIMONIALS: Testimonial[] = [
  {
    icon: Store,
    quote: "Listing leftover food after service used to mean a dozen phone calls. Now it's a form and a notification.",
    role: "Restaurant owner",
  },
  {
    icon: HeartHandshake,
    quote: "We can see what's available nearby, how long it will last, and request it before we plan the day's pickups.",
    role: "NGO coordinator",
  },
  {
    icon: Building2,
    quote: "After events we always had trays going to waste. Having a trusted place to send them changed that.",
    role: "Event organiser",
  },
];
