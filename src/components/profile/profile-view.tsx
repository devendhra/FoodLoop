"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { signOut, useSession } from "next-auth/react";
import { BadgeCheck, Camera, Crosshair, Loader2, LogOut, MailWarning, ShieldAlert, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/layout/page-header";
import { MapPicker } from "@/components/maps/map-picker-dynamic";
import { apiFetch } from "@/lib/fetcher";
import { profileSchema, type ProfileDTO, type ProfileInput } from "@/lib/validators/profile";

const optionalNumber = (v: string) => (v === "" || v == null ? undefined : Number(v));

export function ProfileView() {
  const qc = useQueryClient();
  const { update } = useSession();
  const { data, isPending, isError, error, refetch } = useQuery({ queryKey: ["profile"], queryFn: () => apiFetch<ProfileDTO>("/api/profile") });

  const {
    register,
    control,
    reset,
    getValues,
    setValue,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: { name: "" } });
  const location = useWatchLocation(control);

  useEffect(() => {
    if (data) reset(data);
  }, [data, reset]);

  const save = useMutation({
    mutationFn: (v: ProfileInput) => apiFetch<ProfileDTO>("/api/profile", { method: "PATCH", body: JSON.stringify(v) }),
    onSuccess: async (saved) => {
      qc.setQueryData(["profile"], saved);
      await update();
      toast.success("Profile updated");
    },
    onError: (e) => toast.error(e.message),
  });

  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [resending, setResending] = useState(false);

  async function uploadAvatar(file: File) {
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const { url } = await apiFetch<{ url: string }>("/api/upload", { method: "POST", body: form });
      const saved = await apiFetch<ProfileDTO>("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({ ...getValues(), image: url }),
      });
      qc.setQueryData(["profile"], saved);
      reset(saved);
      await update();
      toast.success("Profile photo updated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function resendVerification() {
    setResending(true);
    try {
      await apiFetch("/api/auth/verify-email", { method: "POST" });
      toast.success("Verification email sent — check your inbox");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not send the email");
    } finally {
      setResending(false);
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) return toast.error("Geolocation is not supported by your browser");
    navigator.geolocation.getCurrentPosition(
      (pos) => setValue("location", { lat: pos.coords.latitude, lng: pos.coords.longitude }, { shouldDirty: true }),
      () => toast.error("Could not get your location. Click on the map instead."),
      { timeout: 8000 },
    );
  }

  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;
  if (isPending)
    return (
      <>
        <PageHeader title="Profile" />
        <Skeleton className="h-96 w-full max-w-3xl" />
      </>
    );

  const isNgo = data.role === "ngo";

  return (
    <>
      <PageHeader
        title="Profile"
        description="Manage your account details."
        actions={
          <Button variant="outline" onClick={() => signOut({ callbackUrl: "/" })}>
            <LogOut /> Sign out
          </Button>
        }
      />
      <Card className="max-w-3xl">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              aria-label="Change profile photo"
              className="group relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-forest text-lg font-extrabold text-lime"
            >
              {data.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- local upload path, tiny avatar
                <img src={data.image} alt="" className="size-full object-cover" />
              ) : (
                data.name
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()
              )}
              <span className="absolute inset-0 grid place-items-center bg-forest/60 text-white opacity-0 transition-opacity group-hover:opacity-100">
                {uploading ? <Loader2 className="size-4 animate-spin" /> : <Camera className="size-4" />}
              </span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void uploadAvatar(f);
              }}
            />
            <div>
              <CardTitle>{data.email}</CardTitle>
              <p className="text-xs capitalize text-muted-foreground">{data.role} account</p>
            </div>
          </div>
          {data.isVerified ? (
            <Badge>
              <BadgeCheck className="size-3.5" aria-hidden /> Verified
            </Badge>
          ) : (
            <Badge tone="amber">
              <ShieldAlert className="size-3.5" aria-hidden /> {data.verification === "rejected" ? "Verification rejected" : "Not verified"}
            </Badge>
          )}
        </CardHeader>
        <form onSubmit={handleSubmit((v) => save.mutate(v))} noValidate className="space-y-4 px-5 pb-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="name" label="Full name" error={errors.name?.message}>
              <Input id="name" autoComplete="name" {...register("name")} />
            </Field>
            <Field id="organization" label="Organization" error={errors.organization?.message}>
              <Input id="organization" autoComplete="organization" {...register("organization")} />
            </Field>
            <Field id="phone" label="Phone" error={errors.phone?.message}>
              <Input id="phone" type="tel" autoComplete="tel" {...register("phone")} />
            </Field>
            <Field id="address" label="Address" error={errors.address?.message}>
              <Input id="address" autoComplete="street-address" {...register("address")} />
            </Field>
          </div>

          {isNgo && (
            <div className="grid gap-4 sm:grid-cols-3">
              <Field id="registrationNumber" label="Registration number" error={errors.registrationNumber?.message}>
                <Input id="registrationNumber" {...register("registrationNumber")} />
              </Field>
              <Field id="serviceArea" label="Service area" error={errors.serviceArea?.message}>
                <Input id="serviceArea" {...register("serviceArea")} />
              </Field>
              <Field id="servesPeople" label="People served" error={errors.servesPeople?.message}>
                <Input id="servesPeople" type="number" min={0} {...register("servesPeople", { setValueAs: optionalNumber })} />
              </Field>
            </div>
          )}

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-sm font-semibold">{isNgo ? "Delivery location" : "Default pickup location"}</p>
              <Button type="button" variant="outline" size="sm" onClick={useMyLocation}>
                <Crosshair /> Use my location
              </Button>
            </div>
            <MapPicker value={location} onChange={(p) => setValue("location", p, { shouldDirty: true })} />
            <p className="mt-1 text-xs text-muted-foreground">
              {isNgo ? "Shown as the delivery point on request tracking and used to find nearby food." : "Used to show food and NGOs near you."}
            </p>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={!isDirty || save.isPending}>
              {save.isPending && <Loader2 className="animate-spin" />} Save changes
            </Button>
          </div>
        </form>
      </Card>

      <div className="mt-4 max-w-3xl space-y-4">
        {!data.emailVerified && data.hasPassword && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warning/40 bg-warning/10 p-4">
            <p className="flex items-start gap-2 text-sm">
              <MailWarning className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
              <span>
                <strong className="font-semibold">Verify your email.</strong> We sent a confirmation link when you
                registered — check your inbox, or resend it.
              </span>
            </p>
            <Button variant="outline" size="sm" onClick={resendVerification} disabled={resending}>
              {resending && <Loader2 className="animate-spin" />} Resend email
            </Button>
          </div>
        )}

        <PasswordCard hasPassword={data.hasPassword} />
      </div>
    </>
  );
}

