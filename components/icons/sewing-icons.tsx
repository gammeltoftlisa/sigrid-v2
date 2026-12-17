import { createElement, forwardRef, type SVGProps } from 'react'
import {
  CardiganIcon as Cardigan,
  CircleDotIcon as CircleDot,
  ClipIcon as Clip,
  ShoppingBag02Icon as ShoppingBag02,
  PackageIcon as Package,
  PrinterIcon as Printer,
  RulerIcon as Ruler,
  ToolsIcon as Tools,
  Dress02Icon as Dress02,
  Dress05Icon as Dress05,
  DropletIcon as Droplet,
  EyeOffIcon as EyeOff,
  FeatherIcon as Feather,
  FishingHookIcon as FishingHook,
  FlowerIcon as Flower,
  GridIcon as Grid,
  HangerIcon as Hanger,
  HoodieIcon as Hoodie,
  Layers01Icon as Layers01,
  Leaf01Icon as Leaf01,
  Link01Icon as Link01,
  LockIcon as Lock,
  LockOpenIcon as LockOpen,
  LongSleeveShirtIcon as LongSleeveShirt,
  MagnetIcon as Magnet,
  MaterialAndTextureIcon as MaterialAndTexture,
  PencilIcon as Pencil,
  Pin02Icon as Pin02,
  PizzaCutterIcon as PizzaCutter,
  Plant02Icon as Plant02,
  RadioButtonIcon as RadioButton,
  RibbonIcon as Ribbon,
  BeltIcon as Belt,
  RippleIcon as Ripple,
  ScissorIcon as Scissor,
  ShellIcon as Shell,
  Shirt01Icon as Shirt01,
  ShortsPantsIcon as ShortsPants,
  TankTopIcon as TankTop,
  SocksIcon as Socks,
  SparklesIcon as Sparkles,
  SpoolIcon as Spool,
  TapeMeasureIcon as TapeMeasure,
  ThreadIcon as Thread,
  WaveIcon as Wave,
  WaveSquareIcon as WaveSquare,
  JoggerPantsIcon as JoggerPants,
  Leaf02Icon as Leaf02,
} from '@hugeicons/core-free-icons'

/**
 * The icons for what Sigrid sells and teaches: kinds of garment in Explore, the shop's categories and their kinds.
 * Tabler has almost no clothes, so these come from Hugeicons (stroke rounded, MIT), the closest set to Tabler: a
 * 24px grid, round ends and joins, one stroke weight. The few Hugeicons doesn't have (a skirt, jeans, a coat, a
 * button-up shirt, a zip, a needle, a sewing button) are drawn here on the same grid with the same stroke.
 * Every one takes the same props as a Tabler icon, so they work anywhere one does (`data-icon`, `className`).
 */
export type SewingIcon = React.ComponentType<SVGProps<SVGSVGElement> & { 'data-icon'?: string }>

type Node = readonly [string, Record<string, string | number>]

/** Drawn a touch heavier than Hugeicons' own 1.5, to sit beside Tabler's 2 without looking thin */
const STROKE = 1.75

function icon(name: string, nodes: readonly Node[]): SewingIcon {
  const Icon = forwardRef<SVGSVGElement, SVGProps<SVGSVGElement>>(function Icon(props, ref) {
    return createElement(
      'svg',
      {
        ref,
        xmlns: 'http://www.w3.org/2000/svg',
        width: 24,
        height: 24,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: STROKE,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        ...props,
      },
      nodes.map(([tag, attrs], i) => {
        // The set's own colour and weight give way to ours, so every icon draws the same
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { key, stroke, strokeWidth, strokeLinecap, strokeLinejoin, ...rest } = attrs
        return createElement(tag, { key: i, ...rest })
      }),
    )
  })
  Icon.displayName = name
  return Icon as SewingIcon
}

const huge = (name: string, nodes: unknown) => icon(name, nodes as readonly Node[])
const drawn = (name: string, paths: string[]) => icon(name, paths.map((d) => ['path', { d }] as const))

