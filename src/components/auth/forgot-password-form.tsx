"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/fetcher";

const schema = z.object({ email: z.email("Enter a valid email") });
type Values = z.infer<typeof schema>;

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  async function onSubmit(v: Values) {
    try {
      await apiFetch("/api/auth/forgot-password", { method: "POST", body: JSON.stringify(v) });
      setSent(true);
    } catch {
      // Always show the same confirmation — the endpoint never reveals whether the email exists.
      setSent(true);
    }
  }

  if (sent) {
    return (
      <div className="text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-mint text-primary">
          <MailCheck className="size-6" aria-hidden />
        </span>
        <h1 className="mt-6 text-2xl font-extrabold text-forest dark:text-white">Check your inbox</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          If an account exists for that email, a password reset link is on its way. It expires in 1 hour.
        </p>
        <Button asChild variant="outline" className="mt-8">
          <Link href="/login">
            <ArrowLeft /> Back to log in
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-forest dark:text-white sm:text-4xl">Reset your password</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Enter the email on your account and we&apos;ll send you a reset link.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-4">
        <Field id="email" label="Email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" {...register("email")} />
        </Field>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />} Send reset link
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Back to log in
        </Link>
      </p>
    </div>
  );
}
