import type { Types } from "mongoose";
import type { ContactInfo, FoodType, GeoPoint, RequestDTO, RequestStatus } from "@/types";

interface LeanPoint {
  coordinates: number[];
}

interface LeanUser {
  _id: Types.ObjectId;
  name: string;
  email?: string | null;
  phone?: string | null;
  organization?: string | null;
  address?: string | null;
  location?: LeanPoint | null;
  ngoProfile?: {
    registrationNumber?: string | null;
    serviceArea?: string | null;
    servesPeople?: number | null;
    verificationStatus?: string | null;
  } | null;
}

interface LeanDonation {
  _id: Types.ObjectId;
  title: string;
  foodType: FoodType;
  quantityMeals: number;
  pickupAddress: string;
  location: LeanPoint;
  images: string[];
  donor: LeanUser;
}

export interface LeanRequest {
  _id: Types.ObjectId;
  status: RequestStatus;
  note?: string | null;
  deliveryMode: "pickup" | "delivery";
  requestedAt?: Date | null;
  acceptedAt?: Date | null;
  pickupOtp?: string | null;
  pickedUpAt?: Date | null;
  completedAt?: Date | null;
  declinedAt?: Date | null;
  donation: LeanDonation;
  ngo: LeanUser;
}

export const POPULATE_REQUEST = [
  {
    path: "donation",
    select: "title foodType quantityMeals pickupAddress location images donor",
    populate: { path: "donor", select: "name organization email phone address" },
  },
  {
    path: "ngo",
    select: "name organization email phone address location",
    populate: { path: "ngoProfile", select: "registrationNumber serviceArea servesPeople verificationStatus" },
  },
];

const point = (p?: LeanPoint | null): GeoPoint | undefined =>
  p?.coordinates.length === 2 ? { lng: p.coordinates[0], lat: p.coordinates[1] } : undefined;

const iso = (d?: Date | null) => d?.toISOString();

/** Statuses from which the two parties may see each other's contact details. A declined request shares nothing. */
const CONTACT_STATUSES: RequestStatus[] = ["accepted", "picked_up", "completed"];
const NO_CONTACT_STATUSES: RequestStatus[] = ["declined"];

const contactOf = (u: LeanUser): ContactInfo | undefined =>
  u.email ? { email: u.email, phone: u.phone ?? undefined, address: u.address ?? undefined } : undefined;

export function toRequestDTO(r: LeanRequest, viewerId: string, isAdmin: boolean): RequestDTO {
  const id = r._id.toString();
  const party = isAdmin ? "admin" : r.donation.donor._id.toString() === viewerId ? "donor" : "ngo";
  const contactShared = !NO_CONTACT_STATUSES.includes(r.status) && (CONTACT_STATUSES.includes(r.status) || isAdmin);
  return {
    id,
    code: `REQ-${id.slice(-4).toUpperCase()}`,
    status: r.status,
    note: r.note ?? undefined,
    deliveryMode: r.deliveryMode,
    timestamps: {
      requestedAt: iso(r.requestedAt),
      acceptedAt: iso(r.acceptedAt),
      pickedUpAt: iso(r.pickedUpAt),
      completedAt: iso(r.completedAt),
      declinedAt: iso(r.declinedAt),
    },
    donation: {
      id: r.donation._id.toString(),
      title: r.donation.title,
      foodType: r.donation.foodType,
      quantityMeals: r.donation.quantityMeals,
      pickupAddress: r.donation.pickupAddress,
      location: point(r.donation.location) ?? { lat: 0, lng: 0 },
      images: r.donation.images,
    },
    donor: {
      id: r.donation.donor._id.toString(),
      name: r.donation.donor.name,
      organization: r.donation.donor.organization ?? undefined,
      contact: contactShared ? contactOf(r.donation.donor) : undefined,
    },
    ngo: {
      id: r.ngo._id.toString(),
      name: r.ngo.name,
      organization: r.ngo.organization ?? undefined,
      address: r.ngo.address ?? undefined,
      location: point(r.ngo.location),
      contact: contactShared ? contactOf(r.ngo) : undefined,
      credentials: r.ngo.ngoProfile
        ? {
            registrationNumber: r.ngo.ngoProfile.registrationNumber ?? undefined,
            serviceArea: r.ngo.ngoProfile.serviceArea ?? undefined,
            servesPeople: r.ngo.ngoProfile.servesPeople ?? undefined,
            verified: r.ngo.ngoProfile.verificationStatus === "verified",
          }
        : undefined,
    },
    contactShared,
    party,
    // The pickup code is shown to the NGO (who presents it at handover) and admins — never to the donor,
    // who must be given it in person. It is cleared once the request leaves "accepted".
    pickupOtp: party !== "donor" && r.status === "accepted" ? (r.pickupOtp ?? undefined) : undefined,
    pickupOtpRequired: r.status === "accepted" && !!r.pickupOtp && party !== "admin",
  };
}