// ── Drawn here, in Hugeicons' style ─────────────────────────────────────────
export const SkirtIcon = drawn('SkirtIcon', [
  'M7.6 3.5h8.8a.6.6 0 0 1 .6.6v2.4H7V4.1a.6.6 0 0 1 .6-.6Z',
  'M7 6.5 4.1 18.4a1 1 0 0 0 .78 1.22c4.7.9 9.54.9 14.24 0a1 1 0 0 0 .78-1.22L17 6.5',
  'M10.3 6.5 9.2 20',
  'M13.7 6.5 14.8 20',
])
export const JeansIcon = drawn('JeansIcon', [
  'M5.6 3h12.8l1.1 17.1a.8.8 0 0 1-.8.9h-4a.8.8 0 0 1-.79-.66L12 10l-1.91 10.34a.8.8 0 0 1-.79.66h-4a.8.8 0 0 1-.8-.9Z',
  'M5.4 6.2h13.2',
  'M5.9 6.2c.3 1.9 1.6 3 3.4 3',
  'M18.1 6.2c-.3 1.9-1.6 3-3.4 3',
  'M12 6.2V10',
])
export const CoatIcon = drawn('CoatIcon', [
  'M9 2.5 5.4 3.9a2 2 0 0 0-1.2 1.5L3 12.5l2.5.5V20.5a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V13l2.5-.5-1.2-7.1a2 2 0 0 0-1.2-1.5L15 2.5',
  'M9 2.5 12 8l3-5.5',
  'M12 8v13.5',
  'M9.5 2.5 7.6 8l2.2 1.2',
  'M14.5 2.5 16.4 8l-2.2 1.2',
  'M7.5 15h2',
  'M14.5 15h2',
])
export const ShirtIcon = drawn('ShirtIcon', [
  'M9 3 5.3 4.4a2 2 0 0 0-1.2 1.4L2.9 13l2.6.5.9-4.3V20.4a.6.6 0 0 0 .6.6h10a.6.6 0 0 0 .6-.6V9.2l.9 4.3 2.6-.5-1.2-7.2a2 2 0 0 0-1.2-1.4L15 3',
  'M9 3h6',
  'M9 3l3 3 3-3',
  'M9 3 8 5.7 10 7l2-1',
  'M15 3l1 2.7L14 7l-2-1',
  'M12 6v15',
  'M12 10h.01',
  'M12 13.5h.01',
  'M12 17h.01',
])
export const ZipIcon = drawn('ZipIcon', [
  'M7.5 2.5v19',
  'M16.5 2.5v19',
  'M10 4h1.5',
  'M12.5 6h1.5',
  'M10 8h1.5',
  'M12.5 10h1.5',
  'M10 21.5v-6.3',
  'M14 21.5v-6.3',
  'M10.4 12.2h3.2a.9.9 0 0 1 .9.9v1.2a.9.9 0 0 1-.9.9h-3.2a.9.9 0 0 1-.9-.9v-1.2a.9.9 0 0 1 .9-.9Z',
  'M12 15.2v3.3',
])
export const NeedleIcon = drawn('NeedleIcon', ['M4 20 16.2 7.8', 'M15.4 5.2a2.6 2.6 0 0 1 3.7 3.7l-2.6 2.6-3.7-3.7Z', 'M16.2 7.8l1.1-1.1'])
export const SewingButtonIcon = drawn('SewingButtonIcon', [
  'M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Z',
  'M12 6.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11Z',
  'M10.5 10.5h.01',
  'M13.5 10.5h.01',
  'M10.5 13.5h.01',
  'M13.5 13.5h.01',
])
/** A sewing machine from the side: bed, pillar, arm, the head with its needle, the handwheel */
export const SewingMachineIcon = drawn('SewingMachineIcon', [
  'M4 16.5h16a1 1 0 0 1 1 1v2H3v-2a1 1 0 0 1 1-1Z',
  'M18 16.5V6.5a2 2 0 0 0-2-2H6.5a2 2 0 0 0-2 2v3h4',
  'M8.5 9.5h5.5a1 1 0 0 1 1 1v6',
  'M6.5 9.5V13',
  'M5.5 13h2',
  'M18 6.5h1.5a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H18',
])
/** A presser foot, for a zip foot or a walking foot: the shank and the foot under it */
export const PresserFootIcon = drawn('PresserFootIcon', [
  'M10 3.5h3v8h-3Z',
  'M8.5 11.5h6.2l3.8 4.6a.8.8 0 0 1-.62 1.3H8.5a1 1 0 0 1-1-1v-3.9a1 1 0 0 1 1-1Z',
  'M11.5 17.4v3',
])
/** Corduroy and ribbing: a piece of cloth with its ribs */
export const RibsIcon = drawn('RibsIcon', ['M5.5 4h13a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z', 'M8.5 4v16', 'M12 4v16', 'M15.5 4v16'])
/** A stitched line: topstitching, tape, binding */
export const StitchIcon = drawn('StitchIcon', ['M3 12h2', 'M8 12h2', 'M14 12h2', 'M19 12h2', 'M3 8.5c3-1.3 6-1.3 9 0s6 1.3 9 0', 'M3 15.5c3 1.3 6 1.3 9 0s6-1.3 9 0'])
/** A seam ripper: handle, shaft, the long prong and the short one with its ball */
export const RipperIcon = drawn('RipperIcon', [
  'M3.3 18.7a1.6 1.6 0 0 1 0-2.3l3.1-3.1a1.6 1.6 0 0 1 2.3 2.3l-3.1 3.1a1.6 1.6 0 0 1-2.3 0Z',
  'M8.7 13.3 15 7',
  'M15 7l2.2-3.8',
  'M15 7l3.2-.9',
  'M19 6.2a1 1 0 1 1 0 .01',
])
/** A thimble */
export const ThimbleIcon = drawn('ThimbleIcon', ['M7 20h10', 'M7.5 20V11a4.5 4.5 0 0 1 9 0v9', 'M10 11h.01', 'M14 11h.01', 'M12 13h.01', 'M10 15h.01', 'M14 15h.01', 'M12 17h.01'])

