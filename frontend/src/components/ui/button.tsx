import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-transparent text-sm font-semibold transition-colors duration-150 outline-none select-none focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:border-nonaktif-border disabled:bg-nonaktif-bg disabled:text-nonaktif-fg disabled:opacity-100 disabled:hover:border-nonaktif-border disabled:hover:bg-nonaktif-bg disabled:hover:text-nonaktif-fg aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "h-10 px-4 bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active",
        outline: "h-10 px-4 border-border-strong bg-card text-foreground hover:bg-surface-muted",
        secondary: "h-10 px-4 bg-surface-muted text-foreground hover:bg-border",
        ghost: "h-10 px-4 text-foreground hover:bg-surface-muted",
        destructive:
          "h-10 px-4 border-destructive-border bg-destructive-soft text-destructive hover:bg-destructive-border/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-8 px-3 text-xs",
        lg: "h-11 px-5",
        icon: "size-10",
        "icon-sm": "size-8",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
