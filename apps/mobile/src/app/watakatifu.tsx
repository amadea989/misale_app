import { router } from 'expo-router';
import { Group, Row, Screen } from '@/components/ui';
import { SAINTS } from '@/lib/content';
import { MONTHS } from '@/lib/sw';

export default function SaintsScreen() {
  const sorted = [...SAINTS].sort((a, b) => a.date.localeCompare(b.date));
  const months = [...new Set(sorted.map((s) => Number(s.date.slice(0, 2))))];
  return (
    <Screen title="Watakatifu" back subtitle={`Historia na sala za watakatifu ${SAINTS.length}`}>
      {months.map((m) => {
        const list = sorted.filter((s) => Number(s.date.slice(0, 2)) === m);
        return (
          <Group key={m} title={MONTHS[m - 1]}>
            {list.map((s, i) => (
              <Row key={s.id} title={s.name} meta={String(Number(s.date.slice(3)))} onPress={() => router.push(`/mtakatifu/${s.celebrationId}`)} last={i === list.length - 1} />
            ))}
          </Group>
        );
      })}
    </Screen>
  );
}
