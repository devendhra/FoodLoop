"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "./password-input";
import { OAuthButtons } from "./oauth-buttons";
import { safeCallback } from "./safe-redirect";
import { loginSchema, type LoginInput } from "@/lib/validators/auth";
import { fadeUp } from "@/lib/motion";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = safeCallback(params.get("callbackUrl"));
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginInput) {
    setAuthError(null);
    const res = await signIn("credentials", { ...values, redirect: false });
    if (!res || res.error) {
      setAuthError("Invalid email or password");
      toast.error("Login failed");
      return;
    }
    toast.success("Welcome back!");
    router.replace(callbackUrl);
    router.refresh();
  }

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="visible">
      <h1 className="text-3xl font-extrabold text-forest dark:text-white sm:text-4xl">Welcome back</h1>
      <p className="mt-2 text-sm text-muted-foreground">Log in to donate food or request it for your community.</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
        <AnimatePresence initial={false}>
          {authError && (
            <motion.p
              key="auth-error"
              role="alert"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm font-medium text-danger"
            >
              {authError}
            </motion.p>
          )}
        </AnimatePresence>
        <Field id="email" label="Email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            {...register("email")}
          />
        </Field>
        <Field id="password" label="Password" error={errors.password?.message}>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : undefined}
            {...register("password")}
          />
        </Field>
        <div className="text-right">
          <Link href="/forgot-password" className="text-xs font-semibold text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />} {isSubmitting ? "Logging in" : "Log in"}
        </Button>
      </form>

      <OAuthButtons callbackUrl={callbackUrl} />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Register
        </Link>
      </p>
    </motion.div>
  );
}
