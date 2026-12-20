import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-lg border border-transparent bg-surface-muted px-3 py-2 text-sm transition-colors duration-150 outline-none placeholder:text-muted-foreground/70 focus-visible:border-primary focus-visible:bg-card focus-visible:ring-[3px] focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:bg-nonaktif-bg disabled:text-nonaktif-fg disabled:opacity-100 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
