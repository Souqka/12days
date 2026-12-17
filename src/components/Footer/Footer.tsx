import type { AppSettings } from '@/types'
import { Check, Eye } from 'lucide-react'

interface FooterProps {
  settings: AppSettings
  devMode: boolean
  onCompleteAll?: () => void
  onOpenAll?: () => void
}

export function Footer({ settings, devMode, onCompleteAll, onOpenAll }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-charcoal/15 pb-12 pt-8 text-center">
      <p className="font-display text-xl text-burgundy">{settings.title}</p>
      <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-charcoal/50">
        {settings.edition} · {settings.subtitle}
      </p>

      {devMode && onCompleteAll && (
        <button
          type="button"
          onClick={onCompleteAll}
          className="mt-3 inline-flex items-center gap-2 rounded-full border border-charcoal/20 px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-charcoal/70 transition-opacity hover:opacity-100"
        >
          <Check className="h-3.5 w-3.5 text-olive" /> Выполнить все дни
        </button>
      )}

      {devMode && onOpenAll && (
        <button
          type="button"
          onClick={onOpenAll}
          className="mt-3 inline-flex items-center gap-2 rounded-full border border-charcoal/20 px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-charcoal/70 transition-opacity hover:opacity-100"
        >
          <Eye className="h-3.5 w-3.5 text-burgundy" /> Открыть все дни
        </button>
      )}

    </footer>
  )
}
