'use client'

import { use } from 'react'
import { notFound } from 'next/navigation'

import { GuideStage } from '@/components/sewing/stage/GuideStage'
import { toiletryBagScenes } from '@/components/sewing/stage/toiletry-bag'
import type { StandardSize } from '@/lib/types'

/** Development only: one step's film on its own, frozen at ?t= seconds if given, to check frames */
export default function StagePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = use(searchParams)
  if (process.env.NODE_ENV !== 'development') notFound()
  const step = Number(q.step ?? 1)
  const scenes = toiletryBagScenes((q.size as StandardSize) ?? 'M', '/garments/toiletry-bag.jpg')
  const scene = scenes[step]
  if (!scene) return <p>No scene {step}</p>
  return (
    <div className="bg-background" style={{ position: 'fixed', inset: 0, zIndex: 2147483647 }}>
      <GuideStage scene={scene} time={q.t !== undefined ? Number(q.t) : undefined} label={`Step ${step}`} />
    </div>
  )
}
