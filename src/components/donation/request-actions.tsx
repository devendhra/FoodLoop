"use client";

import { useState } from "react";
import { Check, KeyRound, Loader2, PackageCheck, Truck, Undo2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUpdateRequest } from "@/hooks/use-requests";
import { availableActions, TRANSITIONS, type RequestAction } from "@/lib/request-transitions";
import type { RequestDTO } from "@/types";

const ICONS: Record<RequestAction, React.ReactNode> = {
  accept: <Check />,
  decline: <X />,
  withdraw: <Undo2 />,
  pick_up: <Truck />,
  complete: <PackageCheck />,
};

export function RequestActions({ request, size = "sm" }: { request: RequestDTO; size?: "sm" | "default" }) {
  const { mutate, isPending, variables } = useUpdateRequest();
  const [otp, setOtp] = useState("");
  const actions = availableActions(request.status, request.party);
  if (!actions.length) return null;

  const needsOtp = actions.includes("pick_up") && !!request.pickupOtpRequired;
  const otpReady = !needsOtp || otp.length === 6;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {needsOtp && (
        <span className="flex items-center gap-1.5">
          <KeyRound className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <Input
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder={request.pickupOtp ? "Your code is shown below" : "Pickup code"}
            aria-label="Pickup verification code"
            className="h-9 w-32 text-center tracking-[0.3em]"
          />
        </span>
      )}
      {request.pickupOtp && request.status === "accepted" && request.party === "ngo" && (
        <span className="rounded-lg bg-mint px-2.5 py-1.5 font-mono text-sm font-bold tracking-[0.25em] text-forest">
          {request.pickupOtp}
        </span>
      )}
      {actions.map((a) => (
        <Button
          key={a}
          size={size}
          variant={a === "decline" || a === "withdraw" ? "outline" : "default"}
          className={a === "decline" || a === "withdraw" ? "border-danger/50 text-danger hover:bg-danger/10" : undefined}
          disabled={isPending || (a === "pick_up" && !otpReady)}
          onClick={() => mutate({ id: request.id, action: a, otp: a === "pick_up" ? otp : undefined })}
        >
          {isPending && variables?.action === a ? <Loader2 className="animate-spin" /> : ICONS[a]}
          {TRANSITIONS[a].label}
        </Button>
      ))}
    </div>
  );
}
