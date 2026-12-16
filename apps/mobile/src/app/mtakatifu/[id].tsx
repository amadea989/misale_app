import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { PrayerText, VerificationNote } from '@/components/PrayerView';
import { Body, Card, H2, Screen, SERIF } from '@/components/ui';
import { getSaint } from '@/lib/content';
import { MONTHS } from '@/lib/sw';
import { useAppTheme } from '@/state/theme';

export default function SaintScreen() {
  const t = useAppTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const saint = getSaint(String(id));
  if (!saint) {
    return (
      <Screen title="Mtakatifu" back>
        <Body>Historia ya mtakatifu huyu bado haijaandikwa.</Body>
      </Screen>
    );
  }
  const [mm, dd] = saint.date.split('-').map(Number);
  const reading = { fontFamily: SERIF, fontSize: t.readingSize, lineHeight: Math.round(t.readingSize * 1.6), color: t.text };
  return (
    <Screen title={saint.name} back subtitle={`${dd} ${MONTHS[mm - 1]}${saint.years ? ` · ${saint.years}` : ''}`}>
      <Card>
        <Text style={reading}>{saint.shortBio}</Text>
        {saint.patronage ? <Body muted style={{ marginTop: 8 }}>Msimamizi wa: {saint.patronage}</Body> : null}
      </Card>
      <Card>
        <H2>Historia</H2>
        <Text style={[reading, { marginTop: 6 }]}>{saint.biography}</Text>
      </Card>
      {saint.prayer ? (
        <Card>
          <H2>{saint.prayer.title}</H2>
          <View style={{ marginTop: 6 }}>
            <PrayerText prayer={{ id: saint.id, category: 'saint', title: saint.prayer.title, body: saint.prayer.body, verification: saint.verification }} />
          </View>
        </Card>
      ) : null}
      <VerificationNote prayer={saint} />
    </Screen>
  );
}
