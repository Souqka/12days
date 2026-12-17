import type { CategoryKey } from '@/types'
import { CATEGORY_META } from '@/lib/catalog'
import { CategoryIcon } from '@/components/ui/category-icon'
import { ProgressBar } from '@/components/ui/progress-bar'
import { ChevronRight } from 'lucide-react'

interface CategoryProgressProps {
  category: CategoryKey
  completed: number
  total: number
  specialAvailable?: boolean
  specialCompleted?: boolean
  onOpen: () => void
}

export function CategoryProgress({
  category,
  completed,
  total,
  specialAvailable,
  specialCompleted,
  onOpen,
}: CategoryProgressProps) {
  const meta = CATEGORY_META[category]
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex flex-col gap-2.5 rounded-xl border border-charcoal/10 bg-cream p-4 text-left transition-shadow hover:shadow-pop"
      style={{ borderTopColor: meta.color, borderTopWidth: 3 }}
      aria-label={`Открыть категорию ${meta.label}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CategoryIcon category={category} className="h-4 w-4" style={{ color: meta.color }} />
          <span className="font-mono text-xs uppercase tracking-widest" style={{ color: meta.color }}>
            {meta.label}
          </span>
        </div>
        <span className="flex items-center gap-1 font-mono text-xs text-charcoal/60">
          {completed}/{total}
          <ChevronRight className="h-3.5 w-3.5 text-charcoal/40" />
        </span>
      </div>

      <ProgressBar value={pct} color={meta.color} />

      {category === 'special' && (
        <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-charcoal/50">
          <span>{specialCompleted ? 'Все открыто' : specialAvailable ? 'Бонус готов' : 'Бонус закрыт'}</span>
        </div>
      )}
    </button>
  )
}

