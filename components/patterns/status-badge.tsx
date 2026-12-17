import { Badge } from "@/components/ui/badge"

type Status = "success" | "error" | "warning" | "info" | "neutral"

const variantFor = { success: "success", error: "destructive", warning: "warning", info: "info", neutral: "secondary" } as const

/**
 * A tag for system state: saved, finished, needs a look, failed. A Badge in the state's own tone (a 10% film of
 * the colour with its deep text). Status colours are functional only: never use them for decoration.
 */
function StatusBadge({
  status = "neutral",
  ...props
}: Omit<React.ComponentProps<typeof Badge>, "variant"> & { status?: Status }) {
  return <Badge variant={variantFor[status]} data-status={status} {...props} />
}

export { StatusBadge, type Status }
