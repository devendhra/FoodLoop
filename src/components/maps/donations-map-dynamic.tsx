"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

export const DonationsMap = dynamic(() => import("./donations-map"), {
  ssr: false,
  loading: () => <Skeleton className="h-[480px] w-full" />,
});
