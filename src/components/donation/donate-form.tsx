"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Crosshair, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Field } from "@/components/ui/field";
import { Stepper } from "@/components/ui/stepper";
import { ImageUploader } from "./image-uploader";
import { MapPicker } from "@/components/maps/map-picker-dynamic";
import { donationFormSchema, type DonationFormInput } from "@/lib/validators/donation";
import { DONATION_CATEGORIES, FOOD_TYPES } from "@/lib/constants";
import { apiFetch } from "@/lib/fetcher";
import { easeOut, slideStep } from "@/lib/motion";
import { cn } from "@/lib/utils";

const STEPS = ["Food info", "Quantity & expiry", "Photos", "Pickup", "Details", "Preview"];

const STEP_FIELDS: FieldPath<DonationFormInput>[][] = [
  ["title", "foodType", "category", "description"],
  ["quantityMeals", "quantityKg", "pickupWindowStart", "pickupWindowEnd", "expiresAt"],
  ["images"],
  ["pickupAddress", "location"],
  [],
  [],
];

const STEP_COPY = [
  { title: "What are you donating?", body: "Give the food a clear name so NGOs know what to expect." },
  { title: "How much, and for how long?", body: "Set the quantity, the pickup window and when the food is no longer safe to eat." },
  { title: "Add photos", body: "Photos help NGOs trust a listing. You can skip this step." },
  { title: "Where can it be collected?", body: "Enter the address and drop a pin so nearby NGOs can find you." },
  { title: "Review and publish", body: "Check everything below. You can go back to change anything." },
  { title: "Ready to publish?", body: "This is the final preview. Nothing is posted until you confirm." },
];

