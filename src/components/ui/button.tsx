import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "sketch-radius-sm inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap border-2 text-sm font-extrabold transition-[transform,box-shadow,background-color,color] duration-150 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-ink bg-accent text-accent-foreground shadow-[3px_3px_0_var(--wood-dark)] hover:-translate-x-px hover:-translate-y-px hover:bg-accent/90 hover:shadow-[4px_4px_0_var(--wood-dark)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        destructive:
          "border-ink bg-destructive text-destructive-foreground shadow-[3px_3px_0_var(--wood-dark)] hover:bg-destructive/90 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        outline:
          "border-primary bg-card text-primary shadow-[3px_3px_0_oklch(0.58_0.105_145/0.5)] hover:bg-primary hover:text-primary-foreground active:translate-x-[2px] active:translate-y-[2px] active:shadow-none",
        secondary:
          "border-ink/60 bg-secondary text-secondary-foreground shadow-[2px_2px_0_oklch(0.5_0.115_52/0.4)] hover:bg-secondary/80 active:translate-x-[1px] active:translate-y-[1px] active:shadow-none",
        ghost: "border-transparent text-primary hover:bg-primary/10",
        link: "border-transparent text-accent underline decoration-wavy decoration-2 underline-offset-4 hover:decoration-primary",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 px-3 text-xs",
        lg: "h-12 px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
