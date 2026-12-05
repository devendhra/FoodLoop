"use client";

import { useSession } from "next-auth/react";
import { Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { useRequestFood } from "@/hooks/use-donations";
import type { DonationStatus } from "@/types";

interface Props extends Omit<ButtonProps, "onClick"> {
  donationId: string;
  status: DonationStatus;
}

export function RequestFoodButton({ donationId, status, size = "sm", ...rest }: Props) {
  const { data: session } = useSession();
  const { mutate, isPending } = useRequestFood();
  const isNgo = session?.user.role === "ngo";
  const available = status === "available";

  return (
    <Button
      size={size}
      className="w-full"
      disabled={!isNgo || !available || isPending}
      title={!isNgo ? "Only NGO accounts can request food" : undefined}
      onClick={() => mutate({ donationId, deliveryMode: "pickup" })}
      {...rest}
    >
      {isPending ? (
        <>
          <Loader2 className="animate-spin" /> Requesting...
        </>
      ) : available ? (
        "Request Food"
      ) : status === "requested" ? (
        "Already Requested"
      ) : (
        "Not Available"
      )}
    </Button>
  );
}
