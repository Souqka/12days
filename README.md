# 14 дней до…

Персональный интерактивный веб-адвент на 14 дней. SPA, опубликованный на GitHub Pages.

## Стек

- React + TypeScript
- Vite
- Tailwind CSS + shadcn/ui
- Framer Motion
- Lucide Icons
- GitHub Pages + GitHub Actions

## Локальная разработка

```bash
npm install
npm run dev
```

Сборка для продакшена:

```bash
npm run build
npm run preview
```

## Структура

- `src/data/calendar.json` — контент всех 14 заданий (источник контента).
- `src/data/settings.json` — настройки проекта: название, дата начала, часовой пояс, время открытия, режим разблокировки, анимации, прогресс.
- `src/features/unlocking/` — механизм последовательной разблокировки и проверка условий Special.
- `src/features/progress/` — хранение прогресса в localStorage.
- `src/components/` — компоненты интерфейса (Header, Hero, CalendarGrid, CalendarCard, CategoryProgress, TaskDialog, Footer).

## Разблокировка

Режим `sequence`. Задания открываются последовательно по дате и времени из `settings.json` (часовой пояс учитывается). Special-бонусы дополнительно требуют выполнения всех заданий своей категории.

## Публикация на GitHub Pages

Workflow `.github/workflows/deploy.yml` собирает проект и публикует `dist/` после push в ветку `main`. В настройках репозитория включите **Settings → Pages → Source: GitHub Actions**.

## Прогресс

Прогресс сохраняется в `localStorage` (привязан к браузеру и устройству). Сброс: в консоли браузера выполнить

```js
localStorage.removeItem('advent-14-days-progress')
```

или использовать команду `reset-advent` (см. `settings.json` → `progress.resetCommand`).
