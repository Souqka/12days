import React from 'react'
import {
  Heart,
  Map,
  Utensils,
  Star,
  Sparkles,
  Flag,
  type LucideProps,
} from 'lucide-react'
import type { CategoryKey } from '@/types'

const ICONS: Record<CategoryKey, React.ComponentType<LucideProps>> = {
  intro: Sparkles,
  date: Heart,
  travel: Map,
  tasty: Utensils,
  special: Star,
  finale: Flag,
}

export function CategoryIcon({ category, ...props }: { category: CategoryKey } & LucideProps) {
  const Icon = ICONS[category] ?? Sparkles
  return <Icon {...props} />
}
