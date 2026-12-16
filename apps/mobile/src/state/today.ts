import { todayISO } from '@misale/liturgical-calendar';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Today's civil date in Tanzania (falls back to the device's local date if Intl time zones are missing). */
export function currentDate(now = new Date()): string {
  try {
    return todayISO('Africa/Dar_es_Salaam', now);
  } catch {
    const p = (x: number) => String(x).padStart(2, '0');
    return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
  }
}

/** Today's date, refreshed every minute and when the app comes back to the foreground. */
export function useToday(): { date: string; now: Date } {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = setInterval(tick, 60_000);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && tick());
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, []);
  return { date: currentDate(now), now };
}
