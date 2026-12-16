import { getDay } from '@misale/liturgical-calendar';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Group, Row, Screen } from '@/components/ui';
import { LITANIES, OFFICES, PRAYER_GROUPS, PRAYERS, ROSARY_SETS } from '@/lib/content';
import { novenaStatuses } from '@/lib/novenas';
import { angelusTitle, saintOfDay } from '@/lib/offices';
import { defaultRosarySet } from '@/lib/rosary';
import { shortDate, WEEKDAYS } from '@/lib/sw';
import { useSettings } from '@/state/settings';
import { useToday } from '@/state/today';

export default function PrayersScreen() {
  const { settings } = useSettings();
  const { date } = useToday();
  const day = useMemo(() => getDay(date, { diocese: settings.diocese }), [date, settings.diocese]);
  const todaysSet = defaultRosarySet(day);
  const novenas = useMemo(() => novenaStatuses(date, settings.diocese), [date, settings.diocese]);
  const saint = saintOfDay(day);

  const officeMeta = (id: string, fallback?: string) => {
    if (id === 'malaika-wa-bwana') return settings.angelusTimes.join(' · ');
    if (id === 'sala-ya-asubuhi') return settings.reminders.morning.time;
    if (id === 'sala-ya-jioni') return settings.reminders.evening.time;
    return fallback;
  };

  return (
    <Screen title="Sala" subtitle="Sala, rozari, litania na novena" big>
      <Group title="Sala za kila siku">
        {OFFICES.map((o, i) => (
          <Row
            key={o.id}
            title={o.id === 'malaika-wa-bwana' ? angelusTitle(day.season) : o.title}
            meta={officeMeta(o.id, o.defaultTime)}
            onPress={() => router.push(`/sala-ya-siku/${o.id}`)}
            last={i === OFFICES.length - 1}
          />
        ))}
      </Group>

      <Group title="Rozari Takatifu">
        {ROSARY_SETS.map((s, i) => (
          <Row
            key={s.code}
            title={s.title}
            meta={(s.code === todaysSet.code ? 'Leo · ' : '') + s.weekdays.map((d) => WEEKDAYS[d]).join(', ')}
            highlight={s.code === todaysSet.code}
            onPress={() => router.push({ pathname: '/rozari', params: { set: s.code } })}
            last={i === ROSARY_SETS.length - 1}
          />
        ))}
      </Group>

      <Group title="Novena">
        {novenas.map((n, i) => (
          <Row
            key={n.window.novena.id}
            title={n.window.novena.title}
            meta={
              n.kind === 'active'
                ? `Leo: siku ${n.day} kati ya ${n.window.novena.lengthDays}`
                : `${shortDate(n.window.start)} – ${shortDate(n.window.end)}`
            }
            highlight={n.kind === 'active'}
            onPress={() => router.push(`/novena/${n.window.novena.id}`)}
            last={i === novenas.length - 1}
          />
        ))}
      </Group>

      <Group title="Litania">
        {LITANIES.map((p, i) => (
          <Row key={p.id} title={p.title} onPress={() => router.push(`/sala/${p.id}`)} last={i === LITANIES.length - 1} />
        ))}
      </Group>

      {saint ? (
        <Group title="Mtakatifu wa leo">
          <Row title={saint.name} meta="Historia na sala" onPress={() => router.push(`/mtakatifu/${saint.celebrationId}`)} last />
        </Group>
      ) : null}

      {PRAYER_GROUPS.map((g) => {
        const list = PRAYERS.filter((p) => g.categories.includes(p.category));
        if (!list.length) return null;
        return (
          <Group key={g.title} title={g.title}>
            {list.map((p, i) => (
              <Row key={p.id} title={p.title} onPress={() => router.push(`/sala/${p.id}`)} last={i === list.length - 1} />
            ))}
          </Group>
        );
      })}

      <Group title="Watakatifu">
        <Row title="Watakatifu wote kwa tarehe" onPress={() => router.push('/watakatifu')} last />
      </Group>
    </Screen>
  );
}
