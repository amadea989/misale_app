import Constants from 'expo-constants';
import { Text, View } from 'react-native';
import { Body, Card, Chip, Group, H2, Screen, Toggle } from '@/components/ui';
import { DIOCESES } from '@/lib/calendarView';
import { remindersSupported } from '@/lib/notifications';
import { ANGELUS_PRESETS, type TextSize } from '@/lib/settings';
import { useSettings } from '@/state/settings';
import { useAppTheme } from '@/state/theme';

const SIZES: Array<{ key: TextSize; label: string }> = [
  { key: 'small', label: 'A−' },
  { key: 'medium', label: 'A' },
  { key: 'large', label: 'A+' },
];

const TIME_CHOICES = {
  morning: ['05:00', '05:30', '06:00', '06:30', '07:00'],
  evening: ['18:00', '19:00', '20:00', '21:00', '22:00'],
};

export default function SettingsScreen() {
  const t = useAppTheme();
  const { settings, update } = useSettings();
  const r = settings.reminders;
  const angelusKey = settings.angelusTimes.join(',');

  return (
    <Screen title="Mipangilio" big>
      <Card>
        <H2>Jimbo lako</H2>
        <Body muted style={{ marginTop: 2, marginBottom: 10, fontSize: 12 }}>
          Kalenda na maadhimisho ya jimbo hufuata uchaguzi huu.
        </Body>
        <View style={{ gap: 8 }}>
          {DIOCESES.map((d) => (
            <Chip key={d.slug} label={d.name} selected={settings.diocese === d.slug} onPress={() => update((s) => ({ ...s, diocese: d.slug }))} />
          ))}
        </View>
      </Card>

      <Card>
        <H2>Muda wa Malaika wa Bwana</H2>
        <Body muted style={{ marginTop: 2, marginBottom: 10, fontSize: 12 }}>
          Kwa desturi ya Kanisa: 06:00, 12:00 na 18:00. Chagua desturi ya parokia yako.
        </Body>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {ANGELUS_PRESETS.map((p) => (
            <Chip key={p.label} label={p.label} selected={p.times.join(',') === angelusKey} onPress={() => update((s) => ({ ...s, angelusTimes: p.times }))} />
          ))}
        </View>
      </Card>

      <Group title="Vikumbusho">
        {!remindersSupported ? (
          <View style={{ padding: 14 }}>
            <Body muted>Vikumbusho vinafanya kazi kwenye programu ya simu tu, si kwenye kivinjari.</Body>
          </View>
        ) : null}
        <Toggle
          label="Sala ya Asubuhi"
          meta={r.morning.time}
          value={r.morning.enabled}
          disabled={!remindersSupported}
          onChange={(v) => update((s) => ({ ...s, reminders: { ...s.reminders, morning: { ...s.reminders.morning, enabled: v } } }))}
        />
        {r.morning.enabled ? (
          <TimePicker choices={TIME_CHOICES.morning} value={r.morning.time} onPick={(time) => update((s) => ({ ...s, reminders: { ...s.reminders, morning: { ...s.reminders.morning, time } } }))} />
        ) : null}
        <Toggle
          label="Malaika wa Bwana"
          meta={settings.angelusTimes.join(' · ')}
          value={r.angelus.enabled}
          disabled={!remindersSupported}
          onChange={(v) => update((s) => ({ ...s, reminders: { ...s.reminders, angelus: { enabled: v } } }))}
        />
        <Toggle
          label="Sala ya Jioni"
          meta={r.evening.time}
          value={r.evening.enabled}
          disabled={!remindersSupported}
          onChange={(v) => update((s) => ({ ...s, reminders: { ...s.reminders, evening: { ...s.reminders.evening, enabled: v } } }))}
        />
        {r.evening.enabled ? (
          <TimePicker choices={TIME_CHOICES.evening} value={r.evening.time} onPick={(time) => update((s) => ({ ...s, reminders: { ...s.reminders, evening: { ...s.reminders.evening, time } } }))} />
        ) : null}
      </Group>

      <Group>
        <Toggle label="Rangi kufuata kalenda" value={settings.autoColor} onChange={(v) => update((s) => ({ ...s, autoColor: v }))} />
        <View style={{ paddingHorizontal: 14, paddingBottom: 12, paddingTop: 4 }}>
          <Body muted style={{ fontSize: 12 }}>
            {settings.autoColor
              ? 'Rangi ya programu inabadilika kufuatana na kalenda ya liturujia.'
              : 'Imezimwa: programu inatumia rangi ya kawaida.'}
          </Body>
        </View>
      </Group>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <H2>Ukubwa wa maandishi</H2>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {SIZES.map((s) => (
              <Chip key={s.key} label={s.label} selected={settings.textSize === s.key} onPress={() => update((x) => ({ ...x, textSize: s.key }))} />
            ))}
          </View>
        </View>
        <Text style={{ fontFamily: 'Literata_400Regular', fontSize: t.readingSize, lineHeight: t.readingSize * 1.6, color: t.text, marginTop: 10 }}>
          Baba yetu uliye mbinguni, jina lako litukuzwe.
        </Text>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <H2>Lugha</H2>
          <Body>
            Kiswahili <Text style={{ color: t.muted, fontSize: 12 }}>(Kiingereza baadaye)</Text>
          </Body>
        </View>
      </Card>

      <Body muted style={{ textAlign: 'center', fontSize: 12 }}>
        Misale {Constants.expoConfig?.version ?? ''} · toleo la majaribio
      </Body>
    </Screen>
  );
}

function TimePicker({ choices, value, onPick }: { choices: string[]; value: string; onPick: (t: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 14, paddingVertical: 10 }}>
      {choices.map((c) => (
        <Chip key={c} label={c} selected={c === value} onPress={() => onPick(c)} />
      ))}
    </View>
  );
}
