import { Reveal } from "@/components/animations/reveal";
import { SplitLines } from "@/components/animations/split-lines";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  body,
  align = "center",
  id,
}: {
  eyebrow: string;
  title: React.ReactNode;
  body?: string;
  align?: "center" | "left";
  id?: string;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <Reveal>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>
      </Reveal>
      <SplitLines as="h2" id={id} className="mt-3 text-3xl font-extrabold text-forest sm:text-4xl dark:text-white" words>
        {title}
      </SplitLines>
      {body && (
        <Reveal delay={0.15}>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">{body}</p>
        </Reveal>
      )}
    </div>
  );
}
