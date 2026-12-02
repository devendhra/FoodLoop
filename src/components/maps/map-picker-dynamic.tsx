"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

export const MapPicker = dynamic(() => import("./map-picker"), {
  ssr: false,
  loading: () => <Skeleton className="h-64 w-full" />,
});
