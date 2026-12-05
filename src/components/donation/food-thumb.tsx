import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/utils";
import type { FoodType } from "@/types";
import curry from "@/assets/images/food-curry.jpg";
import biryani from "@/assets/images/food-biryani.jpg";
import bread from "@/assets/images/food-bread.jpg";
import grocery from "@/assets/images/food-grocery.jpg";
import produce from "@/assets/images/food-produce.jpg";

/** Stock photos shown only when a donor did not upload a photo of their own. */
const FALLBACKS: Record<FoodType, StaticImageData> = {
  Veg: curry,
  "Non-Veg": biryani,
  Bakery: bread,
  Packaged: grocery,
  Mixed: produce,
};

interface Props {
  src?: string;
  alt: string;
  foodType: FoodType;
  className?: string;
  sizes?: string;
  preload?: boolean;
}

export function FoodThumb({ src, alt, foodType, className, sizes = "(min-width:1024px) 33vw, 100vw", preload }: Props) {
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} preload={preload} unoptimized={src.startsWith("/uploads") || src.startsWith("/api/images/")} className="object-cover" />
      ) : (
        <Image
          src={FALLBACKS[foodType]}
          alt={alt && `Illustrative photo of ${foodType.toLowerCase()} food. ${alt} has no photo yet.`}
          fill
          sizes={sizes}
          preload={preload}
          placeholder="blur"
          className="object-cover"
        />
      )}
    </div>
  );
}
