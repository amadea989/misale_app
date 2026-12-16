import type { LiturgicalDay } from '@misale/liturgical-calendar';
import { getPrayer, ROSARY_SETS, ROSARY_STEPS, type Mystery, type RosarySet } from './content';

export type Bead = 'crucifix' | 'large' | 'small';

export interface RosaryBeadStep {
  /** Index in the whole sequence. */
  index: number;
  prayerId?: string;
  title: string;
  bead?: Bead;
  /** 1-5 inside a decade, undefined in the introduction and conclusion. */
  decade?: number;
  /** Position of this Hail Mary in its group (1-based) and the size of the group. */
  count?: number;
  of?: number;
  mystery?: Mystery;
  intention?: string;
  optional?: boolean;
  /** True for the step that announces a mystery. */
  announce?: boolean;
}

/** Default mysteries for a day: by weekday, or the season's set on Sundays of Advent, Christmas and Lent. */
export function defaultRosarySet(day: Pick<LiturgicalDay, 'weekday' | 'season'>): RosarySet {
  if (day.weekday === 0) {
    const seasonal = ROSARY_SETS.find((s) => s.sundaysIn?.includes(day.season));
    if (seasonal) return seasonal;
  }
  return ROSARY_SETS.find((s) => s.weekdays.includes(day.weekday))!;
}

/** Expand rosary.json's steps into one step per prayer, bead by bead. */
export function rosarySequence(set: RosarySet): RosaryBeadStep[] {
  const out: RosaryBeadStep[] = [];
  const title = (id?: string) => (id ? getPrayer(id)?.title ?? id : '');
  const push = (s: Omit<RosaryBeadStep, 'index'>) => out.push({ index: out.length, ...s });

  for (const step of ROSARY_STEPS) {
    if (step.decadeBlock) {
      for (let d = 1; d <= (step.repeatDecades ?? 5); d++) {
        const mystery = set.mysteries[d - 1];
        for (const item of step.items ?? []) {
          if (item.announceMystery) {
            push({ title: mystery.title, decade: d, mystery, announce: true });
            continue;
          }
          const n = item.repeat ?? 1;
          for (let i = 1; i <= n; i++) {
            push({
              prayerId: item.prayer,
              title: title(item.prayer),
              bead: item.bead,
              decade: d,
              mystery,
              ...(n > 1 ? { count: i, of: n } : {}),
            });
          }
        }
      }
      continue;
    }
    const n = step.repeat ?? 1;
    for (let i = 1; i <= n; i++) {
      push({
        prayerId: step.prayer,
        title: title(step.prayer),
        bead: step.bead,
        intention: step.intention,
        optional: step.optional,
        ...(n > 1 ? { count: i, of: n } : {}),
      });
    }
  }
  return out;
}

/** Number of beads (crucifix + large + small) in a sequence: 1 + 6 + 53 on a standard rosary. */
export function beadCount(seq: RosaryBeadStep[]): number {
  return seq.filter((s) => s.bead).length;
}
