import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { cn } from "cn"

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbLabels,
  valueText,
  live = false,
  ...props
}: SliderPrimitive.Root.Props & {
  /** Accessible name for each thumb, e.g. ["Lowest price", "Highest price"] */
  thumbLabels?: string[]
  /** How a value is read out, e.g. "0:08 of 0:29" */
  valueText?: (value: number) => string
  /**
   * For a handle that moves by itself, such as a film's: it stands at `--at` (0–1), set on any element around the slider,
   * so it can move with every picture without the slider being drawn again. `value` then only needs to follow now and then
   */
  live?: boolean
}) {
  const _values = Array.isArray(value)
    ? value
    : Array.isArray(defaultValue)
      ? defaultValue
      : [min, max]
  // Half a handle in from each end, as thumbAlignment="edge" places it
  const at = "calc(0.625rem + (100% - 1.25rem) * var(--at, 0))"

  return (
    <SliderPrimitive.Root
      className={cn("data-horizontal:w-full data-vertical:h-full", className)}
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      thumbAlignment="edge"
      {...props}
    >
      <SliderPrimitive.Control className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative grow overflow-hidden rounded-full bg-input select-none data-horizontal:h-0.5 data-horizontal:w-full data-vertical:h-full data-vertical:w-1"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            style={live ? { width: at } : undefined}
            className="bg-primary select-none data-horizontal:h-full data-vertical:w-full"
          />
        </SliderPrimitive.Track>
        {Array.from({ length: _values.length }, (_, index) => (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            style={live ? { insetInlineStart: at } : undefined}
            key={index}
            // A single slider can be named with aria-label on the root; the thumb is what gets focus
            aria-label={thumbLabels?.[index] ?? props["aria-label"]}
            getAriaValueText={valueText && ((_, value) => valueText(value))}
            className="relative block size-5 shrink-0 rounded-full border border-foreground bg-control  transition-[background-color,box-shadow] duration-200 select-none after:absolute after:-inset-3 hover:ring-4 hover:ring-foreground/6 active:ring-6 active:ring-foreground/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50"
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
