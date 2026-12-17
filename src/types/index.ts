// ============================================================
// Domain types for the «14 дней до…» advent calendar.
// Content (calendar.json / settings.json) is decoded into these.
// ============================================================

export type CategoryKey =
  | 'intro'
  | 'date'
  | 'travel'
  | 'tasty'
  | 'special'
  | 'finale'

export type TaskType = CategoryKey

export type TaskStatus = 'LOCKED' | 'AVAILABLE' | 'OPENED' | 'COMPLETED'

export type SpecialCategory = 'date' | 'travel' | 'tasty'

export type ContentBlock =
  | { type: 'text'; value: string }
  | { type: 'quote'; value: string; source?: string }
  | { type: 'heading'; value: string }
  | { type: 'image'; src: string; alt?: string; caption?: string; width?: string; align?: 'left' | 'center' | 'right' }
  | { type: 'gallery'; images: { src: string; alt?: string; caption?: string }[] }
  | { type: 'video'; src: string; poster?: string; caption?: string }
  | { type: 'qr'; value: string; caption?: string }
  | { type: 'link'; href: string; label?: string; caption?: string }
  | { type: 'coords'; lat: number; lng: number; label?: string; caption?: string }
  | { type: 'address'; value: string; caption?: string }
  | { type: 'route'; steps: string[]; caption?: string }
  | { type: 'riddle'; question?: string; answer: string; hint?: string }
  | { type: 'checklist'; items: { label: string; done?: boolean }[] }
  | { type: 'ticket'; title: string; meta?: string; body?: string }

export interface CalendarTask {
  id: string
  number: number
  type: TaskType
  category: SpecialCategory | null
  requiredCategory?: SpecialCategory
  title: string
  description?: string
  unlockAt?: string
  requires?: string[]
  content: ContentBlock[]
  /** Visual teaser shown on the grid card (kept hidden while LOCKED). */
  teaser?: { src?: string; alt?: string; label?: string }
}

export interface CalendarData {
  title: string
  subtitle: string
  totalDays: number
  tasks: CalendarTask[]
}

export interface AppSettings {
  title: string
  subtitle: string
  tagline: string
  edition: string
  startDate: string // ISO local date, e.g. 2026-12-14
  timezone: string // IANA name, e.g. Europe/Moscow
  unlockTime: string // local clock time for the day's unlock, e.g. 09:00
  unlockMode: 'sequence'
  opening: {
    firstTaskUnlocked: boolean
    allowMultipleAvailable: boolean
  }
  appearance: {
    grain: boolean
    showTeasersWhenLocked: boolean
  }
  animations: {
    enabled: boolean
    durationMs: number
  }
  progress: {
    storeKey: string
    resetCommand: string
  }
}

export interface ProgressState {
  version: number
  openedTasks: string[]
  completedTasks: string[]
  lastVisitedTask: string | null
}

export type CategoryMeta = {
  key: CategoryKey
  label: string
  icon: string
  color: string
}
