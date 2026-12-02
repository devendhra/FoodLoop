"use client";

import { useEffect, useState } from "react";
import { getProviders, signIn } from "next-auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.81Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.92l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.11A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.29 14.28a7.2 7.2 0 0 1 0-4.56V6.61H1.28a12 12 0 0 0 0 10.78l4.01-3.11Z" />
      <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.28 6.61l4.01 3.11C6.23 6.88 8.88 4.77 12 4.77Z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.02 1.76 2.69 1.25 3.34.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

const OAUTH_PROVIDERS = [
  { id: "google", label: "Google", icon: <GoogleIcon /> },
  { id: "github", label: "GitHub", icon: <GitHubIcon /> },
] as const;

type OAuthProvider = (typeof OAUTH_PROVIDERS)[number]["id"];

/**
 * Social sign-in buttons. Only providers actually configured on the server (via /api/auth/providers) are shown;
 * when none are configured the whole section — divider included — renders nothing.
 */
export function OAuthButtons({ callbackUrl }: { callbackUrl: string }) {
  const [available, setAvailable] = useState<OAuthProvider[]>([]);
  const [pending, setPending] = useState<OAuthProvider | null>(null);

  useEffect(() => {
    let alive = true;
    getProviders()
      .then((providers) => {
        if (!alive || !providers) return;
        setAvailable(OAUTH_PROVIDERS.filter((p) => providers[p.id]).map((p) => p.id));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  async function go(provider: OAuthProvider) {
    setPending(provider);
    try {
      await signIn(provider, { callbackUrl });
    } catch {
      toast.error(`Could not sign in with ${provider === "google" ? "Google" : "GitHub"}`);
      setPending(null);
    }
  }

  if (available.length === 0) return null;

  return (
    <>
      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground" role="separator">
        <span className="h-px flex-1 bg-border" /> or continue with <span className="h-px flex-1 bg-border" />
      </div>
      <div className={cn("grid gap-3", available.length > 1 ? "grid-cols-2" : "grid-cols-1")}>
        {OAUTH_PROVIDERS.filter((p) => available.includes(p.id)).map((p) => (
          <Button
            key={p.id}
            type="button"
            variant="outline"
            className="border-border text-foreground"
            disabled={!!pending}
            onClick={() => go(p.id)}
          >
            {p.icon} {p.label}
          </Button>
        ))}
      </div>
    </>
  );
}
