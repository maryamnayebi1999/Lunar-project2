import {
  CheckSquare,
  Calendar,
  Timer,
  BarChart3,
  BookOpen,
  StickyNote,
  Sprout,
  Compass,
  Droplets,
  Flower2,
  Pill,
  Sun,
  TrendingUp,
  Cake,
  Wind,
  Library,
  Sparkles,
  Wallet,
  ShoppingBag,
  Stethoscope,
  Microscope,
  Plane,
  Languages,
  Cpu,
  Syringe,
  Crown,
  Moon,
  Headphones,
  Trophy,
  Settings,
  Home,
} from 'lucide-react'

const SECTION_ICON_MAP: Record<string, any> = {
  tasks: CheckSquare,
  calendar: Calendar,
  focus: Timer,
  report: BarChart3,
  journal: BookOpen,
  notes: StickyNote,
  habits: Sprout,
  goals: Compass,
  health: Droplets,
  cycle: Flower2,
  meds: Pill,
  today: Sun,
  insights: TrendingUp,
  events: Cake,
  breathe: Wind,
  library: Library,
  beauty: Sparkles,
  finance: Wallet,
  lists: ShoppingBag,
  medical: Stethoscope,
  research: Microscope,
  migration: Plane,
  languages: Languages,
  tech: Cpu,
  aesthetic: Syringe,
  profile: Crown,
  moon: Moon,
  player: Headphones,
  game: Trophy,
  settings: Settings,
  // Zone IDs
  plan: Calendar,
  life: Sprout,
  well: Droplets,
  sky: Sun,
  desk: Library,
  academy: Microscope,
  vanity: Sparkles,
}

export function SectionIcon({
  id,
  size = 18,
  color,
  className = '',
}: {
  id: string
  size?: number
  color?: string
  className?: string
}) {
  const Icon = SECTION_ICON_MAP[id] || Home
  return <Icon size={size} strokeWidth={1.9} color={color} className={className} aria-hidden="true" />
}
