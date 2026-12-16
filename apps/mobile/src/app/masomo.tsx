import { getDay } from '@misale/liturgical-calendar';
import { useMemo } from 'react';
import { Body, Card, H2, Placeholder, Screen } from '@/components/ui';
import { daySummary } from '@/lib/today';
import { useSettings } from '@/state/settings';
import { useToday } from '@/state/today';

export default function ReadingsScreen() {
  const { settings } = useSettings();
  const { date } = useToday();
  const s = useMemo(() => daySummary(date, settings.diocese), [date, settings.diocese]);
  const day = getDay(date, { diocese: settings.diocese });
  return (
    <Screen title="Masomo ya Leo" back subtitle={s.title}>
      <Card>
        <H2>{s.dateLabel}</H2>
        <Body muted style={{ marginTop: 4 }}>
          {s.seasonLabel} · {s.cycleLabel}
          {day.psalterWeek ? ` · Zaburi juma la ${day.psalterWeek}` : ''}
        </Body>
      </Card>
      {['Somo la Kwanza', 'Zaburi ya Kuitikizana', 'Somo la Pili', 'Injili'].map((h) => (
        <Card key={h}>
          <H2>{h}</H2>
          <Body muted style={{ marginTop: 6 }}>
            Maandishi yatapatikana hapa.
          </Body>
        </Card>
      ))}
      <Placeholder>
        Masomo ya Misa yanasubiri leseni na faili za Lekshenari rasmi ya Kiswahili kutoka TEC. Programu tayari inajua mzunguko wa leo ({s.cycleLabel}), hivyo masomo yataonekana yenyewe yakishaingizwa.
      </Placeholder>
    </Screen>
  );
}
