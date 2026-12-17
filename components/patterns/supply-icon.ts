import { IconIroning, IconNeedleThread, IconRotate } from '@tabler/icons-react'

import {
  BeltIcon,
  ClipIcon,
  FabricIcon,
  FlowerIcon,
  FringeIcon,
  ItemIcon,
  LayersIcon,
  PresserFootIcon,
  SewingMachineIcon,
  NeedleIcon,
  PencilIcon,
  PinIcon,
  PrinterIcon,
  RibbonIcon,
  RipperIcon,
  RotaryCutterIcon,
  RulerIcon,
  ScissorsIcon,
  SewingButtonIcon,
  SparklesIcon,
  SpoolIcon,
  StitchIcon,
  TapeMeasureIcon,
  ThimbleIcon,
  ThreadIcon,
  WaveIcon,
  ZipIcon,
  type SewingIcon,
} from '@/components/icons/sewing-icons'

/**
 * A picture of the thing itself, from the same icons as the shop's categories (components/shop/category-icons.ts):
 * a spool for thread, a zip for a zip, scissors for scissors. Tabler only where it already draws the real thing
 * (an iron, a threaded needle for the machine). The first that matches wins, so a "zip foot" is a machine part
 * before it's a zip, and an "overlocker" is a machine before it's thread.
 */
const ICONS: [RegExp, SewingIcon][] = [
  [/zip.?foot|walking foot|machine foot|presser foot/, PresserFootIcon],
  [/sewing machine|^machine\b|overlocker|serger/, SewingMachineIcon],
  [/printer/, PrinterIcon],
  [/hand.*needle|needle.*hand/, IconNeedleThread],
  [/needle/, NeedleIcon],
  [/overlock.*thread|thread.*overlock/, ThreadIcon],
  [/thread|spool|bobbin/, SpoolIcon],
  [/clips?\b/, ClipIcon],
  [/\bpins?\b|pin cushion/, PinIcon],
  [/rotary|cutter|cutting mat/, RotaryCutterIcon],
  [/scissors|shears|snips/, ScissorsIcon],
  [/chalk|marking|marker|pencil|tracing/, PencilIcon],
  [/tape.?measure/, TapeMeasureIcon],
  [/ruler|gauge/, RulerIcon],
  [/seam.?ripper|unpick/, RipperIcon],
  [/turner|threader/, IconRotate],
  [/\biron\b|pressing/, IconIroning],
  [/thimble/, ThimbleIcon],
  [/\bzip\b|zipper/, ZipIcon],
  [/button/, SewingButtonIcon],
  [/buckle|belt/, BeltIcon],
  [/interfacing|wadding|batting|lining/, LayersIcon],
  [/lace/, FlowerIcon],
  [/fringe/, FringeIcon],
  [/sequin/, SparklesIcon],
  [/elastic|shirring|cord/, WaveIcon],
  [/ribbon/, RibbonIcon],
  [/binding|bias|tape|piping/, StitchIcon],
  [/fabric|cloth|cotton|linen|canvas/, FabricIcon],
]

/** The picture for something a pattern needs or a tool you own, from what it is. Anything unknown is a thing in a box. */
export const supplyIcon = (supply: { id: string; name: string }): SewingIcon => {
  const words = `${supply.id} ${supply.name}`.toLowerCase()
  return ICONS.find(([re]) => re.test(words))?.[1] ?? ItemIcon
}
