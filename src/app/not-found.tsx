import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid flex-1 place-items-center p-6 text-center">
      <div>
        <SearchX className="mx-auto size-12 text-primary" aria-hidden />
        <h1 className="mt-4 text-2xl font-extrabold">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">The page you are looking for does not exist or was moved.</p>
        <Button asChild className="mt-6">
          <Link href="/">Back to FoodLoop</Link>
        </Button>
      </div>
    </main>
  );
}
