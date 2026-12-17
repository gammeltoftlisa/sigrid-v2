import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-full border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow] duration-200 ease-(--ease-out-soft) outline-none select-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:transition-transform [&_svg]:duration-200 [&_svg]:ease-(--ease-out-soft) [&_svg:not([class*='size-'])]:size-4 hover:[&_svg[data-icon=inline-end]]:translate-x-0.5 hover:[&_.tabler-icon-plus]:rotate-90 hover:[&_.tabler-icon-trash]:animate-wiggle hover:[&_.tabler-icon-x]:rotate-90 [&_.tabler-icon-loader-2]:animate-spin",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:inset-shadow-film-ink active:inset-shadow-film-ink-press",
        outline:
          "border-input bg-control text-foreground  hover:inset-shadow-film active:inset-shadow-film-press aria-expanded:inset-shadow-film aria-pressed:border-foreground",
        ghost: "text-foreground hover:inset-shadow-film active:inset-shadow-film-press aria-expanded:inset-shadow-film aria-pressed:border-foreground",
        destructive:
          "border-destructive/40 bg-control text-destructive hover:inset-shadow-film active:inset-shadow-film-press focus-visible:outline-destructive",
        link: "h-auto! px-0! text-foreground underline transition-[text-decoration-color,color] decoration-foreground/30 underline-offset-4 hover:decoration-foreground",
      },
      size: {
        default:
          "h-10 gap-2 px-4 pointer-coarse:h-11 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        sm: "h-8 gap-1.5 px-3 text-xs pointer-coarse:h-10 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        lg: "h-11 gap-2 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        icon: "size-10 pointer-coarse:size-11",
        "icon-sm": "size-8 pointer-coarse:size-10",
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
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
