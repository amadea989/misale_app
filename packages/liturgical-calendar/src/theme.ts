import palette from '../data/liturgical-colors.json';
import type { Color, LiturgicalDay } from './types.js';

export const THEME = palette;

export interface ThemeTokens {
  color: Color;
  primary: string;
  onPrimary: string;
  surface: string;
  onSurface: string;
}

/** Theme tokens for a liturgical day (or a bare colour), light or dark. */
export function themeFor(dayOrColor: LiturgicalDay | Color, mode: 'light' | 'dark' = 'light'): ThemeTokens {
  const color = typeof dayOrColor === 'string' ? dayOrColor : dayOrColor.color;
  const t = palette[mode][color];
  return { color, primary: t.primary, onPrimary: t.onPrimary, surface: t.surface, onSurface: t.onSurface };
}
