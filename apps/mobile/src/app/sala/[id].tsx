import { useLocalSearchParams } from 'expo-router';
import { PrayerText, VerificationNote } from '@/components/PrayerView';
import { Body, Card, Screen } from '@/components/ui';
import { getPrayer } from '@/lib/content';

export default function PrayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const prayer = getPrayer(String(id));
  if (!prayer) {
    return (
      <Screen title="Sala" back>
        <Body>Sala hii haikupatikana.</Body>
      </Screen>
    );
  }
  return (
    <Screen title={prayer.title} back subtitle={prayer.category === 'litany' ? 'Litania' : undefined}>
      <Card>
        <PrayerText prayer={prayer} />
        <VerificationNote prayer={prayer} />
      </Card>
    </Screen>
  );
}
