import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, X, Plus, Trash2, ChevronUp, ChevronDown, Image as ImageIcon, Save, RotateCcw } from 'lucide-react'
import type { CalendarTask, ContentBlock } from '@/types'
import { CATEGORY_META } from '@/lib/catalog'
import type { EditorContent } from '@/features/editor/storage'
import { cn } from '@/lib/utils'

interface EditorDialogProps {
  tasks: CalendarTask[]
  overrides: EditorContent
  onSaveTask: (id: string, content: CalendarTask['content']) => void
  onReset: () => void
  onClose: () => void
}

const BLOCK_TYPE_LABEL: Record<string, string> = {
  text: 'Текст',
  quote: 'Цитата',
  heading: 'Заголовок',
  image: 'Картинка',
}

export function EditorDialog({ tasks, overrides, onSaveTask, onReset, onClose }: EditorDialogProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selectedTask = tasks.find((t) => t.id === selectedId) ?? null
  const savedContent = selectedTask ? overrides.tasks[selectedTask.id] : undefined
  // Start from the saved override if present, else base content.
  const [edited, setEdited] = useState<ContentBlock[] | null>(null)
  const [saveState, setSaveState] = useState<{ id: string; saved: boolean } | null>(null)

  const activeContent =
    edited !== null && selectedTask
      ? edited
      : selectedTask
        ? (savedContent ?? selectedTask.content)
        : []

  const pick = (task: CalendarTask) => {
    setSelectedId(task.id)
    setEdited(null)
    setSaveState(null)
  }

  const setBlocks = (next: ContentBlock[]) => {
    setEdited(next)
    setSaveState(null)
  }

  const save = () => {
    if (!selectedTask) return
    onSaveTask(selectedTask.id, activeContent)
    setSaveState({ id: selectedTask.id, saved: true })
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[70] flex flex-col bg-cream/95 backdrop-blur-sm"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        role="dialog"
        aria-modal="true"
        aria-label="Редактор содержания"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-charcoal/15 px-4 py-3">
          <button
            type="button"
            onClick={() => (selectedId ? setSelectedId(null) : onClose())}
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-charcoal/70"
          >
            <ArrowLeft className="h-4 w-4" /> {selectedId ? 'Назад' : 'Календарь'}
          </button>
          <button type="button" onClick={onClose} aria-label="Закрыть" className="p-1">
            <X className="h-5 w-5 text-charcoal/70" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-32 pt-6 sm:px-8">
          <div className="mx-auto max-w-3xl">
            {!selectedTask ? (
              <>
                <h2 className="font-display text-3xl leading-tight text-burgundy">Редактор содержания</h2>
                <p className="mt-2 text-sm text-charcoal/60">
                  Выбери карточку, чтобы изменить её текст и картинки. Правки сохраняются в браузере.
                </p>

                <ul className="mt-6 flex flex-col gap-2">
                  {tasks.map((task) => {
                    const meta = task.category ? CATEGORY_META[task.category] : CATEGORY_META[task.type]
                    const hasEdit = !!overrides.tasks[task.id]
                    return (
                      <li key={task.id}>
                        <button
                          type="button"
                          onClick={() => pick(task)}
                          className="flex w-full items-center gap-3 rounded-xl border border-charcoal/10 bg-cream p-3 text-left transition-shadow hover:shadow-pop"
                          style={{ borderLeftColor: meta.color, borderLeftWidth: 3 }}
                        >
                          <span
                            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg font-display text-lg"
                            style={{ backgroundColor: `${meta.color}22`, color: meta.color }}
                          >
                            {String(task.number).padStart(2, '0')}
                          </span>
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate font-display text-base leading-snug text-charcoal">{task.title}</span>
                            <span className="mt-0.5 font-mono text-[10px] uppercase tracking-widest" style={{ color: meta.color }}>
                              {meta.label} {String(task.number).padStart(2, '0')}
                            </span>
                          </span>
                          {hasEdit && (
                            <span className="shrink-0 rounded-full bg-olive/15 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-olive">
                              изменено
                            </span>
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>

                <button
                  type="button"
                  onClick={onReset}
                  className="mt-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-charcoal/60 hover:text-charcoal"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Сбросить все правки к исходным
                </button>
              </>
            ) : (
              <>
                <div className="mb-1 mt-3 flex items-center gap-2">
                  <span className="font-mono text-xs uppercase tracking-widest" style={{ color: CATEGORY_META[selectedTask.category ?? selectedTask.type].color }}>
                    {CATEGORY_META[selectedTask.category ?? selectedTask.type].label} {String(selectedTask.number).padStart(2, '0')}
                  </span>
                </div>
                <h2 className="font-display text-2xl leading-tight text-burgundy">{selectedTask.title}</h2>
                <p className="mt-1 font-mono text-xs uppercase tracking-widest text-charcoal/50">{selectedTask.description}</p>

                <div className="mt-8 flex flex-col gap-4">
                  {activeContent.map((block, i) => (
                    <BlockEditor
                      key={i}
                      block={block}
                      onChange={(next) => {
                        const nextBlocks = [...activeContent]
                        nextBlocks[i] = next
                        setBlocks(nextBlocks)
                      }}
                      onRemove={() => setBlocks(activeContent.filter((_, idx) => idx !== i))}
                      onMoveUp={() => {
                        if (i === 0) return
                        const nextBlocks = [...activeContent]
                        ;[nextBlocks[i - 1], nextBlocks[i]] = [nextBlocks[i], nextBlocks[i - 1]]
                        setBlocks(nextBlocks)
                      }}
                      onMoveDown={() => {
                        if (i === activeContent.length - 1) return
                        const nextBlocks = [...activeContent]
                        ;[nextBlocks[i + 1], nextBlocks[i]] = [nextBlocks[i], nextBlocks[i + 1]]
                        setBlocks(nextBlocks)
                      }}
                    />
                  ))}

                  <button
                    type="button"
                    onClick={() => setBlocks([...activeContent, { type: 'text', value: '' }])}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-dashed border-charcoal/25 px-4 py-3 font-mono text-xs uppercase tracking-widest text-charcoal/60 hover:text-charcoal"
                  >
                    <Plus className="h-4 w-4" /> Добавить блок
                  </button>
                </div>

                <div className="mt-8 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={save}
                    className="inline-flex items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-cream transition-opacity hover:opacity-90"
                  >
                    <Save className="h-4 w-4" /> Сохранить
                  </button>
                  {saveState?.saved && saveState.id === selectedTask.id && (
                    <span className="font-mono text-xs text-olive">Сохранено ✓</span>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

function BlockEditor({
  block,
  onChange,
  onRemove,
  onMoveUp,
  onMoveDown,
}: {
  block: ContentBlock
  onChange: (b: ContentBlock) => void
  onRemove: () => void
  onMoveUp: () => void
  onMoveDown: () => void
}) {
  return (
    <div className="rounded-xl border border-charcoal/10 bg-cream p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-widest text-charcoal/50">
          {BLOCK_TYPE_LABEL[block.type] ?? block.type}
        </span>
        <div className="flex items-center gap-1">
          <button type="button" onClick={onMoveUp} aria-label="Вверх" className="p-1 text-charcoal/50 hover:text-charcoal">
            <ChevronUp className="h-4 w-4" />
          </button>
          <button type="button" onClick={onMoveDown} aria-label="Вниз" className="p-1 text-charcoal/50 hover:text-charcoal">
            <ChevronDown className="h-4 w-4" />
          </button>
          <button type="button" onClick={onRemove} aria-label="Удалить" className="p-1 text-charcoal/50 hover:text-red-600">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      <BlockFields block={block} onChange={onChange} />
    </div>
  )
}

function BlockFields({ block, onChange }: { block: ContentBlock; onChange: (b: ContentBlock) => void }) {
  switch (block.type) {
    case 'text':
      return (
        <textarea
          value={block.value}
          onChange={(e) => onChange({ ...block, value: e.target.value })}
          rows={3}
          className="w-full rounded-lg border border-charcoal/15 bg-white/60 p-2.5 text-sm text-charcoal focus:border-burgundy focus:outline-none"
        />
      )
    case 'quote':
      return (
        <div className="flex flex-col gap-2">
          <textarea
            value={block.value}
            onChange={(e) => onChange({ ...block, value: e.target.value })}
            rows={2}
            className="w-full rounded-lg border border-charcoal/15 bg-white/60 p-2.5 text-sm text-charcoal focus:border-burgundy focus:outline-none"
          />
          <input
            value={block.source ?? ''}
            onChange={(e) => onChange({ ...block, source: e.target.value })}
            placeholder="Источник (автор)"
            className="w-full rounded-lg border border-charcoal/15 bg-white/60 p-2.5 text-sm text-charcoal focus:border-burgundy focus:outline-none"
          />
        </div>
      )
    case 'heading':
      return (
        <input
          value={block.value}
          onChange={(e) => onChange({ ...block, value: e.target.value })}
          className="w-full rounded-lg border border-charcoal/15 bg-white/60 p-2.5 text-sm text-charcoal focus:border-burgundy focus:outline-none"
        />
      )
    case 'image':
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 shrink-0 text-burgundy" />
            <input
              value={block.src}
              onChange={(e) => onChange({ ...block, src: e.target.value })}
              placeholder="Путь к картинке, например /images/date/date-01.svg"
              className="w-full rounded-lg border border-charcoal/15 bg-white/60 p-2.5 text-sm text-charcoal focus:border-burgundy focus:outline-none"
            />
          </div>
          <input
            value={block.caption ?? ''}
            onChange={(e) => onChange({ ...block, caption: e.target.value })}
            placeholder="Подпись"
            className="w-full rounded-lg border border-charcoal/15 bg-white/60 p-2.5 text-sm text-charcoal focus:border-burgundy focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[10px] uppercase tracking-widest text-charcoal/60">Размещение:</span>
            {(['left', 'center', 'right'] as const).map((align) => (
              <button
                key={align}
                type="button"
                onClick={() => onChange({ ...block, align })}
                className={cn(
                  'rounded-full border px-2 py-1 font-mono text-[10px] uppercase tracking-widest',
                  (block.align ?? 'center') === align
                    ? 'border-burgundy bg-burgundy/10 text-burgundy'
                    : 'border-charcoal/20 text-charcoal/60',
                )}
              >
                {align}
              </button>
            ))}
          </div>
        </div>
      )
    default:
      return <p className="text-sm text-charcoal/50">Просмотр: {block.type} (не редактируется)</p>
  }
}