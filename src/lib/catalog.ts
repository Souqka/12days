import type {
  AppSettings,
  CalendarData,
  CalendarTask,
  CategoryMeta,
  CategoryKey,
} from '@/types'

import calendarJSON from '@/data/calendar.json'
import settingsJSON from '@/data/settings.json'

/** Load calendar content from the static JSON so content is decoupled from logic. */
export function loadCalendar(): CalendarData {
  return calendarJSON as CalendarData
}

/** Load app settings. */
export function loadSettings(): AppSettings {
  return settingsJSON as AppSettings
}

export const CATEGORY_ORDER: CategoryKey[] = ['date', 'travel', 'tasty', 'special']

export const CATEGORY_META: Record<CategoryKey, CategoryMeta> = {
  intro: { key: 'intro', label: 'ВСТУПЛЕНИЕ', icon: 'sparkle', color: '#501E2B' },
  date: { key: 'date', label: 'СВИДАНИЕ', icon: 'heart', color: '#B68A79' },
  travel: { key: 'travel', label: 'ПУТЕШЕСТВИЕ', icon: 'map', color: '#69866C' },
  tasty: { key: 'tasty', label: 'ВКУСНОЕ', icon: 'utensils', color: '#B56F70' },
  special: { key: 'special', label: 'БОНУС', icon: 'star', color: '#85739A' },
  finale: { key: 'finale', label: 'ФИНАЛ', icon: 'flag', color: '#501E2B' },
}

/** The three regular categories that have a Special counterpart. */
export const BASE_CATEGORIES: CategoryKey[] = ['date', 'travel', 'tasty']

export function tasksByCategory(tasks: CalendarTask[], category: CategoryKey): CalendarTask[] {
  return tasks.filter((t) => t.category === category)
}

/** Count of regular tasks for a category (a Special pulls from its requiredCategory). */
export function categoryTaskCount(tasks: CalendarTask[], category: CategoryKey): number {
  if (BASE_CATEGORIES.includes(category)) {
    return tasks.filter((t) => t.type === category).length
  }
  return 0
}
