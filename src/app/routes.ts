/**
 * App-level routing. This is a SPA published as a static site, so we avoid a
 * router dependency and manage a tiny virtual route: either the calendar or a
 * single open task dialog. The selected task is kept here rather than in a
 * component so the state survives the dialog unmount.
 */
export type Route =
  | { name: 'calendar' }
  | { name: 'task'; taskId: string }

export const HOME: Route = { name: 'calendar' }

export function goToTask(taskId: string): Route {
  return { name: 'task', taskId }
}
