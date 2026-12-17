import { motion } from 'framer-motion'
import type { AppSettings } from '@/types'
import { Stamp } from '@/components/ui/stamp'

interface HeroProps {
  settings: AppSettings
}

export function Hero({ settings }: HeroProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="relative overflow-hidden border-b border-charcoal/15 py-12"
    >
      <div className="flex flex-col gap-3">
        <Stamp className="self-start">{settings.subtitle}</Stamp>
        <h2 className="font-display text-5xl leading-[0.95] tracking-tight text-burgundy">
          14 дней
          <br />
          <span className="italic text-dusty-rose">до…</span>
        </h2>
        <p className="font-mono text-sm uppercase tracking-widest text-charcoal/60">
          {settings.subtitle}
        </p>
        <p className="mt-2 max-w-md text-base leading-relaxed text-charcoal/80">
          {settings.tagline}
        </p>
      </div>
    </motion.section>
  )
}
