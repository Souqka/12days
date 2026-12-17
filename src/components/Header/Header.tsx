import { Sparkles } from 'lucide-react'
import type { AppSettings } from '@/types'
import { Stamp } from '@/components/ui/stamp'

interface HeaderProps {
  settings: AppSettings
}

export function Header({ settings }: HeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-charcoal/15 pb-5">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-burgundy" />
          <h1 className="font-display text-lg leading-tight text-burgundy">{settings.title}</h1>
        </div>
        <Stamp>{settings.edition}</Stamp>
      </div>
      <div className="flex flex-col items-end gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-widest text-charcoal/50">
          Прогресс
        </span>
        <span className="font-display text-2xl text-burgundy">
          <span data-testid="overall-progress-num">0</span>
          <span className="text-base">/14</span>
        </span>
      </div>
    </header>
  )
}
