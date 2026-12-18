'use client'

import { useState } from 'react'
import { IconCheck, IconPlus, IconSearch, IconTool, IconX } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Panel } from '@/components/patterns/panel'
import { supplyIcon } from '@/components/patterns/supply-icon'
import { allTools } from '@/lib/fabric/supplies'
import { customKitId, kitCatalog, kitName, setInKit, useKit } from '@/lib/kit'
import { useMounted } from '@/hooks/use-mounted'

const catalog = kitCatalog(allTools())

/**
 * Your tools, on You: the tools you own, one per row with its picture and an × to take it off, under a search. Empty until you
 * add something. Adding opens a search over the tools Sigrid knows, and anything it doesn't know can be added by name.
 * A pattern never asks you to buy a tool that's in here.
 */
export function YourTools() {
  const mounted = useMounted()
  const kit = useKit()
  const owned = mounted ? kit : []
  const [adding, setAdding] = useState(false)
  const [find, setFind] = useState('')
  const q = find.trim().toLowerCase()
  const shown = owned.map((id) => ({ id, name: kitName(id, catalog) })).filter((t) => !q || t.name.toLowerCase().includes(q))

  return (
    <div id="your-tools" className="scroll-mt-4">
      <Panel
        glass
        label="Your tools"
        description="What you already have at home. Patterns then only ask you to get what’s missing."
        action={
          owned.length > 0 && (
            <Button variant="outline" onClick={() => setAdding(true)}>
              <IconPlus data-icon="inline-start" />
              Add
            </Button>
          )
        }
      >
        {owned.length > 0 ? (
          <>
            <InputGroup>
              <InputGroupAddon>
                <IconSearch />
              </InputGroupAddon>
              <InputGroupInput type="search" aria-label="Search your tools" placeholder="Search your tools" value={find} onChange={(e) => setFind(e.target.value)} />
            </InputGroup>
            <ul aria-label="Your tools" className="flex flex-col gap-2">
              {shown.map(({ id, name }) => {
                const Icon = supplyIcon({ id, name })
                return (
                  <li key={id} className="panel-row flex items-center gap-3 py-2">
                    <span aria-hidden className="icon-bubble size-8">
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1 text-sm">{name}</span>
                    <Button size="icon-sm" variant="ghost" aria-label={`Take ${name.toLowerCase()} out of your tools`} onClick={() => setInKit(id, false)}>
                      <IconX />
                    </Button>
                  </li>
                )
              })}
              {shown.length === 0 && <li className="py-4 text-sm text-muted-foreground">None of your tools match “{find.trim()}”.</li>}
            </ul>
          </>
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <IconTool />
              </EmptyMedia>
              <EmptyTitle>No tools yet</EmptyTitle>
              <EmptyDescription>Add the tools you have, and no pattern will ask you to buy them.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" onClick={() => setAdding(true)}>
                <IconPlus data-icon="inline-start" />
                Add tools
              </Button>
            </EmptyContent>
          </Empty>
        )}
      </Panel>
      <AddToKitDialog open={adding} onOpenChange={setAdding} owned={owned} />
    </div>
  )
}

/** Search what Sigrid knows and add with +; anything else can be added by its name */
function AddToKitDialog({ open, onOpenChange, owned }: { open: boolean; onOpenChange: (open: boolean) => void; owned: string[] }) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const matches = catalog.filter((t) => !q || t.name.toLowerCase().includes(q))
  const typed = query.trim()
  const known = catalog.some((t) => t.name.toLowerCase() === q) || owned.some((id) => kitName(id, catalog).toLowerCase() === q)
  const rows = [
    ...matches.map((t) => ({ id: t.id, name: t.name })),
    ...(typed && !known ? [{ id: customKitId(typed), name: typed, custom: true }] : []),
  ]

  return (
    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) setQuery('') }}>
      <DialogContent className="flex max-h-[85svh] flex-col gap-4 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add your tools</DialogTitle>
          <DialogDescription>Find a tool you have and add it. If it isn’t here, type its name.</DialogDescription>
        </DialogHeader>
        <InputGroup>
          <InputGroupAddon>
            <IconSearch />
          </InputGroupAddon>
          <InputGroupInput type="search" aria-label="Find a tool" placeholder="Scissors, overlocker…" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
        </InputGroup>
        <ul aria-label="Tools" className="-mx-1 flex min-h-0 flex-col gap-2 overflow-y-auto px-1">
          {rows.map((t) => {
            const has = owned.includes(t.id)
            const Icon = supplyIcon(t)
            return (
              <li key={t.id} className="panel-row flex items-center gap-3 py-2">
                <span aria-hidden className="icon-bubble size-8">
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1 text-sm">{'custom' in t ? <>Add “{t.name}”</> : t.name}</span>
                {has ? (
                  <Button size="icon-sm" variant="outline" aria-label={`Take ${t.name.toLowerCase()} out of your tools`} aria-pressed onClick={() => setInKit(t.id, false)}>
                    <IconCheck />
                  </Button>
                ) : (
                  <Button size="icon-sm" variant="outline" aria-label={`Add ${t.name.toLowerCase()} to your tools`} onClick={() => { setInKit(t.id, true); if ('custom' in t) setQuery('') }}>
                    <IconPlus />
                  </Button>
                )}
              </li>
            )
          })}
          {rows.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">Type the name of a tool to add it.</li>}
        </ul>
        <DialogFooter>
          <Button size="lg" variant="outline" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
