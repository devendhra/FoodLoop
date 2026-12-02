export type Role = "donor" | "ngo" | "admin";

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

export type FoodType = "Veg" | "Non-Veg" | "Bakery" | "Packaged" | "Mixed";
export type DonationCategory = "Restaurant" | "Event" | "Cafe" | "Individual";
export type DonationStatus =
  | "available"
  | "requested"
  | "accepted"
  | "picked_up"
  | "completed"
  | "expired"
  | "cancelled";
export type RequestStatus = "requested" | "accepted" | "picked_up" | "completed" | "declined";

export interface DonationDTO {
  id: string;
  title: string;
  foodType: FoodType;
  category: DonationCategory;
  quantityMeals: number;
  quantityKg?: number;
  images: string[];
  description?: string;
  pickupAddress: string;
  location: { lat: number; lng: number };
  pickupWindowStart: string;
  pickupWindowEnd: string;
  expiresAt: string;
  status: DonationStatus;
  createdAt: string;
  donor: { id: string; name: string; organization?: string; isVerified: boolean };
}

export interface GeoPoint {
  lat: number;
  lng: number;
}

/** Shared between the donor and the NGO only after a request is accepted. */
export interface ContactInfo {
  email: string;
  phone?: string;
  address?: string;
}

export interface RequestDTO {
  id: string;
  code: string;
  status: RequestStatus;
  note?: string;
  deliveryMode: "pickup" | "delivery";
  timestamps: Partial<Record<"requestedAt" | "acceptedAt" | "pickedUpAt" | "completedAt" | "declinedAt", string>>;
  donation: {
    id: string;
    title: string;
    foodType: FoodType;
    quantityMeals: number;
    pickupAddress: string;
    location: GeoPoint;
    images: string[];
  };
  donor: { id: string; name: string; organization?: string; contact?: ContactInfo };
  ngo: {
    id: string;
    name: string;
    organization?: string;
    address?: string;
    location?: GeoPoint;
    contact?: ContactInfo;
    credentials?: {
      registrationNumber?: string;
      serviceArea?: string;
      servesPeople?: number;
      verified: boolean;
    };
  };
  /** True when contact details are included (request accepted or later, or the viewer is an admin). */
  contactShared: boolean;
  party: "donor" | "ngo" | "admin";
  /** Handover code — only present for the NGO and admins while the request is accepted. */
  pickupOtp?: string;
  /** True when marking pickup requires the handover code (accepted requests created after pickup proof shipped). */
  pickupOtpRequired?: boolean;
}

export interface NotificationDTO {
  id: string;
  type: string;
  message: string;
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: Role;
}
