import { useMemo, useState } from 'react'
import { TaskStatus, CategoryKey, CalendarTask } from '@/types'
import { loadCalendar, loadSettings, BASE_CATEGORIES, CATEGORY_META } from '@/lib/catalog'
import { useProgress } from '@/hooks/useProgress'
import { useTaskStatus } from '@/hooks/useTaskStatus'
import { Header } from '@/components/Header/Header'
import { Hero } from '@/components/Hero/Hero'
import { CategoryProgress } from '@/components/CategoryProgress/CategoryProgress'
import { CategoryPanel } from '@/components/CategoryProgress/CategoryPanel'
import { CalendarGrid } from '@/components/CalendarGrid/CalendarGrid'
import { CategoryIcon } from '@/components/ui/category-icon'
import { TaskDialog } from '@/components/TaskDialog/TaskDialog'
import { Footer } from '@/components/Footer/Footer'
import { Stamp } from '@/components/ui/stamp'
import { ChevronDown } from 'lucide-react'

export default function App() {
  const calendar = useMemo(() => loadCalendar(), [])
  const settings = useMemo(() => loadSettings(), [])
  const { state, openTask, completeTask, uncompleteTask, setLastVisited, completeAll, openAll } = useProgress(settings)

  const [now] = useState(() => new Date())
  const [selectedId, setSelectedId] = useState<string | null>(state.lastVisitedTask)
  const [panelCategory, setPanelCategory] = useState<CategoryKey | null>(null)

  const statuses = useTaskStatus(calendar, settings, state.openedTasks, state.completedTasks, now)

  const selectedTask = useMemo(
    () => calendar.tasks.find((t) => t.id === selectedId) ?? null,
    [calendar, selectedId],
  )

  const done = state.completedTasks.length
  const pct = calendar.totalDays > 0 ? Math.round((done / calendar.totalDays) * 100) : 0

  // Separate the three Special bonuses (days 11–13) from the regular calendar.
  const regularTasks = useMemo(() => calendar.tasks.filter((t) => t.type !== 'special'), [calendar])
  const specialTasks = useMemo(() => calendar.tasks.filter((t) => t.type === 'special'), [calendar])

  const categorySummary = useMemo(() => {
    return BASE_CATEGORIES.map((cat) => {
      // Progress counts only the category's regular days, never its Special.
      const tasks = calendar.tasks.filter((t) => t.type === cat)
      const completed = tasks.filter((t) => state.completedTasks.includes(t.id)).length
      const special = calendar.tasks.find((t) => t.type === 'special' && t.requiredCategory === cat)
      const specialStatus: TaskStatus = special ? (statuses[special.id] ?? 'LOCKED') : 'LOCKED'
      return { cat, completed, total: tasks.length, specialStatus }
    })
  }, [calendar, state.completedTasks, statuses])

  // Days belonging to a category panel. A regular category lists its regular
  // days plus its own Special; 'special' lists all three bonuses.
  const categoryTasks = (cat: CategoryKey): CalendarTask[] => {
    if (cat === 'special') {
      return specialTasks
    }
    return calendar.tasks.filter((t) => t.category === cat || t.requiredCategory === cat)
  }

  const allBaseComplete = categorySummary.every((c) => c.total > 0 && c.completed === c.total)
  const specialsDoneCount = categorySummary.filter((c) => c.specialStatus === 'COMPLETED').length

  const handleOpen = (id: string) => {
    const status = statuses[id]
    if (!status || status === 'LOCKED') return
    openTask(id)
    setSelectedId(id)
  }

  const handleClose = () => {
    setSelectedId(null)
    setLastVisited(state.lastVisitedTask)
  }

  if (!selectedId || !selectedTask) {
    return (
      <div className={settings.appearance.grain ? 'grain' : ''}>
        <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-8">
          <Header settings={settings} />
          <Hero settings={settings} />

          {/* Overall progress */}
          <section className="border-b border-charcoal/15 py-8">
            <div className="flex items-end justify-between">
              <div>
                <Stamp>Общий прогресс</Stamp>
                <p className="mt-3 font-display text-4xl text-burgundy">
                  {done} <span className="text-base text-charcoal/50">/ {calendar.totalDays} выполнено</span>
                </p>
              </div>
              <span className="font-mono text-2xl text-charcoal/50">{pct}%</span>
            </div>
            <div className="mt-4 h-2 rounded-full bg-charcoal/10">
              <div
                className="h-full rounded-full bg-burgundy transition-[width] duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>
          </section>

          {/* Categories */}
          <section className="grid grid-cols-2 gap-3 border-b border-charcoal/15 py-8 sm:grid-cols-4">
            {categorySummary.map(({ cat, completed, total, specialStatus }) => (
              <CategoryProgress
                key={cat}
                category={cat}
                completed={completed}
                total={total}
                specialAvailable={specialStatus === 'AVAILABLE'}
                specialCompleted={specialStatus === 'COMPLETED'}
                onOpen={() => setPanelCategory(cat)}
              />
            ))}
            <CategoryProgress
              category="special"
              completed={specialsDoneCount}
              total={3}
              specialAvailable={allBaseComplete && specialsDoneCount < 3}
              specialCompleted={specialsDoneCount === 3}
              onOpen={() => setPanelCategory('special')}
            />
          </section>

          {/* Grid — regular days */}
          <section className="py-10">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-2xl text-burgundy">Четырнадцать</h2>
              <ChevronDown className="h-4 w-4 text-charcoal/40" />
            </div>
            <CalendarGrid
              tasks={regularTasks}
              statuses={statuses}
              onOpen={handleOpen}
            />
          </section>

          {/* Special bonuses — set apart with their own frame */}
          <section className="border-t border-charcoal/15 pt-8">
            <div className="mb-4 flex items-center gap-2">
              <CategoryIcon category="special" className="h-4 w-4" style={{ color: CATEGORY_META.special.color }} />
              <span className="font-mono text-xs uppercase tracking-widest" style={{ color: CATEGORY_META.special.color }}>
                Бонус
              </span>
            </div>
            <h2 className="font-display text-lg text-charcoal">Особые дни</h2>
            <div
              className="mt-4 rounded-2xl border-2 border-dashed px-0 py-4"
              style={{ borderColor: `${CATEGORY_META.special.color}55`, backgroundColor: `${CATEGORY_META.special.color}0d` }}
            >
              <CalendarGrid
                tasks={specialTasks}
                statuses={statuses}
                onOpen={handleOpen}
                className="-mx-[2px]"
              />
            </div>
          </section>

          {panelCategory && (
            <CategoryPanel
              category={panelCategory}
              tasks={categoryTasks(panelCategory)}
              statuses={statuses}
              onOpenTask={(id) => {
                setPanelCategory(null)
                handleOpen(id)
              }}
              onClose={() => setPanelCategory(null)}
            />
          )}

          <Footer
            settings={settings}
            devMode={false}
            onCompleteAll={() => completeAll(calendar.tasks.map((t) => t.id))}
            onOpenAll={() => openAll(calendar.tasks.map((t) => t.id))}
          />
        </div>
      </div>
    )
  }

  return (
    <div className={settings.appearance.grain ? 'grain' : ''}>
      <TaskDialog
        task={selectedTask}
        status={statuses[selectedTask.id] ?? 'LOCKED'}
        durationMs={settings.animations.durationMs}
        onComplete={() => completeTask(selectedTask.id)}
        onUncomplete={() => uncompleteTask(selectedTask.id)}
        onClose={handleClose}
      />
    </div>
  )
}
