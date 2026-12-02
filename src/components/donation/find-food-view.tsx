"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, LayoutGrid, Loader2, LocateFixed, Map as MapIcon, Search, SearchX, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { DonationCard, DonationCardSkeleton } from "./donation-card";
import { DonationsMap } from "@/components/maps/donations-map-dynamic";
import { PageHeader } from "@/components/layout/page-header";
import { useDonations } from "@/hooks/use-donations";
import { useDebounced } from "@/hooks/use-debounced";
import { useFavorites } from "@/hooks/use-favorites";
import { DONATION_CATEGORIES, FOOD_TYPES } from "@/lib/constants";
import { haversineKm } from "@/lib/format";
import { stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";

type View = "list" | "map";

const EXPIRY_OPTIONS = [
  { label: "Any availability", value: "" },
  { label: "Expiring within 3 hours", value: "3" },
  { label: "Expiring within 6 hours", value: "6" },
  { label: "Expiring within 24 hours", value: "24" },
];

const RADIUS_OPTIONS = ["5", "10", "25", "50"];

export function FindFoodView() {
  const [search, setSearch] = useState("");
  const [foodType, setFoodType] = useState("");
  const [category, setCategory] = useState("");
  const [expiry, setExpiry] = useState("");
  const [radius, setRadius] = useState("25");
  const [view, setView] = useState<View>("list");
  const [page, setPage] = useState(1);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [onlyFavs, setOnlyFavs] = useState(false);
  const { favorites } = useFavorites();
  const q = useDebounced(search);

  const { data, isPending, isError, error, refetch, isFetching } = useDonations({
    q: q || undefined,
    foodType: foodType || undefined,
    category: category || undefined,
    expiringWithinHours: expiry ? Number(expiry) : undefined,
    lat: coords?.lat,
    lng: coords?.lng,
    radiusKm: Number(radius),
    page,
    limit: view === "map" ? 30 : 9,
  });

  const items = useMemo(
    () => (data?.items ?? []).filter((d) => !onlyFavs || favorites.includes(d.id)),
    [data, onlyFavs, favorites],
  );

  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };

  function toggleNear() {
    if (coords) {
      setCoords(null);
      setPage(1);
      return;
    }
    if (!navigator.geolocation) return toast.error("Geolocation is not supported by your browser");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setPage(1);
        setLocating(false);
        toast.success(`Showing food within ${radius} km of you`);
      },
      () => {
        setLocating(false);
        toast.error("Could not get your location. Check browser permissions.");
      },
      { timeout: 8000 },
    );
  }

  const hasFilters = !!(q || foodType || category || expiry || coords || onlyFavs);

  function clearFilters() {
    setSearch("");
    setFoodType("");
    setCategory("");
    setExpiry("");
    setCoords(null);
    setOnlyFavs(false);
    setPage(1);
  }

  const grid = (cols: string) => (
    <motion.div variants={stagger(0.06)} initial="hidden" animate="visible" layout className={cn("grid gap-5", cols)}>
      <AnimatePresence mode="popLayout">
        {items.map((d) => (
          <DonationCard key={d.id} donation={d} distanceKm={coords ? haversineKm(coords, d.location) : undefined} />
        ))}
      </AnimatePresence>
    </motion.div>
  );

  const chip = (active: boolean) =>
    cn(
      "shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors",
      active ? "border-forest bg-forest text-forest-foreground" : "bg-card hover:border-primary/40 hover:bg-mint",
    );

  return (
    <>
      <PageHeader title="Find Food" description="Browse surplus food from donors near you and request what your community needs." />

      <div className="mb-6 space-y-4 rounded-2xl border bg-card p-4 shadow-soft md:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-52 flex-1">
            <label htmlFor="ff-search" className="sr-only">
              Search food or location
            </label>
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input id="ff-search" value={search} onChange={(e) => reset(setSearch)(e.target.value)} placeholder="Search food or location" className="h-12 pl-10" />
          </div>
          <Button type="button" variant={coords ? "default" : "outline"} onClick={toggleNear} disabled={locating} aria-pressed={!!coords} className="h-12">
            {locating ? <Loader2 className="animate-spin" /> : <LocateFixed />} Near me
          </Button>
          {coords && (
            <div className="w-28">
              <Select
                aria-label="Search radius"
                value={radius}
                onChange={(e) => reset(setRadius)(e.target.value)}
                className="h-12"
              >
                {RADIUS_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r} km
                  </option>
                ))}
              </Select>
            </div>
          )}
          <Button type="button" variant={onlyFavs ? "default" : "outline"} onClick={() => setOnlyFavs((v) => !v)} aria-pressed={onlyFavs} className="h-12">
            <Heart /> Favorites
          </Button>
        </div>

        <div role="group" aria-label="Food type" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <button type="button" aria-pressed={!foodType} onClick={() => reset(setFoodType)("")} className={chip(!foodType)}>
            All types
          </button>
          {FOOD_TYPES.map((t) => (
            <button key={t} type="button" aria-pressed={foodType === t} onClick={() => reset(setFoodType)(foodType === t ? "" : t)} className={chip(foodType === t)}>
              {t}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-44">
            <Select aria-label="Donor category" value={category} onChange={(e) => reset(setCategory)(e.target.value)}>
              <option value="">All categories</option>
              {DONATION_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </div>
          <div className="w-56">
            <Select aria-label="Availability" value={expiry} onChange={(e) => reset(setExpiry)(e.target.value)}>
              {EXPIRY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </div>
          {hasFilters && (
            <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
              <X /> Clear filters
            </Button>
          )}
          <div role="group" aria-label="View mode" className="ml-auto flex rounded-xl border bg-muted/60 p-1">
            {(["list", "map"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => {
                  setView(v);
                  setPage(1);
                }}
                className={cn("relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold", view === v ? "text-forest-foreground" : "text-muted-foreground")}
              >
                {view === v && <motion.span layoutId="view-pill" className="absolute inset-0 rounded-lg bg-forest" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                <span className="relative inline-flex items-center gap-1.5">
                  {v === "list" ? <LayoutGrid className="size-4" aria-hidden /> : <MapIcon className="size-4" aria-hidden />}
                  {v === "list" ? "List" : "Map"}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {data && !isError && (
        <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
          <strong className="font-semibold text-foreground">{onlyFavs ? items.length : data.total}</strong>{" "}
          {(onlyFavs ? items.length : data.total) === 1 ? "donation" : "donations"} available
          {coords ? ` within ${radius} km` : ""}
        </p>
      )}

      {isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : isPending ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <DonationCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No food found"
          description={hasFilters ? "Try changing or clearing your filters." : "No donations are available right now. Check back soon."}
          action={hasFilters && <Button variant="outline" onClick={clearFilters}>Clear filters</Button>}
        />
      ) : (
        <div className={cn("transition-opacity", isFetching && "opacity-70")}>
          {view === "list" ? (
            grid("sm:grid-cols-2 xl:grid-cols-3")
          ) : (
            <div className="grid gap-5 lg:grid-cols-5">
              <div className="max-h-[560px] overflow-y-auto pr-1 lg:col-span-2">{grid("grid-cols-1")}</div>
              <div className="lg:col-span-3">
                <DonationsMap donations={items} userLocation={coords ?? undefined} className="h-[360px] w-full rounded-2xl lg:sticky lg:top-24 lg:h-[560px]" />
              </div>
            </div>
          )}

          {data && data.pages > 1 && view === "list" && (
            <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-3">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {data.page} of {data.pages}
              </span>
              <Button variant="outline" size="sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </nav>
          )}
        </div>
      )}
    </>
  );
}
