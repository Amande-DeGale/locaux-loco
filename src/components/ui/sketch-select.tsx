import * as React from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

/** Sélecteur natif habillé d'un contour tracé à la main (chevron dessiné par-dessus). */
export const sketchSelectClass =
  "sketch-radius h-11 w-full appearance-none border-2 border-ink/70 bg-card px-3 pr-9 text-base text-foreground shadow-[2px_2px_0_oklch(0.55_0.05_75/0.3)] transition-[border-color,box-shadow] focus-visible:border-accent focus-visible:shadow-[3px_3px_0_oklch(0.55_0.17_36/0.28)] disabled:cursor-not-allowed disabled:opacity-50";

export function SketchSelect({
  className,
  wrapperClassName,
  children,
  ...props
}: React.ComponentProps<"select"> & { wrapperClassName?: string }) {
  return (
    <span className={cn("relative block", wrapperClassName)}>
      <select className={cn(sketchSelectClass, className)} {...props}>
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        strokeWidth={2.4}
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
      />
    </span>
  );
}
