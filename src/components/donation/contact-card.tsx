"use client";

import Link from "next/link";
import { BadgeCheck, Building2, Lock, Mail, MapPin, Phone, UserRound, Users } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import type { ContactInfo, RequestDTO } from "@/types";

function Person({
  title,
  name,
  contact,
  credentials,
}: {
  title: string;
  name: string;
  contact?: ContactInfo;
  credentials?: RequestDTO["ngo"]["credentials"];
}) {
  return (
    <div className="rounded-2xl bg-muted/60 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
      <p className="mt-1 flex items-center gap-2 font-heading text-base font-bold">
        <UserRound className="size-4 text-primary" aria-hidden /> {name}
        {credentials?.verified && <BadgeCheck className="size-4 text-primary" aria-label="Verified NGO" />}
      </p>
      {credentials && (
        <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
          {credentials.registrationNumber && (
            <li className="flex items-center gap-1.5">
              <Building2 className="size-3.5 shrink-0" aria-hidden /> Reg. {credentials.registrationNumber}
            </li>
          )}
          {credentials.serviceArea && <li>Service area: {credentials.serviceArea}</li>}
          {credentials.servesPeople ? (
            <li className="flex items-center gap-1.5">
              <Users className="size-3.5 shrink-0" aria-hidden /> Serves ~{credentials.servesPeople.toLocaleString("en-IN")} people
            </li>
          ) : null}
        </ul>
      )}
      {contact ? (
        <ul className="mt-3 space-y-2 text-sm">
          <li className="flex items-start gap-2">
            <Phone className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            {contact.phone ? (
              <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="font-semibold hover:text-primary hover:underline">
                {contact.phone}
              </a>
            ) : (
              <span className="text-muted-foreground">No phone number added yet</span>
            )}
          </li>
          <li className="flex items-start gap-2">
            <Mail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <a href={`mailto:${contact.email}`} className="break-all hover:text-primary hover:underline">
              {contact.email}
            </a>
          </li>
          {contact.address && (
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              <span>{contact.address}</span>
            </li>
          )}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">Contact details are not available.</p>
      )}
    </div>
  );
}

/**
 * Contact details for the two parties. The server only includes them once a request is accepted, so a locked
 * state is shown before that. Admins see both sides.
 */
export function ContactCard({ request: r }: { request: RequestDTO }) {
  if (r.status === "declined") return null;

  const donorName = r.donor.organization ?? r.donor.name;
  const ngoName = r.ngo.organization ?? r.ngo.name;
  const mine = r.party === "donor" ? r.donor.contact : r.party === "ngo" ? r.ngo.contact : undefined;
  const missingOwnPhone = r.contactShared && r.party !== "admin" && mine && !mine.phone;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Contact details</CardTitle>
        <p className="text-xs text-muted-foreground">
          {r.contactShared ? "Use these to coordinate the pickup directly." : "Shared with both sides once the donor accepts the request."}
        </p>
      </CardHeader>
      <div className="space-y-3 px-5 pb-5">
        {!r.contactShared ? (
          <div className="flex items-start gap-3 rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">
            <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>Phone numbers and emails stay private until the donor accepts this request.</p>
          </div>
        ) : (
          <>
            {(r.party === "ngo" || r.party === "admin") && <Person title="Donor" name={donorName} contact={r.donor.contact} />}
            {(r.party === "donor" || r.party === "admin") && (
              <Person title="NGO" name={ngoName} contact={r.ngo.contact} credentials={r.ngo.credentials} />
            )}
            {missingOwnPhone && (
              <p role="status" className="rounded-xl border border-warning/40 bg-warning/10 p-3 text-xs">
                You haven&apos;t added a phone number, so the other side can only email you.{" "}
                <Link href="/profile" className="font-semibold text-primary hover:underline">
                  Add your phone
                </Link>
              </p>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
