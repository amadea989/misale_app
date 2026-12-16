import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Body, Button, Card, ColorDot, H2, Overline, Placeholder, Screen, SERIF_BOLD } from '@/components/ui';
import { angelusTitle } from '@/lib/offices';
import { dioceseInfo } from '@/lib/calendarView';
import { getOffice } from '@/lib/content';
import { nextAngelus } from '@/lib/settings';
import { daySummary } from '@/lib/today';
import { useSettings } from '@/state/settings';
import { useAppTheme } from '@/state/theme';
import { useToday } from '@/state/today';

export default function TodayScreen() {
  const t = useAppTheme();
  const { settings } = useSettings();
  const { date, now } = useToday();
  const s = useMemo(() => daySummary(date, settings.diocese), [date, settings.diocese]);
  const next = nextAngelus(settings.angelusTimes, { hour: now.getHours(), minute: now.getMinutes() });
  const morning = settings.reminders.morning.time || getOffice('sala-ya-asubuhi')?.defaultTime;
  const evening = settings.reminders.evening.time || getOffice('sala-ya-jioni')?.defaultTime;

  return (
    <Screen
      title={s.title}
      big
      header={
        <View style={{ gap: 10, marginTop: 8 }}>
          <Text style={{ color: t.headInk, fontSize: 13 }}>
            {s.seasonLabel} · {s.rankLabel}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.pill, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12 }}>
              <ColorDot color={t.swatch} />
              <Text style={{ color: t.headInk, fontSize: 12, fontWeight: '600' }}>Rangi ya liturujia: {s.colorLabel}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Badilisha jimbo"
              onPress={() => router.push('/mipangilio')}
              style={{ backgroundColor: t.pill, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12 }}
            >
              <Text style={{ color: t.headInk, fontSize: 12, fontWeight: '600' }}>{dioceseInfo(settings.diocese).short}</Text>
            </Pressable>
          </View>
        </View>
      }
      subtitle={s.dateLabel}
    >
      {s.unconfirmed ? <Placeholder>Adhimisho hili bado halijathibitishwa na jimbo.</Placeholder> : null}

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <H2>Masomo ya Leo</H2>
          <Body muted style={{ fontSize: 12 }}>
            {s.cycleLabel}
          </Body>
        </View>
        <Body muted style={{ marginTop: 8 }}>
          Masomo ya Misa yataongezwa baada ya kupata leseni ya Lekshenari ya Kiswahili kutoka TEC.
        </Body>
        <Button title="Fungua masomo" onPress={() => router.push('/masomo')} style={{ marginTop: 12 }} />
      </Card>

      <Card style={{ paddingVertical: 8 }}>
        <View style={{ paddingVertical: 6 }}>
          <H2>Nyakati za Sala</H2>
        </View>
        <PrayerTime title="Sala ya Asubuhi" time={morning} onPress={() => router.push('/sala-ya-siku/sala-ya-asubuhi')} />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/sala-ya-siku/malaika-wa-bwana')}
          style={({ pressed }) => [
            { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 56, backgroundColor: t.soft, borderRadius: 10, marginHorizontal: -8, paddingHorizontal: 8 },
            pressed && { opacity: 0.7 },
          ]}
        >
          <View>
            <Body bold>{angelusTitle(s.day.season)}</Body>
            <Body muted style={{ fontSize: 12 }}>
              {next.tomorrow ? 'Inayofuata: kesho' : 'Inayofuata'} · {settings.angelusTimes.join(', ')}
            </Body>
          </View>
          <Text style={{ fontWeight: '700', color: t.accent, fontSize: 16 }}>{next.time}</Text>
        </Pressable>
        <PrayerTime title="Sala ya Jioni" time={evening} onPress={() => router.push('/sala-ya-siku/sala-ya-jioni')} last />
      </Card>

      {s.saint ? (
        <Card onPress={() => router.push(`/mtakatifu/${s.saint!.celebrationId}`)} label={`Mtakatifu wa siku: ${s.saint.name}`}>
          <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: t.soft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: SERIF_BOLD, fontSize: 22, color: t.accent }}>{initial(s.saint.name)}</Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Overline>Mtakatifu wa siku</Overline>
              <Body bold style={{ fontSize: 16 }}>
                {s.saint.name}
              </Body>
              <Body muted style={{ fontSize: 13 }}>
                {s.saint.shortBio}
              </Body>
            </View>
          </View>
        </Card>
      ) : s.optional.length ? (
        <Card>
          <Overline>Kumbukumbu za hiari leo</Overline>
          <Body style={{ marginTop: 4 }}>{s.optional.join(' · ')}</Body>
        </Card>
      ) : null}

      {s.novenas.map((n) => (
        <Card key={n.window.novena.id} onPress={() => router.push(`/novena/${n.window.novena.id}`)} label={n.window.novena.title}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Body bold style={{ fontSize: 15 }}>
              {n.window.novena.title}
            </Body>
            <Body muted style={{ fontSize: 13 }}>
              Siku {n.day} kati ya {n.window.novena.lengthDays}
            </Body>
          </View>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: t.border, marginTop: 10 }}>
            <View style={{ width: `${(n.day / n.window.novena.lengthDays) * 100}%`, height: 8, borderRadius: 4, backgroundColor: t.accent }} />
          </View>
        </Card>
      ))}

      <Card onPress={() => router.push({ pathname: '/rozari', params: { set: s.rosary.code } })} label={`Rozari ya leo: ${s.rosary.title}`}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Overline>Rozari ya leo</Overline>
            <Body bold style={{ fontSize: 15 }}>
              {s.rosary.title}
            </Body>
          </View>
          <Text style={{ fontWeight: '700', color: t.accent, fontSize: 14 }}>Anza ›</Text>
        </View>
      </Card>
    </Screen>
  );
}

function PrayerTime({ title, time, onPress, last }: { title: string; time?: string; onPress: () => void; last?: boolean }) {
  const t = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48 },
        !last && { borderBottomWidth: 1, borderBottomColor: t.border },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Body style={{ fontSize: 15 }}>{title}</Body>
      <Body muted>{time}</Body>
    </Pressable>
  );
}

function initial(name: string): string {
  const words = name.replace(/^(Mt\.|Wat\.|Bikira)\s*/, '').trim();
  return words.charAt(0).toUpperCase();
}
