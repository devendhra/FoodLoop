import type { DonationStatus, RequestStatus } from "@/types";

export type RequestAction = "accept" | "decline" | "withdraw" | "pick_up" | "complete";
export type Party = "donor" | "ngo" | "admin";

interface Transition {
  from: RequestStatus;
  to: RequestStatus;
  donationStatus: DonationStatus;
  by: Party[];
  label: string;
}

/** Single source of truth for valid request status transitions (used by the API and the UI). */
export const TRANSITIONS: Record<RequestAction, Transition> = {
  accept: { from: "requested", to: "accepted", donationStatus: "accepted", by: ["donor", "admin"], label: "Accept" },
  decline: { from: "requested", to: "declined", donationStatus: "available", by: ["donor", "admin"], label: "Decline" },
  withdraw: { from: "requested", to: "declined", donationStatus: "available", by: ["ngo"], label: "Withdraw" },
  pick_up: { from: "accepted", to: "picked_up", donationStatus: "picked_up", by: ["donor", "ngo", "admin"], label: "Mark Picked Up" },
  complete: { from: "picked_up", to: "completed", donationStatus: "completed", by: ["ngo", "donor", "admin"], label: "Mark Completed" },
};

export const TIMESTAMP_FIELD: Record<RequestStatus, "requestedAt" | "acceptedAt" | "pickedUpAt" | "completedAt" | "declinedAt"> = {
  requested: "requestedAt",
  accepted: "acceptedAt",
  picked_up: "pickedUpAt",
  completed: "completedAt",
  declined: "declinedAt",
};

export function availableActions(status: RequestStatus, party: Party): RequestAction[] {
  return (Object.keys(TRANSITIONS) as RequestAction[]).filter((a) => TRANSITIONS[a].from === status && TRANSITIONS[a].by.includes(party));
}
