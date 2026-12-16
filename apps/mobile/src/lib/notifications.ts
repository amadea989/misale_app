/** Local daily reminders on Android and iPhone (Expo Notifications). Web uses notifications.web.ts. */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { remindersFor, type Settings } from './settings';

export const remindersSupported = true;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Ask for permission (once). Returns true when reminders can be shown. */
export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('sala', {
      name: 'Vikumbusho vya sala',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/** Replace every scheduled reminder with the ones the settings ask for. */
export async function syncReminders(settings: Settings): Promise<void> {
  const wanted = remindersFor(settings);
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (wanted.length === 0) return;
  if (!(await ensurePermission())) return;
  for (const r of wanted) {
    await Notifications.scheduleNotificationAsync({
      identifier: r.id,
      content: { title: r.title, body: r.body, data: { url: r.url } },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: r.hour,
        minute: r.minute,
        channelId: 'sala',
      },
    });
  }
}

/** Open the right prayer when a reminder is tapped. */
export function onReminderTap(open: (url: string) => void): () => void {
  const sub = Notifications.addNotificationResponseReceivedListener((res) => {
    const url = res.notification.request.content.data?.url;
    if (typeof url === 'string') open(url);
  });
  return () => sub.remove();
}
