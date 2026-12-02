"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { CheckCircle2, Loader2, MailWarning } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/fetcher";

type State = "working" | "verified" | "invalid" | "idle";

export function VerifyEmail() {
  const params = useSearchParams();
  const token = params.get("token");
  const { status } = useSession();
  const [state, setState] = useState<State>(token ? "working" : "idle");
  const [sending, setSending] = useState(false);
  const ran = useRef(false);

  useEffect(() => {
    if (!token || ran.current) return;
    ran.current = true;
    apiFetch("/api/auth/verify-email/confirm", { method: "POST", body: JSON.stringify({ token }) })
      .then(() => setState("verified"))
      .catch(() => setState("invalid"));
  }, [token]);

  async function resend() {
    setSending(true);
    try {
      await apiFetch("/api/auth/verify-email", { method: "POST" });
    } finally {
      setSending(false);
    }
  }

  if (state === "verified") {
    return (
      <div className="text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-mint text-primary">
          <CheckCircle2 className="size-6" aria-hidden />
        </span>
        <h1 className="mt-6 text-2xl font-extrabold text-forest dark:text-white">Email verified</h1>
        <p className="mt-3 text-sm text-muted-foreground">Your email address is confirmed. You&apos;re all set.</p>
        <Button asChild className="mt-8">
          <Link href="/">Continue to FoodLoop</Link>
        </Button>
      </div>
    );
  }

  if (state === "invalid") {
    return (
      <div className="text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-warning/15 text-warning">
          <MailWarning className="size-6" aria-hidden />
        </span>
        <h1 className="mt-6 text-2xl font-extrabold text-forest dark:text-white">Link expired or invalid</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Verification links expire after 24 hours. Request a fresh one below.
        </p>
        {status === "authenticated" ? (
          <Button onClick={resend} disabled={sending} className="mt-8">
            {sending && <Loader2 className="animate-spin" />} Send a new link
          </Button>
        ) : (
          <Button asChild className="mt-8">
            <Link href="/login">Log in to resend</Link>
          </Button>
        )}
      </div>
    );
  }

  if (state === "working") {
    return (
      <div className="flex flex-col items-center py-10 text-center">
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden />
        <p className="mt-4 text-sm text-muted-foreground">Verifying your email…</p>
      </div>
    );
  }

  // No token — show resend UI for signed-in users.
  return (
    <div className="text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-mint text-primary">
        <MailWarning className="size-6" aria-hidden />
      </span>
      <h1 className="mt-6 text-2xl font-extrabold text-forest dark:text-white">Verify your email</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        {status === "authenticated"
          ? "We'll send a confirmation link to your email address."
          : "Log in and we'll send a confirmation link to your email address."}
      </p>
      {status === "authenticated" ? (
        <Button onClick={resend} disabled={sending} className="mt-8">
          {sending && <Loader2 className="animate-spin" />} Send verification email
        </Button>
      ) : (
        <Button asChild className="mt-8">
          <Link href="/login">Log in</Link>
        </Button>
      )}
    </div>
  );
}
