"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { HandHeart, Loader2, Building2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "./password-input";
import { OAuthButtons } from "./oauth-buttons";
import { registerSchema, type RegisterInput } from "@/lib/validators/auth";
import type { ApiResponse } from "@/types";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";

const ROLES = [
  { value: "donor", label: "I'm a donor", hint: "Restaurant, event or individual", icon: HandHeart },
  { value: "ngo", label: "I'm an NGO", hint: "Request food for communities", icon: Building2 },
] as const;

export function RegisterForm() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: "donor" },
  });
  const role = useWatch({ control, name: "role" });

  async function onSubmit(values: RegisterInput) {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const json = (await res.json()) as ApiResponse<{ id: string }>;
    if (!json.success) {
      if (res.status === 409) setError("email", { message: json.error ?? "Email already registered" });
      toast.error(json.error ?? "Registration failed");
      return;
    }
    const login = await signIn("credentials", { email: values.email, password: values.password, redirect: false });
    if (login?.error) {
      toast.success("Account created. Please log in.");
      router.replace("/login");
      return;
    }
    toast.success("Welcome to FoodLoop!");
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <motion.div variants={fadeUp} initial="hidden" animate="visible">
      <h1 className="text-3xl font-extrabold text-forest dark:text-white sm:text-4xl">Join FoodLoop</h1>
      <p className="mt-2 text-sm text-muted-foreground">Be part of a community that turns food surplus into meals.</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">I am joining as</legend>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map(({ value, label, hint, icon: Icon }) => (
              <label
                key={value}
                className={cn(
                  "relative cursor-pointer rounded-2xl border p-4 transition-colors focus-within:outline-2 focus-within:outline-ring",
                  role === value ? "border-primary" : "hover:border-primary/40 hover:bg-mint",
                )}
              >
                {role === value && (
                  <motion.span
                    layoutId="role-highlight"
                    aria-hidden
                    className="absolute inset-0 rounded-2xl bg-primary/8 ring-1 ring-primary"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                <input
                  type="radio"
                  name="role"
                  value={value}
                  className="sr-only"
                  checked={role === value}
                  onChange={() => setValue("role", value, { shouldValidate: true })}
                />
                <span className="relative block">
                  <span className="mb-3 grid size-9 place-items-center rounded-xl bg-forest text-lime">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="block text-sm font-bold">{label}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Field id="name" label="Full name" error={errors.name?.message}>
          <Input id="name" autoComplete="name" placeholder="Your name" aria-invalid={!!errors.name} {...register("name")} />
        </Field>
        <Field id="email" label="Email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="Enter your email" aria-invalid={!!errors.email} {...register("email")} />
        </Field>
        <Field id="password" label="Password" error={errors.password?.message} hint="At least 8 characters">
          <PasswordInput id="password" autoComplete="new-password" placeholder="Create a password" aria-invalid={!!errors.password} {...register("password")} />
        </Field>

        <AnimatePresence initial={false}>
          {role === "ngo" && (
            <motion.div
              key="ngo"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-4 overflow-hidden"
            >
              <Field id="organization" label="Organization name" error={errors.organization?.message}>
                <Input id="organization" placeholder="e.g. Hope Foundation" {...register("organization")} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="registrationNumber" label="Registration number">
                  <Input id="registrationNumber" placeholder="TN/2015/0451" {...register("registrationNumber")} />
                </Field>
                <Field id="serviceArea" label="Service area">
                  <Input id="serviceArea" placeholder="Chennai" {...register("serviceArea")} />
                </Field>
              </div>
              <p className="text-xs text-muted-foreground">NGO accounts are reviewed by an admin before verification.</p>
            </motion.div>
          )}
        </AnimatePresence>

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />} {isSubmitting ? "Creating account" : "Create account"}
        </Button>
      </form>

      <OAuthButtons callbackUrl="/dashboard" />

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Login
        </Link>
      </p>
    </motion.div>
  );
}
