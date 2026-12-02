"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

export const TrackingMap = dynamic(() => import("./tracking-map"), {
  ssr: false,
  loading: () => <Skeleton className="h-72 w-full" />,
});
