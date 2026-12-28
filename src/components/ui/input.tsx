import * as React from "react";

import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "sketch-radius flex h-11 w-full border-2 border-ink/70 bg-card px-3 py-2 text-base text-foreground shadow-[2px_2px_0_oklch(0.55_0.05_75/0.3)] transition-[border-color,box-shadow] placeholder:italic placeholder:text-muted-foreground/80 focus-visible:border-accent focus-visible:shadow-[3px_3px_0_oklch(0.55_0.17_36/0.28)] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