const pad = (n: number) => String(n).padStart(2, "0");
const toLocalInput = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const inHours = (h: number) => toLocalInput(new Date(Date.now() + h * 3_600_000));
const fmt = (v?: string) => (v ? new Date(v).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—");

export function DonateForm() {
  const qc = useQueryClient();
  const [[step, dir], setStep] = useState<[number, number]>([0, 0]);
  const [published, setPublished] = useState<{ id: string; title: string; meals: number } | null>(null);
  const [defaults] = useState(() => ({
    pickupWindowStart: inHours(1),
    pickupWindowEnd: inHours(4),
    expiresAt: inHours(8),
  }));

  const {
    register,
    control,
    setValue,
    trigger,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm<DonationFormInput>({
    resolver: zodResolver(donationFormSchema),
    defaultValues: { images: [], foodType: "Veg", category: "Restaurant", ...defaults },
  });

  const values = useWatch({ control });

  const mutation = useMutation({
    mutationFn: (v: DonationFormInput) =>
      apiFetch<{ id: string }>("/api/donations", {
        method: "POST",
        body: JSON.stringify({
          ...v,
          pickupWindowStart: new Date(v.pickupWindowStart).toISOString(),
          pickupWindowEnd: new Date(v.pickupWindowEnd).toISOString(),
          expiresAt: new Date(v.expiresAt).toISOString(),
        }),
      }),
    onSuccess: (data, v) => {
      toast.success("Donation listed! NGOs nearby can now request it.");
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["donations"] });
      setPublished({ id: data.id, title: v.title, meals: v.quantityMeals });
    },
    onError: (e) => toast.error(e.message),
  });

  const go = (next: number) => setStep(([cur]) => [next, next > cur ? 1 : -1]);

  async function onNext() {
    if (await trigger(STEP_FIELDS[step])) go(step + 1);
  }

  function useMyLocation() {
    if (!navigator.geolocation) return toast.error("Geolocation is not supported by your browser");
    navigator.geolocation.getCurrentPosition(
      (pos) => setValue("location", { lat: pos.coords.latitude, lng: pos.coords.longitude }, { shouldValidate: true }),
      () => toast.error("Could not get your location. Click on the map instead."),
      { timeout: 8000 },
    );
  }

  const onInvalid = (errs: typeof errors) => {
    const idx = STEP_FIELDS.findIndex((fields) => fields.some((f) => errs[f as keyof typeof errs]));
    if (idx >= 0) go(idx);
    toast.error("Please fix the highlighted fields");
  };

  function donateAnother() {
    reset({ images: [], foodType: "Veg", category: "Restaurant", ...defaults });
    setPublished(null);
    setStep([0, 0]);
  }

  const loc = values.location?.lat !== undefined && values.location.lng !== undefined ? { lat: values.location.lat, lng: values.location.lng } : undefined;

  if (published) {
    return (
      <Card className="mx-auto max-w-2xl overflow-hidden p-0 text-center">
        <div className="relative bg-forest px-6 py-12 text-forest-foreground">
          <div aria-hidden className="absolute -right-12 -top-16 size-56 rounded-full bg-lime/15 blur-3xl" />
          <motion.span
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="relative mx-auto grid size-20 place-items-center rounded-full bg-lime text-lime-foreground"
          >
            <CheckCircle2 className="size-10" aria-hidden />
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5, ease: easeOut }}
            className="relative mt-6 font-heading text-3xl font-extrabold"
          >
            Your donation is live
          </motion.h2>
          <p role="status" className="relative mt-2 text-sm text-forest-foreground/80">
            {published.meals} {published.meals === 1 ? "meal" : "meals"} of <strong>{published.title}</strong> can now be requested by verified NGOs
            nearby. You&apos;ll be notified when someone requests it.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 p-6">
          <Button asChild size="lg">
            <Link href="/dashboard">Go to dashboard</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href={`/find-food/${published.id}`}>View listing</Link>
          </Button>
          <Button size="lg" variant="ghost" onClick={donateAnother}>
            Donate more food
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-5 md:p-8">
      <Stepper steps={STEPS} current={step} className="mb-8" />

      <form onSubmit={handleSubmit((v) => mutation.mutate(v), onInvalid)} noValidate>
        <div className="relative overflow-hidden px-1 py-1">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div key={step} custom={dir} variants={slideStep} initial="enter" animate="center" exit="exit" className="space-y-5">
              <div>
                <h2 className="font-heading text-xl font-extrabold">{STEP_COPY[step].title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{STEP_COPY[step].body}</p>
              </div>

              {step === 0 && (
                <>
                  <Field id="title" label="Food title *" error={errors.title?.message}>
                    <Input id="title" placeholder="e.g. Vegetarian lunch, Biryani" aria-invalid={!!errors.title} {...register("title")} />
                  </Field>

                  <fieldset>
                    <legend className="mb-2 text-sm font-semibold">Food type *</legend>
                    <div className="flex flex-wrap gap-2">
                      {FOOD_TYPES.map((t) => (
                        <label
                          key={t}
                          className={cn(
                            "cursor-pointer rounded-full border px-4 py-2 text-sm font-semibold transition-colors focus-within:outline-2 focus-within:outline-ring",
                            values.foodType === t ? "border-forest bg-forest text-forest-foreground" : "hover:border-primary/40 hover:bg-mint",
                          )}
                        >
                          <input type="radio" value={t} className="sr-only" {...register("foodType")} />
                          {t}
                        </label>
                      ))}
                    </div>
                    {errors.foodType && <p role="alert" className="mt-1 text-xs text-danger">{errors.foodType.message}</p>}
                  </fieldset>

                  <Field id="category" label="Donor category *" error={errors.category?.message}>
                    <Select id="category" {...register("category")}>
                      {DONATION_CATEGORIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </Select>
                  </Field>

                  <Field id="description" label="Description" error={errors.description?.message} hint="Ingredients, allergens, packaging (optional)">
                    <Textarea id="description" rows={4} maxLength={500} aria-invalid={!!errors.description} {...register("description")} />
                  </Field>
                </>
              )}

              {step === 1 && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field id="quantityMeals" label="Quantity (meals) *" error={errors.quantityMeals?.message}>
                      <Input id="quantityMeals" type="number" min={1} inputMode="numeric" placeholder="50" aria-invalid={!!errors.quantityMeals} {...register("quantityMeals", { valueAsNumber: true })} />
                    </Field>
                    <Field id="quantityKg" label="Weight (kg)" error={errors.quantityKg?.message} hint="Optional. Estimated from meals if left empty.">
                      <Input
                        id="quantityKg"
                        type="number"
                        min={0}
                        step="0.1"
                        inputMode="decimal"
                        placeholder="25"
                        {...register("quantityKg", { setValueAs: (v: string) => (v === "" || v == null ? undefined : Number(v)) })}
                      />
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Field id="pickupWindowStart" label="Pickup from *" error={errors.pickupWindowStart?.message}>
                      <Input id="pickupWindowStart" type="datetime-local" {...register("pickupWindowStart")} />
                    </Field>
                    <Field id="pickupWindowEnd" label="Pickup until *" error={errors.pickupWindowEnd?.message}>
                      <Input id="pickupWindowEnd" type="datetime-local" {...register("pickupWindowEnd")} />
                    </Field>
                    <Field id="expiresAt" label="Food expires at *" error={errors.expiresAt?.message}>
                      <Input id="expiresAt" type="datetime-local" {...register("expiresAt")} />
                    </Field>
                  </div>
                </>
              )}

              {step === 2 && (
                <div>
                  <ImageUploader value={values.images ?? []} onChange={(urls) => setValue("images", urls, { shouldValidate: true })} />
                  {errors.images && <p role="alert" className="mt-2 text-xs text-danger">{errors.images.message}</p>}
                </div>
              )}

              {step === 3 && (
                <>
                  <Field id="pickupAddress" label="Pickup address *" error={errors.pickupAddress?.message}>
                    <Input id="pickupAddress" autoComplete="street-address" placeholder="Street, area, city" aria-invalid={!!errors.pickupAddress} {...register("pickupAddress")} />
                  </Field>

                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold">Pin location on map *</p>
                      <Button type="button" variant="outline" size="sm" onClick={useMyLocation}>
                        <Crosshair /> Use my location
                      </Button>
                    </div>
                    <MapPicker value={loc} onChange={(p) => setValue("location", p, { shouldValidate: true })} />
                    <p className="mt-2 text-xs text-muted-foreground">
                      {loc ? `Pinned at ${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}. Drag the pin to adjust.` : "Click on the map to drop a pin."}
                    </p>
                    {errors.location && <p role="alert" className="mt-1 text-xs font-medium text-danger">{errors.location.message ?? errors.location.root?.message}</p>}
                  </div>
                </>
              )}

              {(step === 4 || step === 5) && (
                <div>
                  {!!values.images?.length && (
                    <ul className="mb-4 flex gap-2">
                      {values.images.map((url, i) => (
                        <li key={url} className="relative size-16 overflow-hidden rounded-xl border">
                          <Image src={url} alt={`Attached photo ${i + 1}`} fill unoptimized sizes="64px" className="object-cover" />
                        </li>
                      ))}
                    </ul>
                  )}
                  <dl className="divide-y rounded-2xl border bg-muted/40">
                    {[
                      ["Title", values.title],
                      ["Food type", values.foodType],
                      ["Category", values.category],
                      ["Quantity", `${values.quantityMeals ?? "—"} meals${values.quantityKg ? ` · ${values.quantityKg} kg` : ""}`],
                      ["Pickup address", values.pickupAddress],
                      ["Pin", loc ? `${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}` : "Not set"],
                      ["Pickup window", `${fmt(values.pickupWindowStart)} → ${fmt(values.pickupWindowEnd)}`],
                      ["Expires", fmt(values.expiresAt)],
                      ["Description", values.description || "—"],
                    ].map(([k, v]) => (
                      <div key={k} className="grid gap-1 px-4 py-3 text-sm sm:grid-cols-3">
                        <dt className="font-semibold text-muted-foreground">{k}</dt>
                        <dd className="break-words sm:col-span-2">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
              {step === 5 && (
                <p role="status" className="rounded-2xl border border-primary/30 bg-mint p-4 text-sm text-foreground">
                  Preview only. Press <strong>Publish donation</strong> below to make this listing live for NGOs.
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex justify-between gap-3 border-t pt-6">
          <Button type="button" variant="ghost" onClick={() => go(step - 1)} disabled={step === 0 || mutation.isPending}>
            <ArrowLeft /> Back
          </Button>
          {step < 4 ? (
            <Button type="button" onClick={onNext}>
              Next <ArrowRight />
            </Button>
          ) : step === 4 ? (
            <Button type="button" onClick={() => go(5)}>
              Review <ArrowRight />
            </Button>
          ) : (
            <Button type="submit" size="lg" disabled={mutation.isPending}>
              {mutation.isPending ? <Loader2 className="animate-spin" /> : <Send />} Publish donation
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
