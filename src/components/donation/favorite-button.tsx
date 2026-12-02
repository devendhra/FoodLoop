"use client";

import { Heart } from "lucide-react";
import { useFavorites } from "@/hooks/use-favorites";
import { cn } from "@/lib/utils";

export function FavoriteButton({ id, className }: { id: string; className?: string }) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(id);
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
      onClick={(e) => {
        e.preventDefault();
        toggle(id);
      }}
      className={cn("grid size-8 place-items-center rounded-full bg-card/90 shadow transition-transform active:scale-90", className)}
    >
      <Heart className={cn("size-4", active ? "fill-danger text-danger" : "text-muted-foreground")} />
    </button>
  );
}
