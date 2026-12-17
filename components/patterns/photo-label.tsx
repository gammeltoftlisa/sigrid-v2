import { Badge } from '@/components/ui/badge'

/** A tag over a photo: a condition, "In progress", a photo credit. A white Badge; position it with absolute classes. */
export function PhotoLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <Badge className={className}>{children}</Badge>
}
