/** Browsers cannot schedule daily reminders while the page is closed, so the web app has none. */
import type { Settings } from './settings';

export const remindersSupported = false;

export async function ensurePermission(): Promise<boolean> {
  return false;
}

export async function syncReminders(_settings: Settings): Promise<void> {}

export function onReminderTap(_open: (url: string) => void): () => void {
  return () => {};
}
