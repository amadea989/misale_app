import { getDay } from '@misale/liturgical-calendar';
import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { appTheme, NEUTRAL_COLOR, type AppTheme } from '@/lib/theme';
import { READING_SIZE } from '@/lib/settings';
import { useSettings } from './settings';
import { useToday } from './today';

/** The app theme: today's liturgical colour (or neutral when turned off), light or dark like the phone. */
export function useAppTheme(): AppTheme & { readingSize: number } {
  const { settings } = useSettings();
  const { date } = useToday();
  const scheme = useColorScheme();
  return useMemo(() => {
    const color = settings.autoColor ? getDay(date, { diocese: settings.diocese }).color : NEUTRAL_COLOR;
    return { ...appTheme(color, scheme === 'dark'), readingSize: READING_SIZE[settings.textSize] };
  }, [date, settings.autoColor, settings.diocese, settings.textSize, scheme]);
}