function PasswordCard({ hasPassword }: { hasPassword: boolean }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(next.length > 0 && next.length < 8 ? "Password must be at least 8 characters" : null);

  const change = useMutation({
    mutationFn: () =>
      apiFetch("/api/profile/password", {
        method: "POST",
        body: JSON.stringify({ currentPassword: current || undefined, newPassword: next }),
      }),
    onSuccess: () => {
      setCurrent("");
      setNext("");
      setConfirm("");
      setError(null);
      toast.success("Password updated");
    },
    onError: (e) => setError(e.message),
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (next.length < 8) return setError("Password must be at least 8 characters");
    if (next !== confirm) return setError("Passwords don't match");
    change.mutate();
  }

  return (
    <Card className="p-5">
      <h2 className="flex items-center gap-2 font-heading text-base font-bold">
        <KeyRound className="size-4 text-primary" aria-hidden /> {hasPassword ? "Change password" : "Set a password"}
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">
        {hasPassword
          ? "Enter your current password to set a new one."
          : "You signed up with Google or GitHub. Set a password to also log in with email."}
      </p>
      <form onSubmit={submit} className="mt-4 space-y-3" noValidate>
        {hasPassword && (
          <Field id="current-password" label="Current password">
            <Input
              id="current-password"
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </Field>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="new-password" label="New password">
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={next}
              onChange={(e) => {
                setNext(e.target.value);
                setError(e.target.value.length > 0 && e.target.value.length < 8 ? "Password must be at least 8 characters" : null);
              }}
            />
          </Field>
          <Field id="confirm-password" label="Confirm new password">
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </Field>
        </div>
        {error && (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex justify-end">
          <Button type="submit" disabled={change.isPending || !next || !confirm || (hasPassword && !current)}>
            {change.isPending && <Loader2 className="animate-spin" />} Update password
          </Button>
        </div>
      </form>
    </Card>
  );
}

function useWatchLocation(control: ReturnType<typeof useForm<ProfileInput>>["control"]) {
  const loc = useWatch({ control, name: "location" });
  return loc && loc.lat !== undefined && loc.lng !== undefined ? { lat: loc.lat, lng: loc.lng } : undefined;
}
