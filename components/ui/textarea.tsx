import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full rounded-md px-4 py-2.5 border border-input bg-control text-sm text-foreground  transition-[background-color,border-color,color,box-shadow] duration-200 ease-(--ease-out-soft) outline-none placeholder:text-muted-foreground placeholder:transition-colors focus-visible:placeholder:text-muted-foreground/50 hover:inset-shadow-film focus-visible:border-foreground focus-visible:bg-control focus-visible:ring-4 focus-visible:ring-foreground/8 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/15",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
