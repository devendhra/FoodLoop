import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
  {
    variants: {
      tone: {
        green: "bg-primary/10 text-primary",
        amber: "bg-warning/15 text-amber-700 dark:text-warning",
        red: "bg-danger/10 text-danger",
        blue: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
        gray: "bg-foreground/5 text-muted-foreground",
      },
    },
    defaultVariants: { tone: "green" },
  },
);

export function Badge({
  className,
  tone,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}