// ── From Hugeicons ──────────────────────────────────────────────────────────
export const HangerIcon = huge('HangerIcon', Hanger)
export const BagIcon = huge('BagIcon', ShoppingBag02)
/** Anything with no picture of its own: a thing in your sewing box */
export const ItemIcon = huge('ItemIcon', Package)
export const PrinterIcon = huge('PrinterIcon', Printer)
export const RulerIcon = huge('RulerIcon', Ruler)
/** A machine part or attachment: a zip foot, a walking foot */
export const MachinePartIcon = huge('MachinePartIcon', Tools)
export const TeeIcon = huge('TeeIcon', Shirt01)
export const BlouseIcon = huge('BlouseIcon', Dress05)
export const DressIcon = huge('DressIcon', Dress02)
export const TrousersIcon = huge('TrousersIcon', JoggerPants)
export const ShortsIcon = huge('ShortsIcon', ShortsPants)
export const JacketIcon = huge('JacketIcon', Cardigan)
export const JumperIcon = huge('JumperIcon', LongSleeveShirt)
export const TankTopIcon = huge('TankTopIcon', TankTop)
export const HoodieIcon = huge('HoodieIcon', Hoodie)
export const FabricIcon = huge('FabricIcon', MaterialAndTexture)
export const LayersIcon = huge('LayersIcon', Layers01)
export const SpoolIcon = huge('SpoolIcon', Spool)
export const ThreadIcon = huge('ThreadIcon', Thread)
export const ScissorsIcon = huge('ScissorsIcon', Scissor)
export const RotaryCutterIcon = huge('RotaryCutterIcon', PizzaCutter)
export const TapeMeasureIcon = huge('TapeMeasureIcon', TapeMeasure)
export const PencilIcon = huge('PencilIcon', Pencil)
export const PinIcon = huge('PinIcon', Pin02)
export const ClipIcon = huge('ClipIcon', Clip)
export const RibbonIcon = huge('RibbonIcon', Ribbon)
export const BeltIcon = huge('BeltIcon', Belt)
export const ElasticIcon = huge('ElasticIcon', WaveSquare)
export const WaveIcon = huge('WaveIcon', Wave)
export const CottonIcon = huge('CottonIcon', Plant02)
export const LinenIcon = huge('LinenIcon', Leaf01)
export const WoodIcon = huge('WoodIcon', Leaf02)
export const SilkIcon = huge('SilkIcon', Feather)
export const DropletIcon = huge('DropletIcon', Droplet)
export const SparklesIcon = huge('SparklesIcon', Sparkles)
export const FlowerIcon = huge('FlowerIcon', Flower)
export const ShellIcon = huge('ShellIcon', Shell)
export const SnapIcon = huge('SnapIcon', RadioButton)
export const RivetIcon = huge('RivetIcon', CircleDot)
export const HookIcon = huge('HookIcon', FishingHook)
export const RingsIcon = huge('RingsIcon', Link01)
export const LockIcon = huge('LockIcon', Lock)
export const LockOpenIcon = huge('LockOpenIcon', LockOpen)
export const MagnetIcon = huge('MagnetIcon', Magnet)
export const EyeOffIcon = huge('EyeOffIcon', EyeOff)
export const GridIcon = huge('GridIcon', Grid)
export const SocksIcon = huge('SocksIcon', Socks)
export const FringeIcon = huge('FringeIcon', Ripple)
