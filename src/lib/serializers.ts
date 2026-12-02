import type { DonationDoc } from "@/models/Donation";
import type { DonationDTO } from "@/types";

export interface DonorLike {
  id: string;
  name: string;
  organization?: string | null;
  isVerified: boolean;
}

type DonationLike = Omit<DonationDoc, "donor"> & { id: string };

export function toDonationDTO(d: DonationLike, donor: DonorLike): DonationDTO {
  const [lng, lat] = d.location?.coordinates ?? [0, 0];
  return {
    id: d.id,
    title: d.title,
    foodType: d.foodType,
    category: d.category,
    quantityMeals: d.quantityMeals,
    quantityKg: d.quantityKg ?? undefined,
    images: d.images,
    description: d.description ?? undefined,
    pickupAddress: d.pickupAddress,
    location: { lat, lng },
    pickupWindowStart: d.pickupWindowStart.toISOString(),
    pickupWindowEnd: d.pickupWindowEnd.toISOString(),
    expiresAt: d.expiresAt.toISOString(),
    status: d.status,
    createdAt: d.createdAt.toISOString(),
    donor: { id: donor.id, name: donor.name, organization: donor.organization ?? undefined, isVerified: donor.isVerified },
  };
}
