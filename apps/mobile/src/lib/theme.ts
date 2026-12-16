import { THEME, type Color } from '@misale/liturgical-calendar';

export interface AppTheme {
  color: Color;
  dark: boolean;
  /** Header background and the text on it. */
  head: string;
  headInk: string;
  /** Translucent chip on the header. */
  pill: string;
  /** Buttons, links, active tab. */
  accent: string;
  onAccent: string;
  /** Light tint of the day's colour for highlighted rows. */
  soft: string;
  /** True vestment colour, for small dots and chips. */
  swatch: string;
  bg: string;
  card: string;
  border: string;
  text: string;
  muted: string;
}

/** The colour used when "colour follows the calendar" is off. */
export const NEUTRAL_COLOR: Color = 'black';

/**
 * Theme for a liturgical colour. Follows the mockup: the header takes the day's colour,
 * except white days, which use an ivory header with a gold accent (white cannot carry text).
 */
export function appTheme(color: Color, dark = false): AppTheme {
  const light = THEME.light[color];
  if (dark) {
    const d = THEME.dark[color];
    return {
      color,
      dark,
      head: d.primary,
      headInk: d.onPrimary,
      pill: 'rgba(0,0,0,0.12)',
      accent: d.primary,
      onAccent: d.onPrimary,
      soft: d.surface,
      swatch: light.swatch,
      bg: '#121212',
      card: '#1E1E1E',
      border: '#2E2E2E',
      text: '#ECECEC',
      muted: '#A8A8A8',
    };
  }
  const white = color === 'white';
  return {
    color,
    dark,
    head: white ? '#F4EFE2' : light.primary,
    headInk: white ? '#2E2512' : light.onPrimary,
    pill: white ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.18)',
    accent: light.primary,
    onAccent: light.onPrimary,
    soft: light.surface,
    swatch: light.swatch,
    bg: '#FAFAF7',
    card: '#FFFFFF',
    border: '#E7E4DC',
    text: '#1F1D1A',
    muted: '#5F5B53',
  };
}
