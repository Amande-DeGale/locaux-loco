import * as React from "react";

import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<"textarea">>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          "sketch-radius flex min-h-[72px] w-full border-2 border-ink/70 bg-card px-3 py-2 text-base text-foreground shadow-[2px_2px_0_oklch(0.55_0.05_75/0.3)] transition-[border-color,box-shadow] placeholder:italic placeholder:text-muted-foreground/80 focus-visible:border-accent focus-visible:shadow-[3px_3px_0_oklch(0.55_0.17_36/0.28)] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export { Textarea };
