export const APP_NAME = "FoodLoop";
export const APP_TAGLINE = "Share Food. End Hunger.";

/**
 * Impact conversion constants. These are ESTIMATES used to translate
 * donated quantities into approximate impact figures.
 */
export const IMPACT_ESTIMATES = {
  /** Approximate kilograms of cooked food per meal. */
  KG_PER_MEAL: 0.4,
  /** Approximate kg CO2-equivalent avoided per kg of food diverted from landfill. */
  KG_CO2E_PER_KG_FOOD: 2.5,
} as const;

/** Timezone used to group donations by weekday for insights (IST, UTC+5:30). */
export const INSIGHTS_TZ_OFFSET_MINUTES = 330;

export const FOOD_TYPES = ["Veg", "Non-Veg", "Bakery", "Packaged", "Mixed"] as const;
export const DONATION_CATEGORIES = ["Restaurant", "Event", "Cafe", "Individual"] as const;
export const DONATION_STATUSES = [
  "available",
  "requested",
  "accepted",
  "picked_up",
  "completed",
  "expired",
  "cancelled",
] as const;
export const REQUEST_STATUSES = ["requested", "accepted", "picked_up", "completed", "declined"] as const;
export const USER_ROLES = ["donor", "ngo", "admin"] as const;

export const MARKETING_NAV = [
  { href: "/", label: "Home" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/impact", label: "Impact" },
  { href: "/#about", label: "About" },
] as const;
