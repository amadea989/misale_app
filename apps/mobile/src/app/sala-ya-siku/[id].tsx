import { getDay } from '@misale/liturgical-calendar';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';
import { PrayerText, VerificationNote } from '@/components/PrayerView';
import { Body, Button, Card, Placeholder, Screen } from '@/components/ui';
import { angelusTitle, officeForDay } from '@/lib/offices';
import { SEASONS } from '@/lib/sw';
import { useSettings } from '@/state/settings';
import { useToday } from '@/state/today';

/** A daily office (morning, Angelus, evening): its prayers one after another, adapted to today's season. */
export default function OfficeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { settings } = useSettings();
  const { date } = useToday();
  const day = useMemo(() => getDay(date, { diocese: settings.diocese }), [date, settings.diocese]);
  const r = officeForDay(String(id), day);
  if (!r) {
    return (
      <Screen title="Sala" back>
        <Body>Sala hii haikupatikana.</Body>
      </Screen>
    );
  }
  const title = r.office.id === 'malaika-wa-bwana' ? angelusTitle(day.season) : r.office.title;
  return (
    <Screen title={title} back subtitle={SEASONS[day.season]}>
      {r.office.id === 'malaika-wa-bwana' ? (
        <Body muted>Husaliwa saa {settings.angelusTimes.join(', ')}. Unaweza kubadilisha nyakati kwenye Mipangilio.</Body>
      ) : null}
      {r.parts.map((p, i) =>
        p.kind === 'prayer' ? (
          <Card key={`${p.prayer.id}-${i}`}>
            <PrayerText prayer={p.prayer} showTitle />
            <VerificationNote prayer={p.prayer} />
          </Card>
        ) : (
          <Card key={`saint-${i}`}>
            <PrayerText
              prayer={{ id: p.saint.id, category: 'saint', title: `${p.saint.prayer!.title}: ${p.saint.name}`, body: p.saint.prayer!.body, verification: p.saint.verification }}
              showTitle
            />
            <View style={{ marginTop: 8 }}>
              <Button title="Historia ya mtakatifu" secondary onPress={() => router.push(`/mtakatifu/${p.saint.celebrationId}`)} />
            </View>
          </Card>
        ),
      )}
      {r.office.verification === 'placeholder' ? (
        <Placeholder>Mpangilio wa sala hizi ni pendekezo letu. Utathibitishwa na Jimbo au kitabu cha sala cha TEC.</Placeholder>
      ) : null}
    </Screen>
  );
}
