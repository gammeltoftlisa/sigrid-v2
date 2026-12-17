"use client"

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const toggleVariants = cva(
  "group/toggle inline-flex items-center justify-center gap-2 rounded-full border border-transparent text-sm font-normal whitespace-nowrap text-foreground transition-[background-color,border-color,color,box-shadow] duration-200 ease-(--ease-out-soft) outline-none hover:inset-shadow-film active:inset-shadow-film-press focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-pressed:border-foreground aria-pressed:bg-control aria-[current=page]:border-foreground aria-[current=page]:bg-control aria-pressed:hover:inset-shadow-film data-[state=on]:border-foreground data-[state=on]:bg-control [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:transition-[translate,fill] [&_svg]:duration-200 [&_svg]:ease-(--ease-out-soft) hover:[&_svg]:-translate-y-px aria-pressed:[&_.tabler-icon-heart]:fill-current [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-input bg-control ",
      },
      size: {
        default:
          "h-10 min-w-10 px-4 pointer-coarse:h-11 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        sm: "h-8 min-w-8 px-3 text-xs pointer-coarse:h-10 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        tile: "h-18 min-w-20 flex-col gap-1.5 rounded-md px-3 text-xs [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
