import { useState } from 'react'
import { MapPin, ExternalLink, Compass } from 'lucide-react'
import type { ContentBlock } from '@/types'
import { assetUrl, cn } from '@/lib/utils'

/**
 * Renders the per-question content of a task. Content is declared in calendar.json
 * and this component stays format-agnostic — only known block types render.
 *
 * `label` is the category+number heading (e.g. «СВИДАНИЕ 02») used as the
 * placeholder for media blocks until real images are added later.
 */
export function ContentRenderer({ blocks, label }: { blocks: ContentBlock[]; label: string }) {
  return (
    <div className="flex flex-col gap-5">
      {blocks.map((block, i) => (
        <Block key={i} block={block} label={label} />
      ))}
    </div>
  )
}

/** Placeholder shown in place of real images / galleries / videos. */
function MediaPlaceholder({ label }: { label: string }) {
  return (
    <div className="grid aspect-[4/5] w-full place-items-center rounded-lg border-2 border-dashed border-charcoal/15 bg-cream">
      <span className="font-display text-2xl uppercase tracking-widest text-charcoal/40">{label}</span>
    </div>
  )
}

function Block({ block, label }: { block: ContentBlock; label: string }) {
  const key = block.type
  switch (key) {
    case 'text':
      return <p className="text-base leading-relaxed text-charcoal/90">{block.value}</p>
    case 'quote':
      return (
        <blockquote className="border-r-2 border-dusty-rose/50 pr-4 text-right">
          <p className="font-display text-lg font-light italic leading-snug text-charcoal/70">
            «{block.value}»
          </p>
          {block.source && (
            <cite className="mt-1 block font-mono text-[10px] uppercase tracking-widest text-charcoal/50 not-italic">
              — {block.source}
            </cite>
          )}
        </blockquote>
      )
    case 'heading':
      return <h3 className="font-display text-2xl text-burgundy">{block.value}</h3>
    case 'image':
      if (block.src) {
        const align = block.align ?? 'center'
        const justify = align === 'left' ? 'justify-start' : align === 'right' ? 'justify-end' : 'justify-center'
        return (
          <figure className={cn('flex space-y-2', justify)}>
            <img
              src={assetUrl(block.src)}
              alt={block.alt ?? ''}
              loading="lazy"
              className="rounded-lg object-cover"
              style={block.width ? { width: block.width } : { width: '100%' }}
            />
            {block.caption && <figcaption className="font-mono text-xs text-charcoal/60">{block.caption}</figcaption>}
          </figure>
        )
      }
      return <MediaPlaceholder label={label} />
    case 'gallery':
      return (
        <div className="grid grid-cols-2 gap-2">
          {block.images.map((img, i) => (
            <img
              key={i}
              src={assetUrl(img.src)}
              alt={img.alt ?? ''}
              loading="lazy"
              className="rounded-lg object-cover"
            />
          ))}
        </div>
      )
    case 'video':
      if (block.poster) {
        return (
          <figure className="space-y-2">
            <img src={assetUrl(block.poster)} alt={block.caption ?? ''} loading="lazy" className="w-full rounded-lg object-cover" />
            {block.caption && <figcaption className="font-mono text-xs text-charcoal/60">{block.caption}</figcaption>}
          </figure>
        )
      }
      return <MediaPlaceholder label={label} />
    case 'qr':
      return <QrBlock value={block.value} caption={block.caption} />
    case 'link':
      return (
        <div className="flex flex-col gap-1">
          <a
            href={block.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-burgundy underline decoration-1 underline-offset-4"
          >
            {block.label ?? 'Открыть ссылку'} <ExternalLink className="h-3.5 w-3.5" />
          </a>
          {block.caption && <span className="font-mono text-xs text-charcoal/60">{block.caption}</span>}
        </div>
      )
    case 'coords':
      return <CoordinatesBlock lat={block.lat} lng={block.lng} label={block.label} caption={block.caption} />
    case 'address':
      return (
        <div className="flex items-start gap-2 rounded-lg border border-charcoal/10 bg-cream p-3">
          <MapPin className="mt-0.5 h-4 w-4 text-burgundy" />
          <div>
            <p className="text-sm text-charcoal">{block.value}</p>
            {block.caption && <p className="font-mono text-xs text-charcoal/60">{block.caption}</p>}
          </div>
        </div>
      )
    case 'route':
      return (
        <ol className="list-inside list-decimal space-y-1 text-sm text-charcoal/90">
          {block.steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      )
    case 'riddle':
      return <RiddleBlock question={block.question} answer={block.answer} hint={block.hint} />
    case 'checklist':
      return <ChecklistBlock items={block.items} />
    case 'ticket':
      return (
        <div className="overflow-hidden rounded-lg border-2 border-dashed border-burgundy/40 bg-cream p-4">
          <p className="font-display text-xl text-burgundy">{block.title}</p>
          {block.meta && <p className="mt-1 font-mono text-xs text-charcoal/70">{block.meta}</p>}
          {block.body && <p className="mt-2 text-sm text-charcoal/90">{block.body}</p>}
        </div>
      )
    default:
      return null
  }
}

function QrBlock({ value, caption }: { value: string; caption?: string }) {
  const url = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(value)}&size=160x160`
  return (
    <figure className="space-y-2">
      <div className="inline-flex rounded-lg bg-white p-2 shadow-card">
        <img src={url} alt="QR-код" loading="lazy" width={120} height={120} className="h-28 w-28" />
      </div>
      {caption && <figcaption className="font-mono text-xs text-charcoal/60">{caption}</figcaption>}
    </figure>
  )
}

function CoordinatesBlock({ lat, lng, label, caption }: { lat: number; lng: number; label?: string; caption?: string }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-charcoal/10 bg-cream p-3">
      <Compass className="mt-0.5 h-4 w-4 text-burgundy" />
      <div>
        <p className="font-mono text-sm text-charcoal">
          {lat.toFixed(5)}, {lng.toFixed(5)}
        </p>
        {label && <p className="text-sm text-charcoal/90">{label}</p>}
        {caption && <p className="font-mono text-xs text-charcoal/60">{caption}</p>}
      </div>
    </div>
  )
}

function RiddleBlock({ question, answer, hint }: { question?: string; answer: string; hint?: string }) {
  const [revealed, setRevealed] = useState(false)
  return (
    <div className="rounded-lg border border-charcoal/10 bg-cream p-4">
      {question && <p className="text-sm text-charcoal">{question}</p>}
      {hint && <p className="mt-1 font-mono text-xs text-charcoal/60">Подсказка: {hint}</p>}
      <button
        type="button"
        onClick={() => setRevealed((v) => !v)}
        className="mt-3 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-burgundy"
      >
        {revealed ? 'Скрыть' : 'Показать ответ'}
      </button>
      {revealed && <p className="mt-2 text-burgundy">{answer}</p>}
    </div>
  )
}

function ChecklistBlock({ items }: { items: { label: string; done?: boolean }[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item, i) => (
        <li key={i} className="flex items-center gap-2 rounded-lg border border-charcoal/10 bg-cream p-2.5">
          <span className="h-3 w-3 rounded border border-charcoal/40" data-checked={item.done} />
          <span className="text-sm text-charcoal">{item.label}</span>
        </li>
      ))}
    </ul>
  )
}
