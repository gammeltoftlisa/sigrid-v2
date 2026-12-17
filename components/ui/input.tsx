import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-full px-4 pointer-coarse:h-11 border border-input bg-control text-sm text-foreground  transition-[background-color,border-color,color,box-shadow] duration-200 ease-(--ease-out-soft) outline-none placeholder:text-muted-foreground placeholder:transition-colors focus-visible:placeholder:text-muted-foreground/50 hover:inset-shadow-film focus-visible:border-foreground focus-visible:bg-control focus-visible:ring-4 focus-visible:ring-foreground/8 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/15 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export { Input }
