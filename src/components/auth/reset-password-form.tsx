"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { apiFetch, FetchError } from "@/lib/fetcher";

const schema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters").max(72),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords don't match", path: ["confirm"] });
type Values = z.infer<typeof schema>;

function ResetForm() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  if (!token) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-extrabold text-forest dark:text-white">Invalid reset link</h1>
        <p className="mt-3 text-sm text-muted-foreground">This link is missing its token. Request a new one.</p>
        <Button asChild className="mt-8">
          <Link href="/forgot-password">Request a new link</Link>
        </Button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-mint text-primary">
          <CheckCircle2 className="size-6" aria-hidden />
        </span>
        <h1 className="mt-6 text-2xl font-extrabold text-forest dark:text-white">Password updated</h1>
        <p className="mt-3 text-sm text-muted-foreground">You can now log in with your new password.</p>
        <Button asChild className="mt-8">
          <Link href="/login">Go to log in</Link>
        </Button>
      </div>
    );
  }

  async function onSubmit(v: Values) {
    setServerError(null);
    try {
      await apiFetch("/api/auth/reset-password", { method: "POST", body: JSON.stringify({ token, password: v.password }) });
      setDone(true);
    } catch (e) {
      setServerError(e instanceof FetchError ? e.message : "Something went wrong. Try again.");
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-forest dark:text-white sm:text-4xl">Choose a new password</h1>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-4">
        {serverError && (
          <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">
            {serverError}
          </p>
        )}
        <Field id="password" label="New password" error={errors.password?.message}>
          <Input id="password" type="password" autoComplete="new-password" {...register("password")} />
        </Field>
        <Field id="confirm" label="Confirm password" error={errors.confirm?.message}>
          <Input id="confirm" type="password" autoComplete="new-password" {...register("confirm")} />
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />} Update password
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link href="/login" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
          <ArrowLeft className="size-3.5" aria-hidden /> Back to log in
        </Link>
      </p>
    </div>
  );
}

export function ResetPasswordForm() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" />}>
      <ResetForm />
    </Suspense>
  );
}
