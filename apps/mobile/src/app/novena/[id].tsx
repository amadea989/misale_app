import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Text, View } from 'react-native';
import { PrayerText, VerificationNote } from '@/components/PrayerView';
import { Body, Button, Card, Chip, H2, Placeholder, Screen, SERIF } from '@/components/ui';
import { getNovena, getPrayer } from '@/lib/content';
import { novenaStatuses } from '@/lib/novenas';
import { shortDate } from '@/lib/sw';
import { useSettings } from '@/state/settings';
import { useAppTheme } from '@/state/theme';
import { useToday } from '@/state/today';

export default function NovenaScreen() {
  const t = useAppTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { settings } = useSettings();
  const { date } = useToday();
  const novena = getNovena(String(id));
  const status = useMemo(() => novenaStatuses(date, settings.diocese).find((s) => s.window.novena.id === id), [date, settings.diocese, id]);
  const [day, setDay] = useState(status?.kind === 'active' ? status.day : 1);

  if (!novena || !status) {
    return (
      <Screen title="Novena" back>
        <Body>Novena hii haikupatikana.</Body>
      </Screen>
    );
  }
  const d = novena.days[day - 1];
  const reading = { fontFamily: SERIF, fontSize: t.readingSize, lineHeight: Math.round(t.readingSize * 1.6), color: t.text };
  const when = status.kind === 'active' ? `Leo ni siku ya ${status.day}` : `${shortDate(status.window.start)} – ${shortDate(status.window.end)}`;

  return (
    <Screen title={novena.title} back subtitle={when}>
      <Body muted>{novena.description}</Body>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {novena.days.map((x) => (
          <Chip key={x.day} label={String(x.day)} selected={x.day === day} onPress={() => setDay(x.day)} />
        ))}
      </View>
      <Card>
        <Text style={{ fontSize: 12, fontWeight: '700', color: t.accent, letterSpacing: 0.6 }}>SIKU YA {d.day}</Text>
        <Text style={[reading, { fontWeight: '700', marginTop: 4 }]}>{d.title}</Text>
        <Text style={[reading, { marginTop: 8 }]}>{d.intention}</Text>
      </Card>
      <Card>
        <H2>Sala ya kila siku</H2>
        <Text style={[reading, { marginTop: 6 }]}>{novena.dailyPrayer}</Text>
      </Card>
      {novena.closingPrayers.map((pid) => {
        const p = getPrayer(pid);
        return p ? (
          <Card key={pid}>
            <PrayerText prayer={p} showTitle />
          </Card>
        ) : null;
      })}
      {day < novena.lengthDays ? <Button title={`Siku ya ${day + 1} ›`} secondary onPress={() => setDay(day + 1)} /> : null}
      {novena.note ? <Placeholder>{novena.note}</Placeholder> : null}
      <VerificationNote prayer={novena} />
      <Button title="Sala zote" secondary onPress={() => router.navigate('/sala')} />
    </Screen>
  );
}
