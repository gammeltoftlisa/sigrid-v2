"use client"

import { useId, useState } from "react"
import { IconStar, IconStarFilled } from "@tabler/icons-react"
import { cn } from "cn"

const STARS = [1, 2, 3, 4, 5]

/**
 * One to five stars, close together. They fill up to the one under the pointer, and stay filled up to the one you
 * press; pressing that one again takes it back. Real radio buttons underneath, so the arrow keys work.
 */
function Rating({
  value,
  onValueChange,
  className,
  "aria-label": label,
  "aria-describedby": describedBy,
}: {
  value: number | null
  onValueChange: (value: number | null) => void
  className?: string
  "aria-label": string
  "aria-describedby"?: string
}) {
  const name = useId()
  const [hover, setHover] = useState<number | null>(null)
  const filled = hover ?? value ?? 0

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-describedby={describedBy}
      data-slot="rating"
      className={cn("-ml-1 flex w-fit", className)}
      onPointerLeave={() => setHover(null)}
    >
      {STARS.map((star) => (
        <label
          key={star}
          className="relative flex h-10 w-9 cursor-pointer items-center justify-center pointer-coarse:size-11"
          // A finger doesn't hover: there the press alone fills them
          onPointerEnter={(e) => e.pointerType === "mouse" && setHover(star)}
        >
          <input
            type="radio"
            name={name}
            className="peer sr-only"
            aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
            checked={value === star}
            onChange={() => onValueChange(star)}
            onClick={() => {
              if (value !== star) return
              // Empty at once, though the pointer is still there
              setHover(null)
              onValueChange(null)
            }}
          />
          <span className="relative flex rounded-full outline-offset-2 outline-ring peer-focus-visible:outline-2 peer-focus-visible:outline-solid">
            <IconStar aria-hidden className="size-8 text-muted-foreground" stroke={1.25} />
            <IconStarFilled
              aria-hidden
              data-filled={star <= filled}
              className="absolute inset-0 size-8 scale-50 opacity-0 transition-[scale,opacity] duration-200 ease-(--ease-out-soft) data-[filled=true]:scale-100 data-[filled=true]:opacity-100"
            />
          </span>
        </label>
      ))}
    </div>
  )
}

/** Stars someone has given, to read: small, close together, filled up to the number */
function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span role="img" aria-label={`${value} of 5 stars`} data-slot="stars" className={cn("flex w-fit gap-0.5", className)}>
      {STARS.map((star) =>
        star <= value ? (
          <IconStarFilled key={star} aria-hidden className="size-4" />
        ) : (
          <IconStar key={star} aria-hidden className="size-4 text-muted-foreground" stroke={1.25} />
        ),
      )}
    </span>
  )
}

export { Rating, Stars }
